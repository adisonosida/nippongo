/** Pelafalan memakai SpeechSynthesis bawaan browser (ja-JP). Kualitas bergantung pada perangkat. */
export function ttsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

export function hasJapaneseVoice(): boolean {
  if (!ttsSupported()) return false;
  return window.speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().startsWith("ja"));
}

export function speak(text: string, rate = 0.85): boolean {
  if (!ttsSupported() || !text) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  u.rate = rate;
  const v = synth.getVoices().find((x) => x.lang.toLowerCase().replace("_", "-") === "ja-jp") ?? synth.getVoices().find((x) => x.lang.toLowerCase().startsWith("ja"));
  if (v) u.voice = v;
  synth.speak(u);
  return true;
}
