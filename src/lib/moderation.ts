// server-side content rules: no links, no @handles, no emails, no phone numbers.

export const LIMITS = {
  message: 240,
  reply: 140,
  to: 24,
} as const;

const TLDS =
  "com|net|org|io|co|me|ly|gg|app|dev|xyz|info|biz|in|uk|us|ca|au|de|fr|tv|link|site|online|club|shop|ai|to|be|so|sh|fm|page|live|store|tech|blog|art|top|ru|cn|br|eu|nz|ws|cc|lol|wtf|fun|im|bio|ink|social|chat|life|world";

const RULES: { re: RegExp; why: string }[] = [
  { re: /\bhttps?\s*:\s*\/\//i, why: "links aren't allowed" },
  { re: /\bwww\s*\./i, why: "links aren't allowed" },
  {
    // "name.com", "name (dot) com", "name dot com". a plain dot must touch both sides,
    // so ordinary sentences like "the shop. me too" pass.
    re: new RegExp(`\\b[a-z0-9-]{2,}(?:\\.|\\s*[(\\[]dot[)\\]]\\s*|\\s+dot\\s+)(?:${TLDS})\\b`, "i"),
    why: "links aren't allowed",
  },
  {
    re: /[a-z0-9._%+-]+\s*(?:@|[(\[]at[)\]])\s*[a-z0-9-]+(?:\.|\s*[(\[]dot[)\]]\s*|\s+dot\s+)[a-z]{2,}/i,
    why: "emails aren't allowed",
  },
  { re: /(?:^|[^a-z0-9_])@[a-z0-9_][a-z0-9_.]{1,}/i, why: "@handles aren't allowed" },
  {
    re: /\b(?:insta(?:gram)?|snap(?:chat)?|tiktok|telegram|whatsapp|discord|twitter|onlyfans)\s*[:\-]?\s*[a-z0-9_.]{3,}\d/i,
    why: "handles aren't allowed",
  },
];

function looksLikePhone(text: string): boolean {
  // runs of digits joined by phone-ish separators
  const runs = text.match(/\+?\(?\d[\d\s().\-–]{5,}\d/g) ?? [];
  for (const run of runs) {
    const digits = run.replace(/\D/g, "");
    if (digits.length >= 9) return true;
    if (digits.length >= 7 && /[+()\-–]/.test(run)) return true;
  }
  // spelled-out digits are fine; very long bare digit strings are not
  return /\d{7,}/.test(text);
}

export function normalize(input: string): string {
  return input
    .normalize("NFKC")
    .replace(/[​-‍⁠﻿]/g, "") // zero-width
    .replace(/\r\n?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+/g, " ")
    .trim();
}

export type Check = { ok: true; value: string } | { ok: false; error: string };

export function checkText(raw: unknown, max: number): Check {
  if (typeof raw !== "string") return { ok: false, error: "write something first" };
  const value = normalize(raw);
  if (value.length < 2) return { ok: false, error: "write something first" };
  if ([...value].length > max) return { ok: false, error: `keep it under ${max} characters` };
  for (const rule of RULES) if (rule.re.test(value)) return { ok: false, error: `${rule.why}. keep it anonymous.` };
  if (looksLikePhone(value)) return { ok: false, error: "phone numbers aren't allowed. keep it anonymous." };
  return { ok: true, value };
}

// words that describe a relationship, not a person's name
const SAFE_WORDS = new Set(
  (
    "my the a an to dear old ex best friend friends bestie mom mum mother dad father papa mama ma pa " +
    "brother sister bro sis son daughter kid kids child baby grandma grandpa nana granny gran grandmother " +
    "grandfather aunt auntie uncle cousin niece nephew wife husband partner boyfriend girlfriend bf gf " +
    "love lover crush first last future past younger older little big self me myself you someone " +
    "teacher coach boss coworker colleague roommate neighbor neighbour stranger everyone nobody " +
    "childhood high school college team dog cat pet family parents in law step half former late " +
    "who whoever person guy girl boy man woman one that this from " +
    "i i'm lost miss missed loved love left never met got away still used old new dear sweet"
  ).split(" "),
);

export function checkTo(raw: unknown): Check {
  if (raw == null || raw === "") return { ok: true, value: "" };
  if (typeof raw !== "string") return { ok: false, error: "that \"to\" doesn't look right" };
  const value = normalize(raw).replace(/\s+/g, " ");
  if (!value) return { ok: true, value: "" };
  if ([...value].length > LIMITS.to) return { ok: false, error: `keep "to" under ${LIMITS.to} characters` };
  if (!/^[\p{L}\p{M}' \-]+$/u.test(value)) return { ok: false, error: "\"to\" can only have letters, like \"mom\" or \"my ex\"" };
  const words = value.split(" ");
  if (words.length > 4) return { ok: false, error: "keep \"to\" short, like \"mom\" or \"my ex\"" };
  // a full name = two or more words that aren't relationship words
  const nameLike = words.filter((w) => !SAFE_WORDS.has(w.toLowerCase().replace(/'s$/, "")));
  if (nameLike.length >= 2) return { ok: false, error: "no full names. try \"mom\" or \"my ex\"." };
  return { ok: true, value: value.toLowerCase() };
}
