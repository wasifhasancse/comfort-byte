import type {
  Brand,
  Category,
  FaqItem,
  Product,
  PromoCode,
  Review,
} from "@/types";

export const FREE_SHIPPING_THRESHOLD = 50;
export const STANDARD_SHIPPING_COST = 6.99;
export const EXPRESS_SHIPPING_COST = 14.99;
export const TAX_RATE = 0; // Prices include VAT for EU storefront display

export const STORE_INFO = {
  name: "AI Automotive",
  tagline: "Powered by Quality",
  phone: "+44 161 555 0148",
  email: "support@aiautomotive.example",
  address: "Unit 14, Trafford Park Way, Manchester M17 1EX, United Kingdom",
  city: "Manchester, UK",
  hours: "Mon - Sat: 08:30 - 19:00 GMT",
};

export const CATEGORIES: Category[] = [
  {
    slug: "brakes",
    name: "Brakes",
    description:
      "Drilled rotors, ceramic brake pads, calipers, and mounting hardware engineered for consistent stopping power.",
    image: "/images/part-brakes.jpg",
    featured: true,
  },
  {
    slug: "lighting",
    name: "Lighting",
    description:
      "LED headlight assemblies, smoked tail lights, projector fog lamps, and mirror signal units built for clear visibility.",
    image: "/images/part-headlight.jpg",
    featured: true,
  },
  {
    slug: "filters",
    name: "Filters",
    description:
      "High-flow oil cartridges, pleated engine air filters, and cabin filtration designed to protect critical assemblies.",
    image: "/images/part-filters.jpg",
    featured: true,
  },
  {
    slug: "engine-parts",
    name: "Engine Parts",
    description:
      "Precision engine blocks, intake assemblies, gaskets, and mechanical rebuild components meeting OEM tolerances.",
    image: "/images/part-engine.jpg",
    featured: true,
  },
  {
    slug: "suspension",
    name: "Suspension",
    description:
      "Adjustable coilovers, monotube shocks, struts, and control kits tuned for balanced ride comfort and corner stability.",
    image: "/images/part-suspension.jpg",
    featured: true,
  },
  {
    slug: "batteries",
    name: "Batteries",
    description:
      "Sealed AGM and EFB starter batteries engineered for reliable cold-cranking power and start-stop systems.",
    image: "/images/part-engine.jpg",
    featured: true,
  },
  {
    slug: "ignition",
    name: "Ignition",
    description:
      "Iridium spark plugs, ignition coils, and wiring sets delivering crisp throttle response and clean combustion.",
    image: "/images/part-belts.jpg",
    featured: true,
  },
  {
    slug: "belts-drive",
    name: "Belts & Drive",
    description:
      "Ribbed serpentine belts, tensioners, idler pulleys, and drive kits built to prevent slip under load.",
    image: "/images/part-belts.jpg",
    featured: true,
  },
  {
    slug: "oils-fluids",
    name: "Oils & Fluids",
    description:
      "Fully synthetic motor oils, brake fluids, and engine coolants formulated for modern turbocharged engines.",
    image: "/images/part-oil.jpg",
    featured: false,
  },
  {
    slug: "accessories",
    name: "Exterior & Mirrors",
    description:
      "Direct-fit side wing mirrors, trim housings, and replacement exterior hardware with integrated turn signals.",
    image: "/images/part-taillight.jpg",
    featured: false,
  },
];

export const BRANDS: Brand[] = [
  {
    slug: "bosch",
    name: "Bosch",
    country: "Germany",
    founded: 1886,
    specialty: "Electrical, Lighting & Braking",
    description:
      "Global automotive supplier delivering OE-grade lighting units, braking hardware, batteries, and sensor systems.",
  },
  {
    slug: "brembo",
    name: "Brembo",
    country: "Italy",
    founded: 1961,
    specialty: "High-Performance Brake Systems",
    description:
      "Italian braking specialist known for ventilated rotors, multi-piston calipers, and low-dust ceramic pads.",
  },
  {
    slug: "mann-filter",
    name: "Mann-Filter",
    country: "Germany",
    founded: 1941,
    specialty: "Filtration Systems",
    description:
      "Precision filtration elements for oil, air, fuel, and cabin systems tested to strict original-equipment standards.",
  },
  {
    slug: "bilstein",
    name: "Bilstein",
    country: "Germany",
    founded: 1954,
    specialty: "Suspension & Dampers",
    description:
      "Performance suspension manufacturer producing coilover assemblies, gas-pressure shock absorbers, and lowering kits.",
  },
  {
    slug: "varta",
    name: "Varta",
    country: "Germany",
    founded: 1887,
    specialty: "AGM & EFB Batteries",
    description:
      "Engineered automotive starter batteries supporting modern start-stop vehicles and high electrical loads.",
  },
  {
    slug: "ngk",
    name: "NGK",
    country: "Japan",
    founded: 1936,
    specialty: "Ignition & Spark Plugs",
    description:
      "Leading ignition technology manufacturer specializing in iridium-tipped spark plugs and high-output coils.",
  },
  {
    slug: "castrol",
    name: "Castrol",
    country: "United Kingdom",
    founded: 1899,
    specialty: "Synthetic Lubricants",
    description:
      "Advanced synthetic motor oils and driveline fluids formulated for extended wear protection and efficiency.",
  },
  {
    slug: "hella",
    name: "Hella",
    country: "Germany",
    founded: 1899,
    specialty: "Automotive Lighting & Optics",
    description:
      "Innovative optical engineering covering LED headlights, rear lamps, fog lights, and exterior electronics.",
  },
];

