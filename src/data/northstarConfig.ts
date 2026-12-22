/**
 * Northstar Surgical Supply — Central Editable Configuration
 *
 * Edit contact placeholders, prices, stock levels, shipping terms, FAQs,
 * sample orders, and verified certifications here in one place.
 *
 * Note: Do NOT add unverified compliance certificates or fake reviews.
 * Add only real, verified certification entries to `CERTIFICATIONS` below.
 */

export type ProductCategory =
  | 'General Surgery'
  | 'Sterilization'
  | 'Diagnostics'
  | 'Disposables'
  | 'Orthopedic';

export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export type EquipmentCondition = 'New' | 'Refurbished' | 'Used';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  shortDescription: string;
  fullDescription: string;
  price: number;
  unitLabel: string;
  stockStatus: StockStatus;
  stockCount: number;
  image: string;
  imagePosition?: string;
  imageZoom?: number;
  imageAlt: string;
  condition: EquipmentCondition;
  warranty: string;
  bulkPricingNote: string;
  specs: ProductSpec[];
}

export interface CertificationEntry {
  title: string;
  issuer: string;
  reference: string;
  notes?: string;
}

export interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface SampleOrder {
  orderId: string;
  status: 'Order Received' | 'Processing' | 'Packed & Ready' | 'In Transit' | 'Delivered';
  date: string;
  customerLabel: string;
  itemsSummary: string;
  total: number;
  estimatedDelivery: string;
  carrierNote: string;
}

export const SITE_CONFIG = {
  brandName: 'Northstar',
  legalName: 'Northstar Surgical Supply',
  tagline: 'Surgical Instruments & Clinical Equipment Marketplace',
  freeShippingThreshold: 500,
  standardShippingFee: 28,
  currency: 'USD',
  heroImage: './src/assets/images/hero_surgical_suite_1797965692113.jpg',
  contact: {
    email: 'support@northstar-example.com',
    salesEmail: 'quotes@northstar-example.com',
    phone: '+1 (555) 014-8200',
    whatsapp: '+15550148200',
    whatsappDisplay: '+1 (555) 014-8200',
    hours: 'Monday – Friday, 8:00 AM – 6:00 PM',
    address: 'Edit warehouse address in src/data/northstarConfig.ts',
    responseTime: 'Within 1 business day',
  },
  policies: {
    shippingSummary:
      'Orders for in-stock instruments typically dispatch within 1–2 business days in protective clinical packaging. Freight quotes are confirmed prior to dispatch for benchtop sterilizers and palletized orders.',
    warrantySummary:
      'Reusable surgical instruments carry the manufacturer or listed Northstar inspection warranty specified on each product page. Sterile single-use disposables are covered for shipping damage or sealed-pack defects upon arrival.',
    returnsSummary:
      'Unused, unopened items in original packaging may be requested for return within 30 days of delivery. Sterile disposables whose seal has been broken cannot be returned unless defective.',
    bulkOrdersSummary:
      'Hospitals, outpatient clinics, and procurement teams can request volume pricing directly from the shopping cart drawer. We reply with an itemized quote, lead time, and freight estimate.',
    sellingProcessSummary:
      'Clinics and distributors can list surplus, new, or refurbished surgical instruments using the Sell to Us form. Our intake desk reviews condition notes, quantity, and asking price before replying with a buyout or consignment offer.',
  },
};

/**
 * Add only verified certifications / regulatory registrations here.
 * Leave empty until official documents are confirmed.
 */
export const CERTIFICATIONS: CertificationEntry[] = [];

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'General Surgery',
  'Sterilization',
  'Diagnostics',
  'Disposables',
  'Orthopedic',
];

export const CATEGORY_IMAGES: Record<ProductCategory, string> = {
  'General Surgery': './src/assets/images/cat_general_surgery_1797965693617.jpg',
  Sterilization: './src/assets/images/cat_sterilization_1797965691428.jpg',
  Diagnostics: './src/assets/images/cat_diagnostics_1797965693611.jpg',
  Disposables: './src/assets/images/cat_disposables_1797965691909.jpg',
  Orthopedic: './src/assets/images/cat_orthopedic_1797965692413.jpg',
};

