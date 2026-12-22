import { z } from "zod";

export const usernameRule = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,20}$/, "3–20 karakter: huruf kecil, angka, atau garis bawah (_).");

export const passwordRule = z
  .string()
  .min(8, "Kata sandi minimal 8 karakter.")
  .max(72, "Kata sandi maksimal 72 karakter.")
  .regex(/[A-Za-z]/, "Harus memuat huruf.")
  .regex(/\d/, "Harus memuat angka.");

export const emailRule = z.string().trim().min(1, "Email wajib diisi.").email("Format email tidak valid.");

export const loginSchema = z.object({
  email: emailRule,
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export const registerSchema = z
  .object({
    display_name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(50, "Nama maksimal 50 karakter."),
    username: usernameRule,
    email: emailRule,
    password: passwordRule,
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Konfirmasi kata sandi tidak sama." });

export const forgotSchema = z.object({ email: emailRule });

export const resetSchema = z
  .object({ password: passwordRule, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Konfirmasi kata sandi tidak sama." });

export const profileSchema = z.object({
  display_name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(50, "Nama maksimal 50 karakter."),
  username: usernameRule,
  avatar: z.string().min(1).max(30),
  timezone: z.string().min(1, "Pilih zona waktu."),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;

/** Terjemahkan pesan error Supabase Auth ke Bahasa Indonesia. */
export function authErrorMessage(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Email atau kata sandi salah.";
  if (m.includes("email not confirmed")) return "Email belum dikonfirmasi. Periksa kotak masuk Anda.";
  if (m.includes("already registered") || m.includes("already been registered")) return "Email ini sudah terdaftar. Silakan masuk.";
  if (m.includes("rate limit") || m.includes("too many")) return "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.";
  if (m.includes("password") && m.includes("weak")) return "Kata sandi terlalu lemah. Gunakan kombinasi huruf dan angka.";
  if (m.includes("failed to fetch") || m.includes("network")) return "Tidak ada koneksi internet. Periksa jaringan Anda.";
  if (m.includes("database error saving new user")) return "Nama pengguna tidak valid atau sudah dipakai. Coba nama lain.";
  return message;
}

export const AVATARS = ["sakura", "fuji", "koi", "daruma", "neko", "tanuki", "kitsune", "ume"] as const;
export const AVATAR_EMOJI: Record<string, string> = {
  sakura: "🌸", fuji: "🗻", koi: "🎏", daruma: "🎎", neko: "🐱", tanuki: "🦝", kitsune: "🦊", ume: "🍑",
};
