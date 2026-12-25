"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { submitContactForm } from "@/app/(site)/forms/actions";
import { whatsappHref } from "@/lib/whatsapp";

const FIELDS: Array<[key: string, label: string]> = [
  ["name", "Name"],
  ["phone", "Phone"],
  ["email", "Email"],
  ["topic", "Topic"],
  ["message", "Message"],
];

export function ContactForm() {
  const [href, setHref] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const statusRef = useRef<HTMLParagraphElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const lines = ["New website message — The Billionaire Group"];
    for (const [key, label] of FIELDS) {
      if (value(key)) lines.push(`${label}: ${value(key)}`);
    }

    setPending(true);
    setError(null);
    const result = await submitContactForm({
      name: value("name"),
      phone: value("phone"),
      email: value("email"),
      topic: value("topic"),
      message: value("message"),
    });
    setPending(false);

    if (!result.ok) {
      setError(result.error ?? "Please check your details and try again.");
      return;
    }

    setSaved(result.saved);
    setHref(whatsappHref(lines));
    form.reset();
    requestAnimationFrame(() => {
      statusRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-row form-row--2">
        <div className="field">
          <label htmlFor="c-name">Full name</label>
          <input
            id="c-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder="Your name"
          />
        </div>
        <div className="field">
          <label htmlFor="c-phone">Phone / WhatsApp</label>
          <input
            id="c-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            placeholder="+250 7__ ___ ___"
          />
        </div>
      </div>
      <div className="form-row form-row--2">
        <div className="field">
          <label htmlFor="c-email">Email (optional)</label>
          <input
            id="c-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
          />
        </div>
        <div className="field">
          <label htmlFor="c-topic">What is it about?</label>
          <select id="c-topic" name="topic" required defaultValue="">
            <option value="" disabled>
              Select a topic
            </option>
            <option>Automotive part</option>
            <option>Transport quote</option>
            <option>Wholesale / fleet supply</option>
            <option>General inquiry</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="c-message">Message</label>
        <textarea
          id="c-message"
          name="message"
          rows={5}
          required
          placeholder="Tell us what you need — part, vehicle, container, route, timing."
        />
      </div>
      <div>
        <button className="btn btn--accent btn--block" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Prepare message"} <span className="arw" aria-hidden="true">→</span>
        </button>
      </div>
      <p className="form-note">
        By sending this you agree to be contacted about your inquiry. We do not share
        your details.
      </p>
      {error ? (
        <p className="form-status is-visible form-status--error" role="alert">{error}</p>
      ) : null}
      <p
        ref={statusRef}
        className={`form-status${href ? " is-visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        {href ? (
          <>
            <strong>{saved ? "Your message is saved and ready." : "Your message is ready."}</strong> We have prepared it in WhatsApp —
            send it there and we will reply from the shop.{" "}
            <a
              className="link"
              style={{ marginTop: ".7rem" }}
              href={href}
              target="_blank"
              rel="noopener"
            >
              Send on WhatsApp <span className="arw" aria-hidden="true">→</span>
            </a>
          </>
        ) : null}
      </p>
    </form>
  );
}
