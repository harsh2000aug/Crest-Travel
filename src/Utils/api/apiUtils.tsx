import Axios from "axios";
import queryString from "querystring";

export const hostname = () => {
  // let hostUrl = "http://192.168.1.14:3000";
  let hostUrl = "https://backend.cresttravelclub.com";
  return hostUrl;
};

// Reuse only the public blog request started by this document's bootstrap.
type PublicBlogPrefetch = {
  url: string;
  startedAt: number;
  promise: Promise<unknown>;
};

export const fetchPublicBlogs = async (signal?: AbortSignal) => {
  const ensureActive = () => {
    if (signal?.aborted)
      throw new DOMException("Request aborted", "AbortError");
  };
  ensureActive();
  const url = `${hostname()}/blog`;
  const request = (
    window as Window & {
      __crestBlogPrefetch?: PublicBlogPrefetch;
    }
  ).__crestBlogPrefetch;
  const age = request ? Date.now() - request.startedAt : -1;

  if (request?.url === url && age >= 0 && age < 30000) {
    const result = await request.promise.catch(() => null);
    ensureActive();
    if (result != null) return result;
  }

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Failed to load data (Status: ${response.status})`);
  }
  return response.json();
};

const hostUrl = hostname();
export const makeUrl = (
  { uri = "", pathParams, query, version }: any,
  host: any,
) =>
  `${host || hostUrl}${version}${uri
    .split("/")
    .map((param: any) =>
      param.charAt(0) === ":" ? encodeURI(pathParams[param.slice(1)]) : param,
    )
    .join("/")}${query ? `?${queryString.stringify(query)}` : ""}`;

export const getDefaultHeaders = async (multipart: boolean) => {
  const accessToken = localStorage.getItem("accessToken");
  const hoteltoken = localStorage.getItem("hotelToken");
  const contentType =
    multipart === true ? "multipart/form-data" : "application/json";
  if (accessToken) {
    const authorization = `Bearer ${accessToken}`;

    return {
      authorization,
      ...(hoteltoken && { token: hoteltoken }),
      "Content-Type": contentType,
    };
  } else {
    return {
      "Content-Type": contentType,
    };
  }
};

/**
 * Returns true if the input apiResponse has errors.
  @param {} apiResponse
 */
export const hasErrors = (apiResponse: any) => {
  const { error } = apiResponse;
  if (error) {
    return true;
  }
  return false;
};
/**
 * Generic utility method that should be called when invoking any REST API
 *
 * This function streamlines the functionality to make api calls,
 * and carries easy management for controlling versions of the apis
 *
 * @since 1.0.0
 *
 * @todo all the incoming values for the APIParamaters.pathParams and APIParamaters.query
 * should be uri encoded.
 * @alias callAxios
 * @memberof apiUtils
 * @param {Object} APIParamaters - Set of objects required to make the api call.
 * @param {Object} APIParamaters.uriEndPoint - Endpoint object as described in apiEndPoints.js.
 * @param {String} APIParamaters.uriEndPoint.api - Path to your endpoint
 * @param {String} APIParamaters.uriEndPoint.method - POST/GET/PUT/DELETE etc.
 * @param {String} APIParamaters.uriEndPoint.version - Versioning of your api
 * @param {Object} APIParamaters.uriEndPoint.headerProps - Object of headers you want to pass.
 * @param {Object} APIParamaters.pathParams - Path parameters. Example :id in the path,
 * then pathParams object will be {id:value}.
 * @param {Object} APIParamaters.query - GET/POST/PUT/DELETE Endpoint.
 * @param {Object} APIParamaters.body - Body of the request.
 * @returns {Promise<object>} Body Data from the server.
 */
const callAxios = async (
  {
    uriEndPoint,
    pathParams,
    query,
    body,
    apiHostUrl,
    multipart,
    withCredentials,
  }: any,
  options?: CallApiOptions,
) => {
  const defHeaders = await getDefaultHeaders(multipart);
  let headers = {};
  if (!options?.hideDefaultHeaders) {
    headers = {
      ...defHeaders,
    };
  }
  const vacationHeader = uriEndPoint?.vacationResortFinal
    ? {
        correlationid: localStorage.getItem("CorelationIdOfVacation"),
      }
    : {};
  const hotelHeader = uriEndPoint?.useHotelHeaders
    ? {
        correlationid: localStorage.getItem("correlationId"),
      }
    : {};
  const activityHeader = uriEndPoint?.activitiesCalendar
    ? {
        correlationid: "2ec411a3-52cb-478c-9f1e-72f9806e1dce",
      }
    : {};
  const carHeaders = uriEndPoint?.useCarHeaders
    ? {
        correlationid: "TEST-123456",
        currency: "USD",
        device: "WEB",
        language: "EN",
        "show-currency": "USD",
        timezone: "Asia/Calcutta",
      }
    : {};
  return Axios({
    method: uriEndPoint.method,
    url: makeUrl({ ...uriEndPoint, pathParams, query }, apiHostUrl),
    headers: {
      ...headers,
      ...uriEndPoint.headerProps,
      ...carHeaders,
      ...activityHeader,
      ...vacationHeader,
      ...hotelHeader,
    },
    data: body || undefined,
    withCredentials: withCredentials || false, // Add withCredentials here
  });
};

/**
 * Extract the error messages from a failed API response.
 * @param {} apiResponse
 */
// const extractErrors = () => {};
/**
 * Generic utility method that should be called when invoking any REST API
 *
 * This function streamlines the functionality to make api calls,
 * and carries easy management for controlling versions of the apis
 *
 * @since 2.0.0
 *
 * @todo all the incoming values for the APIParamaters.pathParams and APIParamaters.query
 * should be uri encoded.
 * @alias callApi
 * @memberof apiUtils
 * @param {Object} APIParamaters - Set of objects required to make the api call.
 * @param {Object} APIParamaters.uriEndPoint - Endpoint object as described in apiEndPoints.js.
 * @param {String} APIParamaters.uriEndPoint.api - Path to your endpoint
 * @param {String} APIParamaters.uriEndPoint.method - POST/GET/PUT/DELETE etc.
 * @param {String} APIParamaters.uriEndPoint.version - Versioning of your api
 * @param {Object} APIParamaters.uriEndPoint.headerProps - Object of headers you want to pass.
 * @param {Object} APIParamaters.pathParams - Path parameters. Example :id in the path,
 * then pathParams object will be {id:value}.
 * @param {Object} APIParamaters.query - GET/POST/PUT/DELETE Endpoint.
 * @param {Object} APIParamaters.body - Body of the request.
 * @returns {Promise<object>} Body Data from the server.
 */

export const callApi = (
  {
    uriEndPoint = { uri: "", method: "", version: "", headerProps: {} },
    pathParams,
    query,
    body,
    apiHostUrl,
    multipart,
    withCredentials,
  }: CallApiType,
  options?: CallApiOptions,
) =>
  new Promise((resolve, reject) => {
    callAxios(
      {
        uriEndPoint,
        pathParams,
        query,
        body,
        apiHostUrl,
        multipart,
        withCredentials,
      },
      options,
    )
      .then((response) => {
        resolve(response.data);
        // localStorage.setItem("timer", 1800);
      })
      .catch((err) => {
        if (!err.response) {
          reject(err);
          // if (!getPageQuery().redirect) {
          //   // history.push(
          //   //   `/server-unreachable?${stringify({
          //   //     redirect: window.location.href,
          //   //   })}`,
          //   // );
          // }
          return;
        }
        if (err?.response?.status === 401) {
          //   history.push(
          //     `/user/login?${stringify({
          //       redirect: window.location.href,
          //     })}`
          //   );
          // unauthorized
          //   clearLocalStroage();
          reject(err.response);
        }
        if (err?.response) {
          reject(err.response);
        }
      });
  });

interface CallApiType {
  uriEndPoint?: UriEndPoint;
  pathParams?: HeaderPropsOrPathParamsOrQueryOrBody;
  query?: HeaderPropsOrPathParamsOrQueryOrBody;
  body?: HeaderPropsOrPathParamsOrQueryOrBody;
  apiHostUrl?: string;
  multipart?: boolean;
  withCredentials?: any;
}

interface CallApiOptions {
  hideDefaultHeaders: boolean;
  withCredentials?: any;
}
export interface UriEndPoint {
  pathParams?: UriEndPoint;
  uri: string;
  method: string;
  version: string;
  headerProps?: HeaderPropsOrPathParamsOrQueryOrBody;
  apiKey?: string;
  withCredentials?: any;
  useCarHeaders?: boolean;
  activitiesCalendar?: boolean;
  vacationResortFinal?: boolean;
}
interface HeaderPropsOrPathParamsOrQueryOrBody {}

export interface UriEndPointWithVersions {
  v1: UriEndPoint;
}
