"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { submitQuoteForm } from "@/app/(site)/forms/actions";
import { whatsappHref } from "@/lib/whatsapp";

const FIELDS: Array<[key: string, label: string]> = [
  ["name", "Name"],
  ["phone", "Phone"],
  ["email", "Email"],
  ["container", "Container"],
  ["pickup", "Pickup"],
  ["destination", "Destination"],
  ["date", "Preferred date"],
  ["notes", "Notes"],
];

export function QuoteForm() {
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
    const lines = ["New transport quote request — The Billionaire Group"];
    for (const [key, label] of FIELDS) {
      if (value(key)) lines.push(`${label}: ${value(key)}`);
    }

    setPending(true);
    setError(null);
    const result = await submitQuoteForm({
      name: value("name"),
      phone: value("phone"),
      email: value("email"),
      container: value("container"),
      pickup: value("pickup"),
      destination: value("destination"),
      date: value("date"),
      company: value("company"),
      notes: value("notes"),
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
          <label htmlFor="q-name">Full name</label>
          <input
            id="q-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder="Your name"
          />
        </div>
        <div className="field">
          <label htmlFor="q-phone">Phone / WhatsApp</label>
          <input
            id="q-phone"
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
          <label htmlFor="q-email">Email (optional)</label>
          <input
            id="q-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
          />
        </div>
        <div className="field">
          <label htmlFor="q-container">Container type</label>
          <select id="q-container" name="container" required defaultValue="">
            <option value="" disabled>
              Select a container
            </option>
            <option>20ft standard</option>
            <option>40ft standard</option>
            <option>40ft high cube</option>
            <option>Not sure — advise me</option>
          </select>
        </div>
      </div>
      <div className="form-row form-row--2">
        <div className="field">
          <label htmlFor="q-pickup">Pickup location</label>
          <input
            id="q-pickup"
            name="pickup"
            type="text"
            required
            placeholder="Port, supplier or warehouse"
          />
        </div>
        <div className="field">
          <label htmlFor="q-destination">Destination</label>
          <input
            id="q-destination"
            name="destination"
            type="text"
            required
            placeholder="Delivery address or city"
          />
        </div>
      </div>
      <div className="form-row form-row--2">
        <div className="field">
          <label htmlFor="q-date">Preferred date</label>
          <input id="q-date" name="date" type="date" />
        </div>
        <div className="field">
          <label htmlFor="q-company">Company (optional)</label>
          <input
            id="q-company"
            name="company"
            type="text"
            autoComplete="organization"
            placeholder="Business name"
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor="q-notes">Cargo notes</label>
        <textarea
          id="q-notes"
          name="notes"
          rows={3}
          placeholder="Weight, commodity, special handling, anything else we should know."
        />
      </div>
      <div>
        <button className="btn btn--accent btn--block" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Prepare my request"} <span className="arw" aria-hidden="true">→</span>
        </button>
      </div>
      <p className="form-note">
        Submitting records your details and prepares a WhatsApp message. Send it there
        and we will reply with a written quote.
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
            <strong>{saved ? "Your quote request is saved and ready." : "Your quote request is ready."}</strong> We have prepared it in
            WhatsApp — send it there and we will reply from the shop.{" "}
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