export const PROMO_CODES: PromoCode[] = [
  {
    code: "DRIVE10",
    label: "10% Off Orders Over £75",
    description: "Save 10% across any category when your cart subtotal reaches £75.",
    type: "percent",
    value: 10,
    minOrder: 75,
  },
  {
    code: "AUTO50",
    label: "£15 Off Orders Over £150",
    description: "Flat £15 discount on large maintenance and upgrade baskets over £150.",
    type: "fixed",
    value: 15,
    minOrder: 150,
  },
  {
    code: "BRAKES15",
    label: "15% Off Braking Parts",
    description: "Take 15% off rotors, calipers, and pad kits with no high minimum spend.",
    type: "percent",
    value: 15,
    minOrder: 40,
    categorySlug: "brakes",
  },
];

export const VEHICLE_FITMENT_OPTIONS: Array<{
  make: string;
  models: Array<{ model: string; years: number[] }>;
}> = [
  {
    make: "BMW",
    models: [
      { model: "3 Series (G20)", years: [2024, 2023, 2022, 2021, 2020, 2019] },
      { model: "5 Series (G30)", years: [2023, 2022, 2021, 2020, 2019, 2018] },
      { model: "X3 (G01)", years: [2024, 2023, 2022, 2021, 2020] },
    ],
  },
  {
    make: "Audi",
    models: [
      { model: "A4 (B9)", years: [2024, 2023, 2022, 2021, 2020, 2019] },
      { model: "A6 (C8)", years: [2024, 2023, 2022, 2021, 2020] },
      { model: "Q5 (FY)", years: [2024, 2023, 2022, 2021, 2020] },
    ],
  },
  {
    make: "Mercedes-Benz",
    models: [
      { model: "C-Class (W206)", years: [2024, 2023, 2022] },
      { model: "E-Class (W213)", years: [2023, 2022, 2021, 2020, 2019] },
      { model: "GLC (X253)", years: [2023, 2022, 2021, 2020] },
    ],
  },
  {
    make: "Volkswagen",
    models: [
      { model: "Golf VIII", years: [2024, 2023, 2022, 2021, 2020] },
      { model: "Passat (B8)", years: [2023, 2022, 2021, 2020, 2019] },
      { model: "Tiguan II", years: [2024, 2023, 2022, 2021, 2020] },
    ],
  },
  {
    make: "Toyota",
    models: [
      { model: "Corolla (E210)", years: [2024, 2023, 2022, 2021, 2020] },
      { model: "RAV4 (XA50)", years: [2024, 2023, 2022, 2021, 2020] },
    ],
  },
  {
    make: "Ford",
    models: [
      { model: "Focus IV", years: [2024, 2023, 2022, 2021, 2020, 2019] },
      { model: "Mustang (S550)", years: [2023, 2022, 2021, 2020, 2019] },
    ],
  },
];

const ALL_COMMON_FITMENT = [
  { make: "BMW", model: "3 Series (G20)", years: [2019, 2020, 2021, 2022, 2023, 2024] },
  { make: "Audi", model: "A4 (B9)", years: [2019, 2020, 2021, 2022, 2023, 2024] },
  { make: "Mercedes-Benz", model: "C-Class (W206)", years: [2022, 2023, 2024] },
  { make: "Volkswagen", model: "Golf VIII", years: [2020, 2021, 2022, 2023, 2024] },
  { make: "Toyota", model: "Corolla (E210)", years: [2020, 2021, 2022, 2023, 2024] },
  { make: "Ford", model: "Focus IV", years: [2019, 2020, 2021, 2022, 2023, 2024] },
];

