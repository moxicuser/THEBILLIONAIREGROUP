-- The Billionaire Group — demo seed
-- Safe to re-run: every insert is keyed on a natural unique column.
-- Replace with real catalogue and photography before launch.

begin;

insert into categories (slug, name, division, sort_order) values
  ('braking',        'Braking',        'automotive', 10),
  ('lighting',       'Lighting',       'automotive', 20),
  ('wheels-tyres',   'Wheels & Tyres', 'automotive', 30),
  ('fluids-care',    'Fluids & Care',  'automotive', 40),
  ('electrical',     'Electrical',     'automotive', 50),
  ('engine',         'Engine',         'automotive', 60),
  ('interior',       'Interior',       'automotive', 70),
  ('container-transport', 'Container transport', 'logistics', 80)
on conflict (slug) do nothing;

insert into brands (slug, name) values
  ('tbg-select', 'TBG Select')
on conflict (slug) do nothing;

insert into products (
  sku, slug, name, category_id, brand_id, summary, description, specs,
  price_rwf, availability, stock_qty, is_featured, seo_title
) values
  (
    'TBG-BRK-001', 'brake-pads', 'Ceramic Brake Pad Set',
    (select id from categories where slug = 'braking'),
    (select id from brands where slug = 'tbg-select'),
    'Low-dust ceramic compound with stable bite from cold. Quiet under light braking and consistent when the road gets serious.',
    'A front-axle ceramic pad set engineered for daily driving in stop-start traffic. The compound runs cooler and cleaner than standard semi-metallic pads, protecting alloy wheels from heavy dust while keeping pedal feel predictable. Includes fitting hardware and anti-squeal shims.',
    '{"Position":"Front axle","Compound":"Ceramic","Includes":"4 pads, shims, hardware","Warranty":"6 months","Fits":"Confirm by vehicle model"}',
    45000, 'in_stock', 24, true, 'Ceramic Brake Pad Set | The Billionaire Group'
  ),
  (
    'TBG-LGT-001', 'led-headlamp', 'LED Headlamp Assembly',
    (select id from categories where slug = 'lighting'),
    (select id from brands where slug = 'tbg-select'),
    'A crisp, modern beam pattern with a sealed housing that shrugs off dust and rain. Plug-in fitment, no cutting.',
    'A complete replacement headlamp unit with a projector-style LED beam and integrated daytime running light. The sealed polycarbonate lens is UV-stabilised for our sun, and the housing is gasket-sealed against dust and water. Supplied with a plug-and-play harness for supported models.',
    '{"Type":"Projector LED","Lens":"UV-stabilised polycarbonate","Colour":"6000K neutral white","Fitment":"Plug and play","Warranty":"12 months"}',
    120000, 'in_stock', 10, true, 'LED Headlamp Assembly | The Billionaire Group'
  ),
  (
    'TBG-WHL-017', 'alloy-wheel', '17" Alloy Wheel',
    (select id from categories where slug = 'wheels-tyres'),
    (select id from brands where slug = 'tbg-select'),
    'A clean multi-spoke design that lifts the whole stance of the car. Balanced, pressure-tested and ready to mount.',
    'A single 17-inch alloy wheel finished in satin graphite. Each unit is pressure-tested and spin-balanced before it leaves the shop. Suited to a wide range of sedans and compact SUVs — send us your vehicle details and we will confirm offset and tyre sizing before you commit.',
    '{"Diameter":"17 inches","Finish":"Satin graphite","Bolt pattern":"Confirm by vehicle","Condition":"New","Sold as":"Single wheel"}',
    185000, 'in_stock', 3, true, '17" Alloy Wheel | The Billionaire Group'
  ),
  (
    'TBG-FLD-005', 'synthetic-oil', 'Fully Synthetic 5W-30 · 5L',
    (select id from categories where slug = 'fluids-care'),
    (select id from brands where slug = 'tbg-select'),
    'The oil we put in our own vehicles. Stable at high temperature, easy on cold starts, sold by the 5-litre pack.',
    'A fully synthetic 5W-30 engine oil for petrol and light diesel engines. Designed for high ambient temperatures and short urban duty cycles, with detergents that keep the internals clean between services. One 5-litre pack covers a standard service on most passenger cars.',
    '{"Viscosity":"5W-30","Type":"Fully synthetic","Volume":"5 litres","Standard":"API SP / ACEA C3","Origin":"Imported"}',
    42500, 'in_stock', 40, true, 'Fully Synthetic 5W-30 | The Billionaire Group'
  ),
  (
    'TBG-ELE-070', 'battery-12v', 'Heavy-Duty Battery · 12V 70Ah',
    (select id from categories where slug = 'electrical'),
    (select id from brands where slug = 'tbg-select'),
    'Cold-cranking muscle for early starts and a sealed build that tolerates heat. Free fitment in Kigali.',
    'A maintenance-free 12V battery rated at 70Ah with strong cold-cranking performance. The reinforced casing and sealed calcium plates are built for hot climates and vibration. We test your charging system before fitting so a new battery is not masking an old fault.',
    '{"Voltage":"12V","Capacity":"70Ah","Type":"Maintenance-free","Terminals":"Standard posts","Warranty":"12 months"}',
    98000, 'in_stock', 18, false, 'Heavy-Duty Battery 12V 70Ah | The Billionaire Group'
  ),
  (
    'TBG-ENG-004', 'iridium-plugs', 'Iridium Spark Plug Set',
    (select id from categories where slug = 'engine'),
    (select id from brands where slug = 'tbg-select'),
    'Sharper starts, smoother idle, better fuel behaviour. A small part with an outsized effect on how the engine feels.',
    'A matched set of four iridium-tipped spark plugs. The fine electrode holds its gap far longer than copper plugs, which keeps ignition consistent as the engine ages. Recommended alongside air filter and oil service for a noticeable refresh in responsiveness.',
    '{"Quantity":"Set of 4","Electrode":"Iridium","Gap":"Pre-set","Service life":"Up to 60,000 km","Fits":"Confirm by engine"}',
    32000, 'in_stock', 30, false, 'Iridium Spark Plug Set | The Billionaire Group'
  ),
  (
    'TBG-INT-004', 'floor-mats', 'All-Weather Floor Mat Set',
    (select id from categories where slug = 'interior'),
    (select id from brands where slug = 'tbg-select'),
    'Deep channels that trap dust, mud and spilled coffee before they reach the carpet. Trims to fit.',
    'A four-piece all-weather mat set with raised edges and deep channels. The rubberised compound grips the floor and stays put, and the surface rinses clean with water. Universal sizing with trim lines on the underside so it can be cut to the contours of your footwell.',
    '{"Pieces":"4 (front and rear)","Material":"Rubberised polymer","Colour":"Graphite","Care":"Rinse and air dry","Fit":"Trimmable universal"}',
    38000, 'in_stock', 22, false, 'All-Weather Floor Mat Set | The Billionaire Group'
  ),
  (
    'TBG-ENG-021', 'intake-kit', 'Performance Air Intake Kit',
    (select id from categories where slug = 'engine'),
    (select id from brands where slug = 'tbg-select'),
    'A freer breathing path and a richer induction note. We order to your engine code and fit it in-house.',
    'A shielded cold-air intake with a reusable high-flow filter. The heat shield separates the filter from engine bay temperatures so the charge stays dense. Supplied as a vehicle-specific kit — share your engine code and we will confirm fitment before ordering.',
    '{"Type":"Shielded cold air intake","Filter":"Reusable, washable","Fitment":"Vehicle-specific","Lead time":"5–10 working days","Install":"In-house available"}',
    145000, 'on_order', null, false, 'Performance Air Intake Kit | The Billionaire Group'
  )
