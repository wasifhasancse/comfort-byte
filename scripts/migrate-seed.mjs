import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { Pool } from "pg";

function loadEnvFile(filename) {
  const fullPath = path.join(process.cwd(), filename);
  if (!fs.existsSync(fullPath)) return;
  const lines = fs.readFileSync(fullPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

// Per Neon guidance, prefer direct/unpooled connection for schema migrations.
const connectionString =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || process.env.DB_URI;

if (!connectionString) {
  console.error("ERROR: DATABASE_URL_UNPOOLED, DATABASE_URL, or DB_URI is missing.");
  process.exit(1);
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

const isLocal =
  connectionString.includes("localhost") || connectionString.includes("127.0.0.1");

const pool = new Pool({
  connectionString,
  ssl: isLocal ? undefined : { rejectUnauthorized: false },
});

const SEED_CATEGORIES = [
  { slug: "brakes", name: "Brakes", description: "Drilled rotors, ceramic brake pads, calipers, and mounting hardware engineered for consistent stopping power.", image: "/images/part-brakes.jpg", featured: true, sortOrder: 1 },
  { slug: "lighting", name: "Lighting", description: "LED headlight assemblies, smoked tail lights, projector fog lamps, and mirror signal units built for clear visibility.", image: "/images/part-headlight.jpg", featured: true, sortOrder: 2 },
  { slug: "filters", name: "Filters", description: "High-flow oil cartridges, pleated engine air filters, and cabin filtration designed to protect critical assemblies.", image: "/images/part-filters.jpg", featured: true, sortOrder: 3 },
  { slug: "engine-parts", name: "Engine Parts", description: "Precision engine blocks, intake assemblies, gaskets, and mechanical rebuild components meeting OEM tolerances.", image: "/images/part-engine.jpg", featured: true, sortOrder: 4 },
  { slug: "suspension", name: "Suspension", description: "Adjustable coilovers, monotube shocks, struts, and control kits tuned for balanced ride comfort and corner stability.", image: "/images/part-suspension.jpg", featured: true, sortOrder: 5 },
  { slug: "batteries", name: "Batteries", description: "Sealed AGM and EFB starter batteries engineered for reliable cold-cranking power and start-stop systems.", image: "/images/part-engine.jpg", featured: true, sortOrder: 6 },
  { slug: "ignition", name: "Ignition", description: "Iridium spark plugs, ignition coils, and wiring sets delivering crisp throttle response and clean combustion.", image: "/images/part-belts.jpg", featured: true, sortOrder: 7 },
  { slug: "belts-drive", name: "Belts & Drive", description: "Ribbed serpentine belts, tensioners, idler pulleys, and drive kits built to prevent slip under load.", image: "/images/part-belts.jpg", featured: true, sortOrder: 8 },
  { slug: "oils-fluids", name: "Oils & Fluids", description: "Fully synthetic motor oils, brake fluids, and engine coolants formulated for modern turbocharged engines.", image: "/images/part-oil.jpg", featured: false, sortOrder: 9 },
  { slug: "accessories", name: "Exterior & Mirrors", description: "Direct-fit side wing mirrors, trim housings, and replacement exterior hardware with integrated turn signals.", image: "/images/part-taillight.jpg", featured: false, sortOrder: 10 },
];

const SEED_BRANDS = [
  { slug: "bosch", name: "Bosch", country: "Germany", founded: 1886, specialty: "Electrical, Lighting & Braking", description: "Global automotive supplier delivering OE-grade lighting units, braking hardware, batteries, and sensor systems." },
  { slug: "brembo", name: "Brembo", country: "Italy", founded: 1961, specialty: "High-Performance Brake Systems", description: "Italian braking specialist known for ventilated rotors, multi-piston calipers, and low-dust ceramic pads." },
  { slug: "mann-filter", name: "Mann-Filter", country: "Germany", founded: 1941, specialty: "Filtration Systems", description: "Precision filtration elements for oil, air, fuel, and cabin systems tested to strict original-equipment standards." },
  { slug: "bilstein", name: "Bilstein", country: "Germany", founded: 1954, specialty: "Suspension & Dampers", description: "Performance suspension manufacturer producing coilover assemblies, gas-pressure shock absorbers, and lowering kits." },
  { slug: "varta", name: "Varta", country: "Germany", founded: 1887, specialty: "AGM & EFB Batteries", description: "Engineered automotive starter batteries supporting modern start-stop vehicles and high electrical loads." },
  { slug: "ngk", name: "NGK", country: "Japan", founded: 1936, specialty: "Ignition & Spark Plugs", description: "Leading ignition technology manufacturer specializing in iridium-tipped spark plugs and high-output coils." },
  { slug: "castrol", name: "Castrol", country: "United Kingdom", founded: 1899, specialty: "Synthetic Lubricants", description: "Advanced synthetic motor oils and driveline fluids formulated for extended wear protection and efficiency." },
  { slug: "hella", name: "Hella", country: "Germany", founded: 1899, specialty: "Automotive Lighting & Optics", description: "Innovative optical engineering covering LED headlights, rear lamps, fog lights, and exterior electronics." },
];

const ALL_COMMON_FITMENT = [
  { make: "BMW", model: "3 Series (G20)", years: [2019, 2020, 2021, 2022, 2023, 2024] },
  { make: "Audi", model: "A4 (B9)", years: [2019, 2020, 2021, 2022, 2023, 2024] },
  { make: "Mercedes-Benz", model: "C-Class (W206)", years: [2022, 2023, 2024] },
  { make: "Volkswagen", model: "Golf VIII", years: [2020, 2021, 2022, 2023, 2024] },
  { make: "Toyota", model: "Corolla (E210)", years: [2020, 2021, 2022, 2023, 2024] },
  { make: "Ford", model: "Focus IV", years: [2019, 2020, 2021, 2022, 2023, 2024] },
];

const SEED_PRODUCTS = [
  {
    id: "prod-led-headlight", slug: "led-headlight-assembly", name: "LED Headlight Assembly",
    tagline: "Brighter. Safer. Smarter.",
    description: "Upgrade your night visibility with direct-fit LED projector headlights featuring crisp daytime running light signatures, sealed weatherproof housings, and plug-and-play OE harness connectors.",
    highlights: ["Ultra-bright 6000K LED projector optics", "Sealed IP67 polycarbonate lens and aluminum heatsink", "Direct bolt-on installation with factory harness"],
    categorySlug: "lighting", brandSlug: "hella", oemNumber: "63119481701", sku: "HLA-LED-701",
    price: 249.99, originalPrice: 299.99, rating: 4.8, reviewCount: 1245, stock: 24,
    badge: "Sale", collection: "lighting", isFeatured: true, isBestseller: true,
    images: ["/images/part-headlight.jpg", "/images/part-headlight-installed.jpg", "/images/part-taillight.jpg", "/images/hero-parts-pedestal.jpg"],
    featureImage: "/images/part-headlight-installed.jpg",
    variants: [
      { id: "black", label: "Black Housing", hex: "#111318" },
      { id: "silver", label: "Chrome Trim", hex: "#9ca3af" },
      { id: "blue", label: "Laser Blue Accent", hex: "#2563eb" },
      { id: "red", label: "Crimson Accent", hex: "#d71920" },
    ],
    specs: [
      { label: "Color Temperature", value: "6000K Pure White" },
      { label: "Luminous Flux", value: "4,800 lm per unit" },
      { label: "Voltage", value: "12V DC (CAN-Bus ready)" },
      { label: "Waterproof Rating", value: "IP67 Sealed" },
    ],
    warranty: "2 Years Warranty", weightKg: 3.4, fitment: ALL_COMMON_FITMENT.slice(0, 3),
  },
  {
    id: "prod-brake-disc", slug: "performance-brake-disc", name: "Performance Brake Disc",
    tagline: "Cross-drilled cooling and fade resistance.",
    description: "High-carbon ventilated brake rotor paired with corrosion-resistant geometry and precision balancing for responsive pedal feel under heavy road loads.",
    highlights: ["Cross-drilled and vented rotor face for rapid heat dissipation", "Anti-corrosion UV coating on hub and outer fins", "Direct OE diameter and bolt pattern fitment"],
    categorySlug: "brakes", brandSlug: "brembo", oemNumber: "34116860908", sku: "BRM-DSC-908",
    price: 49.99, originalPrice: 64.99, rating: 4.8, reviewCount: 126, stock: 42,
    badge: "Bestseller", collection: "performance", isFeatured: true, isBestseller: true,
    images: ["/images/part-brakes.jpg", "/images/part-brake-pads.jpg"], featureImage: "/images/banner-performance.jpg",
    variants: [
      { id: "red-caliper", label: "Red Caliper Kit", hex: "#d71920", priceDelta: 35 },
      { id: "silver-rotor", label: "Rotor Only (Silver)", hex: "#9ca3af" },
      { id: "matte-black", label: "Anodized Hat (Black)", hex: "#111318" },
    ],
    specs: [{ label: "Outer Diameter", value: "348 mm" }, { label: "Disc Thickness", value: "30 mm" }, { label: "Construction", value: "High-Carbon Cast Iron" }],
    warranty: "2 Years Warranty", weightKg: 9.8, fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-brake-pad-set", slug: "ceramic-brake-pad-set", name: "Brake Pad Set",
    tagline: "Low-dust ceramic compound with quiet shims.",
    description: "Complete four-pad front axle set engineered with chamfered edges and multi-layer damping shims for quiet braking and minimal wheel dust.",
    highlights: ["Low-copper ceramic friction formulation", "Noise-damping stainless backing shims included", "ECE R90 certified"],
    categorySlug: "brakes", brandSlug: "brembo", oemNumber: "34106888459", sku: "BRM-PAD-459",
    price: 49.99, originalPrice: null, rating: 4.8, reviewCount: 120, stock: 68,
    badge: "Popular", collection: "maintenance", isFeatured: true, isBestseller: false,
    images: ["/images/part-brake-pads.jpg", "/images/part-brakes.jpg"], featureImage: "/images/part-brake-pads.jpg",
    variants: [{ id: "front", label: "Front Axle Set", hex: "#111318" }, { id: "rear", label: "Rear Axle Set", hex: "#6b7280", priceDelta: -8 }],
    specs: [{ label: "Material", value: "Ceramic Low-Metallic" }, { label: "Certification", value: "ECE R90" }],
    warranty: "2 Years Warranty", weightKg: 2.1, fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-oil-filter", slug: "high-flow-oil-filter", name: "High-Flow Oil Filter",
    tagline: "Fine synthetic filtration for extended drain intervals.",
    description: "Multi-layer pleated cartridge and spin-on filter assembly capturing micro-particles down to 20 microns while preserving cold-start oil pressure.",
    highlights: ["Reinforced synthetic media resists collapse", "Includes fluoroelastomer O-ring gasket kit"],
    categorySlug: "filters", brandSlug: "mann-filter", oemNumber: "11428575211", sku: "MNF-OIL-211",
    price: 19.99, originalPrice: null, rating: 4.9, reviewCount: 156, stock: 112,
    badge: "Popular", collection: "maintenance", isFeatured: false, isBestseller: true,
    images: ["/images/part-filters.jpg", "/images/part-air-filter.jpg"], featureImage: "/images/part-filters.jpg",
    variants: [{ id: "single", label: "Single Kit", hex: "#d97706" }, { id: "duo", label: "2-Pack Service Set", hex: "#111318", priceDelta: 15 }],
    specs: [{ label: "Micron Rating", value: "20 µm Nominal" }, { label: "Height", value: "134 mm" }],
    warranty: "2 Years Warranty", weightKg: 0.45, fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-air-filter", slug: "engine-air-filter", name: "Air Filter",
    tagline: "Clean intake airflow and dust protection.",
    description: "Direct-replacement panel engine air filter built with deep-pleated cellulose media and molded elastomer perimeter sealing.",
    highlights: ["High dust-holding capacity", "Molded EPDM gasket seal", "5-minute drop-in replacement"],
    categorySlug: "filters", brandSlug: "mann-filter", oemNumber: "13718577171", sku: "MNF-AIR-171",
    price: 19.99, originalPrice: 24.99, rating: 4.6, reviewCount: 87, stock: 85,
    badge: null, collection: "maintenance", isFeatured: true, isBestseller: false,
    images: ["/images/part-air-filter.jpg", "/images/part-filters.jpg"], featureImage: "/images/part-air-filter.jpg",
    variants: [{ id: "standard", label: "Standard Panel", hex: "#d97706" }],
    specs: [{ label: "Dimensions", value: "276 × 228 × 46 mm" }],
    warranty: "2 Years Warranty", weightKg: 0.38, fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-suspension-kit", slug: "sport-suspension-kit", name: "Sport Suspension Kit",
    tagline: "Controlled damping with responsive ride balance.",
    description: "Monotube coilover damper and progressive spring assembly crafted for sharper turn-in and reduced body roll.",
    highlights: ["Height-adjustable spring perch range (15–45 mm)", "Nitrogen-charged monotube gas shock"],
    categorySlug: "suspension", brandSlug: "bilstein", oemNumber: "47-298412", sku: "BLS-COIL-412",
    price: 199.99, originalPrice: 239.99, rating: 4.8, reviewCount: 87, stock: 8,
    badge: "Sale", collection: "performance", isFeatured: false, isBestseller: true,
    images: ["/images/part-suspension.jpg"], featureImage: "/images/banner-performance.jpg",
    variants: [{ id: "street", label: "Street Spec", hex: "#111318" }, { id: "track", label: "Sport Firm Spec", hex: "#d71920", priceDelta: 30 }],
    specs: [{ label: "Shock Design", value: "Gas-Pressure Monotube" }, { label: "Lowering Range", value: "15–45 mm" }],
    warranty: "2 Years Warranty", weightKg: 6.2, fitment: ALL_COMMON_FITMENT.slice(0, 4),
  },
  {
    id: "prod-car-battery", slug: "agm-car-battery", name: "AGM Car Battery 80Ah",
    tagline: "Reliable starting power for start-stop engines.",
    description: "Absorbent Glass Mat 12V starter battery delivering high cold-cranking amperage and zero-maintenance sealed casing.",
    highlights: ["800 CCA cold-cranking output", "Spill-proof sealed AGM internal architecture"],
    categorySlug: "batteries", brandSlug: "varta", oemNumber: "580901080", sku: "VRT-AGM-080",
    price: 129.99, originalPrice: null, rating: 4.7, reviewCount: 113, stock: 31,
    badge: null, collection: "electrical", isFeatured: true, isBestseller: true,
    images: ["/images/part-engine.jpg"], featureImage: "/images/part-engine.jpg",
    variants: [{ id: "70ah", label: "70Ah / 760 CCA", hex: "#6b7280", priceDelta: -15 }, { id: "80ah", label: "80Ah / 800 CCA", hex: "#111318" }],
    specs: [{ label: "Voltage", value: "12 V" }, { label: "Capacity", value: "80 Ah" }, { label: "CCA", value: "800 A (EN)" }],
    warranty: "3 Years Warranty", weightKg: 22.8, fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-engine-oil", slug: "synthetic-engine-oil-5l", name: "Engine Oil 5L (5W-30)",
    tagline: "Full synthetic wear protection for modern engines.",
    description: "Low-SAPS full synthetic 5W-30 engine oil designed for direct-injection gasoline and diesel engines with particulate filters.",
    highlights: ["Maintains stable viscosity across wide temperatures", "Protects turbocharger bearings"],
    categorySlug: "oils-fluids", brandSlug: "castrol", oemNumber: "83212465849", sku: "CST-5W30-5L",
    price: 29.99, originalPrice: 36.99, rating: 4.7, reviewCount: 98, stock: 140,
    badge: "Sale", collection: "maintenance", isFeatured: true, isBestseller: false,
    images: ["/images/part-oil.jpg"], featureImage: "/images/part-oil.jpg",
    variants: [{ id: "5w30", label: "5W-30 LL", hex: "#111318" }, { id: "0w20", label: "0W-20 Hybrid", hex: "#2563eb", priceDelta: 5 }],
    specs: [{ label: "Viscosity Grade", value: "SAE 5W-30" }, { label: "Volume", value: "5 Liters" }],
    warranty: "Sealed Fresh Batch Guarantee", weightKg: 4.6, fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-spark-plugs", slug: "iridium-spark-plug-set", name: "Spark Plug Set",
    tagline: "Crisp ignition and steady fuel efficiency.",
    description: "Matched set of laser-welded iridium spark plugs engineered for stable spark arc generation and consistent performance.",
    highlights: ["Fine-wire iridium center electrode", "Pre-gapped straight from factory"],
    categorySlug: "ignition", brandSlug: "ngk", oemNumber: "12120040551", sku: "NGK-IR-551",
    price: 24.99, originalPrice: null, rating: 4.7, reviewCount: 73, stock: 94,
    badge: null, collection: "maintenance", isFeatured: true, isBestseller: false,
    images: ["/images/part-belts.jpg"], featureImage: "/images/part-belts.jpg",
    variants: [{ id: "4pack", label: "Set of 4 Plugs", hex: "#9ca3af" }, { id: "6pack", label: "Set of 6 Plugs", hex: "#111318", priceDelta: 12 }],
    specs: [{ label: "Electrode", value: "Laser Iridium" }, { label: "Gap", value: "0.8 mm" }],
    warranty: "2 Years Warranty", weightKg: 0.25, fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-serpentine-belt", slug: "serpentine-drive-belt-kit", name: "Serpentine Belt & Pulley Kit",
    tagline: "Quiet accessory drive without slip or chirp.",
    description: "EPDM ribbed serpentine drive belt bundled with a precision-bearing metallic idler pulley.",
    highlights: ["Crack-resistant EPDM rubber", "Sealed ball-bearing steel idler pulley"],
    categorySlug: "belts-drive", brandSlug: "bosch", oemNumber: "11288604266", sku: "BSH-BLT-266",
    price: 38.5, originalPrice: null, rating: 4.6, reviewCount: 64, stock: 48,
    badge: null, collection: "maintenance", isFeatured: false, isBestseller: false,
    images: ["/images/part-belts.jpg"], featureImage: "/images/part-belts.jpg",
    variants: [{ id: "kit", label: "Belt + Pulley Kit", hex: "#111318" }],
    specs: [{ label: "Ribs", value: "6 PK" }, { label: "Length", value: "1,660 mm" }],
    warranty: "2 Years Warranty", weightKg: 1.15, fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-engine-assembly", slug: "core-engine-block-assembly", name: "Engine Core Assembly",
    tagline: "Precision-machined aluminum short block.",
    description: "Complete remanufactured aluminum engine core assembly featuring honed cylinders and balanced rotating internals.",
    highlights: ["CNC-decked cylinder head surface", "Pressure-tested cooling jackets"],
    categorySlug: "engine-parts", brandSlug: "bosch", oemNumber: "11002455820", sku: "BSH-ENG-820",
    price: 1299.0, originalPrice: 1499.0, rating: 4.9, reviewCount: 28, stock: 4,
    badge: "New", collection: "performance", isFeatured: false, isBestseller: false,
    images: ["/images/part-engine.jpg"], featureImage: "/images/part-engine.jpg",
    variants: [{ id: "20t", label: "2.0L Turbo Spec", hex: "#6b7280" }],
    specs: [{ label: "Displacement", value: "1,998 cc Inline-4" }, { label: "Dry Weight", value: "84 kg" }],
    warranty: "2 Years Warranty", weightKg: 84, fitment: ALL_COMMON_FITMENT.slice(0, 2),
  },
  {
    id: "prod-led-taillight", slug: "led-tail-light", name: "LED Tail Light",
    tagline: "Crisp crimson light bar with instant response.",
    description: "Smoked-lens rear LED tail lamp delivering sharp brake illumination and direct plug-in weather sealing.",
    highlights: ["Fast-lighting SMD LED brake array", "UV-protected smoked outer lens"],
    categorySlug: "lighting", brandSlug: "hella", oemNumber: "63217492104", sku: "HLA-TL-104",
    price: 129.99, originalPrice: 149.99, rating: 4.7, reviewCount: 214, stock: 29,
    badge: null, collection: "lighting", isFeatured: false, isBestseller: false,
    images: ["/images/part-taillight.jpg", "/images/part-headlight.jpg"], featureImage: "/images/part-taillight.jpg",
    variants: [{ id: "smoked", label: "Smoked Red", hex: "#991b1b" }, { id: "clear", label: "Clear Red", hex: "#d71920" }],
    specs: [{ label: "Light Type", value: "Full LED" }, { label: "Seal Rating", value: "IP67" }],
    warranty: "2 Years Warranty", weightKg: 2.1, fitment: ALL_COMMON_FITMENT.slice(0, 3),
  },
  {
    id: "prod-fog-light", slug: "led-fog-light", name: "Fog Light",
    tagline: "Focused wide-beam cut-through in rain and mist.",
    description: "Compact round LED projector fog light housed in anodized aluminum with wide low-glare cutoff beam pattern.",
    highlights: ["Sharp horizontal cutoff eliminates glare", "Shock-resistant die-cast bezel"],
    categorySlug: "lighting", brandSlug: "hella", oemNumber: "63177489302", sku: "HLA-FOG-302",
    price: 89.99, originalPrice: null, rating: 4.6, reviewCount: 92, stock: 37,
    badge: null, collection: "lighting", isFeatured: false, isBestseller: false,
    images: ["/images/part-headlight-installed.jpg"], featureImage: "/images/part-headlight-installed.jpg",
    variants: [{ id: "white", label: "5500K White", hex: "#e5e7eb" }, { id: "amber", label: "3000K Amber", hex: "#d97706" }],
    specs: [{ label: "Diameter", value: "90 mm" }, { label: "Ingress Rating", value: "IP68" }],
    warranty: "2 Years Warranty", weightKg: 0.9, fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-side-mirror", slug: "side-wing-mirror", name: "Side Mirror",
    tagline: "Heated electric wing mirror with LED turn indicator.",
    description: "Direct-fit replacement side wing mirror assembly with gloss black cap, integrated LED signal strip, and heated wide-angle glass.",
    highlights: ["Power-fold and heated glass", "Matches factory mounting points cleanly"],
    categorySlug: "accessories", brandSlug: "bosch", oemNumber: "51167488912", sku: "BSH-MIR-912",
    price: 74.99, originalPrice: 92.0, rating: 4.5, reviewCount: 68, stock: 7,
    badge: null, collection: "electrical", isFeatured: false, isBestseller: false,
    images: ["/images/part-headlight.jpg"], featureImage: "/images/part-headlight.jpg",
    variants: [{ id: "gloss-black", label: "Gloss Black", hex: "#111318" }, { id: "matte-grey", label: "Primer Grey", hex: "#9ca3af" }],
    specs: [{ label: "Adjustment", value: "Electric / Heated" }, { label: "Connector Pins", value: "7-Pin" }],
    warranty: "2 Years Warranty", weightKg: 1.85, fitment: ALL_COMMON_FITMENT,
  },
];

const SEED_PROMOS = [
  { code: "DRIVE10", label: "10% Off Orders Over £75", description: "Save 10% across any category when your cart subtotal reaches £75.", type: "percent", value: 10, minOrder: 75, categorySlug: null },
  { code: "AUTO50", label: "£15 Off Orders Over £150", description: "Flat £15 discount on large maintenance and upgrade baskets over £150.", type: "fixed", value: 15, minOrder: 150, categorySlug: null },
  { code: "BRAKES15", label: "15% Off Braking Parts", description: "Take 15% off rotors, calipers, and pad kits.", type: "percent", value: 15, minOrder: 40, categorySlug: "brakes" },
];

const SEED_REVIEWS = [
  { id: "rev-1", productSlug: "led-headlight-assembly", author: "Marco R.", rating: 5, title: "Exact bolt-on fit and crisp beam pattern", comment: "Installed both units in under an hour with zero error codes.", verified: true },
  { id: "rev-2", productSlug: "led-headlight-assembly", author: "Elena B.", rating: 5, title: "Clean daylight white color output", comment: "Massive visibility difference compared to halogen units.", verified: true },
  { id: "rev-3", productSlug: "performance-brake-disc", author: "Lucas T.", rating: 5, title: "Zero brake fade on mountain passes", comment: "Paired with ceramic pads. Initial bite is immediate.", verified: true },
  { id: "rev-4", productSlug: "high-flow-oil-filter", author: "Sofia M.", rating: 5, title: "Includes fresh O-rings in the box", comment: "Clean fit on my 10,000 km oil change service.", verified: true },
];

async function run() {
  const schemaPath = path.join(process.cwd(), "src", "lib", "db-schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");

  console.log("Applying schema to Neon Postgres...");
  await pool.query(schemaSql);

  console.log("Seeding categories...");
  for (const c of SEED_CATEGORIES) {
    await pool.query(
      `INSERT INTO categories (slug, name, description, image, featured, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (slug) DO NOTHING`,
      [c.slug, c.name, c.description, c.image, c.featured, c.sortOrder]
    );
  }

  console.log("Seeding brands...");
  for (const b of SEED_BRANDS) {
    await pool.query(
      `INSERT INTO brands (slug, name, country, founded, specialty, description)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (slug) DO NOTHING`,
      [b.slug, b.name, b.country, b.founded, b.specialty, b.description]
    );
  }

  console.log("Seeding products...");
  for (const p of SEED_PRODUCTS) {
    await pool.query(
      `INSERT INTO products (
        id, slug, name, tagline, description, highlights,
        category_slug, brand_slug, oem_number, sku, price, original_price,
        rating, review_count, stock, badge, collection, is_featured, is_bestseller,
        images, feature_image, variants, specs, warranty, weight_kg, fitment
      ) VALUES (
        $1,$2,$3,$4,$5,$6::jsonb,
        $7,$8,$9,$10,$11,$12,
        $13,$14,$15,$16,$17,$18,$19,
        $20::jsonb,$21,$22::jsonb,$23::jsonb,$24,$25,$26::jsonb
      ) ON CONFLICT (id) DO NOTHING`,
      [
        p.id, p.slug, p.name, p.tagline, p.description, JSON.stringify(p.highlights),
        p.categorySlug, p.brandSlug, p.oemNumber, p.sku, p.price, p.originalPrice,
        p.rating, p.reviewCount, p.stock, p.badge, p.collection, p.isFeatured, p.isBestseller,
        JSON.stringify(p.images), p.featureImage, JSON.stringify(p.variants),
        JSON.stringify(p.specs), p.warranty, p.weightKg, JSON.stringify(p.fitment),
      ]
    );
  }

  console.log("Seeding promo codes...");
  for (const pr of SEED_PROMOS) {
    await pool.query(
      `INSERT INTO promo_codes (code, label, description, type, value, min_order, category_slug, active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,TRUE)
       ON CONFLICT (code) DO NOTHING`,
      [pr.code, pr.label, pr.description, pr.type, pr.value, pr.minOrder, pr.categorySlug]
    );
  }

  console.log("Seeding reviews...");
  for (const r of SEED_REVIEWS) {
    await pool.query(
      `INSERT INTO reviews (id, product_slug, author, rating, title, comment, verified)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (id) DO NOTHING`,
      [r.id, r.productSlug, r.author, r.rating, r.title, r.comment, r.verified]
    );
  }

  console.log("Seeding store settings...");
  await pool.query(
    `INSERT INTO store_settings (key, value)
     VALUES ('general', $1::jsonb)
     ON CONFLICT (key) DO NOTHING`,
    [
      JSON.stringify({
        name: "AI Automotive",
        tagline: "Powered by Quality",
        phone: "+44 161 555 0148",
        email: "support@aiautomotive.example",
        address: "Unit 14, Trafford Park Way, Manchester M17 1EX, United Kingdom",
        city: "Manchester, UK",
        hours: "Mon - Sat: 08:30 - 19:00 GMT",
        freeShippingThreshold: 50,
        standardShippingCost: 6.99,
        expressShippingCost: 14.99,
        taxRate: 0,
      }),
    ]
  );

  // Seed admin user and demo customer if absent
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@aiautomotive.example").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@2026!";
  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, role, phone, default_city)
     VALUES ($1,$2,$3,$4,'admin',$5,$6)
     ON CONFLICT (email) DO NOTHING`,
    ["usr-admin-seed", "Store Admin", adminEmail, hashPassword(adminPassword), "+44 161 555 0148", "Manchester"]
  );

  const demoEmail = "demo@aiautomotive.example";
  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, role, phone, default_city)
     VALUES ($1,$2,$3,$4,'customer',$5,$6)
     ON CONFLICT (email) DO NOTHING`,
    ["usr-demo-seed", "Demo Driver", demoEmail, hashPassword("Driver@2026!"), "+44 161 555 0198", "Manchester"]
  );

  // Seed initial sample order
  await pool.query(
    `INSERT INTO orders (
      id, order_number, user_id, customer_email, status, payment_status,
      payment_reference, shipping_method, payment_method, address, items,
      subtotal, discount, shipping, tax, total, estimated_delivery
    ) VALUES (
      $1,$2,$3,$4,'Shipped','Paid',
      'CARD-SEED1001','standard','card',$5::jsonb,$6::jsonb,
      119.97,0,0,0,119.97,'2026-12-24'
    ) ON CONFLICT (id) DO NOTHING`,
    [
      "ord-seed-1001",
      "AI-2026-1001",
      "usr-demo-seed",
      demoEmail,
      JSON.stringify({
        fullName: "Demo Driver",
        email: demoEmail,
        phone: "+44 161 555 0198",
        street: "22 Deansgate",
        city: "Manchester",
        postalCode: "M3 1AZ",
        country: "United Kingdom",
      }),
      JSON.stringify([
        {
          productId: "prod-brake-disc",
          slug: "performance-brake-disc",
          name: "Performance Brake Disc",
          price: 49.99,
          quantity: 2,
          variantLabel: "Rotor Only (Silver)",
          variantHex: "#9ca3af",
          image: "/images/part-brakes.jpg",
          sku: "BRM-DSC-908",
        },
        {
          productId: "prod-oil-filter",
          slug: "high-flow-oil-filter",
          name: "High-Flow Oil Filter",
          price: 19.99,
          quantity: 1,
          variantLabel: "Single Kit",
          variantHex: "#d97706",
          image: "/images/part-filters.jpg",
          sku: "MNF-OIL-211",
        },
      ]),
    ]
  );

  const counts = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM categories) AS categories,
      (SELECT COUNT(*) FROM brands) AS brands,
      (SELECT COUNT(*) FROM products) AS products,
      (SELECT COUNT(*) FROM promo_codes) AS promo_codes,
      (SELECT COUNT(*) FROM orders) AS orders,
      (SELECT COUNT(*) FROM users) AS users
  `);
  console.log("Migration and seed complete:", counts.rows[0]);
  console.log(`Seeded admin login: ${adminEmail} (change password or set SEED_ADMIN_PASSWORD in production).`);
  await pool.end();
}

run().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
