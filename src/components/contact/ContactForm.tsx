"use client";

import { useState, type FormEvent } from "react";
import { Magnetic } from "@/components/site/Magnetic";
import { site } from "@/lib/site";

/**
 * Writes the email for the visitor and opens it in their own mail app, so no
 * message passes through a third party and no backend is needed.
 */
export function ContactForm() {
  const [prepared, setPrepared] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const [name, email, message] = ["name", "email", "message"].map((key) => String(data.get(key)).trim());
    const subject = encodeURIComponent(`Project enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    const link = `mailto:${site.email}?subject=${subject}&body=${body}`;
    setPrepared(link);
    window.location.href = link;
  };

  return (
    <form onSubmit={submit} className="space-y-7">
      <div className="grid gap-7 sm:grid-cols-2">
        <label className="field">
          <span>Your name</span>
          <input name="name" required autoComplete="name" maxLength={80} />
        </label>
        <label className="field">
          <span>Your email</span>
          <input name="email" type="email" required autoComplete="email" maxLength={120} />
        </label>
      </div>
      <label className="field">
        <span>What would you like to build?</span>
        <textarea name="message" required rows={3} maxLength={1500} />
      </label>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <Magnetic>
          <button className="button button-strong">Write the email</button>
        </Magnetic>
        <p role="status" className="max-w-[17rem] text-sm leading-relaxed text-mist">
          {prepared ? (
            <>
              Your email app should now be open. If not, <a href={prepared} className="text-white underline underline-offset-4">try again</a> or
              write to {site.email}.
            </>
          ) : (
            "Opens in your own email app, ready to send."
          )}
        </p>
      </div>
    </form>
  );
}
