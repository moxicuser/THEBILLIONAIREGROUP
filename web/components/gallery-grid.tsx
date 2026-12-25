"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { GalleryCategory, GalleryShot } from "@/lib/data/gallery";

const tabs: Array<"All" | GalleryCategory> = ["All", "Automotive", "Logistics"];
type Tab = (typeof tabs)[number];

type Props = {
  shots: GalleryShot[];
};

export function GalleryGrid({ shots }: Props) {
  const [tab, setTab] = useState<Tab>("All");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const visible = useMemo(
    () => (tab === "All" ? shots : shots.filter((shot) => shot.cat === tab)),
    [shots, tab],
  );

  const current = visible[index];

  useEffect(() => {
    if (!open) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [open]);

  function show(i: number) {
    if (!visible.length) return;
    setIndex((i + visible.length) % visible.length);
  }

  function openAt(shot: GalleryShot, trigger: HTMLElement) {
    triggerRef.current = trigger;
    const start = visible.indexOf(shot);
    setIndex(start < 0 ? 0 : start);
    setOpen(true);
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  function handleClose() {
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
    triggerRef.current = null;
  }

  return (
    <>
      <div className="cluster mt-3">
        <span className="tag">
          <i className="dot"></i>{" "}
          <span>{visible.length} {visible.length === 1 ? "image" : "images"}</span>
        </span>
      </div>

      <div className="gallery-tabs" role="group" aria-label="Filter gallery">
        {tabs.map((name) => (
          <button
            key={name}
            className={`chip${tab === name ? " is-active" : ""}`}
            type="button"
            aria-pressed={tab === name}
            onClick={() => {
              setTab(name);
              setIndex(0);
            }}
          >
            {name === "All" ? "All frames" : name}
          </button>
        ))}
      </div>

      <div className="gallery-grid" id="galleryGrid">
        {visible.map((shot) => (
          <a
            key={shot.id}
            className="gallery-item"
            href={shot.src}
            data-cat={shot.cat}
            data-caption={shot.caption}
            onClick={(event) => {
              event.preventDefault();
              openAt(shot, event.currentTarget);
            }}
          >
            <img
              src={shot.src}
              alt={shot.alt}
              width={shot.width}
              height={shot.height}
              loading="lazy"
            />
            <span className="gallery-cap">
              <span>
                {shot.title}
                <br />
                {shot.label}
              </span>
              <span className="gi-plus" aria-hidden="true">
                +
              </span>
            </span>
          </a>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label="Image viewer"
        onClose={handleClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            show(index + 1);
          }
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            show(index - 1);
          }
        }}
      >
        <div className="lightbox-head">
          <span className="mono">The Billionaire Group — Gallery</span>
          <button
            className="lightbox-close"
            type="button"
            aria-label="Close viewer"
            onClick={close}
          >
            ×
          </button>
        </div>
        <div className="lightbox-stage">
          {open && current ? <img src={current.src} alt={current.alt} /> : null}
        </div>
        <div className="lightbox-foot">
          <span className="lightbox-caption">
            {open && current ? current.caption : ""}
          </span>
          <div className="cluster">
            <span className="mono">
              {String(index + 1).padStart(2, "0")} /{" "}
              {String(visible.length).padStart(2, "0")}
            </span>
            <div className="lightbox-nav">
              <button
                className="lb-btn"
                type="button"
                aria-label="Previous image"
                onClick={() => show(index - 1)}
              >
                ←
              </button>
              <button
                className="lb-btn"
                type="button"
                aria-label="Next image"
                onClick={() => show(index + 1)}
              >
                →
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
