"use client";

import { useEffect, useRef } from "react";

/** a horizontally scrollable box that starts scrolled to a point (0..1 of its width) */
export function CenterOn({ fraction, className, children }: { fraction: number; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    el.scrollLeft = Math.max(0, fraction * el.scrollWidth - el.clientWidth / 2);
  }, [fraction]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
