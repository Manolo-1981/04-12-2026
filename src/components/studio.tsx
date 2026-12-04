import { useEffect, useRef, useState, type RefObject } from "react";
import { Camera, Download, FolderOpen, ImagePlus, Pause, Play, Share2 } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  DANCES,
  DURATIONS,
  FRAMES,
  findDance,
  type DanceId,
  type DurationId,
  type FrameId,
} from "@/lib/dances";
import { danceStudioReady, extendDance, pollDance, startDance } from "@/lib/imagine-video";
import { photoToDataUrl } from "@/lib/photo";
import { clipDownloadHref, isMp4 } from "@/lib/clip-proxy";
import { shareApp, shareVideoFile, socialLinks, type ShareResult } from "@/lib/share";

const CAP = 8;
const CAP_KEY = "bailaconmigo.gens";
const CHOICE_KEY = "bailaconmigo.choices";
const TAKE_KEY = "bailaconmigo.take";

type Phase = "idle" | "starting" | "pending" | "slow" | "ready" | "error";

type Choices = {
  danceId: DanceId;
  durationId: DurationId;
  frameId: FrameId;
  direction: string;
};

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function rememberedTake(): string | null {
  const id = sessionStorage.getItem(TAKE_KEY) ?? "";
  return /^[a-zA-Z0-9_-]{8,80}$/.test(id) ? id : null;
}

function forgetTake() {
  sessionStorage.removeItem(TAKE_KEY);
}

