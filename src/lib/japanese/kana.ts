/**
 * Tabel kana (Hiragana & Katakana) dan konverter romaji.
 * Dipakai oleh halaman Hiragana/Katakana, mesin latihan, dan skrip seed database.
 */

export type KanaKind = "basic" | "dakuten" | "handakuten" | "youon" | "extra";

export interface KanaGroup {
  id: string;
  title: string;
  kind: KanaKind;
  /** pasangan [hiragana, romaji] */
  items: [string, string][];
}

export interface KanaChar {
  kana: string;
  romaji: string;
  group: string;
  kind: KanaKind;
  /** romaji alternatif yang diterima saat mengetik (mis. "si" untuk し) */
  alt: string[];
}

const parse = (s: string): [string, string][] =>
  s
    .trim()
    .split(/\s+/)
    .map((p) => {
      const [k, r] = p.split(":");
      return [k, r] as [string, string];
    });

export const HIRAGANA_GROUPS: KanaGroup[] = [
  { id: "vokal", title: "Vokal (a i u e o)", kind: "basic", items: parse("あ:a い:i う:u え:e お:o") },
  { id: "k", title: "Baris K", kind: "basic", items: parse("か:ka き:ki く:ku け:ke こ:ko") },
  { id: "s", title: "Baris S", kind: "basic", items: parse("さ:sa し:shi す:su せ:se そ:so") },
  { id: "t", title: "Baris T", kind: "basic", items: parse("た:ta ち:chi つ:tsu て:te と:to") },
  { id: "n", title: "Baris N", kind: "basic", items: parse("な:na に:ni ぬ:nu ね:ne の:no") },
  { id: "h", title: "Baris H", kind: "basic", items: parse("は:ha ひ:hi ふ:fu へ:he ほ:ho") },
  { id: "m", title: "Baris M", kind: "basic", items: parse("ま:ma み:mi む:mu め:me も:mo") },
  { id: "y", title: "Baris Y", kind: "basic", items: parse("や:ya ゆ:yu よ:yo") },
  { id: "r", title: "Baris R", kind: "basic", items: parse("ら:ra り:ri る:ru れ:re ろ:ro") },
  { id: "wn", title: "Baris W dan N", kind: "basic", items: parse("わ:wa を:wo ん:n") },
  { id: "g", title: "Dakuten G", kind: "dakuten", items: parse("が:ga ぎ:gi ぐ:gu げ:ge ご:go") },
  { id: "z", title: "Dakuten Z", kind: "dakuten", items: parse("ざ:za じ:ji ず:zu ぜ:ze ぞ:zo") },
  { id: "d", title: "Dakuten D", kind: "dakuten", items: parse("だ:da ぢ:ji づ:zu で:de ど:do") },
  { id: "b", title: "Dakuten B", kind: "dakuten", items: parse("ば:ba び:bi ぶ:bu べ:be ぼ:bo") },
  { id: "p", title: "Handakuten P", kind: "handakuten", items: parse("ぱ:pa ぴ:pi ぷ:pu ぺ:pe ぽ:po") },
  {
    id: "yo-kg",
    title: "Youon K dan G",
    kind: "youon",
    items: parse("きゃ:kya きゅ:kyu きょ:kyo ぎゃ:gya ぎゅ:gyu ぎょ:gyo"),
  },
  {
    id: "yo-sj",
    title: "Youon S dan J",
    kind: "youon",
    items: parse("しゃ:sha しゅ:shu しょ:sho じゃ:ja じゅ:ju じょ:jo"),
  },
  {
    id: "yo-cn",
    title: "Youon CH dan N",
    kind: "youon",
    items: parse("ちゃ:cha ちゅ:chu ちょ:cho にゃ:nya にゅ:nyu にょ:nyo"),
  },
  {
    id: "yo-hbp",
    title: "Youon H, B, dan P",
    kind: "youon",
    items: parse("ひゃ:hya ひゅ:hyu ひょ:hyo びゃ:bya びゅ:byu びょ:byo ぴゃ:pya ぴゅ:pyu ぴょ:pyo"),
  },
  {
    id: "yo-mr",
    title: "Youon M dan R",
    kind: "youon",
    items: parse("みゃ:mya みゅ:myu みょ:myo りゃ:rya りゅ:ryu りょ:ryo"),
  },
];

/** Hiragana → Katakana (selisih kode Unicode 0x60). */
export function toKatakana(s: string): string {
  return Array.from(s)
    .map((ch) => {
      const c = ch.codePointAt(0)!;
      return c >= 0x3041 && c <= 0x3096 ? String.fromCodePoint(c + 0x60) : ch;
    })
    .join("");
}

/** Katakana → Hiragana. Tanda panjang "ー" dibiarkan. */
export function toHiragana(s: string): string {
  return Array.from(s)
    .map((ch) => {
      const c = ch.codePointAt(0)!;
      return c >= 0x30a1 && c <= 0x30f6 ? String.fromCodePoint(c - 0x60) : ch;
    })
    .join("");
}

