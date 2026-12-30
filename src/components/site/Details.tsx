import type { ReactNode } from "react";

/** More for those who want it. Works without JavaScript and by keyboard. */
export function Details({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="details" data-reveal>
      <summary>{title}</summary>
      <div className="space-y-6 pt-3 pb-8">{children}</div>
    </details>
  );
}
