"use client";

import { useEffect, useState } from "react";
import { setParam } from "@/lib/journey";

type Email = { to: string; subject: string; state: "draft" | "approved" | "sent" };

/** The same invented businesses as in the captures. */
const drafts: Email[] = [
  { to: "Sample Dental Studio", subject: "Appointment requests at Sample Dental Studio", state: "draft" },
  { to: "Sample Moving Company", subject: "Quote preparation at Sample Moving Company", state: "draft" },
  { to: "Sample Language School", subject: "Student questions at Sample Language School", state: "draft" },
  { to: "Sample Print Shop", subject: "Order intake at Sample Print Shop", state: "draft" },
  { to: "Sample Property Office", subject: "Repair requests at Sample Property Office", state: "draft" },
];
const PACE = 1900;

/** Approve a draft and it joins the line; the line leaves one email at a time. */
export function Outreach() {
  const [emails, setEmails] = useState(drafts);
  const [paused, setPaused] = useState(false);
  const count = (state: Email["state"]) => emails.filter((email) => email.state === state).length;
  const [waiting, sent] = [count("approved"), count("sent")];

  // The 3D queue moves up one place for each email sent.
  useEffect(() => {
    setParam("insight-outreach", sent);
    setParam("insight-built", sent);
  }, [sent]);

  useEffect(() => {
    if (paused || waiting === 0) return;
    const timer = window.setTimeout(() => {
      setEmails((list) => {
        const next = list.findIndex(({ state }) => state === "approved");
        return list.map((email, i) => (i === next ? { ...email, state: "sent" } : email));
      });
    }, PACE);
    return () => window.clearTimeout(timer);
  }, [paused, waiting, sent]);

  const toggle = (index: number) =>
    setEmails((list) => list.map((email, i) => (i === index && email.state !== "sent" ? { ...email, state: email.state === "draft" ? "approved" : "draft" } : email)));

  return (
    <div className="glass outreach">
      <ul>
        {emails.map(({ to, subject, state }, i) => (
          <li key={to} data-state={state}>
            <span className="min-w-0">
              <span className="block text-white">{to}</span>
              <span className="block truncate text-sm text-mist">{subject}</span>
            </span>
            {state === "sent"
              ? <span className="text-sm text-ice">Sent</span>
              : (
                <button type="button" className="tab" onClick={() => toggle(i)}>
                  {state === "draft" ? "Approve" : "Hold back"}
                  <span className="sr-only"> email to {to}</span>
                </button>
              )}
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p role="status" className="text-sm text-mist">
          {sent === emails.length ? "All sent, in order." : `${count("draft")} to review, ${waiting} in line, ${sent} sent${paused && waiting > 0 ? ". Paused" : ""}`}
        </p>
        {sent === emails.length
          ? <button type="button" className="button" onClick={() => setEmails(drafts)}>Start over</button>
          : <button type="button" className="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "Resume the queue" : "Pause the queue"}</button>}
      </div>
      <p className="mt-5 text-xs text-mist">Working illustration with invented businesses. Nothing is sent.</p>
    </div>
  );
}