function readChoices(): Choices {
  const fallback: Choices = {
    danceId: "salsa",
    durationId: "15",
    frameId: "9:16",
    direction: "",
  };
  try {
    const raw = sessionStorage.getItem(CHOICE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Choices>;
    const danceId = DANCES.some((dance) => dance.id === parsed.danceId)
      ? (parsed.danceId as DanceId)
      : fallback.danceId;
    const durationId = DURATIONS.some((item) => item.id === parsed.durationId)
      ? (parsed.durationId as DurationId)
      : fallback.durationId;
    const frameId = FRAMES.some((item) => item.id === parsed.frameId)
      ? (parsed.frameId as FrameId)
      : fallback.frameId;
    const direction = typeof parsed.direction === "string" ? parsed.direction.slice(0, 160) : "";
    return { danceId, durationId, frameId, direction };
  } catch {
    return fallback;
  }
}

export function Studio() {
  const [choices, setChoices] = useState<Choices>({
    danceId: "salsa",
    durationId: "15",
    frameId: "9:16",
    direction: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [partner, setPartner] = useState<File | null>(null);
  const [partnerPreview, setPartnerPreview] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [requestId, setRequestId] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [showNetworks, setShowNetworks] = useState(false);
  const [available, setAvailable] = useState(true);
  const [used, setUsed] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [sound, setSound] = useState(false);
  const filesRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const partnerFilesRef = useRef<HTMLInputElement>(null);
  const partnerCameraRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const takeRef = useRef(0);
  const previewRef = useRef<string | null>(null);
  const partnerPreviewRef = useRef<string | null>(null);

  useEffect(() => {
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
    danceStudioReady({ data: { ping: true } })
      .then((result) => {
        if (!gone) setAvailable(result.available);
      })
      .catch(() => {
        if (!gone) setAvailable(true);
      });
    return () => {
      gone = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    sessionStorage.setItem(CHOICE_KEY, JSON.stringify(choices));
  }, [choices, hydrated]);

  useEffect(() => {
    previewRef.current = preview;
  }, [preview]);

  useEffect(() => {
    partnerPreviewRef.current = partnerPreview;
  }, [partnerPreview]);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      if (partnerPreviewRef.current) URL.revokeObjectURL(partnerPreviewRef.current);
    };
  }, []);

  useEffect(() => {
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
          void tick();
        }, 5000);
      } catch {
        if (cancelled) return;
        attempts += 1;
        if (attempts < 36) {
          setMessage("Se cayó la red. Sigo esperando el baile…");
          timer = window.setTimeout(() => {
            void tick();
          }, 4000);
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
      void tick();
    };

    window.addEventListener("online", wake);

    timer = window.setTimeout(() => {
      void tick();
    }, 2800);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("online", wake);
    };
  }, [phase, requestId, videoUrl]);

  useEffect(() => {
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

  useEffect(() => {
    const video = videoRef.current;
    if (!videoUrl || !video) return;
    video.muted = !sound;
    video.loop = true;
    const play = video.play();
    if (play) play.catch(() => undefined);
    video.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [videoUrl, sound]);

  const dance = findDance(choices.danceId) ?? DANCES[0];
  const busy = phase === "starting" || phase === "pending";

  function pickInto(
    next: File | null,
    currentPreview: string | null,
    setCurrentFile: (file: File | null) => void,
    setCurrentPreview: (url: string | null) => void,
  ) {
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

  function pickFile(next: File | null) {
    pickInto(next, preview, setFile, setPreview);
  }

  function pickPartner(next: File | null) {
    pickInto(next, partnerPreview, setPartner, setPartnerPreview);
  }

  function clearPartner() {
    if (partnerPreview) URL.revokeObjectURL(partnerPreview);
    setPartner(null);
    setPartnerPreview(null);
  }

  function noteShare(result: ShareResult) {
    setMessage(result.message);
    setShareLink(result.link ?? null);
  }

  async function beginTake(
    run: () => Promise<{ ok: true; requestId: string } | { ok: false; error: string }>,
    waiting: string,
    keepVideo: boolean,
  ) {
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
      const imageDataUrl = await photoToDataUrl(lead, frame);
      const partnerDataUrl = duo ? await photoToDataUrl(duo, frame) : "";
      return startDance({
        data: {
          imageDataUrl,
          partnerDataUrl,
          danceId,
          durationId,
          aspect: frame,
          direction,
        },
      });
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
    await beginTake(
      () =>
        extendDance({
          data: { videoUrl: currentUrl, danceId, durationId, direction, pair },
        }),
      "Seguir está uniendo la continuación al video…",
      true,
    );
  }

  function detener() {
    takeRef.current += 1;
    setRequestId(null);
    forgetTake();
    setPhase(videoUrl ? "ready" : "idle");
    setMessage(
      videoUrl
        ? "Detenido. El video que ya tenías sigue aquí."
        : "Detenido. Si la toma ya había empezado, no se muestra aquí.",
    );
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
        setMessage(
          "No pude adjuntar el archivo. Las redes de abajo mandan el enlace. Para Instagram o TikTok, pulsa Guardar y súbelo.",
        );
        return;
      }
      const file = new File([bytes], "baila-conmigo.mp4", { type: "video/mp4" });
      const outcome = await shareVideoFile(file, dance.name);
      if (outcome === "shared") {
        setMessage("Listo. En el menú ya elegiste la red: ahí va el video.");
        return;
      }
      if (outcome === "cancelled") {
        setMessage("Cancelado. Puedes usar los botones de redes.");
        return;
      }
      setMessage(
        "Aquí no se abre el menú del teléfono. WhatsApp, Facebook, X y Telegram mandan el enlace. Instagram y TikTok no: pulsa Guardar y sube el mp4.",
      );
    } catch {
      setMessage("No pude adjuntar el video. Usa las redes de abajo, o Guardar y súbelo.");
    }
  }

  function onSave() {
    setMessage(
      "Eso abre solo el video, no la aplicación. Si el Mac pregunta si quieres guardar la app, cancela. En la pestaña del video: clic derecho y Descargar video. El mp4 queda en Descargas.",
    );
  }

  const goLabel = busy ? "Detener" : phase === "ready" ? "Otra toma" : "¡A BAILAR!";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 py-5">
      <Stage
        preview={preview}
        partnerPreview={partnerPreview}
        videoUrl={videoUrl}
        videoRef={videoRef}
        busy={busy}
        onBroken={() => setMessage("Esta toma ya no se puede ver. Genera otra.")}
        sound={sound}
        onSound={() => setSound((current) => !current)}
        onSeguir={() => {
          void seguir();
        }}
        onSave={() => {
          void onSave();
        }}
        onShareClip={() => {
          void onShareClip();
        }}
        shareLink={shareLink}
        networks={showNetworks && videoUrl ? socialLinks(videoUrl, dance.name) : []}
        note={videoUrl && !busy ? message : null}
        message={busy || phase === "slow" ? message : null}
        onBailar={() => {
          void bailar();
        }}
        goLabel={busy ? "Detener" : "¡A BAILAR!"}
        showGo={Boolean(preview) && !videoUrl}
      />

      <header className="mt-6 flex items-center justify-between gap-3">
        <p className="text-xs tracking-widest text-dust uppercase">Estudio de baile</p>
        <button
          type="button"
          onClick={() => {
            void onShareApp();
          }}
          className="inline-flex h-11 items-center gap-2 text-sm text-cream transition duration-150 active:scale-[0.96]"
        >
          <Share2 className="size-4" aria-hidden="true" />
          Compartir app
        </button>
      </header>

      <h1 className="font-display text-title mt-2 text-cream">Baila Conmigo</h1>
      <p className="mt-3 text-sm leading-relaxed text-dust">
        Una foto baila sola. Dos fotos bailan juntos, como la pareja. ¡A BAILAR! genera el video.
        Seguir alarga esa toma. Guardar lo baja al teléfono.
      </p>

      <section className="mt-7">
        <h2 className="text-xs tracking-widest text-dust uppercase">Personajes</h2>
        <p className="mt-2 text-xs leading-relaxed text-dust">
          Personaje 1 empieza el baile. Personaje 2 es la pareja: con las dos fotos salen juntos.
        </p>
        <PhotoSlot
          title={preview ? "Personaje 1 · cambiar" : "Personaje 1"}
          hint="Archivos o cámara. Es quien abre el baile."
          preview={preview}
          onFiles={() => filesRef.current?.click()}
          onCamera={() => cameraRef.current?.click()}
        />
        <PhotoSlot
          title={partnerPreview ? "Personaje 2 · cambiar" : "Personaje 2"}
          hint="Opcional. La pareja, otra foto de archivo."
          preview={partnerPreview}
          onFiles={() => partnerFilesRef.current?.click()}
          onCamera={() => partnerCameraRef.current?.click()}
          onClear={partnerPreview ? clearPartner : undefined}
        />
        <input
          ref={filesRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(event) => {
            pickFile(event.target.files?.[0] ?? null);
            event.target.value = "";
          }}
        />
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="user"
          className="sr-only"
          onChange={(event) => {
            pickFile(event.target.files?.[0] ?? null);
            event.target.value = "";
          }}
        />
        <input
          ref={partnerFilesRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(event) => {
            pickPartner(event.target.files?.[0] ?? null);
            event.target.value = "";
          }}
        />
        <input
          ref={partnerCameraRef}
          type="file"
          accept="image/*"
          capture="user"
          className="sr-only"
          onChange={(event) => {
            pickPartner(event.target.files?.[0] ?? null);
            event.target.value = "";
          }}
        />
      </section>

      <section className="mt-7">
        <h2 className="text-xs tracking-widest text-dust uppercase">Ritmo</h2>
        <p className="mt-2 text-xs leading-relaxed text-dust">
          Rock and roll se queda. Twist y Rock salvaje son nuevos, más sueltos.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {DANCES.map((item) => {
            const selected = item.id === choices.danceId;
            const fresh = "nuevo" in item && item.nuevo;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setChoices((current) => ({ ...current, danceId: item.id }))}
                className={cn(
                  "flex min-h-20 flex-col items-start justify-center rounded-card px-4 py-3 text-left transition duration-150 active:scale-[0.96]",
                  selected ? "bg-cream text-ink" : "bg-panel text-cream shadow-border",
                )}
              >
                <span className="flex w-full items-center justify-between gap-2">
                  <span className="text-base font-semibold">{item.name}</span>
                  {fresh ? (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] tracking-wide uppercase",
                        selected ? "bg-ink text-cream" : "bg-go text-on-go",
                      )}
                    >
                      Nuevo
                    </span>
                  ) : null}
                </span>
                <span className={cn("text-xs leading-snug", selected ? "text-ink/70" : "text-dust")}>
                  {item.place} · {item.feel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-4">
        <GoButton
          label={goLabel}
          busy={busy}
          onClick={() => {
            if (busy) detener();
            else void bailar();
          }}
        />
      </div>

      <section className="mt-6">
        <h2 className="text-xs tracking-widest text-dust uppercase">Duración</h2>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {DURATIONS.map((item) => {
            const selected = item.id === choices.durationId;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setChoices((current) => ({ ...current, durationId: item.id }))}
                className={cn(
                  "h-12 rounded-card text-sm font-medium transition duration-150 active:scale-[0.96]",
                  selected ? "bg-cream text-ink" : "bg-panel text-cream shadow-border",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-dust">El estudio llega hasta 15 segundos por toma.</p>
      </section>

      <section className="mt-6">
        <h2 className="text-xs tracking-widest text-dust uppercase">Formato</h2>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {FRAMES.map((item) => {
            const selected = item.id === choices.frameId;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setChoices((current) => ({ ...current, frameId: item.id }))}
                className={cn(
                  "h-12 rounded-card px-2 text-sm font-medium transition duration-150 active:scale-[0.96]",
                  selected ? "bg-cream text-ink" : "bg-panel text-cream shadow-border",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="text-xs tracking-widest text-dust uppercase">Dirección extra</h2>
        <input
          value={choices.direction}
          maxLength={160}
          placeholder="Ej: sonrisa, cámara lenta, luces de fiesta"
          onChange={(event) =>
            setChoices((current) => ({ ...current, direction: event.target.value }))
          }
          className="mt-3 h-12 w-full rounded-card bg-panel px-4 text-sm text-cream shadow-border outline-none placeholder:text-dust"
        />
      </section>

      <div aria-live="polite" className="mt-4 min-h-6 text-sm text-cream">
        {busy || videoUrl ? null : message}
      </div>

      {phase === "slow" ? (
        <button
          type="button"
          onClick={() => {
            setPhase("pending");
            setMessage("Seguimos en la pista…");
          }}
          className="h-12 rounded-full bg-panel text-sm text-cream shadow-border"
        >
          Seguir consultando
        </button>
      ) : null}

      <div className="mt-6 space-y-4 pb-8 text-sm leading-relaxed text-dust">
        <p>
          Una foto genera a esa persona bailando. Dos fotos generan a los dos juntos, con el ritmo
          y la música de la pista. Seguir suma la continuación al mismo video, para no unirlo a
          mano.
        </p>
        <p>Usa fotos tuyas, o de adultos que te dieron permiso.</p>
        <p>
          Guardar abre el video en otra pestaña. No guardes la aplicación: si el Mac lo pregunta,
          cancela. En esa pestaña, clic derecho y Descargar video. El mp4 queda en Descargas.
          Compartir abre WhatsApp, Facebook, X y Telegram.
        </p>
        {!available ? <p>La generación de video no está disponible en este momento.</p> : null}
      </div>
    </main>
  );
}

function Stage({
  preview,
  partnerPreview,
  videoUrl,
  videoRef,
  busy,
  message,
  note,
  shareLink,
  networks,
  showGo,
  goLabel,
  onBailar,
  onSeguir,
  onSave,
  onShareClip,
  onBroken,
  sound,
  onSound,
}: {
  preview: string | null;
  partnerPreview: string | null;
  videoUrl: string | null;
  videoRef: RefObject<HTMLVideoElement | null>;
  busy: boolean;
  message: string | null;
  note: string | null;
  shareLink: string | null;
  networks: { id: string; label: string; href: string }[];
  showGo: boolean;
  goLabel: string;
  onBailar: () => void;
  onSeguir: () => void;
  onSave: () => void;
  onShareClip: () => void;
  onBroken: () => void;
  sound: boolean;
  onSound: () => void;
}) {
  return (
    <section className="relative overflow-hidden rounded-stage shadow-border">
      <img src="/stage.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="stage-dim absolute inset-0" />
      <div className="relative flex min-h-[32rem] flex-col px-4 pt-8 pb-4">
        <div className="flex flex-1 flex-col items-center justify-center">
          {videoUrl ? (
            <div className="relative w-4/5">
              <video
                key={videoUrl}
                ref={videoRef}
                src={videoUrl}
                poster={preview ?? "/stage.jpg"}
                autoPlay
                muted={!sound}
                loop
                controls
                playsInline
                onError={onBroken}
                className="frame-media max-h-96 w-full rounded-2xl bg-stage object-contain"
              />
              <button
                type="button"
                onClick={onSound}
                className="absolute top-3 right-3 h-10 rounded-full bg-stage/80 px-3 text-xs font-medium text-cream shadow-border"
              >
                {sound ? "Silencio" : "Sonido"}
              </button>
            </div>
          ) : preview && partnerPreview ? (
            <div className="flex w-4/5 max-w-sm gap-2">
              <img
                src={preview}
                alt="Personaje 1"
                className={cn("frame-media h-64 w-1/2 rounded-2xl object-cover", busy && "opacity-80")}
              />
              <img
                src={partnerPreview}
                alt="Personaje 2"
                className={cn("frame-media h-64 w-1/2 rounded-2xl object-cover", busy && "opacity-80")}
              />
            </div>
          ) : preview ? (
            <img
              src={preview}
              alt="Foto de quien va a bailar"
              className={cn(
                "frame-media max-h-96 w-4/5 rounded-2xl object-cover",
                busy && "opacity-80",
              )}
            />
          ) : (
            <div className="stage-copy flex max-w-xs flex-col items-center text-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-stage/55 text-cream shadow-border">
                <ImagePlus className="size-7" aria-hidden="true" />
              </span>
              <p className="font-display mt-5 text-3xl text-cream">Elige las fotos</p>
              <p className="mt-2 text-sm leading-relaxed text-cream/85">
                Una persona, o dos para que bailen juntos.
              </p>
            </div>
          )}
        </div>

        {busy ? (
          <div className="stage-copy mt-4">
            <p className="text-center text-sm text-cream">{message ?? "Está entrando a la pista…"}</p>
            <div className="bar-track mx-auto mt-3 h-1 w-40 rounded-full">
              <div className="bar-slide rounded-full" />
            </div>
          </div>
        ) : null}

        {showGo ? (
          <div className="mt-4">
            <GoButton label={goLabel} busy={busy} onClick={onBailar} />
          </div>
        ) : null}

        {videoUrl ? (
          <div className="mt-3">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={onSeguir}
                className="inline-flex h-12 items-center justify-center gap-1 rounded-full bg-go text-sm font-semibold text-on-go disabled:opacity-60"
              >
                <Play className="size-4" aria-hidden="true" />
                Seguir
              </button>
              <a
                href={videoUrl}
                target="_blank"
                rel="noopener"
                onClick={onSave}
                className="inline-flex h-12 items-center justify-center gap-1 rounded-full bg-stage/80 text-sm text-cream shadow-border"
              >
                <Download className="size-4" aria-hidden="true" />
                Guardar
              </a>
              <button
                type="button"
                disabled={busy}
                onClick={onShareClip}
                className="inline-flex h-12 items-center justify-center gap-1 rounded-full bg-stage/80 text-sm text-cream shadow-border disabled:opacity-60"
              >
                <Share2 className="size-4" aria-hidden="true" />
                Compartir
              </button>
            </div>
            <p className="mt-2 text-center text-xs leading-relaxed text-cream/80">
              Seguir une la continuación. Compartir abre las redes.
            </p>
            {networks.length > 0 ? (
              <div className="mt-2 grid grid-cols-2 gap-2">
                {networks.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex h-11 items-center justify-center rounded-full bg-stage/80 text-sm text-cream shadow-border"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            ) : null}
            {note ? <p className="mt-1 text-center text-xs leading-relaxed text-cream">{note}</p> : null}
            {shareLink && shareLink !== videoUrl ? (
              <p className="mt-2 break-all rounded-card bg-stage/80 px-3 py-2 text-xs text-cream">
                {shareLink}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function PhotoSlot({
  title,
  hint,
  preview,
  onFiles,
  onCamera,
  onClear,
}: {
  title: string;
  hint: string;
  preview: string | null;
  onFiles: () => void;
  onCamera: () => void;
  onClear?: () => void;
}) {
  return (
    <div className="mt-3 rounded-card bg-panel p-3 shadow-border">
      <div className="flex items-center gap-3">
        {preview ? (
          <img src={preview} alt="" className="frame-media size-14 rounded-lg object-cover" />
        ) : (
          <span className="flex size-14 items-center justify-center rounded-lg bg-stage text-dust">
            <FolderOpen className="size-5" aria-hidden="true" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-cream">{title}</span>
          <span className="mt-0.5 block text-xs leading-snug text-dust">{hint}</span>
        </span>
        {onClear ? (
          <button type="button" onClick={onClear} className="text-xs text-dust">
            Quitar
          </button>
        ) : null}
      </div>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={onFiles}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-stage text-sm text-cream"
        >
          <FolderOpen className="size-4" aria-hidden="true" />
          Archivos
        </button>
        <button
          type="button"
          onClick={onCamera}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-stage text-sm text-cream"
        >
          <Camera className="size-4" aria-hidden="true" />
          Cámara
        </button>
      </div>
    </div>
  );
}

function GoButton({
  label,
  busy,
  onClick,
}: {
  label: string;
  busy: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-go text-base font-semibold text-on-go transition duration-150 ease-out active:scale-[0.96]"
    >
      {busy ? (
        <Pause className="size-5" aria-hidden="true" />
      ) : (
        <Play className="ml-0.5 size-5" fill="currentColor" aria-hidden="true" />
      )}
      {label}
    </button>
  );
}
