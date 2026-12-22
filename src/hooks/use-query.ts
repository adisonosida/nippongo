"use client";
import * as React from "react";

/** Pengambil data sederhana dengan state loading/error dan refetch. */
export function useQuery<T>(fn: () => Promise<T>, deps: React.DependencyList) {
  const [data, setData] = React.useState<T | undefined>(undefined);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [tick, setTick] = React.useState(0);
  const fnRef = React.useRef(fn);
  React.useEffect(() => { fnRef.current = fn; });

  React.useEffect(() => {
    let alive = true;
    // Pola pengambilan data standar: status "memuat" diatur saat parameter/ulang-muat berubah.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);
    fnRef.current()
      .then((d) => { if (alive) { setData(d); setLoading(false); } })
      .catch((e: unknown) => { if (alive) { setError(e instanceof Error ? e.message : String(e)); setLoading(false); } });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const refetch = React.useCallback(() => setTick((t) => t + 1), []);
  return { data, error, loading, refetch, setData };
}
