import test from "node:test";
import assert from "node:assert/strict";
import { serializeBlogSchema } from "../src/Utils/seo/schema.js";
import { loadBlogs } from "./prerender.mjs";

test("preserves raw JSON-LD objects and arrays", () => {
  for (const value of [{ "@type": "BlogPosting" }, [{ "@type": "BlogPosting" }, { "@type": "FAQPage" }]]) {
    assert.deepEqual(JSON.parse(serializeBlogSchema(JSON.stringify(value))), value);
  }
});

test("preserves multiple CMS script blocks as a JSON-LD array", () => {
  const article = { "@context": "https://schema.org", "@type": "BlogPosting" };
  const faq = { "@context": "https://schema.org", "@type": "FAQPage" };
  const source = '<script type="application/ld+json">' + JSON.stringify(article) +
    '</script>\n<script type="application/ld+json">' + JSON.stringify(faq) + '</script>';
  assert.deepEqual(JSON.parse(serializeBlogSchema(source)), [article, faq]);
});

test("escapes inline HTML without changing JSON values", () => {
  const value = { "@type": "BlogPosting", description: '</script><script>alert("x")</script> & $&' };
  const serialized = serializeBlogSchema(JSON.stringify(value));
  assert(!serialized.includes("<"));
  assert.deepEqual(JSON.parse(serialized), value);
});

test("rejects malformed JSON, non-schema scripts, and surrounding markup", () => {
  for (const source of ["{", "null", "3", "[]", '<script type="text/javascript">{}</script>',
    '<div>extra</div><script type="application/ld+json">{}</script>',
    '<script type="application/ld+json">{broken}</script>']) {
    assert.throws(() => serializeBlogSchema(source), source);
  }
});

function blogApiFixture(records, changePage = (payload) => payload) {
  const requests = [];
  const fetchBlogs = async (input) => {
    const url = new URL(input);
    assert.equal(url.origin + url.pathname, "https://backend.tripoairllc.com/blog");
    const type = url.searchParams.get("type");
    const page = Number(url.searchParams.get("page"));
    const limit = Number(url.searchParams.get("limit"));
    requests.push({ type, page });
    const matching = records.filter((blog) => blog.type === type);
    const payload = changePage({
      success: true,
      data: matching.slice((page - 1) * limit, page * limit),
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(matching.length / limit),
        totalRecords: matching.length,
      },
    }, { type, page });
    return { ok: true, json: async () => payload };
  };
  return { fetchBlogs, requests };
}

test("discovers every page in all three article categories, allowing shared slugs across categories", async () => {
  const records = ["blog", "hotel", "flight"].flatMap((type) =>
    Array.from({ length: 11 }, (_, index) => ({ type, slug: `article-${index}` })),
  );
  const { fetchBlogs, requests } = blogApiFixture(records);
  const result = await loadBlogs(fetchBlogs);
  assert.equal(result.payload.data.length, 33);
  for (const [key, prefix] of [["routes", "/blogs"], ["hotelRoutes", "/hotel-blogs"], ["luggageRoutes", "/luggage"]]) {
    assert.deepEqual(result[key], Array.from({ length: 11 }, (_, index) => `${prefix}/article-${index}`));
  }
  assert.deepEqual(requests, ["blog", "hotel", "flight"].flatMap((type) => [{ type, page: 1 }, { type, page: 2 }]));
});

test("supports empty article categories", async () => {
  const { fetchBlogs } = blogApiFixture([]);
  const result = await loadBlogs(fetchBlogs);
  assert.deepEqual(result.payload.data, []);
  assert.deepEqual([result.routes, result.hotelRoutes, result.luggageRoutes], [[], [], []]);
});

test("rejects incomplete or repeated article pages instead of silently omitting articles", async () => {
  const records = Array.from({ length: 11 }, (_, index) => ({ type: "blog", slug: `article-${index}` }));
  for (const data of [[], [records[9]], [records[0], records[1]]]) {
    const { fetchBlogs } = blogApiFixture(records, (payload, { page }) =>
      page === 2 ? { ...payload, data } : payload,
    );
    await assert.rejects(loadBlogs(fetchBlogs), /empty page|loaded 10 of 11|duplicate route/);
  }
});

test("rejects invalid pagination, unsafe slugs, and wrong category responses", async () => {
  for (const changePage of [
    (payload) => ({ ...payload, pagination: undefined }),
    (payload) => ({ ...payload, data: [{ type: "blog", slug: "../escape" }] }),
    (payload) => ({ ...payload, data: [{ type: "flight", slug: "wrong-category" }] }),
  ]) {
    const { fetchBlogs } = blogApiFixture([{ type: "blog", slug: "article" }], changePage);
    await assert.rejects(loadBlogs(fetchBlogs), /pagination|unsafe|unexpected type/);
  }
});

test("fails if a later discovery request fails", async () => {
  const records = Array.from({ length: 11 }, (_, index) => ({ type: "blog", slug: `article-${index}` }));
  const { fetchBlogs } = blogApiFixture(records);
  await assert.rejects(loadBlogs((url) =>
    url.searchParams.get("page") === "2" ? { ok: false, status: 503 } : fetchBlogs(url),
  ), /blog, page 2.*HTTP 503/);
});
