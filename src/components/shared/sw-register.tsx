"use client";
import * as React from "react";
import { useToast } from "@/components/ui/toast";

/** Mendaftarkan service worker (hanya produksi) dan menampilkan notifikasi pembaruan versi. */
export function SwRegister() {
  const toast = useToast();
  const toastRef = React.useRef(toast);
  React.useEffect(() => { toastRef.current = toast; });

  React.useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    let refreshing = false;
    // Muat ulang hanya saat SW lama digantikan versi baru; pada kunjungan pertama (belum ada controller)
    // SW baru sekadar mengambil alih tanpa memuat ulang halaman.
    const hadController = !!navigator.serviceWorker.controller;
    const onControllerChange = () => {
      if (refreshing || !hadController) return;
      refreshing = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    const promptUpdate = (reg: ServiceWorkerRegistration) => {
      toastRef.current.custom({
        tone: "info",
        title: "Versi baru tersedia",
        body: "Muat ulang untuk memakai pembaruan Nippongo.",
        sticky: true,
        action: { label: "Muat ulang", onClick: () => reg.waiting?.postMessage({ type: "SKIP_WAITING" }) },
      });
    };

    let timer: ReturnType<typeof setInterval> | undefined;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) promptUpdate(reg);
      reg.addEventListener("updatefound", () => {
        const nw = reg.installing;
        nw?.addEventListener("statechange", () => {
          if (nw.state === "installed" && navigator.serviceWorker.controller) promptUpdate(reg);
        });
      });
      timer = setInterval(() => { void reg.update().catch(() => undefined); }, 60 * 60 * 1000);
    }).catch(() => undefined);

    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      if (timer) clearInterval(timer);
    };
  }, []);

  return null;
}