on conflict (slug) do update set
  name        = excluded.name,
  summary     = excluded.summary,
  description = excluded.description,
  specs       = excluded.specs,
  price_rwf   = excluded.price_rwf,
  availability = excluded.availability,
  stock_qty   = excluded.stock_qty,
  is_featured = excluded.is_featured,
  seo_title   = excluded.seo_title;

insert into product_images (product_id, path, alt, sort_order)
select p.id, v.path, v.alt, 0
from (values
  ('brake-pads',    '/img/brakes.jpg',     'Ceramic brake pad set'),
  ('led-headlamp',  '/img/headlights.jpg', 'LED headlamp assembly'),
  ('alloy-wheel',   '/img/wheel.jpg',      '17 inch alloy wheel'),
  ('synthetic-oil', '/img/oil.jpg',        'Fully synthetic 5W-30 engine oil'),
  ('battery-12v',   '/img/battery.jpg',    'Heavy-duty 12V battery'),
  ('iridium-plugs', '/img/spark.jpg',      'Iridium spark plug set'),
  ('floor-mats',    '/img/interior.jpg',   'All-weather floor mat set'),
  ('intake-kit',    '/img/engine.jpg',     'Performance air intake kit')
) as v(slug, path, alt)
join products p on p.slug = v.slug
where not exists (
  select 1 from product_images pi where pi.product_id = p.id and pi.path = v.path
);

