import { handleClipRequest } from "../../src/lib/clip-proxy";

interface ClipEvent {
  url: URL;
  req: { method: string };
}

export default async function clipMiddleware(
  event: ClipEvent,
  next: () => unknown | Promise<unknown>,
): Promise<unknown> {
  if (event.url.pathname !== "/api/clip") return next();
  if ((event.req.method ?? "GET").toUpperCase() !== "GET") {
    return new Response("Method Not Allowed", { status: 405 });
  }
  return handleClipRequest(new Request(event.url));
}