export const PRODUCTS: Product[] = [
  {
    id: "prod-led-headlight",
    slug: "led-headlight-assembly",
    name: "LED Headlight Assembly",
    tagline: "Brighter. Safer. Smarter.",
    description:
      "Upgrade your night visibility with direct-fit LED projector headlights featuring crisp daytime running light signatures, sealed weatherproof housings, and plug-and-play OE harness connectors.",
    highlights: [
      "Ultra-bright 6000K LED projector optics",
      "Sealed IP67 polycarbonate lens and aluminum heatsink",
      "Direct bolt-on installation with factory harness",
    ],
    categorySlug: "lighting",
    categoryName: "Lighting",
    brandSlug: "hella",
    brandName: "Hella",
    oemNumber: "63119481701",
    sku: "HLA-LED-701",
    price: 249.99,
    originalPrice: 299.99,
    rating: 4.8,
    reviewCount: 1245,
    stock: 24,
    badge: "Sale",
    collection: "lighting",
    isFeatured: true,
    isBestseller: true,
    images: [
      "/images/part-headlight.jpg",
      "/images/part-headlight-installed.jpg",
      "/images/part-taillight.jpg",
      "/images/hero-parts-pedestal.jpg",
    ],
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
      { label: "Housing Material", value: "Die-cast Aluminum / ABS" },
      { label: "Homologation", value: "ECE R112 Road Legal" },
    ],
    warranty: "2 Years Warranty",
    weightKg: 3.4,
    fitment: [
      { make: "BMW", model: "3 Series (G20)", years: [2019, 2020, 2021, 2022, 2023, 2024] },
      { make: "BMW", model: "5 Series (G30)", years: [2018, 2019, 2020, 2021, 2022, 2023] },
      { make: "Audi", model: "A4 (B9)", years: [2019, 2020, 2021, 2022, 2023, 2024] },
      { make: "Mercedes-Benz", model: "E-Class (W213)", years: [2019, 2020, 2021, 2022, 2023] },
    ],
  },
  {
    id: "prod-brake-disc",
    slug: "performance-brake-disc",
    name: "Performance Brake Disc",
    tagline: "Cross-drilled cooling and fade resistance.",
    description:
      "High-carbon ventilated brake rotor paired with corrosion-resistant geometry and precision balancing for responsive pedal feel under heavy road and spirited driving loads.",
    highlights: [
      "Cross-drilled and vented rotor face for rapid heat dissipation",
      "Anti-corrosion UV coating on hub and outer fins",
      "Direct OE diameter and bolt pattern fitment",
    ],
    categorySlug: "brakes",
    categoryName: "Brakes",
    brandSlug: "brembo",
    brandName: "Brembo",
    oemNumber: "34116860908",
    sku: "BRM-DSC-908",
    price: 49.99,
    originalPrice: 64.99,
    rating: 4.8,
    reviewCount: 126,
    stock: 42,
    badge: "Bestseller",
    collection: "performance",
    isFeatured: true,
    isBestseller: true,
    images: [
      "/images/part-brakes.jpg",
      "/images/part-brake-pads.jpg",
    ],
    featureImage: "/images/banner-performance.jpg",
    variants: [
      { id: "red-caliper", label: "Red Caliper Kit", hex: "#d71920", priceDelta: 35 },
      { id: "silver-rotor", label: "Rotor Only (Silver)", hex: "#9ca3af" },
      { id: "matte-black", label: "Anodized Hat (Black)", hex: "#111318" },
    ],
    specs: [
      { label: "Outer Diameter", value: "348 mm" },
      { label: "Disc Thickness", value: "30 mm (Min 28.4 mm)" },
      { label: "Construction", value: "High-Carbon Cast Iron" },
      { label: "Surface Treatment", value: "Cross-Drilled / UV Coated" },
      { label: "Position", value: "Front Axle" },
    ],
    warranty: "2 Years Warranty",
    weightKg: 9.8,
    fitment: [
      { make: "BMW", model: "3 Series (G20)", years: [2019, 2020, 2021, 2022, 2023, 2024] },
      { make: "BMW", model: "X3 (G01)", years: [2020, 2021, 2022, 2023, 2024] },
      { make: "Audi", model: "A6 (C8)", years: [2020, 2021, 2022, 2023, 2024] },
      { make: "Ford", model: "Mustang (S550)", years: [2019, 2020, 2021, 2022, 2023] },
    ],
  },
  {
    id: "prod-brake-pad-set",
    slug: "ceramic-brake-pad-set",
    name: "Brake Pad Set",
    tagline: "Low-dust ceramic compound with quiet shims.",
    description:
      "Complete four-pad front axle set engineered with chamfered edges and multi-layer damping shims for quiet braking, minimal wheel dust, and dependable cold bite.",
    highlights: [
      "Low-copper ceramic friction formulation",
      "Noise-damping stainless backing shims included",
      "ECE R90 certified for European road use",
    ],
    categorySlug: "brakes",
    categoryName: "Brakes",
    brandSlug: "brembo",
    brandName: "Brembo",
    oemNumber: "34106888459",
    sku: "BRM-PAD-459",
    price: 49.99,
    rating: 4.8,
    reviewCount: 120,
    stock: 68,
    badge: "Popular",
    collection: "maintenance",
    isFeatured: true,
    isBestseller: false,
    images: ["/images/part-brake-pads.jpg", "/images/part-brakes.jpg"],
    featureImage: "/images/part-brake-pads.jpg",
    variants: [
      { id: "front", label: "Front Axle Set", hex: "#111318" },
      { id: "rear", label: "Rear Axle Set", hex: "#6b7280", priceDelta: -8 },
    ],
    specs: [
      { label: "Material", value: "Ceramic Low-Metallic" },
      { label: "Wear Sensor", value: "Prepared for OE Lead" },
      { label: "Width / Height", value: "155.1 mm / 68.4 mm" },
      { label: "Certification", value: "ECE R90" },
    ],
    warranty: "2 Years Warranty",
    weightKg: 2.1,
    fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-oil-filter",
    slug: "high-flow-oil-filter",
    name: "High-Flow Oil Filter",
    tagline: "Fine synthetic filtration for extended drain intervals.",
    description:
      "Multi-layer pleated cartridge and spin-on filter assembly capturing micro-particles down to 20 microns while preserving full cold-start oil pressure.",
    highlights: [
      "Reinforced synthetic media resists collapse",
      "Includes fluoroelastomer O-ring gasket kit",
      "Suitable for long-life synthetic motor oils",
    ],
    categorySlug: "filters",
    categoryName: "Filters",
    brandSlug: "mann-filter",
    brandName: "Mann-Filter",
    oemNumber: "11428575211",
    sku: "MNF-OIL-211",
    price: 19.99,
    rating: 4.9,
    reviewCount: 156,
    stock: 112,
    badge: "Popular",
    collection: "maintenance",
    isFeatured: false,
    isBestseller: true,
    images: ["/images/part-filters.jpg", "/images/part-air-filter.jpg"],
    featureImage: "/images/part-filters.jpg",
    variants: [
      { id: "single", label: "Single Kit", hex: "#d97706" },
      { id: "duo", label: "2-Pack Service Set", hex: "#111318", priceDelta: 15 },
    ],
    specs: [
      { label: "Filter Type", value: "Cartridge + Spin-On" },
      { label: "Micron Rating", value: "20 µm Nominal" },
      { label: "Height", value: "134 mm" },
      { label: "Bypass Valve", value: "2.5 bar" },
    ],
    warranty: "2 Years Warranty",
    weightKg: 0.45,
    fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-air-filter",
    slug: "engine-air-filter",
    name: "Air Filter",
    tagline: "Clean intake airflow and dust protection.",
    description:
      "Direct-replacement panel engine air filter built with deep-pleated cellulose media and molded elastomer perimeter sealing to eliminate unfiltered bypass air.",
    highlights: [
      "High dust-holding capacity for urban and highway driving",
      "Molded EPDM gasket ensures an airtight airbox seal",
      "Quick 5-minute drop-in replacement",
    ],
    categorySlug: "filters",
    categoryName: "Filters",
    brandSlug: "mann-filter",
    brandName: "Mann-Filter",
    oemNumber: "13718577171",
    sku: "MNF-AIR-171",
    price: 19.99,
    originalPrice: 24.99,
    rating: 4.6,
    reviewCount: 87,
    stock: 85,
    collection: "maintenance",
    isFeatured: true,
    isBestseller: false,
    images: ["/images/part-air-filter.jpg", "/images/part-filters.jpg"],
    featureImage: "/images/part-air-filter.jpg",
    variants: [{ id: "standard", label: "Standard Panel", hex: "#d97706" }],
    specs: [
      { label: "Dimensions", value: "276 × 228 × 46 mm" },
      { label: "Media", value: "Impregnated Pleated Paper" },
      { label: "Recommended Interval", value: "30,000 km / 24 months" },
    ],
    warranty: "2 Years Warranty",
    weightKg: 0.38,
    fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-suspension-kit",
    slug: "sport-suspension-kit",
    name: "Sport Suspension Kit",
    tagline: "Controlled damping with responsive ride balance.",
    description:
      "Monotube coilover damper and progressive spring assembly crafted for sharper turn-in, reduced body roll, and corrosion-resistant threaded height adjustment.",
    highlights: [
      "Height-adjustable spring perch range (15–45 mm)",
      "Nitrogen-charged monotube gas shock absorber",
      "Powder-coated coil springs resist road salt",
    ],
    categorySlug: "suspension",
    categoryName: "Suspension",
    brandSlug: "bilstein",
    brandName: "Bilstein",
    oemNumber: "47-298412",
    sku: "BLS-COIL-412",
    price: 199.99,
    originalPrice: 239.99,
    rating: 4.8,
    reviewCount: 87,
    stock: 19,
    badge: "Sale",
    collection: "performance",
    isFeatured: false,
    isBestseller: true,
    images: ["/images/part-suspension.jpg"],
    featureImage: "/images/banner-performance.jpg",
    variants: [
      { id: "street", label: "Street Spec", hex: "#111318" },
      { id: "track", label: "Sport Firm Spec", hex: "#d71920", priceDelta: 30 },
    ],
    specs: [
      { label: "Shock Design", value: "Gas-Pressure Monotube" },
      { label: "Lowering Range", value: "15 mm to 45 mm" },
      { label: "Spring Rate", value: "Progressive Linear" },
      { label: "Finish", value: "Anodized / Powder Coat" },
    ],
    warranty: "2 Years Warranty",
    weightKg: 6.2,
    fitment: [
      { make: "BMW", model: "3 Series (G20)", years: [2019, 2020, 2021, 2022, 2023, 2024] },
      { make: "Audi", model: "A4 (B9)", years: [2019, 2020, 2021, 2022, 2023, 2024] },
      { make: "Volkswagen", model: "Golf VIII", years: [2020, 2021, 2022, 2023, 2024] },
      { make: "Ford", model: "Mustang (S550)", years: [2019, 2020, 2021, 2022, 2023] },
    ],
  },
  {
    id: "prod-car-battery",
    slug: "agm-car-battery",
    name: "AGM Car Battery 80Ah",
    tagline: "Reliable starting power for start-stop engines.",
    description:
      "Absorbent Glass Mat 12V starter battery delivering high cold-cranking amperage, zero-maintenance sealed casing, and strong cycle life for modern vehicles with high accessory demand.",
    highlights: [
      "800 CCA cold-cranking output in sub-zero conditions",
      "Spill-proof sealed AGM internal architecture",
      "Up to 3x cycle durability over flooded batteries",
    ],
    categorySlug: "batteries",
    categoryName: "Batteries",
    brandSlug: "varta",
    brandName: "Varta",
    oemNumber: "580901080",
    sku: "VRT-AGM-080",
    price: 129.99,
    rating: 4.7,
    reviewCount: 113,
    stock: 31,
    collection: "electrical",
    isFeatured: true,
    isBestseller: true,
    images: ["/images/part-engine.jpg"],
    featureImage: "/images/part-engine.jpg",
    variants: [
      { id: "70ah", label: "70Ah / 760 CCA", hex: "#6b7280", priceDelta: -15 },
      { id: "80ah", label: "80Ah / 800 CCA", hex: "#111318" },
      { id: "95ah", label: "95Ah / 850 CCA", hex: "#d71920", priceDelta: 25 },
    ],
    specs: [
      { label: "Voltage", value: "12 V" },
      { label: "Capacity", value: "80 Ah" },
      { label: "Cold Cranking Amps", value: "800 A (EN)" },
      { label: "Dimensions", value: "315 × 175 × 190 mm" },
      { label: "Technology", value: "AGM Start-Stop" },
    ],
    warranty: "3 Years Warranty",
    weightKg: 22.8,
    fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-engine-oil",
    slug: "synthetic-engine-oil-5l",
    name: "Engine Oil 5L (5W-30)",
    tagline: "Full synthetic wear protection for modern engines.",
    description:
      "Low-SAPS full synthetic 5W-30 engine oil designed for direct-injection gasoline and diesel engines with particulate filters, reducing friction and thermal sludge buildup.",
    highlights: [
      "Maintains stable viscosity across wide temperatures",
      "Protects turbocharger bearings and timing chains",
      "Compatible with DPF and gasoline catalytic systems",
    ],
    categorySlug: "oils-fluids",
    categoryName: "Oils & Fluids",
    brandSlug: "castrol",
    brandName: "Castrol",
    oemNumber: "83212465849",
    sku: "CST-5W30-5L",
    price: 29.99,
    originalPrice: 36.99,
    rating: 4.7,
    reviewCount: 98,
    stock: 140,
    badge: "Sale",
    collection: "maintenance",
    isFeatured: true,
    isBestseller: false,
    images: ["/images/part-oil.jpg"],
    featureImage: "/images/part-oil.jpg",
    variants: [
      { id: "5w30", label: "5W-30 LL", hex: "#111318" },
      { id: "0w20", label: "0W-20 Hybrid", hex: "#2563eb", priceDelta: 5 },
      { id: "5w40", label: "5W-40 Turbo", hex: "#d71920", priceDelta: 3 },
    ],
    specs: [
      { label: "Viscosity Grade", value: "SAE 5W-30" },
      { label: "Volume", value: "5 Liters" },
      { label: "ACEA Spec", value: "ACEA C3" },
      { label: "API Spec", value: "API SP" },
    ],
    warranty: "Sealed Fresh Batch Guarantee",
    weightKg: 4.6,
    fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-spark-plugs",
    slug: "iridium-spark-plug-set",
    name: "Spark Plug Set",
    tagline: "Crisp ignition and steady fuel efficiency.",
    description:
      "Matched set of laser-welded iridium spark plugs engineered for stable spark arc generation, lower firing voltage, and consistent performance across 90,000 km.",
    highlights: [
      "Fine-wire iridium center electrode resists erosion",
      "Trivalent metal plating prevents thread seizing",
      "Pre-gapped straight from factory",
    ],
    categorySlug: "ignition",
    categoryName: "Ignition",
    brandSlug: "ngk",
    brandName: "NGK",
    oemNumber: "12120040551",
    sku: "NGK-IR-551",
    price: 24.99,
    rating: 4.7,
    reviewCount: 73,
    stock: 94,
    collection: "maintenance",
    isFeatured: true,
    isBestseller: false,
    images: ["/images/part-belts.jpg"],
    featureImage: "/images/part-belts.jpg",
    variants: [
      { id: "4pack", label: "Set of 4 Plugs", hex: "#9ca3af" },
      { id: "6pack", label: "Set of 6 Plugs", hex: "#111318", priceDelta: 12 },
    ],
    specs: [
      { label: "Electrode", value: "Laser Iridium" },
      { label: "Thread Size", value: "M12 × 1.25" },
      { label: "Gap", value: "0.8 mm (Pre-gapped)" },
      { label: "Hex Size", value: "14 mm Bi-Hex" },
    ],
    warranty: "2 Years Warranty",
    weightKg: 0.25,
    fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-serpentine-belt",
    slug: "serpentine-drive-belt-kit",
    name: "Serpentine Belt & Pulley Kit",
    tagline: "Quiet accessory drive without slip or chirp.",
    description:
      "EPDM ribbed serpentine drive belt bundled with a precision-bearing metallic idler pulley to restore smooth operation across the alternator, water pump, and AC compressor.",
    highlights: [
      "Crack-resistant EPDM rubber belt construction",
      "Sealed ball-bearing steel idler pulley included",
      "Maintains proper tension under high RPM shifts",
    ],
    categorySlug: "belts-drive",
    categoryName: "Belts & Drive",
    brandSlug: "bosch",
    brandName: "Bosch",
    oemNumber: "11288604266",
    sku: "BSH-BLT-266",
    price: 38.5,
    rating: 4.6,
    reviewCount: 64,
    stock: 48,
    collection: "maintenance",
    isFeatured: false,
    isBestseller: false,
    images: ["/images/part-belts.jpg"],
    featureImage: "/images/part-belts.jpg",
    variants: [{ id: "kit", label: "Belt + Pulley Kit", hex: "#111318" }],
    specs: [
      { label: "Ribs", value: "6 PK" },
      { label: "Effective Length", value: "1,660 mm" },
      { label: "Pulley Diameter", value: "70 mm" },
    ],
    warranty: "2 Years Warranty",
    weightKg: 1.15,
    fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-engine-assembly",
    slug: "core-engine-block-assembly",
    name: "Engine Core Assembly",
    tagline: "Precision-machined aluminum short block.",
    description:
      "Complete remanufactured aluminum engine core assembly featuring honed cylinders, balanced rotating internals, and bench-tested oil galleries ready for professional workshop installation.",
    highlights: [
      "CNC-decked cylinder head surface and honed bores",
      "Pressure-tested cooling jackets and oil channels",
      "Supplied with timing guide alignment sheet",
    ],
    categorySlug: "engine-parts",
    categoryName: "Engine Parts",
    brandSlug: "bosch",
    brandName: "Bosch",
    oemNumber: "11002455820",
    sku: "BSH-ENG-820",
    price: 1299.0,
    originalPrice: 1499.0,
    rating: 4.9,
    reviewCount: 28,
    stock: 4,
    badge: "New",
    collection: "performance",
    isFeatured: false,
    isBestseller: false,
    images: ["/images/part-engine.jpg"],
    featureImage: "/images/part-engine.jpg",
    variants: [{ id: "20t", label: "2.0L Turbo Spec", hex: "#6b7280" }],
    specs: [
      { label: "Displacement", value: "1,998 cc Inline-4" },
      { label: "Block Material", value: "Die-Cast Aluminum" },
      { label: "Dry Weight", value: "84 kg" },
      { label: "Shipping", value: "Pallet Freight Included" },
    ],
    warranty: "2 Years Warranty",
    weightKg: 84,
    fitment: [
      { make: "BMW", model: "3 Series (G20)", years: [2019, 2020, 2021, 2022, 2023] },
      { make: "BMW", model: "5 Series (G30)", years: [2019, 2020, 2021, 2022] },
      { make: "Audi", model: "A4 (B9)", years: [2019, 2020, 2021, 2022] },
    ],
  },
  {
    id: "prod-led-taillight",
    slug: "led-tail-light",
    name: "LED Tail Light",
    tagline: "Crisp crimson light bar with instant response.",
    description:
      "Smoked-lens rear LED tail lamp delivering sharp brake illumination, dynamic turn signal sequencing, and direct plug-in weather sealing.",
    highlights: [
      "Fast-lighting SMD LED brake array",
      "UV-protected smoked outer lens",
      "Error-free integrated resistor module",
    ],
    categorySlug: "lighting",
    categoryName: "Lighting",
    brandSlug: "hella",
    brandName: "Hella",
    oemNumber: "63217492104",
    sku: "HLA-TL-104",
    price: 129.99,
    originalPrice: 149.99,
    rating: 4.7,
    reviewCount: 214,
    stock: 29,
    collection: "lighting",
    isFeatured: false,
    isBestseller: false,
    images: ["/images/part-taillight.jpg", "/images/part-headlight.jpg"],
    featureImage: "/images/part-taillight.jpg",
    variants: [
      { id: "smoked", label: "Smoked Red", hex: "#991b1b" },
      { id: "clear", label: "Clear Red", hex: "#d71920" },
    ],
    specs: [
      { label: "Light Type", value: "Full LED" },
      { label: "Side", value: "Rear Outer Pair" },
      { label: "Seal Rating", value: "IP67" },
    ],
    warranty: "2 Years Warranty",
    weightKg: 2.1,
    fitment: [
      { make: "BMW", model: "3 Series (G20)", years: [2019, 2020, 2021, 2022, 2023, 2024] },
      { make: "Audi", model: "A4 (B9)", years: [2019, 2020, 2021, 2022, 2023] },
      { make: "Mercedes-Benz", model: "C-Class (W206)", years: [2022, 2023, 2024] },
    ],
  },
  {
    id: "prod-fog-light",
    slug: "led-fog-light",
    name: "Fog Light",
    tagline: "Focused wide-beam cut-through in rain and mist.",
    description:
      "Compact round LED projector fog light housed in anodized aluminum with hardened glass lens and wide low-glare cutoff beam pattern.",
    highlights: [
      "Sharp horizontal cutoff eliminates glare",
      "Shock-resistant die-cast bezel",
      "Universal bracket kit with waterproof plug",
    ],
    categorySlug: "lighting",
    categoryName: "Lighting",
    brandSlug: "hella",
    brandName: "Hella",
    oemNumber: "63177489302",
    sku: "HLA-FOG-302",
    price: 89.99,
    rating: 4.6,
    reviewCount: 92,
    stock: 37,
    collection: "lighting",
    isFeatured: false,
    isBestseller: false,
    images: ["/images/part-headlight-installed.jpg"],
    featureImage: "/images/part-headlight-installed.jpg",
    variants: [
      { id: "white", label: "5500K White", hex: "#e5e7eb" },
      { id: "amber", label: "3000K Amber", hex: "#d97706" },
    ],
    specs: [
      { label: "Diameter", value: "90 mm" },
      { label: "Power Draw", value: "18 W per lamp" },
      { label: "Ingress Rating", value: "IP68" },
    ],
    warranty: "2 Years Warranty",
    weightKg: 0.9,
    fitment: ALL_COMMON_FITMENT,
  },
  {
    id: "prod-side-mirror",
    slug: "side-wing-mirror",
    name: "Side Mirror",
    tagline: "Heated electric wing mirror with LED turn indicator.",
    description:
      "Direct-fit replacement side wing mirror assembly with gloss black cap, integrated LED signal strip, heated wide-angle glass, and power folding motor.",
    highlights: [
      "Power-fold and heated anti-glare glass",
      "Integrated amber/white LED side repeater",
      "Matches factory mounting points cleanly",
    ],
    categorySlug: "accessories",
    categoryName: "Exterior & Mirrors",
    brandSlug: "bosch",
    brandName: "Bosch",
    oemNumber: "51167488912",
    sku: "BSH-MIR-912",
    price: 74.99,
    originalPrice: 92.0,
    rating: 4.5,
    reviewCount: 68,
    stock: 22,
    collection: "electrical",
    isFeatured: false,
    isBestseller: false,
    images: ["/images/part-headlight.jpg"],
    featureImage: "/images/part-headlight.jpg",
    variants: [
      { id: "gloss-black", label: "Gloss Black", hex: "#111318" },
      { id: "matte-grey", label: "Primer Grey", hex: "#9ca3af" },
    ],
    specs: [
      { label: "Adjustment", value: "Electric / Heated" },
      { label: "Connector Pins", value: "7-Pin OE Harness" },
      { label: "Side Option", value: "Left / Right Matched" },
    ],
    warranty: "2 Years Warranty",
    weightKg: 1.85,
    fitment: [
      { make: "BMW", model: "3 Series (G20)", years: [2019, 2020, 2021, 2022, 2023, 2024] },
      { make: "Volkswagen", model: "Golf VIII", years: [2020, 2021, 2022, 2023, 2024] },
      { make: "Mercedes-Benz", model: "C-Class (W206)", years: [2022, 2023, 2024] },
      { make: "Toyota", model: "Corolla (E210)", years: [2020, 2021, 2022, 2023, 2024] },
    ],
  },
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: "rev-1",
    productSlug: "led-headlight-assembly",
    author: "Marco R.",
    rating: 5,
    title: "Exact bolt-on fit and crisp beam pattern",
    comment:
      "Installed both units in under an hour with zero error codes. The cutoff line is sharp on dark country roads and the housing build feels solid.",
    verified: true,
    createdAt: "2026-11-18T10:15:00.000Z",
  },
  {
    id: "rev-2",
    productSlug: "led-headlight-assembly",
    author: "Elena B.",
    rating: 5,
    title: "Clean daylight white color output",
    comment:
      "Massive visibility difference compared to my old halogen units. Shipping arrived in two days well padded inside the box.",
    verified: true,
    createdAt: "2026-10-29T14:30:00.000Z",
  },
  {
    id: "rev-3",
    productSlug: "led-headlight-assembly",
    author: "Daniel K.",
    rating: 4,
    title: "Great upgrade for the money",
    comment:
      "Harness clicked straight into the factory plug. Had to do a minor beam height adjustment after mounting, then everything lined up properly.",
    verified: true,
    createdAt: "2026-10-05T09:00:00.000Z",
  },
  {
    id: "rev-4",
    productSlug: "performance-brake-disc",
    author: "Lucas T.",
    rating: 5,
    title: "Zero brake fade on mountain passes",
    comment:
      "Paired these rotors with the ceramic pad set. Initial bite is immediate and wheel dust dropped noticeably.",
    verified: true,
    createdAt: "2026-11-12T16:45:00.000Z",
  },
  {
    id: "rev-5",
    productSlug: "high-flow-oil-filter",
    author: "Sofia M.",
    rating: 5,
    title: "Includes fresh O-rings in the box",
    comment:
      "Clean fit on my 10,000 km oil change service. Much better construction than generic discount filters.",
    verified: true,
    createdAt: "2026-11-02T11:20:00.000Z",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-1",
    category: "Fitment",
    question: "How do I confirm a part fits my vehicle?",
    answer:
      "Use the Find the Right Part selector on the homepage or filter bar in Shop to pick your Make, Model, and Year. You can also match your factory OEM number directly in the top search bar.",
  },
  {
    id: "faq-2",
    category: "Shipping",
    question: "How fast is delivery and when is shipping free?",
    answer:
      "Standard shipping is free on all orders over £50 and arrives in 2–4 business days. Orders under £50 ship for £6.99. Express 24–48 hour delivery is available at checkout for £14.99.",
  },
  {
    id: "faq-3",
    category: "Returns",
    question: "What is your return policy?",
    answer:
      "Unused parts in original packaging may be returned within 30 days of delivery for a full refund or exchange. Faulty items are covered under warranty replacement with prepaid return labels.",
  },
  {
    id: "faq-4",
    category: "Warranty",
    question: "Do your auto parts include a warranty?",
    answer:
      "Yes. Most mechanical, lighting, and braking parts include a 2-year manufacturer warranty. AGM batteries carry a 3-year coverage period.",
  },
  {
    id: "faq-5",
    category: "Orders",
    question: "How can I track an existing order?",
    answer:
      "Enter your order number (for example AI-2026-1001) on the Support page under Order Tracking, or sign in to your Account dashboard to view all recent orders and dispatch status.",
  },
];

