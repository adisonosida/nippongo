/** Getaran singkat (didukung di sebagian besar Android) sebagai umpan balik sentuhan. Aman dipanggil di mana saja. */
export function haptic(kind: "tap" | "ok" | "bad" = "tap") {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(kind === "tap" ? 8 : kind === "ok" ? [10, 40, 14] : [30, 50, 30]);
  } catch { /* diabaikan */ }
}
