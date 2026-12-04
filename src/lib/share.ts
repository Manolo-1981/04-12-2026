export type ShareResult = {
  message: string;
  link?: string;
};

async function sharePayload(data: { title: string; text: string; url: string }): Promise<ShareResult> {
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share(data);
      return { message: "Listo. Se abrió compartir." };
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return { message: "Compartir cancelado." };
      }
    }
  }
  try {
    await navigator.clipboard.writeText(`${data.text}\n${data.url}`);
    return { message: "Enlace copiado. Pégalo donde quieras." };
  } catch {
    return {
      message: "Compartir no está disponible en esta vista. El enlace quedó aquí: mantenlo pulsado y copia.",
      link: data.url,
    };
  }
}

export function shareApp(): Promise<ShareResult> {
  const url = window.location.href;
  return sharePayload({
    title: "Baila Conmigo",
    text: "Estudio de baile: una o dos fotos, un ritmo y ¡a bailar!",
    url,
  });
}

export type SocialLink = {
  id: string;
  label: string;
  href: string;
};

export function socialLinks(videoUrl: string, danceName: string): SocialLink[] {
  const text = `${danceName} con Baila Conmigo`;
  const full = `${text}\n${videoUrl}`;
  return [
    {
      id: "whatsapp",
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(full)}`,
    },
    {
      id: "facebook",
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(videoUrl)}`,
    },
    {
      id: "x",
      label: "X",
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(videoUrl)}`,
    },
    {
      id: "telegram",
      label: "Telegram",
      href: `https://t.me/share/url?url=${encodeURIComponent(videoUrl)}&text=${encodeURIComponent(text)}`,
    },
  ];
}

export async function shareVideoFile(
  file: File,
  danceName: string,
): Promise<"shared" | "cancelled" | "unavailable"> {
  if (typeof navigator === "undefined" || !navigator.canShare?.({ files: [file] })) {
    return "unavailable";
  }
  try {
    await navigator.share({
      files: [file],
      title: `Baila Conmigo — ${danceName}`,
      text: `${danceName} con Baila Conmigo`,
    });
    return "shared";
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    return "unavailable";
  }
}