export const PRODUCTS: Product[] = [
  {
    id: 'prod-metzenbaum-set',
    sku: 'NS-GS-101',
    name: 'Metzenbaum Dissecting Scissors & Forceps Set',
    category: 'General Surgery',
    shortDescription:
      'Brushed stainless-steel 3-piece tissue set including curved Metzenbaum scissors, Adson forceps, and Kelly hemostatic clamp.',
    fullDescription:
      'Balanced for delicate soft-tissue dissection and minor procedural rooms. Each instrument features a low-glare satin finish to reduce operating light reflection and passes smooth box-lock and jaw-alignment checks prior to dispatch.',
    price: 185,
    unitLabel: '3-piece set',
    stockStatus: 'In Stock',
    stockCount: 28,
    image: CATEGORY_IMAGES['General Surgery'],
    imagePosition: '50% 50%',
    imageAlt: 'Brushed stainless-steel Metzenbaum scissors, Adson forceps, and Kelly hemostatic clamp',
    condition: 'New',
    warranty: '2-year mechanical alignment warranty',
    bulkPricingNote: 'Volume pricing available for 10+ sets.',
    specs: [
      { label: 'Material', value: 'AISI 420 / 304 surgical stainless steel' },
      { label: 'Finish', value: 'Satin anti-glare' },
      { label: 'Length', value: '18 cm scissors / 12 cm forceps / 14 cm clamp' },
      { label: 'Sterilization', value: 'Autoclavable up to 134 °C' },
      { label: 'Packaging', value: 'Non-sterile protective pouch' },
    ],
  },
  {
    id: 'prod-kelly-hemostat-pack',
    sku: 'NS-GS-108',
    name: 'Kelly Curved Hemostatic Forceps (Pack of 5)',
    category: 'General Surgery',
    shortDescription:
      'Multi-ratchet locking hemostatic clamps with serrated jaws for reliable vessel occlusion and general utility handling.',
    fullDescription:
      'Forged stainless-steel hemostats with crisp three-position finger-ring ratchets and transverse jaw serrations. Designed for repeated steam sterilization cycles in outpatient procedure rooms and surgical trays.',
    price: 120,
    unitLabel: 'pack of 5',
    stockStatus: 'In Stock',
    stockCount: 42,
    image: CATEGORY_IMAGES['General Surgery'],
    imagePosition: '48% 92%',
    imageZoom: 1.9,
    imageAlt: 'Curved stainless-steel Kelly hemostatic clamp with ratchet lock',
    condition: 'New',
    warranty: '2-year mechanical alignment warranty',
    bulkPricingNote: 'Volume pricing available for 8+ packs.',
    specs: [
      { label: 'Material', value: 'Surgical-grade stainless steel' },
      { label: 'Jaw Type', value: 'Curved, half-serrated' },
      { label: 'Overall Length', value: '14 cm (5.5 in)' },
      { label: 'Lock Mechanism', value: '3-step box lock ratchet' },
      { label: 'Sterilization', value: 'Steam autoclave safe' },
    ],
  },
  {
    id: 'prod-adson-tissue-forceps',
    sku: 'NS-GS-114',
    name: 'Adson Fine Serrated Tissue Forceps',
    category: 'General Surgery',
    shortDescription:
      'Ergonomic wide-grip thumb forceps with precision-milled tips for atraumatic skin closure and dressing tasks.',
    fullDescription:
      'Lightweight dressing and suturing forceps featuring ribbed thumb pads for steady wet-glove control. Supplied clean and inspected for tip symmetry.',
    price: 42,
    unitLabel: 'single instrument',
    stockStatus: 'Low Stock',
    stockCount: 6,
    image: CATEGORY_IMAGES['General Surgery'],
    imagePosition: '44% 48%',
    imageZoom: 2.05,
    imageAlt: 'Adson fine serrated stainless-steel tissue forceps',
    condition: 'New',
    warranty: '1-year workmanship warranty',
    bulkPricingNote: 'Volume pricing available for 20+ units.',
    specs: [
      { label: 'Material', value: 'Brushed stainless steel' },
      { label: 'Tip Width', value: '1.2 mm fine serrated' },
      { label: 'Length', value: '12 cm (4.75 in)' },
      { label: 'Reusable', value: 'Yes, autoclavable' },
    ],
  },
  {
    id: 'prod-benchtop-autoclave',
    sku: 'NS-ST-201',
    name: 'Compact 18L Benchtop Steam Autoclave',
    category: 'Sterilization',
    shortDescription:
      'Front-loading stainless-steel steam sterilizer with analog pressure gauge, digital 134 °C cycle display, and drying phase.',
    fullDescription:
      'Built for ambulatory clinics, dental suites, and minor surgery centers requiring dependable countertop instrument reprocessing. Includes automatic over-pressure safety venting and removable perforated shelving.',
    price: 2450,
    unitLabel: 'unit',
    stockStatus: 'In Stock',
    stockCount: 5,
    image: CATEGORY_IMAGES.Sterilization,
    imagePosition: '28% 50%',
    imageAlt: 'Stainless-steel compact benchtop steam autoclave sterilizer',
    condition: 'Refurbished',
    warranty: '1-year Northstar service warranty',
    bulkPricingNote: 'Freight quote confirmed for 2+ units.',
    specs: [
      { label: 'Chamber Volume', value: '18 Liters' },
      { label: 'Cycle Temperatures', value: '121 °C and 134 °C' },
      { label: 'Chamber Material', value: '304 Stainless steel' },
      { label: 'Power', value: '110–120V or 220–240V (confirm on order)' },
      { label: 'Included', value: 'Tray rack, drain tube, power cord' },
    ],
  },
  {
    id: 'prod-sterilization-cassette',
    sku: 'NS-ST-212',
    name: 'Perforated Instrument Sterilization Cassette',
    category: 'Sterilization',
    shortDescription:
      'Anodized aluminum and silicone-rail cassette tray holding up to 12 general surgery instruments during steam processing.',
    fullDescription:
      'Reduces instrument handling damage and speeds tray turnover. Uniform perforation pattern supports steam penetration and rapid drying while latching handles keep kits organized from wash sink to autoclave.',
    price: 165,
    unitLabel: 'tray',
    stockStatus: 'In Stock',
    stockCount: 19,
    image: CATEGORY_IMAGES.Sterilization,
    imagePosition: '88% 66%',
    imageZoom: 1.9,
    imageAlt: 'Perforated metal sterilization cassette tray holding surgical instruments',
    condition: 'New',
    warranty: '2-year latch & frame warranty',
    bulkPricingNote: 'Volume pricing available for 12+ trays.',
    specs: [
      { label: 'Material', value: 'Perforated aluminum alloy with silicone rails' },
      { label: 'Capacity', value: 'Up to 12 standard instruments' },
      { label: 'Dimensions', value: '28 × 18 × 4.5 cm' },
      { label: 'Stackable', value: 'Yes' },
    ],
  },
  {
    id: 'prod-diagnostic-otoscope-kit',
    sku: 'NS-DG-304',
    name: 'Clinical Acoustic Stethoscope & Otoscope Pair',
    category: 'Diagnostics',
    shortDescription:
      'Matte-black dual-frequency clinical stethoscope paired with a knurled stainless fiber-optic otoscope handle.',
    fullDescription:
      'Everyday exam-room diagnostic kit combining crisp acoustic attenuation and comfortable soft-seal ear tips with a balanced metal otoscope handle ready for disposable specula.',
    price: 295,
    unitLabel: '2-piece kit',
    stockStatus: 'In Stock',
    stockCount: 15,
    image: CATEGORY_IMAGES.Diagnostics,
    imagePosition: '50% 50%',
    imageAlt: 'Matte black stethoscope alongside a stainless-steel diagnostic otoscope',
    condition: 'New',
    warranty: '2-year parts warranty',
    bulkPricingNote: 'Clinic starter bundles available for 6+ kits.',
    specs: [
      { label: 'Stethoscope Chestpiece', value: 'Machined stainless steel' },
      { label: 'Tubing Length', value: '69 cm latex-free acoustic tubing' },
      { label: 'Otoscope Handle', value: 'Knurled chrome-plated brass' },
      { label: 'Battery Type', value: '2 × AA (not included)' },
    ],
  },
  {
    id: 'prod-fiberoptic-otoscope',
    sku: 'NS-DG-319',
    name: 'Modular LED Exam Otoscope Head & Handle',
    category: 'Diagnostics',
    shortDescription:
      'High-clarity magnifying diagnostic otoscope with slip-resistant metal barrel and swivel viewing lens.',
    fullDescription:
      'Compact diagnostic head designed for rapid ENT inspections in urgent care, family practice, and triage rooms. Accepts standard universal disposable specula sizes.',
    price: 158,
    unitLabel: 'unit',
    stockStatus: 'Low Stock',
    stockCount: 4,
    image: CATEGORY_IMAGES.Diagnostics,
    imagePosition: '84% 50%',
    imageZoom: 1.85,
    imageAlt: 'Precision brushed metal diagnostic otoscope handle and lens',
    condition: 'New',
    warranty: '1-year parts warranty',
    bulkPricingNote: 'Volume pricing available for 10+ units.',
    specs: [
      { label: 'Magnification', value: '3× optical viewing window' },
      { label: 'Grip', value: 'Diamond-knurled stainless barrel' },
      { label: 'Specula Compatibility', value: 'Universal 2.5 mm / 4 mm tips' },
      { label: 'Weight', value: '185 g without batteries' },
    ],
  },
  {
    id: 'prod-sterile-drape-packs',
    sku: 'NS-DP-402',
    name: 'Sterile Surgical Drape & Gauze Pack (Case of 12)',
    category: 'Disposables',
    shortDescription:
      'Individually sealed fluid-resistant teal drape wraps paired with lint-free absorbent surgical gauze packs.',
    fullDescription:
      'Prepared for rapid room setup across outpatient procedures. Folded for intuitive aseptic unfolding and shipped in sealed outer cartons with clear lot labeling.',
    price: 148,
    unitLabel: 'case of 12 packs',
    stockStatus: 'In Stock',
    stockCount: 64,
    image: CATEGORY_IMAGES.Disposables,
    imagePosition: '30% 50%',
    imageAlt: 'Stacked unopened teal sterile surgical drape packs',
    condition: 'New',
    warranty: 'Covered for sealed-pack defects on arrival',
    bulkPricingNote: 'Pallet pricing available for 20+ cases.',
    specs: [
      { label: 'Pack Contents', value: '1 fenestrated drape + 5 sterile gauze pads' },
      { label: 'Drape Material', value: 'Fluid-resistant non-woven polypropylene' },
      { label: 'Latex-Free', value: 'Yes' },
      { label: 'Usage', value: 'Single-use sterile pack' },
    ],
  },
  {
    id: 'prod-nitrile-exam-gloves',
    sku: 'NS-DP-418',
    name: 'Powder-Free Sterile Procedure Gloves (Box of 50 Pairs)',
    category: 'Disposables',
    shortDescription:
      'Textured cuff-rolled white examination and minor-procedure gloves formulated without natural rubber latex.',
    fullDescription:
      'Balanced tactile sensitivity and tear resistance for clinic examinations, dressing changes, and sterile field prep. Individually pouched in left/right pairs.',
    price: 68,
    unitLabel: 'box of 50 pairs',
    stockStatus: 'Out of Stock',
    stockCount: 0,
    image: CATEGORY_IMAGES.Disposables,
    imagePosition: '84% 64%',
    imageZoom: 1.95,
    imageAlt: 'Crisp white sterile medical procedure gloves',
    condition: 'New',
    warranty: 'Covered for sealed-pack defects on arrival',
    bulkPricingNote: 'Backorder lead time confirmed on quote request.',
    specs: [
      { label: 'Sizes Available', value: 'Small, Medium, Large (specify on quote)' },
      { label: 'Powder-Free', value: 'Yes' },
      { label: 'Latex-Free', value: 'Yes' },
      { label: 'Packaging', value: '50 individually sealed pairs per box' },
    ],
  },
  {
    id: 'prod-ortho-osteotome-kit',
    sku: 'NS-OR-501',
    name: 'Orthopedic Osteotome, Depth Gauge & Drill Sleeve Set',
    category: 'Orthopedic',
    shortDescription:
      'CNC-machined titanium and stainless orthopedic trio featuring fluted bone osteotome, laser-etched depth gauge, and knurled drill sleeve.',
    fullDescription:
      'Precision-finished musculoskeletal instrumentation engineered for repeatable tactile feedback during bone shaping and screw-length measurement. Crisp high-contrast metric markings aid quick intraoperative reading.',
    price: 640,
    unitLabel: '3-piece set',
    stockStatus: 'In Stock',
    stockCount: 9,
    image: CATEGORY_IMAGES.Orthopedic,
    imagePosition: '50% 50%',
    imageAlt: 'Orthopedic bone osteotome, metric depth gauge, and knurled drill sleeve',
    condition: 'New',
    warranty: '3-year structural & marking warranty',
    bulkPricingNote: 'Institutional pricing available for 5+ sets.',
    specs: [
      { label: 'Materials', value: 'Hardened stainless steel & titanium alloy' },
      { label: 'Gauge Markings', value: 'Laser-etched 5 mm to 60 mm metric scale' },
      { label: 'Handle Design', value: 'Fluted / diamond-knurled non-slip grip' },
      { label: 'Sterilization', value: 'Steam autoclave safe (134 °C)' },
    ],
  },
  {
    id: 'prod-ortho-depth-gauge',
    sku: 'NS-OR-512',
    name: 'Metric Orthopedic Screw Depth Gauge (60 mm)',
    category: 'Orthopedic',
    shortDescription:
      'High-contrast calibrated depth gauge with smooth thumb-screw slide lock for fast cortical measurement.',
    fullDescription:
      'Machined to glide smoothly without play during measurement. Laser-etched numbers resist repeated ultrasonic cleaning and autoclave cycles.',
    price: 210,
    unitLabel: 'single instrument',
    stockStatus: 'In Stock',
    stockCount: 14,
    image: CATEGORY_IMAGES.Orthopedic,
    imagePosition: '50% 45%',
    imageZoom: 1.95,
    imageAlt: 'Precision metric orthopedic screw depth gauge',
    condition: 'New',
    warranty: '2-year mechanical warranty',
    bulkPricingNote: 'Volume pricing available for 10+ gauges.',
    specs: [
      { label: 'Measurement Range', value: '5 mm – 60 mm' },
      { label: 'Material', value: 'Passivated surgical stainless steel' },
      { label: 'Lock Screw', value: 'Knurled thumb lock' },
      { label: 'Reusable', value: 'Yes' },
    ],
  },
];

