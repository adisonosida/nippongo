/** Efek suara sederhana via WebAudio (tanpa berkas audio). Hanya berjalan setelah interaksi pengguna. */
let ctx: AudioContext | null = null;

export function playTone(kind: "ok" | "bad" | "win" | "lose") {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = ctx ?? new AC();
    const notes: Record<typeof kind, [number, number][]> = {
      ok: [[660, 0.09], [880, 0.12]],
      bad: [[220, 0.18]],
      win: [[523, 0.1], [659, 0.1], [784, 0.2]],
      lose: [[330, 0.15], [262, 0.25]],
    };
    let t = ctx.currentTime;
    for (const [f, d] of notes[kind]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = kind === "bad" || kind === "lose" ? "triangle" : "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.15, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + d + 0.02);
      t += d;
    }
  } catch { /* abaikan */ }
}