export const KATAKANA_EXTRA_GROUP: KanaGroup = {
  id: "kata-extra",
  title: "Bunyi tambahan kata serapan",
  kind: "extra",
  items: parse("ファ:fa フィ:fi フェ:fe フォ:fo ティ:ti ディ:di ウィ:wi ウェ:we ウォ:wo シェ:she ジェ:je チェ:che"),
};

export const KATAKANA_GROUPS: KanaGroup[] = [
  ...HIRAGANA_GROUPS.map((g) => ({
    ...g,
    items: g.items.map(([k, r]) => [toKatakana(k), r] as [string, string]),
  })),
  KATAKANA_EXTRA_GROUP,
];

/** Romaji alternatif (sistem Kunrei/Nihon-shiki) yang juga diterima saat mengetik. */
const ALT_ROMAJI: Record<string, string[]> = {
  し: ["si"],
  ち: ["ti"],
  つ: ["tu"],
  ふ: ["hu"],
  を: ["o"],
  じ: ["zi"],
  ぢ: ["di"],
  づ: ["du"],
  しゃ: ["sya"],
  しゅ: ["syu"],
  しょ: ["syo"],
  じゃ: ["zya", "ja"],
  じゅ: ["zyu", "ju"],
  じょ: ["zyo", "jo"],
  ちゃ: ["tya", "cya"],
  ちゅ: ["tyu", "cyu"],
  ちょ: ["tyo", "cyo"],
};

export function flattenKana(groups: KanaGroup[], _script?: "hiragana" | "katakana"): KanaChar[] {
  return groups.flatMap((g) =>
    g.items.map(([kana, romaji]) => {
      const h = toHiragana(kana);
      return { kana, romaji, group: g.id, kind: g.kind, alt: ALT_ROMAJI[h] ?? [] } satisfies KanaChar;
    }),
  );
}

export const HIRAGANA: KanaChar[] = flattenKana(HIRAGANA_GROUPS, "hiragana");
export const KATAKANA: KanaChar[] = flattenKana(KATAKANA_GROUPS, "katakana");

/** Peta (hiragana) → romaji untuk konverter. */
const ROMAJI_MAP: Record<string, string> = (() => {
  const m: Record<string, string> = {};
  for (const g of HIRAGANA_GROUPS) for (const [k, r] of g.items) m[k] = r;
  // bunyi tambahan (dibentuk dari katakana serapan, disimpan dalam hiragana)
  for (const [k, r] of KATAKANA_EXTRA_GROUP.items) m[toHiragana(k)] = r;
  m["ゔ"] = "vu";
  m["とぅ"] = "tu";
  m["どぅ"] = "du";
  return m;
})();

const SMALL_VOWELS = "ぁぃぅぇぉ";
const SMALL_Y = "ゃゅょ";

/**
 * Konversi kana (hiragana/katakana) ke romaji Hepburn.
 * Teks non-kana (kanji, huruf latin, tanda baca) dibiarkan apa adanya.
 */
export function toRomaji(input: string): string {
  const s = toHiragana(input);
  const chars = Array.from(s);
  let out = "";
  let i = 0;
  while (i < chars.length) {
    const c = chars[i];
    if (c === "っ") {
      const next2 = chars[i + 1] ? chars[i + 1] + (chars[i + 2] ?? "") : "";
      const next1 = chars[i + 1] ?? "";
      const nr =
        (next2.length === 2 && (SMALL_Y.includes(chars[i + 2] ?? "!") || SMALL_VOWELS.includes(chars[i + 2] ?? "!")) && ROMAJI_MAP[next2]) ||
        ROMAJI_MAP[next1] ||
        "";
      if (nr.startsWith("ch")) out += "t";
      else if (nr) out += nr[0];
      i += 1;
      continue;
    }
    if (c === "ん") {
      const nextRomaji = ROMAJI_MAP[chars[i + 1] ?? ""] ?? "";
      out += /^[aiueoy]/.test(nextRomaji) ? "n'" : "n";
      i += 1;
      continue;
    }
    if (c === "ー") {
      const last = out.match(/[aiueo](?!.*[aiueo])/);
      out += last ? last[0] : "";
      i += 1;
      continue;
    }
    const pair = c + (chars[i + 1] ?? "");
    if (chars[i + 1] && (SMALL_Y.includes(chars[i + 1]) || SMALL_VOWELS.includes(chars[i + 1])) && ROMAJI_MAP[pair]) {
      out += ROMAJI_MAP[pair];
      i += 2;
      continue;
    }
    if (ROMAJI_MAP[c]) {
      out += ROMAJI_MAP[c];
      i += 1;
      continue;
    }
    out += c;
    i += 1;
  }
  return out;
}

/** Romaji tanpa penanda vokal panjang: "toukyou" → "tokyo". Untuk menerima ketikan sederhana. */
export function collapseLongVowels(romaji: string): string {
  return romaji.replace(/ou/g, "o").replace(/oo/g, "o").replace(/uu/g, "u").replace(/aa/g, "a").replace(/ii/g, "i").replace(/ee/g, "e");
}

/** Apakah string hanya berisi kana (hiragana/katakana/ー)? */
export function isKanaOnly(s: string): boolean {
  return /^[\u3041-\u3096\u30a1-\u30fa\u30fcー]+$/.test(s);
}
