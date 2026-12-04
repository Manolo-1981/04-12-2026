export const DANCES = [
  {
    id: "salsa",
    name: "Salsa",
    place: "Caribe",
    feel: "Rápido, brillante",
    move: "Cuban salsa with real footwork: forward step, side step, a cross-body lead and a turn. Hips mark the paso. Arms frame the turn.",
    music: "salsa with clave, congas and piano montuno",
  },
  {
    id: "bachata",
    name: "Bachata",
    place: "Dominicana",
    feel: "Suave, romántico",
    move: "Dominican bachata: side-together-side-tap, a soft hip sway and one gentle turn. Romantic but polite, fully clothed as in the photo.",
    music: "romantic bachata guitar, bongo and guira, instrumental only",
  },
  {
    id: "cumbia",
    name: "Cumbia",
    place: "Latam",
    feel: "Alegre, saltado",
    move: "Cumbia with small skipping steps, the hip marking the tumbao, arms relaxed and a cheerful spin.",
    music: "Colombian cumbia with accordion, tambora and alegre, instrumental only",
  },
  {
    id: "cueca",
    name: "Cueca",
    place: "Chile",
    feel: "Pañuelo y zapateo",
    move: "Chilean cueca: zapateo footwork, a white handkerchief flourish in one hand, playful steps forward and back.",
    music: "Chilean cueca with guitar and tambourine, instrumental only",
  },
  {
    id: "tango",
    name: "Tango",
    place: "Argentina",
    feel: "Dramático",
    move: "Argentine tango: slow walks, a sharp pause, an ocho-like pivot and a dramatic but elegant line. No dip that hides the face.",
    music: "Argentine tango with bandoneón and piano, instrumental only",
  },
  {
    id: "merengue",
    name: "Merengue",
    place: "Dominicana",
    feel: "Marcha alegre",
    move: "Merengue march: quick marching steps in place and traveling, hips switching side to side, bright and cheerful.",
    music: "merengue with tambora, guira and accordion, instrumental only",
  },
  {
    id: "reggaeton",
    name: "Reggaetón",
    place: "Urbano",
    feel: "Dembow",
    move: "Reggaeton dembow: knees bounce, hips and a chest accent, athletic and fully clothed exactly as in the photo. Tasteful, not explicit, no grinding on the camera.",
    music: "instrumental dembow drum pattern, no vocals and no lyrics",
  },
  {
    id: "vals",
    name: "Vals",
    place: "Clásico",
    feel: "Tres tiempos",
    move: "Ballroom waltz in three: rise and fall, long steps and a gentle turn under the spotlight.",
    music: "orchestral waltz in 3/4, instrumental only",
  },
  {
    id: "hiphop",
    name: "Hip-hop",
    place: "Calle",
    feel: "Fuerte, marcado",
    move: "Hip-hop: a groove, hits with the arms, a step-touch and a decent body roll. Street-dance energy, outfit unchanged.",
    music: "instrumental boom-bap beat, no vocals and no lyrics",
  },
  {
    id: "samba",
    name: "Samba",
    place: "Brasil",
    feel: "Vibrante",
    move: "Samba: bouncing steps, a lively hip bounce and joyful arms, carnival energy without a crowd covering the dancer.",
    music: "samba with surdo, tamborim and cavaquinho, instrumental only",
  },
  {
    id: "rock",
    name: "Rock and roll",
    place: "Años 50",
    feel: "Saltado",
    move: "1950s rock and roll: bouncy steps, a kick, a turn under the arm and a playful spin. When two people, they dance as partners, fully clothed, faces visible.",
    music: "1950s rock and roll with electric guitar, upright bass and drums, instrumental only",
  },
  {
    id: "rock-salvaje",
    name: "Rock salvaje",
    place: "Pista",
    feel: "Más salvaje",
    nuevo: true,
    move: "Wilder rock, louder and rougher than the 1950s rock and roll that stays in the studio: bigger kicks, stomps, fast spins, hair flips if they have hair, sharp arm hits and a low crouch that snaps back up. Athletic and fully clothed, faces stay visible. No fighting, no crowd, no explicit moves. When two people, a wild partner spin and a safe underarm turn, not a lift that hides a face.",
    music: "wild rock with distorted electric guitar, driving bass and pounding drums, instrumental only",
  },
  {
    id: "twist",
    name: "Twist",
    place: "Años 60",
    feel: "Giro de cadera",
    nuevo: true,
    move: "1960s twist: feet stay mostly planted, heels twist against the toes, knees bend, hips swivel side to side and the arms pump on the beat. Cheerful and fully clothed, faces visible. When two people, they twist facing each other with space between them, not grinding.",
    music: "1960s twist with electric guitar, saxophone and drums, instrumental only",
  },
  {
    id: "boogie",
    name: "Boogie woogie",
    place: "Swing",
    feel: "Ocho tiempos",
    move: "Boogie woogie: fast eight-count swing, triple steps, a rock step and a joyful spin. When two people, a polite partner frame. Fully clothed, faces visible.",
    music: "boogie woogie piano with walking bass and swing drums, instrumental only",
  },
] as const;

