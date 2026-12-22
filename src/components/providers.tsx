"use client";
import * as React from "react";
import { ToastProvider } from "@/components/ui/toast";
import { AuthProvider } from "@/lib/auth/auth-context";
import { EnvGuard } from "@/components/shared/env-guard";
import { SyncManager } from "@/components/shared/sync-manager";
import { SwRegister } from "@/components/shared/sw-register";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <SwRegister />
      <EnvGuard>
        <AuthProvider>
          <SyncManager />
          {children}
        </AuthProvider>
      </EnvGuard>
    </ToastProvider>
  );
}
