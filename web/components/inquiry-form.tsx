"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { submitProductInquiry } from "@/app/(site)/forms/actions";
import { site } from "@/lib/site";
import { whatsappHref } from "@/lib/whatsapp";

type Props = {
  product: string;
};

export function InquiryForm({ product }: Props) {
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
    const name = value("name");
    const phone = value("phone");
    const vehicle = value("vehicle");
    const message = value("message");

    const lines = [
      `New part inquiry — ${site.name}`,
      `Product: ${product}`,
      `Name: ${name}`,
      `Phone: ${phone}`,
    ];
    if (vehicle) lines.push(`Vehicle: ${vehicle}`);
    if (message) lines.push(`Message: ${message}`);

    setPending(true);
    setError(null);
    const result = await submitProductInquiry({ product, name, phone, vehicle, message });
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
    <form className="form mt-4" onSubmit={handleSubmit}>
      <div className="form-row form-row--2">
        <div className="field">
          <label htmlFor="inq-name">Your name</label>
          <input
            id="inq-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder="Full name"
          />
        </div>
        <div className="field">
          <label htmlFor="inq-phone">Phone / WhatsApp</label>
          <input
            id="inq-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            placeholder="+250 7__ ___ ___"
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor="inq-vehicle">Vehicle (optional)</label>
        <input
          id="inq-vehicle"
          name="vehicle"
          type="text"
          placeholder="Make, model, year"
        />
      </div>
      <div className="field">
        <label htmlFor="inq-message">Message</label>
        <textarea
          id="inq-message"
          name="message"
          rows={3}
          placeholder="Anything we should know about fitment or timing?"
        />
      </div>
      <div>
        <button className="btn btn--accent" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Send inquiry"} <span className="arw" aria-hidden="true">→</span>
        </button>
      </div>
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
            <strong>{saved ? "Your inquiry is saved and ready." : "Your message is ready."}</strong> We have prepared it in WhatsApp —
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
