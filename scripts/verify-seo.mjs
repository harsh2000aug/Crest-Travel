import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { preview } from "vite";
import { loadBlogs } from "./prerender.mjs";

const site = "https://www.cresttravelclub.com";
const sitemap = await readFile(new URL("../dist/sitemap.xml", import.meta.url), "utf8");
const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) =>
  new URL(match[1]).pathname,
);
assert(routes.length > 0, "Build the site before running SEO checks.");
const discovered = await loadBlogs();
const expectedArticles = [...discovered.routes, ...discovered.hotelRoutes, ...discovered.luggageRoutes];
assert.deepEqual(
  routes.filter((path) => /^\/(?:blogs|hotel-blogs|luggage)\//.test(path)).sort(),
  expectedArticles.sort(),
  "Sitemap must contain every article from every API page and category",
);
const server = await preview({ preview: { host: "127.0.0.1", port: 0, open: false } });
const origin = "http://127.0.0.1:" + server.httpServer.address().port;
let browser;
try {
  browser = await chromium.launch({
    headless: true,
    ...(process.env.PRERENDER_BROWSER_CHANNEL && { channel: process.env.PRERENDER_BROWSER_CHANNEL }),
  });
  const page = await browser.newPage();
  const expectedMetadata = new Map();
  // DOMParser inspects actual response HTML without executing its scripts.
  for (const path of routes) {
    const response = await fetch(origin + path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const data = await page.evaluate((source) => {
      const doc = new DOMParser().parseFromString(source, "text/html");
      return {
        titles: [...doc.querySelectorAll("title")].map((node) => node.textContent),
        descriptions: [...doc.querySelectorAll('meta[name="description"]')].map((node) => node.content),
        canonicals: [...doc.querySelectorAll('link[rel="canonical"]')].map((node) => node.href),
        schemas: [...doc.head.querySelectorAll('script[type="application/ld+json"]')].map((node) => JSON.parse(node.textContent)),
        bodySchemas: doc.body.querySelectorAll('script[type="application/ld+json"]').length,
        content: doc.getElementById("root")?.textContent.trim(),
        articleLinks: [...doc.querySelectorAll('a.blogDetailPage__relatedCard')]
          .map((node) => node.getAttribute("href")),
        social: [...doc.head.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"]')]
          .map((node) => [node.getAttribute("property") || node.name, node.content]),
      };
    }, html);
    expectedMetadata.set(path, data);
    assert.equal(data.titles.length, 1, path + " title count");
    assert(data.titles[0].trim() && data.titles[0] !== "Crest Travel Club", path + " title");
    assert.equal(data.descriptions.length, 1, path + " description count");
    assert(data.descriptions[0].trim(), path + " description");
    assert.deepEqual(data.canonicals, [site + path], path + " canonical");
    assert(data.schemas.length > 0, path + " schema");
    assert.equal(data.bodySchemas, 0, path + " duplicate body schema");
    assert(data.content?.length > 100, path + " page content");
    if (/^\/(?:blogs|hotel-blogs|luggage)\//.test(path)) {
      const social = new Map(data.social);
      assert.equal(social.size, data.social.length, path + " unique social metadata");
      assert.equal(social.get("og:title"), data.titles[0], path + " OG title");
      assert.equal(social.get("og:description"), data.descriptions[0], path + " OG description");
      assert.equal(social.get("og:url"), site + path, path + " OG URL");
      assert.equal(social.get("og:type"), "article", path + " OG type");
      assert.equal(social.get("twitter:title"), data.titles[0], path + " Twitter title");
      assert.equal(social.get("twitter:description"), data.descriptions[0], path + " Twitter description");
      assert.equal(social.get("twitter:card"), "summary_large_image", path + " Twitter card");
      if (social.has("og:image")) {
        assert.equal(new URL(social.get("og:image")).protocol, "https:", path + " OG image");
        assert.equal(social.get("twitter:image"), social.get("og:image"), path + " Twitter image");
      }
    }
  }
  const fallback = await (await fetch(origin + "/login-page", {
    headers: { Accept: "text/html" },
  })).text();
  assert.deepEqual([...fallback.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)].map((match) => match[1]),
    ["Crest Travel Club"], "SPA fallback must have exactly one default title");

  const blogPages = ["/blogs", "/hotel-blogs", "/luggage"].map((listing) => {
    const metadata = expectedMetadata.get(listing);
    assert(metadata, listing + " must be prerendered");
    const article = metadata.articleLinks.find((path) => path.startsWith(listing + "/"));
    assert(article || !expectedArticles.some((path) => path.startsWith(listing + "/")),
      listing + " needs a listed article when articles exist");
    for (const path of metadata.articleLinks) {
      assert(expectedMetadata.has(path), path + " listed article must be prerendered");
    }
    return { listing, article };
  });
  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const plain = await noJs.newPage();
  await plain.route("**/*", (route) => {
    const request = route.request();
    return request.resourceType() === "document" ? route.continue() : route.abort();
  });
  for (const { listing, article } of blogPages) {
    for (const path of [listing, article].filter(Boolean)) {
      await plain.goto(origin + path, { waitUntil: "domcontentloaded" });
      assert((await plain.locator("h1").first().textContent())?.trim(), path + " readable without JavaScript");
      assert.equal(await plain.title(), expectedMetadata.get(path).titles[0], path + " no-JavaScript title");
    }
  }
  await noJs.close();

  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (["image", "font", "media"].includes(route.request().resourceType()) ||
        /googletagmanager\.com$|google-analytics\.com$|tawk\.to$/.test(url.hostname)) {
      return route.abort();
    }
    return route.continue();
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const checkLive = async (path) => {
    const metadata = expectedMetadata.get(path);
    await page.waitForFunction(({ expected, title, description }) =>
      location.pathname === expected &&
      document.head.querySelectorAll("title").length === 1 &&
      document.title === title &&
      document.head.querySelector('meta[name="description"]')?.content === description &&
      document.head.querySelector('link[rel="canonical"]')?.href === "https://www.cresttravelclub.com" + expected &&
      (!/^\/(?:blogs|hotel-blogs|luggage)(?:\/|$)/.test(expected) || document.querySelector("[data-prerender-ready]")?.getAttribute("data-prerender-ready") === expected),
    { expected: path, title: metadata.titles[0], description: metadata.descriptions[0] }, { timeout: 45000 });
    assert.equal(await page.locator("title").count(), 1, path + " live title");
    assert.equal(await page.locator('meta[name="description"]').count(), 1, path + " live description");
    assert.equal(await page.locator('link[rel="canonical"]').count(), 1, path + " live canonical");
    assert.equal(await page.locator("[data-prerender-head]").count(), 0, path + " snapshot cleanup");
    const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
    assert.equal(schemas.length, metadata.schemas.length, path + " live schema count");
    schemas.forEach((schema) => JSON.parse(schema));
  };
  for (const { listing, article } of blogPages) {
    if (!article) {
      await page.goto(origin + listing, { waitUntil: "domcontentloaded" });
      await checkLive(listing);
      continue;
    }
    await page.goto(origin + article, { waitUntil: "domcontentloaded" });
    await checkLive(article);
    await page.goto(origin + listing, { waitUntil: "domcontentloaded" });
    await checkLive(listing);
    await page.locator('a[href="' + article + '"]').first().click();
    await checkLive(article);
    await page.goBack();
    await checkLive(listing);
  }
  await page.locator('.luxFooter a[href="/about-us"]').click();
  await checkLive("/about-us");
  await page.locator('.luxFooter a[href="/blogs"]').click();
  await checkLive("/blogs");
  if (blogPages[0].article) {
    await page.locator('a[href="' + blogPages[0].article + '"]').first().click();
    await checkLive(blogPages[0].article);
  }
  // A local test token exercises member routing; all backend calls stay mocked.
  await page.route(/^https:\/\/backend\.(?:tripoairllc|cresttravelclub)\.com\//, (route) => route.fulfill({
    status: 200, contentType: "application/json",
    headers: { "access-control-allow-origin": "*" },
    body: JSON.stringify({ success: true, benefits: [], data: {} }),
  }));
  await page.evaluate(() => localStorage.setItem("accessToken", "seo-title-test"));
  await page.goto(origin + "/benefits", { waitUntil: "domcontentloaded" });
  const checkDefaultTitle = async () => {
    await page.waitForFunction(() =>
      location.pathname === "/benefits" &&
      document.querySelector("h1")?.textContent.includes("Member Benefit") &&
      document.title === "Crest Travel Club" &&
      document.head.querySelectorAll("title").length === 1 &&
      !!document.head.querySelector("title[data-default-title]"),
    null, { timeout: 45000 });
  };
  await checkDefaultTitle();
  await page.locator('a[href="/home"]').first().click();
  await page.waitForFunction(() =>
    location.pathname === "/home" &&
    document.title === "Crest Travel Club | Save on Hotels, Flights & More" &&
    document.head.querySelectorAll("title").length === 1 &&
    !document.head.querySelector("title[data-default-title]"),
  null, { timeout: 45000 });
  await page.locator('a[href="/benefits"]').first().click();
  await checkDefaultTitle();
  await page.locator('.luxFooter a[href="/about-us"]').click();
  await checkLive("/about-us");
  assert.deepEqual(errors, [], "Client navigation errors");
  console.log("SEO checks passed: " + routes.length + " raw HTML responses, complete article coverage, blog/hotel/luggage social metadata, no-JavaScript pages, default titles, and navigation/Back.");
} finally {
  await browser?.close();
  server.httpServer.closeAllConnections();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
