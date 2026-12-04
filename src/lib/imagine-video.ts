import { createServerFn } from "@tanstack/react-start";
import { safeVideoUrl } from "@/lib/clip-proxy";
import {
  cleanDirection,
  continuePrompt,
  dancePrompt,
  findDance,
  findDuration,
  findFrame,
} from "@/lib/dances";

const START_URL = "https://api.x.ai/v1/videos/generations";
const EXTEND_URL = "https://api.x.ai/v1/videos/extensions";
const MODEL = "grok-imagine-video-1.5";
const EXTEND_MODEL = "grok-imagine-video";
const MAX_IMAGE_CHARS = 1_800_000;

type StartInput = {
  imageDataUrl: string;
  partnerDataUrl: string;
  danceId: string;
  durationId: string;
  aspect: string;
  direction: string;
};

function readStart(input: unknown): StartInput {
  const o = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  return {
    imageDataUrl: typeof o.imageDataUrl === "string" ? o.imageDataUrl : "",
    partnerDataUrl: typeof o.partnerDataUrl === "string" ? o.partnerDataUrl : "",
    danceId: typeof o.danceId === "string" ? o.danceId : "",
    durationId: typeof o.durationId === "string" ? o.durationId : "",
    aspect: typeof o.aspect === "string" ? o.aspect : "",
    direction: typeof o.direction === "string" ? o.direction : "",
  };
}

function fail(error: string) {
  return { ok: false as const, error };
}

async function apiError(res: Response, kind: "start" | "extend"): Promise<string> {
  const text = await res.text().catch(() => "");
  console.error("xAI video", kind, res.status, text.slice(0, 400));
  if (res.status === 401 || res.status === 403) return "La generación no está autorizada.";
  if (res.status === 402) return "No hay crédito suficiente para otra toma.";
  if (res.status === 429) return "Hay demasiadas tomas ahora. Espera un momento.";
  if (res.status === 400) {
    return kind === "extend"
      ? "No se pudo seguir: el video ya es muy largo o el enlace caducó. Guárdalo y empieza otra toma."
      : "El estudio no aceptó esa foto. Prueba con otra, más simple.";
  }
  return kind === "extend"
    ? "No se pudo continuar el baile. Inténtalo de nuevo."
    : "No se pudo generar el baile. Inténtalo de nuevo.";
}

function requestIdOf(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const o = body as Record<string, unknown>;
  const id = o.request_id ?? o.requestId ?? o.id;
  return typeof id === "string" && /^[A-Za-z0-9._:-]{6,200}$/.test(id) ? id : null;
}

function videoUrlOf(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const o = body as Record<string, unknown>;
  if (typeof o.url === "string" && o.url.startsWith("https://")) return o.url;
  const video = o.video;
  if (video && typeof video === "object") {
    const url = (video as Record<string, unknown>).url;
    if (typeof url === "string" && url.startsWith("https://")) return url;
  }
  return null;
}

function statusOf(body: unknown): string {
  if (!body || typeof body !== "object") return "";
  const status = (body as Record<string, unknown>).status;
  return typeof status === "string" ? status : "";
}

function jpegOk(value: string): boolean {
  return value.startsWith("data:image/jpeg;base64,") && value.length <= MAX_IMAGE_CHARS;
}

async function postVideo(
  url: string,
  apiKey: string,
  body: unknown,
  kind: "start" | "extend",
): Promise<{ ok: true; requestId: string } | { ok: false; error: string }> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      signal: AbortSignal.timeout(45_000),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });
  } catch (error) {
    console.error("xAI video start failed", kind, error);
    return fail("No hubo respuesta del estudio. Inténtalo de nuevo.");
  }

  if (!res.ok) return fail(await apiError(res, kind));

  let parsed: unknown;
  try {
    parsed = await res.json();
  } catch {
    return fail("El estudio respondió mal. Inténtalo de nuevo.");
  }

  const requestId = requestIdOf(parsed);
  if (!requestId) return fail("El estudio no devolvió la toma.");
  return { ok: true, requestId };
}

export const danceStudioReady = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .handler(async () => {
    return { available: Boolean(process.env.XAI_API_KEY) };
  });