export const SAMPLE_ORDERS: SampleOrder[] = [
  {
    orderId: 'NS-1042',
    status: 'In Transit',
    date: '2026-12-18',
    customerLabel: 'Cedar Ridge Outpatient Clinic',
    itemsSummary: 'Metzenbaum Dissecting Scissors & Forceps Set × 2, Sterilization Cassette × 2',
    total: 700,
    estimatedDelivery: 'Expected Dec 24, 2026',
    carrierNote: 'Sample order record — dispatched in protective dual-wall parcel.',
  },
  {
    orderId: 'NS-1087',
    status: 'Processing',
    date: '2026-12-20',
    customerLabel: 'Harborview Surgical Suite',
    itemsSummary: 'Compact 18L Benchtop Steam Autoclave × 1',
    total: 2450,
    estimatedDelivery: 'Freight schedule confirmation pending',
    carrierNote: 'Sample order record — undergoing pre-dispatch bench inspection.',
  },
  {
    orderId: 'NS-1104',
    status: 'Delivered',
    date: '2026-12-10',
    customerLabel: 'Oak Street Family Practice',
    itemsSummary: 'Clinical Acoustic Stethoscope & Otoscope Pair × 3',
    total: 885,
    estimatedDelivery: 'Delivered Dec 14, 2026',
    carrierNote: 'Sample order record — signed at front reception desk.',
  },
];

