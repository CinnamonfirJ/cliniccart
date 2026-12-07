/**
 * Catalog. Imported lines ship direct from the manufacturer, so they are checked before an order is placed;
 * warehouse lines ship from local stock. (Brands and batches are invented for this concept store.)
 */
export type Category = 'gloves' | 'masks' | 'syringes' | 'wound-care' | 'diagnostics' | 'disinfection';

export interface Lot {
  lot: string;
  size: string;
  stock: number;
  /** Manufacturing date shown on the listing. */
  made: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  unit: string;
  price: number;
  rating: number;
  reviews: number;
  blurb: string;
  description: string;
  specs: [string, string][];
  /** Imported direct from the manufacturer: we check the batch certificate and landed cost first. */
  imported?: { origin: 'MY' | 'TH' | 'VN' | 'CN'; originName: string; hs: string; lots: Lot[] };
  stock: number;
  art: { shape: 'glove' | 'mask' | 'syringe' | 'bandage' | 'test' | 'bottle'; tint: string };
  badge?: string;
}

export const CATEGORIES: { id: Category; name: string; blurb: string }[] = [
  { id: 'gloves', name: 'Examination gloves', blurb: 'Nitrile, latex and vinyl, by the box or the case' },
  { id: 'masks', name: 'Masks & respirators', blurb: 'Surgical masks and fitted respirators' },
  { id: 'syringes', name: 'Syringes & needles', blurb: 'Single-use, sterile, Luer lock and slip' },
  { id: 'wound-care', name: 'Wound care', blurb: 'Gauze, dressings, tapes and bandages' },
  { id: 'diagnostics', name: 'Diagnostics', blurb: 'Rapid tests, thermometers, pulse oximeters' },
  { id: 'disinfection', name: 'Disinfection', blurb: 'Hand rub, surface wipes and concentrates' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'nitrile-exam-m',
    name: 'Nitrile examination gloves, powder-free',
    brand: 'Kelana',
    category: 'gloves',
    unit: 'box of 100',
    price: 9.5,
    rating: 4.7,
    reviews: 312,
    badge: 'Best seller',
    blurb: 'Blue nitrile, textured fingertips, 3.5 mil. Latex-free.',
    description:
      'Ambidextrous powder-free nitrile examination gloves with textured fingertips for a secure grip. Latex-free, so they suit staff and patients with latex allergies. Each lot ships with a certificate of analysis from an independent laboratory.',
    specs: [
      ['Material', 'Nitrile, powder-free'],
      ['Thickness', '3.5 mil (palm)'],
      ['Standard', 'ASTM D6319-19'],
      ['AQL', '1.5'],
      ['Length', '240 mm'],
      ['Shelf life', '5 years'],
    ],
    imported: {
      origin: 'MY',
      originName: 'Malaysia',
      hs: '4015.19',
      lots: [
        { lot: 'NTR-2611-A', size: 'M', stock: 1200, made: 'Oct 2026' },
        { lot: 'NTR-2611-C', size: 'M', stock: 800, made: 'Oct 2026' },
        { lot: 'NTR-2611-B', size: 'L', stock: 950, made: 'Oct 2026' },
      ],
    },
    stock: 2950,
    art: { shape: 'glove', tint: '#3B82C4' },
  },
  {
    id: 'nitrile-exam-black',
    name: 'Nitrile gloves, heavy duty, black',
    brand: 'Kelana',
    category: 'gloves',
    unit: 'box of 100',
    price: 12.9,
    rating: 4.6,
    reviews: 128,
    blurb: '6 mil black nitrile for cleaning and lab work.',
    description: 'Thicker black nitrile for cleaning rooms, handling chemicals and lab work where puncture resistance matters more than tactile feel.',
    specs: [
      ['Material', 'Nitrile, powder-free'],
      ['Thickness', '6 mil'],
      ['Colour', 'Black'],
      ['Length', '240 mm'],
    ],
    stock: 410,
    art: { shape: 'glove', tint: '#2A2F3A' },
  },
  {
    id: 'latex-exam',
    name: 'Latex examination gloves, lightly powdered',
    brand: 'Sanderling',
    category: 'gloves',
    unit: 'box of 100',
    price: 7.4,
    rating: 4.3,
    reviews: 87,
    blurb: 'Natural rubber latex with a fine cornstarch powder.',
    description: 'Classic latex examination gloves for general procedures. Not suitable for latex-sensitive staff or patients.',
    specs: [
      ['Material', 'Natural rubber latex'],
      ['Powder', 'Cornstarch, light'],
      ['Length', '240 mm'],
    ],
    stock: 620,
    art: { shape: 'glove', tint: '#E8D7A8' },
  },
  {
    id: 'vinyl-exam',
    name: 'Vinyl gloves, clear',
    brand: 'Sanderling',
    category: 'gloves',
    unit: 'box of 100',
    price: 5.2,
    rating: 4.0,
    reviews: 54,
    blurb: 'Low-cost, short-wear gloves for non-clinical tasks.',
    description: 'Clear vinyl gloves for short tasks such as dispensing and food handling. Not recommended for contact with bodily fluids.',
    specs: [
      ['Material', 'PVC (vinyl)'],
      ['Powder', 'Powder-free'],
    ],
    stock: 980,
    art: { shape: 'glove', tint: '#C9D6DF' },
  },
  {
    id: 'surgical-mask',
    name: 'Type IIR surgical masks, 3-ply',
    brand: 'Harbor Health',
    category: 'masks',
    unit: 'box of 50',
    price: 6.8,
    rating: 4.6,
    reviews: 203,
    badge: 'Fluid resistant',
    blurb: 'Ear loops, nose wire, BFE ≥ 98%.',
    description: 'Three-ply fluid-resistant surgical masks with a malleable nose wire and soft ear loops.',
    specs: [
      ['Type', 'IIR (EN 14683)'],
      ['BFE', '≥ 98%'],
      ['Fastening', 'Ear loops'],
    ],
    stock: 1500,
    art: { shape: 'mask', tint: '#5BA7A0' },
  },
  {
    id: 'ffp2',
    name: 'FFP2 respirators, folded',
    brand: 'Harbor Health',
    category: 'masks',
    unit: 'box of 20',
    price: 11.5,
    rating: 4.5,
    reviews: 76,
    blurb: 'Five-layer filtration, individually wrapped.',
    description: 'Folded FFP2 respirators with head straps, individually wrapped for hygienic storage.',
    specs: [
      ['Standard', 'EN 149 FFP2'],
      ['Layers', '5'],
    ],
    stock: 340,
    art: { shape: 'mask', tint: '#F2F4F5' },
  },
  {
    id: 'syringe-5ml',
    name: 'Syringes 5 ml, Luer lock, sterile',
    brand: 'Corva',
    category: 'syringes',
    unit: 'box of 100',
    price: 8.9,
    rating: 4.8,
    reviews: 141,
    blurb: 'Three-part, latex-free plunger seal.',
    description: 'Single-use sterile 5 ml syringes with Luer lock tip and clear barrel graduations.',
    specs: [
      ['Volume', '5 ml'],
      ['Tip', 'Luer lock'],
      ['Sterilisation', 'EO'],
    ],
    stock: 760,
    art: { shape: 'syringe', tint: '#7A8CC9' },
  },
  {
    id: 'needle-23g',
    name: 'Hypodermic needles 23G × 1"',
    brand: 'Corva',
    category: 'syringes',
    unit: 'box of 100',
    price: 4.6,
    rating: 4.7,
    reviews: 66,
    blurb: 'Colour-coded hub, tri-bevel point.',
    description: 'Sterile single-use needles with a tri-bevel point for smooth penetration.',
    specs: [
      ['Gauge', '23G'],
      ['Length', '25 mm'],
    ],
    stock: 890,
    art: { shape: 'syringe', tint: '#3E8FC9' },
  },
  {
    id: 'gauze',
    name: 'Gauze swabs 10 × 10 cm, sterile',
    brand: 'Linden',
    category: 'wound-care',
    unit: 'pack of 100',
    price: 5.9,
    rating: 4.5,
    reviews: 98,
    blurb: '8-ply cotton, packed in pairs.',
    description: 'Sterile 8-ply cotton gauze swabs for cleaning and dressing wounds.',
    specs: [
      ['Size', '10 × 10 cm'],
      ['Ply', '8'],
    ],
    stock: 1100,
    art: { shape: 'bandage', tint: '#F0E6D8' },
  },
  {
    id: 'adhesive-dressing',
    name: 'Adhesive island dressings, assorted',
    brand: 'Linden',
    category: 'wound-care',
    unit: 'box of 50',
    price: 9.2,
    rating: 4.4,
    reviews: 39,
    blurb: 'Breathable, low-adherent pad.',
    description: 'Breathable adhesive dressings with a low-adherent absorbent pad, in three sizes.',
    specs: [['Sizes', '5×7, 9×10, 9×15 cm']],
    stock: 260,
    art: { shape: 'bandage', tint: '#E6B8A2' },
  },
  {
    id: 'malaria-rdt',
    name: 'Malaria rapid test (Pf/Pan)',
    brand: 'Oriel Diagnostics',
    category: 'diagnostics',
    unit: 'kit of 25',
    price: 18.5,
    rating: 4.6,
    reviews: 57,
    blurb: 'Result in 15 minutes from a finger-prick sample.',
    description: 'Antigen rapid diagnostic test that detects P. falciparum and other Plasmodium species.',
    specs: [
      ['Sample', 'Whole blood, 5 µl'],
      ['Time to result', '15 min'],
    ],
    stock: 180,
    art: { shape: 'test', tint: '#C95B5B' },
  },
  {
    id: 'oximeter',
    name: 'Fingertip pulse oximeter',
    brand: 'Oriel Diagnostics',
    category: 'diagnostics',
    unit: 'each',
    price: 14.0,
    rating: 4.2,
    reviews: 112,
    blurb: 'SpO₂ and pulse rate, OLED display.',
    description: 'Compact fingertip pulse oximeter with an OLED display and auto power-off.',
    specs: [
      ['Range', 'SpO₂ 70–100%'],
      ['Battery', '2 × AAA'],
    ],
    stock: 95,
    art: { shape: 'test', tint: '#4C6A8A' },
  },
  {
    id: 'hand-rub',
    name: 'Alcohol hand rub 70%, 500 ml',
    brand: 'Brightwell',
    category: 'disinfection',
    unit: 'bottle',
    price: 4.4,
    rating: 4.5,
    reviews: 188,
    blurb: 'Ethanol gel with glycerin, pump top.',
    description: 'Fast-drying ethanol hand rub gel with added glycerin to protect skin with frequent use.',
    specs: [
      ['Alcohol', 'Ethanol 70% v/v'],
      ['Volume', '500 ml'],
    ],
    stock: 720,
    art: { shape: 'bottle', tint: '#6CB3D9' },
  },
  {
    id: 'surface-wipes',
    name: 'Surface disinfectant wipes',
    brand: 'Brightwell',
    category: 'disinfection',
    unit: 'tub of 200',
    price: 7.9,
    rating: 4.3,
    reviews: 64,
    blurb: 'Alcohol-free, for non-invasive equipment.',
    description: 'Quaternary-ammonium wipes for beds, trolleys and non-invasive equipment.',
    specs: [['Contact time', '60 s']],
    stock: 300,
    art: { shape: 'bottle', tint: '#9BC27A' },
  },
];

export const imageOf = (p: Pick<Product, 'id'>) => `/products/${p.id}.webp`;

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id);
