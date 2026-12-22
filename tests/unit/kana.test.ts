import { describe, expect, it } from "vitest";
import { HIRAGANA, KATAKANA, HIRAGANA_GROUPS, toHiragana, toKatakana, toRomaji, isKanaOnly } from "@/lib/japanese/kana";

describe("tabel kana", () => {
  it("hiragana: 46 dasar, 20 dakuten, 5 handakuten, 33 youon", () => {
    const c = (k: string) => HIRAGANA.filter((x) => x.kind === k).length;
    expect(c("basic")).toBe(46);
    expect(c("dakuten")).toBe(20);
    expect(c("handakuten")).toBe(5);
    expect(c("youon")).toBe(33);
  });
  it("katakana punya struktur yang sama + huruf tambahan", () => {
    const c = (k: string) => KATAKANA.filter((x) => x.kind === k).length;
    expect(c("basic")).toBe(46);
    expect(c("dakuten")).toBe(20);
    expect(c("handakuten")).toBe(5);
    expect(c("youon")).toBe(33);
    expect(c("extra")).toBeGreaterThan(0);
  });
  it("tidak ada huruf ganda dan setiap huruf punya romaji", () => {
    for (const set of [HIRAGANA, KATAKANA]) {
      expect(new Set(set.map((x) => x.kana)).size).toBe(set.length);
      expect(set.every((x) => /^[a-z]+$/.test(x.romaji))).toBe(true);
    }
  });
  it("hiragana ↔ katakana konsisten", () => {
    const hira = HIRAGANA_GROUPS.flatMap((g) => g.items.map(([k]) => k)).join("");
    expect(toHiragana(toKatakana(hira))).toBe(hira);
    expect(toKatakana("あいうえお")).toBe("アイウエオ");
  });
  it("romaji dasar Hepburn", () => {
    const c: [string, string][] = [
      ["あ", "a"], ["し", "shi"], ["ち", "chi"], ["つ", "tsu"], ["ふ", "fu"], ["じ", "ji"], ["を", "wo"], ["ん", "n"],
      ["しゃ", "sha"], ["ちょ", "cho"], ["きょう", "kyou"], ["がっこう", "gakkou"], ["ちょっと", "chotto"],
      ["にほんご", "nihongo"], ["おはよう", "ohayou"], ["コーヒー", "koohii"], ["ありがとう", "arigatou"],
    ];
    for (const [jp, ro] of c) expect(toRomaji(jp), jp).toBe(ro);
  });
  it("ん sebelum vokal/y diberi tanda (n')", () => {
    expect(toRomaji("こんや")).toBe("kon'ya");
    expect(toRomaji("しんあい")).toBe("shin'ai");
  });
  it("isKanaOnly", () => {
    expect(isKanaOnly("ひらがなカタカナー")).toBe(true);
    expect(isKanaOnly("日本語")).toBe(false);
  });
});