export const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'faq-bulk',
    category: 'Orders & Pricing',
    question: 'How do bulk orders and institutional quotes work?',
    answer:
      'Add your required items and quantities to the shopping cart, open the cart drawer, and submit the form as a Bulk Quote Request. Our team reviews volume tiers, current stock, and freight estimates and responds within one business day.',
  },
  {
    id: 'faq-shipping',
    category: 'Shipping',
    question: 'How quickly do in-stock orders ship?',
    answer:
      'Standard parcel orders for in-stock instruments typically dispatch within 1–2 business days. Benchtop autoclaves and palletized disposables ship via scheduled freight once delivery access is confirmed.',
  },
  {
    id: 'faq-sell',
    category: 'Sell to Us',
    question: 'What surgical equipment can clinics sell or trade in?',
    answer:
      'We evaluate new, refurbished, and well-maintained used surgical instruments, sterilization trays, benchtop autoclaves, diagnostic tools, and unopened surplus disposables. Submit condition details and photos notes in the Sell to Us section for an offer.',
  },
  {
    id: 'faq-returns',
    category: 'Returns & Warranty',
    question: 'What is your return policy on surgical supplies?',
    answer:
      'Unused, unopened items in original packaging can be requested for return within 30 days of delivery. Opened sterile disposables are non-returnable unless damaged in transit or defective upon arrival.',
  },
  {
    id: 'faq-certs',
    category: 'Documentation',
    question: 'Can I request supplier documentation or lot traceability?',
    answer:
      'Yes. Use the contact options below or mention required paperwork inside your cart quote request. Only verified, up-to-date supplier documents are provided with qualifying orders.',
  },
];

