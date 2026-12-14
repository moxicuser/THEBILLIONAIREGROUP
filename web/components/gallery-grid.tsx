"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Shot = {
  src: string;
  alt: string;
  width: number;
  height: number;
  cat: "Automotive" | "Logistics";
  caption: string;
  title: string;
  label: string;
};

const shots: Shot[] = [
  {
    src: "/img/hero-port.jpg",
    alt: "Stacked shipping containers at a container terminal",
    width: 1200,
    height: 1500,
    cat: "Logistics",
    caption: "Container terminal — port collection",
    title: "Container terminal",
    label: "Port collection",
  },
  {
    src: "/img/headlights.jpg",
    alt: "Rows of car headlights on display",
    width: 900,
    height: 700,
    cat: "Automotive",
    caption: "Lighting range — parts counter",
    title: "Lighting range",
    label: "Parts counter",
  },
  {
    src: "/img/truck.jpg",
    alt: "Container truck travelling on an open highway",
    width: 1600,
    height: 1000,
    cat: "Logistics",
    caption: "Corridor haulage — on the road",
    title: "Corridor haulage",
    label: "On the road",
  },
  {
    src: "/img/brakes.jpg",
    alt: "Brake disc and caliper close-up",
    width: 900,
    height: 700,
    cat: "Automotive",
    caption: "Brake components — workshop supply",
    title: "Brake components",
    label: "Workshop supply",
  },
  {
    src: "/img/forklift.jpg",
    alt: "Forklift loading cargo in a warehouse",
    width: 900,
    height: 1200,
    cat: "Logistics",
    caption: "Container loading — handling",
    title: "Container loading",
    label: "Handling",
  },
  {
    src: "/img/wheel.jpg",
    alt: "Close-up of an alloy wheel on a car",
    width: 900,
    height: 700,
    cat: "Automotive",
    caption: "Alloy wheel — wheel and tyre bay",
    title: "Alloy wheel",
    label: "Wheel & tyre bay",
  },
  {
    src: "/img/warehouse.jpg",
    alt: "Modern warehouse with tall pallet racking",
    width: 1200,
    height: 900,
    cat: "Logistics",
    caption: "Pallet racking — storage",
    title: "Pallet racking",
    label: "Storage",
  },
  {
    src: "/img/engine.jpg",
    alt: "Detailed engine bay of a performance car",
    width: 900,
    height: 700,
    cat: "Automotive",
    caption: "Engine bay — performance parts",
    title: "Engine bay",
    label: "Performance parts",
  },
  {
    src: "/img/ship-sunset.jpg",
    alt: "Container ship at port at sunset",
    width: 1200,
    height: 900,
    cat: "Logistics",
    caption: "Port at dusk — import cycle",
    title: "Port at dusk",
    label: "Import cycle",
  },
  {
    src: "/img/interior.jpg",
    alt: "Car interior dashboard and controls",
    width: 900,
    height: 700,
    cat: "Automotive",
    caption: "Cabin accessories — interior",
    title: "Cabin accessories",
    label: "Interior",
  },
  {
    src: "/img/truck-bridge.jpg",
    alt: "Truck crossing a highway bridge at dusk",
    width: 1200,
    height: 900,
    cat: "Logistics",
    caption: "Highway transit — long haul",
    title: "Highway transit",
    label: "Long haul",
  },
  {
    src: "/img/oil.jpg",
    alt: "Bottles of engine oil on a shelf",
    width: 900,
    height: 700,
    cat: "Automotive",
    caption: "Engine oils — fluids and care",
    title: "Engine oils",
    label: "Fluids & care",
  },
];

const tabs = ["All", "Automotive", "Logistics"] as const;
type Tab = (typeof tabs)[number];

export function GalleryGrid() {
  const [tab, setTab] = useState<Tab>("All");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const visible = useMemo(
    () => (tab === "All" ? shots : shots.filter((shot) => shot.cat === tab)),
    [tab],
  );

  // The count sits in the page hero, outside this component.
  useEffect(() => {
    const counter = document.getElementById("galleryCount");
    if (counter) {
      counter.textContent = `${visible.length} ${
        visible.length === 1 ? "image" : "images"
      }`;
    }
  }, [visible.length]);

  const current = visible[index];

  function show(i: number) {
    if (!visible.length) return;
    setIndex((i + visible.length) % visible.length);
  }

  function openAt(shot: Shot, trigger: HTMLElement) {
    triggerRef.current = trigger;
    const start = visible.indexOf(shot);
    setIndex(start < 0 ? 0 : start);
    setOpen(true);
    dialogRef.current?.showModal();
    document.documentElement.style.overflow = "hidden";
  }

  function close() {
    dialogRef.current?.close();
  }

  function handleClose() {
    setOpen(false);
    document.documentElement.style.overflow = "";
    triggerRef.current?.focus({ preventScroll: true });
    triggerRef.current = null;
  }

  return (
    <>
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
        {shots.map((shot) => {
          const shown = tab === "All" || shot.cat === tab;
          return (
            <a
              key={shot.src}
              className="gallery-item"
              href={shot.src}
              data-cat={shot.cat}
              data-caption={shot.caption}
              hidden={!shown}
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
          );
        })}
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
            ✕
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
