import { i as __toESM } from "../_runtime.mjs";
import { b as require_jsx_runtime, q as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { a as clipDownloadHref, c as findDance, d as isMp4, n as DURATIONS, r as FRAMES, t as DANCES } from "./dances-CHvT6VS_.mjs";
import { a as ImagePlus, c as Camera, i as Pause, n as Share2, o as FolderOpen, r as Play, s as Download } from "../_libs/lucide-react.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CvntlIaU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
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
var danceStudioReady = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("69dc3bcd263a61c56cd02f71d201931c76a4d787788c17a77a056ea3122d830e"));
var startDance = createServerFn({ method: "POST" }).validator((input) => readStart(input)).handler(createSsrRpc("c87909ba3f574fbe07138030f43aa2727536b45ef230238fef083e788d629201"));
var extendDance = createServerFn({ method: "POST" }).validator((input) => {
	const o = input && typeof input === "object" ? input : {};
	return {
		videoUrl: typeof o.videoUrl === "string" ? o.videoUrl : "",
		danceId: typeof o.danceId === "string" ? o.danceId : "",
		durationId: typeof o.durationId === "string" ? o.durationId : "",
		direction: typeof o.direction === "string" ? o.direction : "",
		pair: o.pair === true
	};
}).handler(createSsrRpc("390a2e05025684aa4ae5a57f106af298b797e06a66587db799c7f59b156ccf29"));
var pollDance = createServerFn({ method: "POST" }).validator((input) => {
	const o = input && typeof input === "object" ? input : {};
	return { requestId: typeof o.requestId === "string" ? o.requestId : "" };
}).handler(createSsrRpc("d049d16809d0f8efb7ab7c593a12629e68239926a0ecfa79ce8ac45002c70cbe"));
var SIZES = {
	"9:16": {
		w: 720,
		h: 1280
	},
	"1:1": {
		w: 960,
		h: 960
	},
	"16:9": {
		w: 1280,
		h: 720
	}
};
function loadImage(file) {
	return new Promise((resolve, reject) => {
		const url = URL.createObjectURL(file);
		const image = new Image();
		image.onload = () => {
			URL.revokeObjectURL(url);
			resolve(image);
		};
		image.onerror = () => {
			URL.revokeObjectURL(url);
			reject(/* @__PURE__ */ new Error("No se pudo leer esa foto. Prueba con JPG o PNG."));
		};
		image.src = url;
	});
}
async function photoToDataUrl(file, frame) {
	const image = await loadImage(file);
	const { w, h } = SIZES[frame];
	const canvas = document.createElement("canvas");
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("No se pudo preparar la foto.");
	ctx.fillStyle = "#090909";
	ctx.fillRect(0, 0, w, h);
	const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
	const dw = image.naturalWidth * scale;
	const dh = image.naturalHeight * scale;
	ctx.drawImage(image, (w - dw) / 2, (h - dh) / 2, dw, dh);
	return canvas.toDataURL("image/jpeg", .84);
}
async function sharePayload(data) {
	if (typeof navigator !== "undefined" && typeof navigator.share === "function") try {
		await navigator.share(data);
		return { message: "Listo. Se abrió compartir." };
	} catch (error) {
		if (error instanceof DOMException && error.name === "AbortError") return { message: "Compartir cancelado." };
	}
	try {
		await navigator.clipboard.writeText(`${data.text}\n${data.url}`);
		return { message: "Enlace copiado. Pégalo donde quieras." };
	} catch {
		return {
			message: "Compartir no está disponible en esta vista. El enlace quedó aquí: mantenlo pulsado y copia.",
			link: data.url
		};
	}
}
function shareApp() {
	const url = window.location.href;
	return sharePayload({
		title: "Baila Conmigo",
		text: "Estudio de baile: una o dos fotos, un ritmo y ¡a bailar!",
		url
	});
}
function socialLinks(videoUrl, danceName) {
	const text = `${danceName} con Baila Conmigo`;
	const full = `${text}\n${videoUrl}`;
	return [
		{
			id: "whatsapp",
			label: "WhatsApp",
			href: `https://wa.me/?text=${encodeURIComponent(full)}`
		},
		{
			id: "facebook",
			label: "Facebook",
			href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(videoUrl)}`
		},
		{
			id: "x",
			label: "X",
			href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(videoUrl)}`
		},
		{
			id: "telegram",
			label: "Telegram",
			href: `https://t.me/share/url?url=${encodeURIComponent(videoUrl)}&text=${encodeURIComponent(text)}`
		}
	];
}
async function shareVideoFile(file, danceName) {
	if (typeof navigator === "undefined" || !navigator.canShare?.({ files: [file] })) return "unavailable";
	try {
		await navigator.share({
			files: [file],
			title: `Baila Conmigo — ${danceName}`,
			text: `${danceName} con Baila Conmigo`
		});
		return "shared";
	} catch (error) {
		if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
		return "unavailable";
	}
}
var CAP = 8;
var CAP_KEY = "bailaconmigo.gens";
var CHOICE_KEY = "bailaconmigo.choices";
var TAKE_KEY = "bailaconmigo.take";
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function rememberedTake() {
	const id = sessionStorage.getItem(TAKE_KEY) ?? "";
	return /^[a-zA-Z0-9_-]{8,80}$/.test(id) ? id : null;
}
function forgetTake() {
	sessionStorage.removeItem(TAKE_KEY);
}
function readChoices() {
	const fallback = {
		danceId: "salsa",
		durationId: "15",
		frameId: "9:16",
		direction: ""
	};
	try {
		const raw = sessionStorage.getItem(CHOICE_KEY);
		if (!raw) return fallback;
		const parsed = JSON.parse(raw);
		return {
			danceId: DANCES.some((dance) => dance.id === parsed.danceId) ? parsed.danceId : fallback.danceId,
			durationId: DURATIONS.some((item) => item.id === parsed.durationId) ? parsed.durationId : fallback.durationId,
			frameId: FRAMES.some((item) => item.id === parsed.frameId) ? parsed.frameId : fallback.frameId,
			direction: typeof parsed.direction === "string" ? parsed.direction.slice(0, 160) : ""
		};
	} catch {
		return fallback;
	}
}
function Studio() {
	const [choices, setChoices] = (0, import_react.useState)({
		danceId: "salsa",
		durationId: "15",
		frameId: "9:16",
		direction: ""
	});
	const [file, setFile] = (0, import_react.useState)(null);
	const [preview, setPreview] = (0, import_react.useState)(null);
	const [partner, setPartner] = (0, import_react.useState)(null);
	const [partnerPreview, setPartnerPreview] = (0, import_react.useState)(null);
	const [phase, setPhase] = (0, import_react.useState)("idle");
	const [requestId, setRequestId] = (0, import_react.useState)(null);
	const [videoUrl, setVideoUrl] = (0, import_react.useState)(null);
	const [message, setMessage] = (0, import_react.useState)(null);
	const [shareLink, setShareLink] = (0, import_react.useState)(null);
	const [showNetworks, setShowNetworks] = (0, import_react.useState)(false);
	const [available, setAvailable] = (0, import_react.useState)(true);
	const [used, setUsed] = (0, import_react.useState)(0);
	const [hydrated, setHydrated] = (0, import_react.useState)(false);
	const [sound, setSound] = (0, import_react.useState)(false);
	const filesRef = (0, import_react.useRef)(null);
	const cameraRef = (0, import_react.useRef)(null);
	const partnerFilesRef = (0, import_react.useRef)(null);
	const partnerCameraRef = (0, import_react.useRef)(null);
	const videoRef = (0, import_react.useRef)(null);
	const takeRef = (0, import_react.useRef)(0);
	const previewRef = (0, import_react.useRef)(null);
	const partnerPreviewRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		setChoices(readChoices());
		const stored = Number(sessionStorage.getItem(CAP_KEY) ?? "0");
		if (Number.isFinite(stored) && stored > 0) setUsed(stored);
		setHydrated(true);
		const pending = rememberedTake();
		if (pending) {
			setRequestId(pending);
			setPhase("pending");
			setMessage("Se cayó la red. Retomé la toma que ya estaba en la pista…");
		}
		let gone = false;
		danceStudioReady({ data: { ping: true } }).then((result) => {
			if (!gone) setAvailable(result.available);
		}).catch(() => {
			if (!gone) setAvailable(true);
		});
		return () => {
			gone = true;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!hydrated) return;
		sessionStorage.setItem(CHOICE_KEY, JSON.stringify(choices));
	}, [choices, hydrated]);
	(0, import_react.useEffect)(() => {
		previewRef.current = preview;
	}, [preview]);
	(0, import_react.useEffect)(() => {
		partnerPreviewRef.current = partnerPreview;
	}, [partnerPreview]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (previewRef.current) URL.revokeObjectURL(previewRef.current);
			if (partnerPreviewRef.current) URL.revokeObjectURL(partnerPreviewRef.current);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (phase !== "pending" || !requestId) return;
		let cancelled = false;
		let attempts = 0;
		let timer = 0;
		let inflight = false;
		const tick = async () => {
			if (cancelled || inflight) return;
			inflight = true;
			try {
				const result = await pollDance({ data: { requestId } });
				if (cancelled) return;
				attempts += 1;
				if (!result.ok) {
					forgetTake();
					setPhase(videoUrl ? "ready" : "error");
					setMessage(result.error);
					return;
				}
				if (result.status === "done") {
					forgetTake();
					setVideoUrl(result.url);
					setPhase("ready");
					setMessage("Video listo y ya está bailando. Si no se oye, pulsa Sonido.");
					return;
				}
				if (attempts >= 36) {
					setPhase("slow");
					setMessage("Sigue en la pista. Pulsa Seguir consultando para no perder la toma.");
					return;
				}
				timer = window.setTimeout(() => {
					tick();
				}, 5e3);
			} catch {
				if (cancelled) return;
				attempts += 1;
				if (attempts < 36) {
					setMessage("Se cayó la red. Sigo esperando el baile…");
					timer = window.setTimeout(() => {
						tick();
					}, 4e3);
					return;
				}
				setPhase("slow");
				setMessage("Se cayó la red. La toma sigue. Pulsa Seguir consultando.");
			} finally {
				inflight = false;
			}
		};
		const wake = () => {
			if (cancelled || inflight) return;
			window.clearTimeout(timer);
			setMessage("Cambió la red. Sigo esperando el baile…");
			tick();
		};
		window.addEventListener("online", wake);
		timer = window.setTimeout(() => {
			tick();
		}, 2800);
		return () => {
			cancelled = true;
			window.clearTimeout(timer);
			window.removeEventListener("online", wake);
		};
	}, [
		phase,
		requestId,
		videoUrl
	]);
	(0, import_react.useEffect)(() => {
		if (phase !== "slow" && phase !== "error") return;
		const onOnline = () => {
			const id = rememberedTake();
			if (!id) return;
			setRequestId(id);
			setMessage("Volvió la red. Sigo con el baile…");
			setPhase("pending");
		};
		window.addEventListener("online", onOnline);
		return () => window.removeEventListener("online", onOnline);
	}, [phase]);
	(0, import_react.useEffect)(() => {
		const video = videoRef.current;
		if (!videoUrl || !video) return;
		video.muted = !sound;
		video.loop = true;
		const play = video.play();
		if (play) play.catch(() => void 0);
		video.scrollIntoView({
			block: "center",
			behavior: "smooth"
		});
	}, [videoUrl, sound]);
	const dance = findDance(choices.danceId) ?? DANCES[0];
	const busy = phase === "starting" || phase === "pending";
	function pickInto(next, currentPreview, setCurrentFile, setCurrentPreview) {
		if (!next) return;
		if (!next.type.startsWith("image/")) {
			setMessage("Elige una imagen de la galería o de la cámara.");
			return;
		}
		if (currentPreview) URL.revokeObjectURL(currentPreview);
		setCurrentFile(next);
		setCurrentPreview(URL.createObjectURL(next));
		setVideoUrl(null);
		setRequestId(null);
		forgetTake();
		setShareLink(null);
		setShowNetworks(false);
		setPhase("idle");
		setMessage(null);
	}
	function pickFile(next) {
		pickInto(next, preview, setFile, setPreview);
	}
	function pickPartner(next) {
		pickInto(next, partnerPreview, setPartner, setPartnerPreview);
	}
	function clearPartner() {
		if (partnerPreview) URL.revokeObjectURL(partnerPreview);
		setPartner(null);
		setPartnerPreview(null);
	}
	function noteShare(result) {
		setMessage(result.message);
		setShareLink(result.link ?? null);
	}
	async function beginTake(run, waiting, keepVideo) {
		if (!available) {
			setMessage("La generación no está disponible en este momento.");
			return;
		}
		if (used >= CAP) {
			setMessage(`En esta visita ya se hicieron ${CAP} tomas. Guarda la última o vuelve más tarde.`);
			return;
		}
		setPhase("starting");
		setShareLink(null);
		if (!keepVideo) setVideoUrl(null);
		setMessage(waiting);
		const take = ++takeRef.current;
		try {
			const result = await run();
			if (take !== takeRef.current) return;
			if (!result.ok) {
				setPhase(keepVideo ? "ready" : "error");
				setMessage(result.error);
				return;
			}
			const next = used + 1;
			setUsed(next);
			sessionStorage.setItem(CAP_KEY, String(next));
			sessionStorage.setItem(TAKE_KEY, result.requestId);
			setRequestId(result.requestId);
			setPhase("pending");
			setMessage(waiting);
		} catch {
			if (take !== takeRef.current) return;
			setPhase(keepVideo ? "ready" : "error");
			setMessage("Se cayó la red. La foto sigue. Pulsa ¡A BAILAR! otra vez.");
		}
	}
	async function bailar() {
		if (busy) {
			detener();
			return;
		}
		if (!file) {
			setMessage("Primero elige la foto del personaje 1. Esa figura es quien va a bailar.");
			return;
		}
		const frame = choices.frameId;
		const danceId = choices.danceId;
		const durationId = choices.durationId;
		const direction = choices.direction;
		const lead = file;
		const duo = partner;
		await beginTake(async () => {
			return startDance({ data: {
				imageDataUrl: await photoToDataUrl(lead, frame),
				partnerDataUrl: duo ? await photoToDataUrl(duo, frame) : "",
				danceId,
				durationId,
				aspect: frame,
				direction
			} });
		}, duo ? "Los dos entran a la pista…" : "Está entrando a la pista…", false);
	}
	async function seguir() {
		if (!videoUrl || busy) {
			setMessage(videoUrl ? "Espera a que termine esta toma." : "Primero genera un video. Seguir lo alarga.");
			return;
		}
		const currentUrl = videoUrl;
		const danceId = choices.danceId;
		const durationId = choices.durationId;
		const direction = choices.direction;
		const pair = Boolean(partner);
		await beginTake(() => extendDance({ data: {
			videoUrl: currentUrl,
			danceId,
			durationId,
			direction,
			pair
		} }), "Seguir está uniendo la continuación al video…", true);
	}
	function detener() {
		takeRef.current += 1;
		setRequestId(null);
		forgetTake();
		setPhase(videoUrl ? "ready" : "idle");
		setMessage(videoUrl ? "Detenido. El video que ya tenías sigue aquí." : "Detenido. Si la toma ya había empezado, no se muestra aquí.");
	}
	async function onShareApp() {
		setMessage("Abriendo compartir…");
		noteShare(await shareApp());
	}
	async function onShareClip() {
		if (!videoUrl) {
			setMessage("Todavía no hay video para compartir.");
			return;
		}
		setShowNetworks(true);
		setMessage("Elige WhatsApp, Facebook, X o Telegram. Si se abre el menú del teléfono, ahí también están Instagram y TikTok.");
		try {
			const response = await fetch(clipDownloadHref(videoUrl));
			if (!response.ok) throw new Error(String(response.status));
			const bytes = new Uint8Array(await response.arrayBuffer());
			if (!isMp4(bytes)) {
				setMessage("No pude adjuntar el archivo. Las redes de abajo mandan el enlace. Para Instagram o TikTok, pulsa Guardar y súbelo.");
				return;
			}
			const outcome = await shareVideoFile(new File([bytes], "baila-conmigo.mp4", { type: "video/mp4" }), dance.name);
			if (outcome === "shared") {
				setMessage("Listo. En el menú ya elegiste la red: ahí va el video.");
				return;
			}
			if (outcome === "cancelled") {
				setMessage("Cancelado. Puedes usar los botones de redes.");
				return;
			}
			setMessage("Aquí no se abre el menú del teléfono. WhatsApp, Facebook, X y Telegram mandan el enlace. Instagram y TikTok no: pulsa Guardar y sube el mp4.");
		} catch {
			setMessage("No pude adjuntar el video. Usa las redes de abajo, o Guardar y súbelo.");
		}
	}
	function onSave() {
		setMessage("Eso abre solo el video, no la aplicación. Si el Mac pregunta si quieres guardar la app, cancela. En la pestaña del video: clic derecho y Descargar video. El mp4 queda en Descargas.");
	}
	const goLabel = busy ? "Detener" : phase === "ready" ? "Otra toma" : "¡A BAILAR!";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 py-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stage, {
				preview,
				partnerPreview,
				videoUrl,
				videoRef,
				busy,
				onBroken: () => setMessage("Esta toma ya no se puede ver. Genera otra."),
				sound,
				onSound: () => setSound((current) => !current),
				onSeguir: () => {
					seguir();
				},
				onSave: () => {
					onSave();
				},
				onShareClip: () => {
					onShareClip();
				},
				shareLink,
				networks: showNetworks && videoUrl ? socialLinks(videoUrl, dance.name) : [],
				note: videoUrl && !busy ? message : null,
				message: busy || phase === "slow" ? message : null,
				onBailar: () => {
					bailar();
				},
				goLabel: busy ? "Detener" : "¡A BAILAR!",
				showGo: Boolean(preview) && !videoUrl
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mt-6 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-widest text-dust uppercase",
					children: "Estudio de baile"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						onShareApp();
					},
					className: "inline-flex h-11 items-center gap-2 text-sm text-cream transition duration-150 active:scale-[0.96]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, {
						className: "size-4",
						"aria-hidden": "true"
					}), "Compartir app"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-title mt-2 text-cream",
				children: "Baila Conmigo"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm leading-relaxed text-dust",
				children: "Una foto baila sola. Dos fotos bailan juntos, como la pareja. ¡A BAILAR! genera el video. Seguir alarga esa toma. Guardar lo baja al teléfono."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-7",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xs tracking-widest text-dust uppercase",
						children: "Personajes"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs leading-relaxed text-dust",
						children: "Personaje 1 empieza el baile. Personaje 2 es la pareja: con las dos fotos salen juntos."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoSlot, {
						title: preview ? "Personaje 1 · cambiar" : "Personaje 1",
						hint: "Archivos o cámara. Es quien abre el baile.",
						preview,
						onFiles: () => filesRef.current?.click(),
						onCamera: () => cameraRef.current?.click()
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoSlot, {
						title: partnerPreview ? "Personaje 2 · cambiar" : "Personaje 2",
						hint: "Opcional. La pareja, otra foto de archivo.",
						preview: partnerPreview,
						onFiles: () => partnerFilesRef.current?.click(),
						onCamera: () => partnerCameraRef.current?.click(),
						onClear: partnerPreview ? clearPartner : void 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: filesRef,
						type: "file",
						accept: "image/*",
						className: "sr-only",
						onChange: (event) => {
							pickFile(event.target.files?.[0] ?? null);
							event.target.value = "";
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: cameraRef,
						type: "file",
						accept: "image/*",
						capture: "user",
						className: "sr-only",
						onChange: (event) => {
							pickFile(event.target.files?.[0] ?? null);
							event.target.value = "";
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: partnerFilesRef,
						type: "file",
						accept: "image/*",
						className: "sr-only",
						onChange: (event) => {
							pickPartner(event.target.files?.[0] ?? null);
							event.target.value = "";
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: partnerCameraRef,
						type: "file",
						accept: "image/*",
						capture: "user",
						className: "sr-only",
						onChange: (event) => {
							pickPartner(event.target.files?.[0] ?? null);
							event.target.value = "";
						}
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-7",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xs tracking-widest text-dust uppercase",
						children: "Ritmo"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs leading-relaxed text-dust",
						children: "Rock and roll se queda. Twist y Rock salvaje son nuevos, más sueltos."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 grid grid-cols-2 gap-2.5",
						children: DANCES.map((item) => {
							const selected = item.id === choices.danceId;
							const fresh = "nuevo" in item && item.nuevo;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-pressed": selected,
								onClick: () => setChoices((current) => ({
									...current,
									danceId: item.id
								})),
								className: cn("flex min-h-20 flex-col items-start justify-center rounded-card px-4 py-3 text-left transition duration-150 active:scale-[0.96]", selected ? "bg-cream text-ink" : "bg-panel text-cream shadow-border"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex w-full items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-base font-semibold",
										children: item.name
									}), fresh ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("rounded-full px-2 py-0.5 text-[10px] tracking-wide uppercase", selected ? "bg-ink text-cream" : "bg-go text-on-go"),
										children: "Nuevo"
									}) : null]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: cn("text-xs leading-snug", selected ? "text-ink/70" : "text-dust"),
									children: [
										item.place,
										" · ",
										item.feel
									]
								})]
							}, item.id);
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoButton, {
					label: goLabel,
					busy,
					onClick: () => {
						if (busy) detener();
						else bailar();
					}
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xs tracking-widest text-dust uppercase",
						children: "Duración"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 grid grid-cols-2 gap-2.5",
						children: DURATIONS.map((item) => {
							const selected = item.id === choices.durationId;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-pressed": selected,
								onClick: () => setChoices((current) => ({
									...current,
									durationId: item.id
								})),
								className: cn("h-12 rounded-card text-sm font-medium transition duration-150 active:scale-[0.96]", selected ? "bg-cream text-ink" : "bg-panel text-cream shadow-border"),
								children: item.label
							}, item.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs text-dust",
						children: "El estudio llega hasta 15 segundos por toma."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xs tracking-widest text-dust uppercase",
					children: "Formato"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 grid grid-cols-3 gap-2",
					children: FRAMES.map((item) => {
						const selected = item.id === choices.frameId;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": selected,
							onClick: () => setChoices((current) => ({
								...current,
								frameId: item.id
							})),
							className: cn("h-12 rounded-card px-2 text-sm font-medium transition duration-150 active:scale-[0.96]", selected ? "bg-cream text-ink" : "bg-panel text-cream shadow-border"),
							children: item.label
						}, item.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xs tracking-widest text-dust uppercase",
					children: "Dirección extra"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: choices.direction,
					maxLength: 160,
					placeholder: "Ej: sonrisa, cámara lenta, luces de fiesta",
					onChange: (event) => setChoices((current) => ({
						...current,
						direction: event.target.value
					})),
					className: "mt-3 h-12 w-full rounded-card bg-panel px-4 text-sm text-cream shadow-border outline-none placeholder:text-dust"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-live": "polite",
				className: "mt-4 min-h-6 text-sm text-cream",
				children: busy || videoUrl ? null : message
			}),
			phase === "slow" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => {
					setPhase("pending");
					setMessage("Seguimos en la pista…");
				},
				className: "h-12 rounded-full bg-panel text-sm text-cream shadow-border",
				children: "Seguir consultando"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 space-y-4 pb-8 text-sm leading-relaxed text-dust",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Una foto genera a esa persona bailando. Dos fotos generan a los dos juntos, con el ritmo y la música de la pista. Seguir suma la continuación al mismo video, para no unirlo a mano." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Usa fotos tuyas, o de adultos que te dieron permiso." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Guardar abre el video en otra pestaña. No guardes la aplicación: si el Mac lo pregunta, cancela. En esa pestaña, clic derecho y Descargar video. El mp4 queda en Descargas. Compartir abre WhatsApp, Facebook, X y Telegram." }),
					!available ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "La generación de video no está disponible en este momento." }) : null
				]
			})
		]
	});
}
function Stage({ preview, partnerPreview, videoUrl, videoRef, busy, message, note, shareLink, networks, showGo, goLabel, onBailar, onSeguir, onSave, onShareClip, onBroken, sound, onSound }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "relative overflow-hidden rounded-stage shadow-border",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: "/stage.jpg",
				alt: "",
				className: "absolute inset-0 h-full w-full object-cover"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "stage-dim absolute inset-0" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex min-h-[32rem] flex-col px-4 pt-8 pb-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-1 flex-col items-center justify-center",
						children: videoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative w-4/5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
								ref: videoRef,
								src: videoUrl,
								poster: preview ?? "/stage.jpg",
								autoPlay: true,
								muted: !sound,
								loop: true,
								controls: true,
								playsInline: true,
								onError: onBroken,
								className: "frame-media max-h-96 w-full rounded-2xl bg-stage object-contain"
							}, videoUrl), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onSound,
								className: "absolute top-3 right-3 h-10 rounded-full bg-stage/80 px-3 text-xs font-medium text-cream shadow-border",
								children: sound ? "Silencio" : "Sonido"
							})]
						}) : preview && partnerPreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex w-4/5 max-w-sm gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: preview,
								alt: "Personaje 1",
								className: cn("frame-media h-64 w-1/2 rounded-2xl object-cover", busy && "opacity-80")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: partnerPreview,
								alt: "Personaje 2",
								className: cn("frame-media h-64 w-1/2 rounded-2xl object-cover", busy && "opacity-80")
							})]
						}) : preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: preview,
							alt: "Foto de quien va a bailar",
							className: cn("frame-media max-h-96 w-4/5 rounded-2xl object-cover", busy && "opacity-80")
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "stage-copy flex max-w-xs flex-col items-center text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex size-16 items-center justify-center rounded-full bg-stage/55 text-cream shadow-border",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, {
										className: "size-7",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-display mt-5 text-3xl text-cream",
									children: "Elige las fotos"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm leading-relaxed text-cream/85",
									children: "Una persona, o dos para que bailen juntos."
								})
							]
						})
					}),
					busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "stage-copy mt-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-center text-sm text-cream",
							children: message ?? "Está entrando a la pista…"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "bar-track mx-auto mt-3 h-1 w-40 rounded-full",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "bar-slide rounded-full" })
						})]
					}) : null,
					showGo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoButton, {
							label: goLabel,
							busy,
							onClick: onBailar
						})
					}) : null,
					videoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: busy,
										onClick: onSeguir,
										className: "inline-flex h-12 items-center justify-center gap-1 rounded-full bg-go text-sm font-semibold text-on-go disabled:opacity-60",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
											className: "size-4",
											"aria-hidden": "true"
										}), "Seguir"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: videoUrl,
										target: "_blank",
										rel: "noopener",
										onClick: onSave,
										className: "inline-flex h-12 items-center justify-center gap-1 rounded-full bg-stage/80 text-sm text-cream shadow-border",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
											className: "size-4",
											"aria-hidden": "true"
										}), "Guardar"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: busy,
										onClick: onShareClip,
										className: "inline-flex h-12 items-center justify-center gap-1 rounded-full bg-stage/80 text-sm text-cream shadow-border disabled:opacity-60",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, {
											className: "size-4",
											"aria-hidden": "true"
										}), "Compartir"]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-center text-xs leading-relaxed text-cream/80",
								children: "Seguir une la continuación. Compartir abre las redes."
							}),
							networks.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 grid grid-cols-2 gap-2",
								children: networks.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: item.href,
									target: "_blank",
									rel: "noopener",
									className: "inline-flex h-11 items-center justify-center rounded-full bg-stage/80 text-sm text-cream shadow-border",
									children: item.label
								}, item.id))
							}) : null,
							note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-center text-xs leading-relaxed text-cream",
								children: note
							}) : null,
							shareLink && shareLink !== videoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 break-all rounded-card bg-stage/80 px-3 py-2 text-xs text-cream",
								children: shareLink
							}) : null
						]
					}) : null
				]
			})
		]
	});
}
function PhotoSlot({ title, hint, preview, onFiles, onCamera, onClear }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 rounded-card bg-panel p-3 shadow-border",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3",
			children: [
				preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: preview,
					alt: "",
					className: "frame-media size-14 rounded-lg object-cover"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "flex size-14 items-center justify-center rounded-lg bg-stage text-dust",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {
						className: "size-5",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-sm font-medium text-cream",
						children: title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-0.5 block text-xs leading-snug text-dust",
						children: hint
					})]
				}),
				onClear ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClear,
					className: "text-xs text-dust",
					children: "Quitar"
				}) : null
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 flex gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onFiles,
				className: "inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-stage text-sm text-cream",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {
					className: "size-4",
					"aria-hidden": "true"
				}), "Archivos"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onCamera,
				className: "inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-stage text-sm text-cream",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {
					className: "size-4",
					"aria-hidden": "true"
				}), "Cámara"]
			})]
		})]
	});
}
function GoButton({ label, busy, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick,
		className: "inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-go text-base font-semibold text-on-go transition duration-150 ease-out active:scale-[0.96]",
		children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {
			className: "size-5",
			"aria-hidden": "true"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
			className: "ml-0.5 size-5",
			fill: "currentColor",
			"aria-hidden": "true"
		}), label]
	});
}
var SplitComponent = Studio;
//#endregion
export { SplitComponent as component };