export const STARTER_CHAT_QUESTIONS = [
  'Find a product',
  'Bulk pricing',
  'Sell my equipment',
  'Track my order',
];

/**
 * Generates a grounded plain-text context block for the server-side Gemini AI assistant.
 * Contains no secrets and no fabricated certifications or reviews.
 */
export function buildAssistantKnowledgeContext(): string {
  const productLines = PRODUCTS.map(
    (p) =>
      `- ${p.name} (SKU: ${p.sku}) | Category: ${p.category} | Price: $${p.price} per ${p.unitLabel} | Condition: ${p.condition} | Stock: ${p.stockStatus} (${p.stockCount} available) | ${p.shortDescription} | Bulk: ${p.bulkPricingNote} | Warranty: ${p.warranty}`,
  ).join('\n');

  const sampleOrderLines = SAMPLE_ORDERS.map(
    (o) => `- ${o.orderId}: ${o.status} (${o.date}) — ${o.itemsSummary} ($${o.total}) — ${o.estimatedDelivery}`,
  ).join('\n');

  return [
    `Store: ${SITE_CONFIG.legalName} (${SITE_CONFIG.tagline})`,
    `Website Sections: Shop (#shop), Sell to Us (#sell), Support (#support), About (#about)`,
    `Contact Placeholders (editable in central config): Email: ${SITE_CONFIG.contact.email}, Quotes: ${SITE_CONFIG.contact.salesEmail}, Phone: ${SITE_CONFIG.contact.phone}, WhatsApp: ${SITE_CONFIG.contact.whatsappDisplay}, Hours: ${SITE_CONFIG.contact.hours}, Response time: ${SITE_CONFIG.contact.responseTime}`,
    `Shipping: ${SITE_CONFIG.policies.shippingSummary} Free standard shipping over $${SITE_CONFIG.freeShippingThreshold} (otherwise $${SITE_CONFIG.standardShippingFee}).`,
    `Returns: ${SITE_CONFIG.policies.returnsSummary}`,
    `Warranty: ${SITE_CONFIG.policies.warrantySummary}`,
    `Bulk Orders: ${SITE_CONFIG.policies.bulkOrdersSummary}`,
    `Selling / Trade-In to Northstar: ${SITE_CONFIG.policies.sellingProcessSummary}`,
    `Certifications policy: Do NOT invent or claim specific ISO, FDA, CE, or compliance certificate numbers. If asked, explain that verified documentation is confirmed per item on request and configured in Northstar's records.`,
    `Catalog Products:\n${productLines}`,
    `Sample Order IDs for testing the Support Order Lookup:\n${sampleOrderLines}`,
  ].join('\n\n');
}
