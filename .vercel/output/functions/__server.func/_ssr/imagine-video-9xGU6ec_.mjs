import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
import { c as findDance, f as safeVideoUrl, i as cleanDirection, l as findDuration, o as continuePrompt, s as dancePrompt, u as findFrame } from "./dances-CHvT6VS_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/imagine-video-9xGU6ec_.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var START_URL = "https://api.x.ai/v1/videos/generations";
var EXTEND_URL = "https://api.x.ai/v1/videos/extensions";
var MODEL = "grok-imagine-video-1.5";
var EXTEND_MODEL = "grok-imagine-video";
var MAX_IMAGE_CHARS = 18e5;
function readStart(input) {
	const o = input && typeof input === "object" ? input : {};
	return {
		imageDataUrl: typeof o.imageDataUrl === "string" ? o.imageDataUrl : "",
		partnerDataUrl: typeof o.partnerDataUrl === "string" ? o.partnerDataUrl : "",
		danceId: typeof o.danceId === "string" ? o.danceId : "",
		durationId: typeof o.durationId === "string" ? o.durationId : "",
		aspect: typeof o.aspect === "string" ? o.aspect : "",
		direction: typeof o.direction === "string" ? o.direction : ""
	};
}
function fail(error) {
	return {
		ok: false,
		error
	};
}
async function apiError(res, kind) {
	const text = await res.text().catch(() => "");
	console.error("xAI video", kind, res.status, text.slice(0, 400));
	if (res.status === 401 || res.status === 403) return "La generación no está autorizada.";
	if (res.status === 402) return "No hay crédito suficiente para otra toma.";
	if (res.status === 429) return "Hay demasiadas tomas ahora. Espera un momento.";
	if (res.status === 400) return kind === "extend" ? "No se pudo seguir: el video ya es muy largo o el enlace caducó. Guárdalo y empieza otra toma." : "El estudio no aceptó esa foto. Prueba con otra, más simple.";
	return kind === "extend" ? "No se pudo continuar el baile. Inténtalo de nuevo." : "No se pudo generar el baile. Inténtalo de nuevo.";
}
function requestIdOf(body) {
	if (!body || typeof body !== "object") return null;
	const o = body;
	const id = o.request_id ?? o.requestId ?? o.id;
	return typeof id === "string" && /^[A-Za-z0-9._:-]{6,200}$/.test(id) ? id : null;
}
function videoUrlOf(body) {
	if (!body || typeof body !== "object") return null;
	const o = body;
	if (typeof o.url === "string" && o.url.startsWith("https://")) return o.url;
	const video = o.video;
	if (video && typeof video === "object") {
		const url = video.url;
		if (typeof url === "string" && url.startsWith("https://")) return url;
	}
	return null;
}
function statusOf(body) {
	if (!body || typeof body !== "object") return "";
	const status = body.status;
	return typeof status === "string" ? status : "";
}
function jpegOk(value) {
	return value.startsWith("data:image/jpeg;base64,") && value.length <= MAX_IMAGE_CHARS;
}
async function postVideo(url, apiKey, body, kind) {
	let res;
	try {
		res = await fetch(url, {
			method: "POST",
			signal: AbortSignal.timeout(45e3),
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${apiKey}`
			},
			body: JSON.stringify(body)
		});
	} catch (error) {
		console.error("xAI video start failed", kind, error);
		return fail("No hubo respuesta del estudio. Inténtalo de nuevo.");
	}
	if (!res.ok) return fail(await apiError(res, kind));
	let parsed;
	try {
		parsed = await res.json();
	} catch {
		return fail("El estudio respondió mal. Inténtalo de nuevo.");
	}
	const requestId = requestIdOf(parsed);
	if (!requestId) return fail("El estudio no devolvió la toma.");
	return {
		ok: true,
		requestId
	};
}
var danceStudioReady_createServerFn_handler = createServerRpc({
	id: "69dc3bcd263a61c56cd02f71d201931c76a4d787788c17a77a056ea3122d830e",
	name: "danceStudioReady",
	filename: "src/lib/imagine-video.ts"
}, (opts) => danceStudioReady.__executeServer(opts));
var danceStudioReady = createServerFn({ method: "POST" }).validator((input) => input).handler(danceStudioReady_createServerFn_handler, async () => {
	return { available: Boolean(process.env.XAI_API_KEY) };
});
var startDance_createServerFn_handler = createServerRpc({
	id: "c87909ba3f574fbe07138030f43aa2727536b45ef230238fef083e788d629201",
	name: "startDance",
	filename: "src/lib/imagine-video.ts"
}, (opts) => startDance.__executeServer(opts));
var startDance = createServerFn({ method: "POST" }).validator((input) => readStart(input)).handler(startDance_createServerFn_handler, async ({ data }) => {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return fail("La generación no está disponible en este momento.");
	const dance = findDance(data.danceId);
	const duration = findDuration(data.durationId);
	const frame = findFrame(data.aspect);
	if (!dance || !duration || !frame) return fail("Elige un ritmo del estudio.");
	const direction = cleanDirection(data.direction);
	if (!direction.ok) return fail(direction.error);
	if (!jpegOk(data.imageDataUrl)) return fail(data.imageDataUrl.length > MAX_IMAGE_CHARS ? "La foto pesa mucho. Prueba con otra." : "La foto tiene que prepararse como JPG.");
	const pair = data.partnerDataUrl.length > 0;
	if (pair && !jpegOk(data.partnerDataUrl)) return fail(data.partnerDataUrl.length > MAX_IMAGE_CHARS ? "La segunda foto pesa mucho. Prueba con otra." : "La segunda foto tiene que prepararse como JPG.");
	const prompt = dancePrompt(dance, direction.text, pair);
	return postVideo(START_URL, apiKey, pair ? {
		model: MODEL,
		prompt,
		reference_images: [{ url: data.imageDataUrl }, { url: data.partnerDataUrl }],
		duration: duration.seconds,
		aspect_ratio: frame.id,
		resolution: "720p"
	} : {
		model: MODEL,
		prompt,
		image: { url: data.imageDataUrl },
		duration: duration.seconds,
		aspect_ratio: frame.id,
		resolution: "720p"
	}, "start");
});
var extendDance_createServerFn_handler = createServerRpc({
	id: "390a2e05025684aa4ae5a57f106af298b797e06a66587db799c7f59b156ccf29",
	name: "extendDance",
	filename: "src/lib/imagine-video.ts"
}, (opts) => extendDance.__executeServer(opts));
var extendDance = createServerFn({ method: "POST" }).validator((input) => {
	const o = input && typeof input === "object" ? input : {};
	return {
		videoUrl: typeof o.videoUrl === "string" ? o.videoUrl : "",
		danceId: typeof o.danceId === "string" ? o.danceId : "",
		durationId: typeof o.durationId === "string" ? o.durationId : "",
		direction: typeof o.direction === "string" ? o.direction : "",
		pair: o.pair === true
	};
}).handler(extendDance_createServerFn_handler, async ({ data }) => {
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
	return postVideo(EXTEND_URL, apiKey, {
		model: EXTEND_MODEL,
		prompt: continuePrompt(dance, direction.text, data.pair),
		duration: seconds,
		video: { url: videoUrl }
	}, "extend");
});
var pollDance_createServerFn_handler = createServerRpc({
	id: "d049d16809d0f8efb7ab7c593a12629e68239926a0ecfa79ce8ac45002c70cbe",
	name: "pollDance",
	filename: "src/lib/imagine-video.ts"
}, (opts) => pollDance.__executeServer(opts));
var pollDance = createServerFn({ method: "POST" }).validator((input) => {
	const o = input && typeof input === "object" ? input : {};
	return { requestId: typeof o.requestId === "string" ? o.requestId : "" };
}).handler(pollDance_createServerFn_handler, async ({ data }) => {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return fail("La generación no está disponible en este momento.");
	if (!/^[A-Za-z0-9._:-]{6,200}$/.test(data.requestId)) return fail("Esa toma no existe.");
	let res;
	try {
		res = await fetch(`${START_URL.replace(/\/generations$/, "")}/${encodeURIComponent(data.requestId)}`, {
			signal: AbortSignal.timeout(2e4),
			headers: { Authorization: `Bearer ${apiKey}` }
		});
	} catch (error) {
		console.error("xAI video poll failed", error);
		return fail("No se pudo consultar la toma.");
	}
	if (!res.ok) return fail(await apiError(res, "start"));
	let body;
	try {
		body = await res.json();
	} catch {
		return fail("No se pudo leer el estado de la toma.");
	}
	const status = statusOf(body);
	if (status === "failed" || status === "expired") return fail("No se pudo generar el baile. Prueba otra foto o dirección.");
	const url = videoUrlOf(body);
	if (status === "done" || url) {
		if (!url) return fail("La toma terminó sin video.");
		return {
			ok: true,
			status: "done",
			url
		};
	}
	return {
		ok: true,
		status: "pending"
	};
});
//#endregion
export { danceStudioReady_createServerFn_handler, extendDance_createServerFn_handler, pollDance_createServerFn_handler, startDance_createServerFn_handler };