export function getCategoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((cat) => cat.slug === slug);
}

export function getBrandBySlug(slug: string): Brand | undefined {
  return BRANDS.find((brand) => brand.slug === slug);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}

export function getRelatedProducts(product: Product, limit = 3): Product[] {
  const sameCategory = PRODUCTS.filter(
    (item) => item.categorySlug === product.categorySlug && item.id !== product.id
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const rest = PRODUCTS.filter(
    (item) =>
      item.id !== product.id &&
      !sameCategory.some((existing) => existing.id === item.id)
  );
  return [...sameCategory, ...rest].slice(0, limit);
}

export function getProductCountByCategory(categorySlug: string): number {
  return PRODUCTS.filter((product) => product.categorySlug === categorySlug).length;
}

export function getProductCountByBrand(brandSlug: string): number {
  return PRODUCTS.filter((product) => product.brandSlug === brandSlug).length;
}

export interface ProductQueryOptions {
  q?: string;
  category?: string;
  brand?: string;
  collection?: string;
  make?: string;
  model?: string;
  year?: number;
  deal?: boolean;
  featured?: boolean;
  bestseller?: boolean;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: string;
}

export function filterProducts(options: ProductQueryOptions): Product[] {
  let list = [...PRODUCTS];

  if (options.q) {
    const query = options.q.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.tagline.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.brandName.toLowerCase().includes(query) ||
        p.categoryName.toLowerCase().includes(query) ||
        p.oemNumber.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query)
    );
  }

  if (options.category) {
    list = list.filter((p) => p.categorySlug === options.category);
  }

  if (options.brand) {
    list = list.filter((p) => p.brandSlug === options.brand);
  }

  if (options.collection) {
    list = list.filter((p) => p.collection === options.collection);
  }

  if (options.make) {
    const makeLower = options.make.toLowerCase();
    list = list.filter((p) =>
      p.fitment.some((fit) => {
        if (fit.make.toLowerCase() !== makeLower) return false;
        if (options.model && fit.model.toLowerCase() !== options.model.toLowerCase()) {
          return false;
        }
        if (options.year && !fit.years.includes(options.year)) {
          return false;
        }
        return true;
      })
    );
  }

  if (options.deal) {
    list = list.filter((p) => p.originalPrice && p.originalPrice > p.price);
  }

  if (options.featured) {
    list = list.filter((p) => p.isFeatured);
  }

  if (options.bestseller) {
    list = list.filter((p) => p.isBestseller);
  }

  if (typeof options.minPrice === "number" && Number.isFinite(options.minPrice)) {
    list = list.filter((p) => p.price >= options.minPrice!);
  }

  if (typeof options.maxPrice === "number" && Number.isFinite(options.maxPrice)) {
    list = list.filter((p) => p.price <= options.maxPrice!);
  }

  if (options.inStock) {
    list = list.filter((p) => p.stock > 0);
  }

  switch (options.sort) {
    case "price-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case "newest":
      list.sort((a, b) => (b.badge === "New" ? 1 : 0) - (a.badge === "New" ? 1 : 0));
      break;
    default:
      list.sort(
        (a, b) =>
          (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0) ||
          b.reviewCount - a.reviewCount
      );
      break;
  }

  return list;
}
