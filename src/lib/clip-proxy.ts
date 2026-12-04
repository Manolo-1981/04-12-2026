import { previewPathPrefix } from "@/lib/preview-path-prefix";

const ALLOWED_HOSTS = new Set(["vidgen.x.ai", "files-cdn.x.ai", "data.x.ai"]);
const MAX_BYTES = 40_000_000;

export function isMp4(bytes: Uint8Array): boolean {
  return (
    bytes.length > 11 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  );
}

export function safeVideoUrl(raw: string): string | null {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return null;
    if (!ALLOWED_HOSTS.has(url.hostname.toLowerCase())) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function clipDownloadHref(videoUrl: string): string {
  const prefix =
    typeof window === "undefined"
      ? ""
      : (previewPathPrefix(window.location.hostname, window.location.pathname) ?? "");
  return `${prefix}/api/clip?u=${encodeURIComponent(videoUrl)}`;
}

export async function handleClipRequest(request: Request): Promise<Response> {
  const target = safeVideoUrl(new URL(request.url).searchParams.get("u") ?? "");
  if (!target) {
    return new Response("Ese video no se puede guardar.", {
      status: 400,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  let upstream: Response;
  try {
    upstream = await fetch(target, { signal: AbortSignal.timeout(60_000) });
  } catch {
    return new Response("No se pudo bajar el video. Puede que el enlace ya caducó.", {
      status: 502,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  if (!upstream.ok) {
    return new Response("No se pudo bajar el video.", {
      status: 502,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const length = Number(upstream.headers.get("content-length") ?? "0");
  if (Number.isFinite(length) && length > MAX_BYTES) {
    return new Response("El video es demasiado grande para guardarlo aquí.", {
      status: 413,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const bytes = new Uint8Array(await upstream.arrayBuffer());
  if (bytes.byteLength > MAX_BYTES || !isMp4(bytes)) {
    return new Response("El enlace no devolvió un video.", {
      status: 502,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  return new Response(bytes, {
    status: 200,
    headers: {
      "content-type": "video/mp4",
      "content-length": String(bytes.byteLength),
      "cache-control": "private, max-age=120",
      "x-content-type-options": "nosniff",
    },
  });
}
