const WORKER_API_ORIGIN = "https://phu-hai-oil-erp.netviet-hr-ios.workers.dev";

export async function onRequest(context: { request: Request }): Promise<Response> {
  const { request } = context;
  const incomingUrl = new URL(request.url);
  const targetUrl = `${WORKER_API_ORIGIN}${incomingUrl.pathname}${incomingUrl.search}`;

  const headers = new Headers(request.headers);
  headers.delete("host");

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: "manual"
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = await request.arrayBuffer();
  }

  return fetch(targetUrl, init);
}