export const startDance = createServerFn({ method: "POST" })
  .validator((input: unknown) => readStart(input))
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return fail("La generación no está disponible en este momento.");

    const dance = findDance(data.danceId);
    const duration = findDuration(data.durationId);
    const frame = findFrame(data.aspect);
    if (!dance || !duration || !frame) return fail("Elige un ritmo del estudio.");

    const direction = cleanDirection(data.direction);
    if (!direction.ok) return fail(direction.error);

    if (!jpegOk(data.imageDataUrl)) {
      return fail(
        data.imageDataUrl.length > MAX_IMAGE_CHARS
          ? "La foto pesa mucho. Prueba con otra."
          : "La foto tiene que prepararse como JPG.",
      );
    }

    const pair = data.partnerDataUrl.length > 0;
    if (pair && !jpegOk(data.partnerDataUrl)) {
      return fail(
        data.partnerDataUrl.length > MAX_IMAGE_CHARS
          ? "La segunda foto pesa mucho. Prueba con otra."
          : "La segunda foto tiene que prepararse como JPG.",
      );
    }

    const prompt = dancePrompt(dance, direction.text, pair);
    const body = pair
      ? {
          model: MODEL,
          prompt,
          reference_images: [{ url: data.imageDataUrl }, { url: data.partnerDataUrl }],
          duration: duration.seconds,
          aspect_ratio: frame.id,
          resolution: "720p",
        }
      : {
          model: MODEL,
          prompt,
          image: { url: data.imageDataUrl },
          duration: duration.seconds,
          aspect_ratio: frame.id,
          resolution: "720p",
        };

    return postVideo(START_URL, apiKey, body, "start");
  });

export const extendDance = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const o = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    return {
      videoUrl: typeof o.videoUrl === "string" ? o.videoUrl : "",
      danceId: typeof o.danceId === "string" ? o.danceId : "",
      durationId: typeof o.durationId === "string" ? o.durationId : "",
      direction: typeof o.direction === "string" ? o.direction : "",
      pair: o.pair === true,
    };
  })
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return fail("La generación no está disponible en este momento.");

    const videoUrl = safeVideoUrl(data.videoUrl);
    if (!videoUrl) return fail("Ese video no se puede continuar. Genera otra toma.");

    const dance = findDance(data.danceId);
    const duration = findDuration(data.durationId);
    if (!dance || !duration) return fail("Elige un ritmo del estudio.");

    const direction = cleanDirection(data.direction);
    if (!direction.ok) return fail(direction.error);

    const seconds = Math.min(10, Math.max(2, duration.seconds >= 10 ? 10 : duration.seconds));
    return postVideo(
      EXTEND_URL,
      apiKey,
      {
        model: EXTEND_MODEL,
        prompt: continuePrompt(dance, direction.text, data.pair),
        duration: seconds,
        video: { url: videoUrl },
      },
      "extend",
    );
  });

export const pollDance = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const o = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    return { requestId: typeof o.requestId === "string" ? o.requestId : "" };
  })
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return fail("La generación no está disponible en este momento.");
    if (!/^[A-Za-z0-9._:-]{6,200}$/.test(data.requestId)) return fail("Esa toma no existe.");

    let res: Response;
    try {
      res = await fetch(`${START_URL.replace(/\/generations$/, "")}/${encodeURIComponent(data.requestId)}`, {
        signal: AbortSignal.timeout(20_000),
        headers: { Authorization: `Bearer ${apiKey}` },
      });
    } catch (error) {
      console.error("xAI video poll failed", error);
      return fail("No se pudo consultar la toma.");
    }

    if (!res.ok) return fail(await apiError(res, "start"));

    let body: unknown;
    try {
      body = await res.json();
    } catch {
      return fail("No se pudo leer el estado de la toma.");
    }

    const status = statusOf(body);
    if (status === "failed" || status === "expired") {
      return fail("No se pudo generar el baile. Prueba otra foto o dirección.");
    }

    const url = videoUrlOf(body);
    if (status === "done" || url) {
      if (!url) return fail("La toma terminó sin video.");
      return { ok: true as const, status: "done" as const, url };
    }

    return { ok: true as const, status: "pending" as const };
  });