-- Placeholder delivery fees. Confirm real zones and prices before launch.
insert into delivery_zones (name, district, fee_rwf, eta_text, sort_order)
select v.name, v.district, v.fee_rwf, v.eta_text, v.sort_order
from (values
  ('Kigali delivery', 'Gasabo / Kicukiro / Nyarugenge', 5000,  'Same or next working day', 10),
  ('Upcountry delivery', null,                          15000, '2–3 working days',        20)
) as v(name, district, fee_rwf, eta_text, sort_order)
where not exists (select 1 from delivery_zones dz where dz.name = v.name);

insert into gallery_images (path, alt, caption, category, sort_order)
select v.path, v.alt, v.caption, v.category, v.sort_order
from (values
  ('/img/hero-port.jpg',   'Container terminal at the port',        'Container terminal - port collection', 'Logistics', 10),
  ('/img/headlights.jpg',  'Headlamp units on the parts counter',   'Lighting range - parts counter',       'Automotive', 20),
  ('/img/truck.jpg',       'Container truck on the corridor',       'Corridor haulage - on the road',       'Logistics', 30),
  ('/img/brakes.jpg',      'Brake components for workshop supply',  'Brake components - workshop supply',   'Automotive', 40),
  ('/img/forklift.jpg',    'Forklift loading a container',          'Container loading - handling',         'Logistics', 50),
  ('/img/wheel.jpg',       'Alloy wheel in the tyre bay',           'Alloy wheel - wheel and tyre bay',     'Automotive', 60),
  ('/img/warehouse.jpg',   'Pallet racking inside the warehouse',   'Pallet racking - storage',             'Logistics', 70),
  ('/img/engine.jpg',      'Engine bay with performance parts',     'Engine bay - performance parts',       'Automotive', 80),
  ('/img/ship-sunset.jpg', 'Cargo ship at dusk',                    'Port at dusk - import cycle',          'Logistics', 90),
  ('/img/interior.jpg',    'Cabin interior and accessories',        'Cabin accessories - interior',         'Automotive', 100),
  ('/img/truck-bridge.jpg','Truck crossing a highway bridge',       'Highway transit - long haul',          'Logistics', 110),
  ('/img/oil.jpg',         'Engine oil bottles on a shelf',         'Engine oils - fluids and care',        'Automotive', 120)
) as v(path, alt, caption, category, sort_order)
where not exists (select 1 from gallery_images gi where gi.path = v.path);

insert into settings (key, value, is_public) values
  ('company_name',    '"The Billionaire Group"', true),
  ('phone',           '"+250785325360"',          true),
  ('whatsapp',        '"+250785325360"',          true),
  ('email',           '"moxicuser@gmail.com"',    true),
  ('hours',           'null',                     true),
  ('address',         'null',                     true),
  ('socials',         '{}',                       true),
  ('payments_enabled','[]',                       false)
on conflict (key) do update set value = excluded.value, is_public = excluded.is_public;

commit;
