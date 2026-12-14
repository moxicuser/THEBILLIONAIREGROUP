export type Availability = "in-stock" | "low-stock" | "on-order";

export type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  availability: Availability;
  image: string;
  featured: boolean;
  badge: string | null;
  blurb: string;
  description: string;
  specs: Array<[string, string]>;
};

/**
 * Demo catalogue until the Supabase products table is live.
 * Shape mirrors the database row so the swap is mechanical.
 */
export const products: Product[] = [
  {
    id: "brake-pads",
    sku: "TBG-BRK-001",
    name: "Ceramic Brake Pad Set",
    category: "Braking",
    price: 45000,
    availability: "in-stock",
    image: "/img/brakes.jpg",
    featured: true,
    badge: "Best seller",
    blurb:
      "Low-dust ceramic compound with stable bite from cold. Quiet under light braking and consistent when the road gets serious.",
    description:
      "A front-axle ceramic pad set engineered for daily driving in stop-start traffic. The compound runs cooler and cleaner than standard semi-metallic pads, protecting alloy wheels from heavy dust while keeping pedal feel predictable. Includes fitting hardware and anti-squeal shims.",
    specs: [
      ["Position", "Front axle"],
      ["Compound", "Ceramic"],
      ["Includes", "4 pads, shims, hardware"],
      ["Warranty", "6 months"],
      ["Fits", "Confirm by vehicle model"],
    ],
  },
  {
    id: "led-headlamp",
    sku: "TBG-LGT-001",
    name: "LED Headlamp Assembly",
    category: "Lighting",
    price: 120000,
    availability: "in-stock",
    image: "/img/headlights.jpg",
    featured: true,
    badge: null,
    blurb:
      "A crisp, modern beam pattern with a sealed housing that shrugs off dust and rain. Plug-in fitment, no cutting.",
    description:
      "A complete replacement headlamp unit with a projector-style LED beam and integrated daytime running light. The sealed polycarbonate lens is UV-stabilised for our sun, and the housing is gasket-sealed against dust and water. Supplied with a plug-and-play harness for supported models.",
    specs: [
      ["Type", "Projector LED"],
      ["Lens", "UV-stabilised polycarbonate"],
      ["Colour", "6000K neutral white"],
      ["Fitment", "Plug and play"],
      ["Warranty", "12 months"],
    ],
  },
  {
    id: "alloy-wheel",
    sku: "TBG-WHL-017",
    name: '17" Alloy Wheel',
    category: "Wheels & Tyres",
    price: 185000,
    availability: "low-stock",
    image: "/img/wheel.jpg",
    featured: true,
    badge: "Low stock",
    blurb:
      "A clean multi-spoke design that lifts the whole stance of the car. Balanced, pressure-tested and ready to mount.",
    description:
      "A single 17-inch alloy wheel finished in satin graphite. Each unit is pressure-tested and spin-balanced before it leaves the shop. Suited to a wide range of sedans and compact SUVs — send us your vehicle details and we will confirm offset and tyre sizing before you commit.",
    specs: [
      ["Diameter", "17 inches"],
      ["Finish", "Satin graphite"],
      ["Bolt pattern", "Confirm by vehicle"],
      ["Condition", "New"],
      ["Sold as", "Single wheel"],
    ],
  },
  {
    id: "synthetic-oil",
    sku: "TBG-FLD-005",
    name: "Fully Synthetic 5W-30 · 5L",
    category: "Fluids & Care",
    price: 42500,
    availability: "in-stock",
    image: "/img/oil.jpg",
    featured: true,
    badge: null,
    blurb:
      "The oil we put in our own vehicles. Stable at high temperature, easy on cold starts, sold by the 5-litre pack.",
    description:
      "A fully synthetic 5W-30 engine oil for petrol and light diesel engines. Designed for high ambient temperatures and short urban duty cycles, with detergents that keep the internals clean between services. One 5-litre pack covers a standard service on most passenger cars.",
    specs: [
      ["Viscosity", "5W-30"],
      ["Type", "Fully synthetic"],
      ["Volume", "5 litres"],
      ["Standard", "API SP / ACEA C3"],
      ["Origin", "Imported"],
    ],
  },
  {
    id: "battery-12v",
    sku: "TBG-ELE-070",
    name: "Heavy-Duty Battery · 12V 70Ah",
    category: "Electrical",
    price: 98000,
    availability: "in-stock",
    image: "/img/battery.jpg",
    featured: false,
    badge: null,
    blurb:
      "Cold-cranking muscle for early starts and a sealed build that tolerates heat. Free fitment in Kigali.",
    description:
      "A maintenance-free 12V battery rated at 70Ah with strong cold-cranking performance. The reinforced casing and sealed calcium plates are built for hot climates and vibration. We test your charging system before fitting so a new battery is not masking an old fault.",
    specs: [
      ["Voltage", "12V"],
      ["Capacity", "70Ah"],
      ["Type", "Maintenance-free"],
      ["Terminals", "Standard posts"],
      ["Warranty", "12 months"],
    ],
  },
  {
    id: "iridium-plugs",
    sku: "TBG-ENG-004",
    name: "Iridium Spark Plug Set",
    category: "Engine",
    price: 32000,
    availability: "in-stock",
    image: "/img/spark.jpg",
    featured: false,
    badge: null,
    blurb:
      "Sharper starts, smoother idle, better fuel behaviour. A small part with an outsized effect on how the engine feels.",
    description:
      "A matched set of four iridium-tipped spark plugs. The fine electrode holds its gap far longer than copper plugs, which keeps ignition consistent as the engine ages. Recommended alongside air filter and oil service for a noticeable refresh in responsiveness.",
    specs: [
      ["Quantity", "Set of 4"],
      ["Electrode", "Iridium"],
      ["Gap", "Pre-set"],
      ["Service life", "Up to 60,000 km"],
      ["Fits", "Confirm by engine"],
    ],
  },
  {
    id: "floor-mats",
    sku: "TBG-INT-004",
    name: "All-Weather Floor Mat Set",
    category: "Interior",
    price: 38000,
    availability: "in-stock",
    image: "/img/interior.jpg",
    featured: false,
    badge: null,
    blurb:
      "Deep channels that trap dust, mud and spilled coffee before they reach the carpet. Trims to fit.",
    description:
      "A four-piece all-weather mat set with raised edges and deep channels. The rubberised compound grips the floor and stays put, and the surface rinses clean with water. Universal sizing with trim lines on the underside so it can be cut to the contours of your footwell.",
    specs: [
      ["Pieces", "4 (front and rear)"],
      ["Material", "Rubberised polymer"],
      ["Colour", "Graphite"],
      ["Care", "Rinse and air dry"],
      ["Fit", "Trimmable universal"],
    ],
  },
  {
    id: "intake-kit",
    sku: "TBG-ENG-021",
    name: "Performance Air Intake Kit",
    category: "Engine",
    price: 145000,
    availability: "on-order",
    image: "/img/engine.jpg",
    featured: false,
    badge: "On order",
    blurb:
      "A freer breathing path and a richer induction note. We order to your engine code and fit it in-house.",
    description:
      "A shielded cold-air intake with a reusable high-flow filter. The heat shield separates the filter from engine bay temperatures so the charge stays dense. Supplied as a vehicle-specific kit — share your engine code and we will confirm fitment before ordering.",
    specs: [
      ["Type", "Shielded cold air intake"],
      ["Filter", "Reusable, washable"],
      ["Fitment", "Vehicle-specific"],
      ["Lead time", "5–10 working days"],
      ["Install", "In-house available"],
    ],
  },
];

export const availabilityLabel: Record<Availability, { label: string; dot: string }> = {
  "in-stock": { label: "In stock", dot: "dot--live" },
  "low-stock": { label: "Low stock", dot: "dot--low" },
  "on-order": { label: "On order", dot: "dot--out" },
};

export function formatRwf(value: number): string {
  return `RWF ${value.toLocaleString("en-US")}`;
}

export function getProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}