export type Dance = (typeof DANCES)[number];
export type DanceId = Dance["id"];

export const DURATIONS = [
  { id: "15", seconds: 15, label: "15s" },
  { id: "8", seconds: 8, label: "8s" },
] as const;

export type DurationId = (typeof DURATIONS)[number]["id"];

export const FRAMES = [
  { id: "9:16", label: "Vertical" },
  { id: "1:1", label: "Cuadrado" },
  { id: "16:9", label: "Horizontal" },
] as const;

export type FrameId = (typeof FRAMES)[number]["id"];

export function findDance(id: string): Dance | undefined {
  return DANCES.find((dance) => dance.id === id);
}

export function findDuration(id: string): (typeof DURATIONS)[number] | undefined {
  return DURATIONS.find((item) => item.id === id);
}

export function findFrame(id: string): (typeof FRAMES)[number] | undefined {
  return FRAMES.find((item) => item.id === id);
}

const MOTION =
  "Constant, obvious dancing for the entire clip, starting in the first second. Big steps, turns, hips and arms keep moving. Do not freeze, do not hold a pose, do not zoom or pan a still photo.";

const BLOCKED =
  /desnuda|desnudo|nude|naked|sex|sexo|porn|xxx|menor|niñ[oa]s?|child|underage|loli|rape|viola/i;

export function cleanDirection(raw: string): { ok: true; text: string } | { ok: false; error: string } {
  const text = raw.replace(/[\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
  if (!text) return { ok: true, text: "" };
  if (BLOCKED.test(text)) {
    return {
      ok: false,
      error: "Esa dirección no se puede usar. Prueba con sonrisa, cámara o luces.",
    };
  }
  return { ok: true, text };
}

export function dancePrompt(dance: Dance, direction: string, pair = false): string {
  const extra = direction
    ? ` Camera and mood only, do not change identity or clothing: ${direction}.`
    : "";
  if (pair) {
    return [
      "The adult in <IMAGE_0> and the adult in <IMAGE_1> dance together as a couple.",
      "Both stay recognizable: each face, age, body and the clothes from their own photo. Do not merge them into one person, do not undress them, do not add anyone else.",
      dance.move,
      MOTION,
      "They dance with each other, hands connected or in a polite dance frame when the rhythm is partnered. Footwork, hips and arms all move. Full or three-quarter bodies, one continuous shot.",
      "This is real dancing, not two still photos sliding.",
      `Audio: original ${dance.music}. No sung lyrics, no on-screen text, no logos, no watermark.`,
      extra,
    ]
      .filter(Boolean)
      .join(" ");
  }
  return [
    "The person in the photo dances for real.",
    dance.move,
    MOTION,
    "Footwork, hips and arms all move in time. Same face and the same clothes, but the body travels and dances. Do not undress them, do not add people in front, do not turn them into someone else.",
    "One dancer, full or three-quarter body, natural motion, spotlight.",
    `Audio: original ${dance.music}. No sung lyrics, no on-screen text, no logos, no watermark.`,
    extra,
  ]
    .filter(Boolean)
    .join(" ");
}

export function continuePrompt(dance: Dance, direction: string, pair: boolean): string {
  const extra = direction ? ` Mood only, do not change who they are: ${direction}.` : "";
  const who = pair
    ? "The same two adults keep dancing together."
    : "The same person keeps dancing.";
  return [
    who,
    "Continue seamlessly from the last frame of the video. Same faces, same ages, same clothes, same place. Do not cut to new people.",
    dance.move,
    MOTION,
    "A new phrase of the same dance, with traveling steps still visible.",
    `Audio continues: original ${dance.music}. No sung lyrics, no on-screen text, no logos, no watermark.`,
    extra,
  ]
    .filter(Boolean)
    .join(" ");
}
