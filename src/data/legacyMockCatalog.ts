import { ProductData } from '@/types/product';
import { Quote, SelectedOption, SettingsSnapshot } from '@/types/quote';

const text = (en: string) => ({ en });

const VND = {
  symbol: 'VND',
  position: 'after' as const,
  decimalSeparator: ',',
  thousandSeparator: '.',
};

const BASE_SETTINGS: SettingsSnapshot = {
  companyName: 'Aurix Studio Vietnam',
  quoteWelcomeTitle: 'Build An EV That Fits Premium Ownership In Vietnam',
  quoteWelcomeText:
    'Welcome to the Aurix digital studio. Explore the current range, compare cabin themes, powertrains, and driver packages, then shape a configuration with pricing localized for Vietnam in VND.',
  contactDetails: 'studio@aurixmotors.com | 028 7300 1988',
  offerValidity: 'Offer valid for 14 days.',
  terms: [],
  paymentAndDeliveryTerms: 'A refundable reservation secures your production slot. Final payment is due before delivery.',
  additionalInformation: 'All vehicles shown are localized demo configurations for the Aurix Studio Vietnam experience.',
  pricingInformation: 'Pricing is shown in VND. Registration, insurance, and license-plate costs may vary by province and are not included unless stated otherwise.',
  vatPercent: 10,
  stateTaxPercent: 0,
  dutyTaxPercent: 0,
  deliveryVatPercent: 0,
  currency: VND,
};

type CarModelSpec = {
  slug: string;
  productSku: string;
  productName: string;
  tagline: string;
  summary: string;
  dealerName: string;
  rangeMiles: string;
  zeroToSixty: string;
  cargo: string;
  bodyStyle: string;
  basePrice: number;
  preDeliveryCost: number;
  shipmentTransport: number;
  dealershipExtras: Array<{ sku: string; name: string; priceLocal: number }>;
  standardEquipment: Array<{ title: string; items: string[] }>;
  selectGroups: Array<{
    id: string;
    name: string;
    defaultLabel?: string;
    options: Array<{
      sku: string;
      name: string;
      price: number;
      description: string;
      defaultOption?: boolean;
      constraints?: {
        incompatibleWith?: string[];
        requiresAll?: string[];
        requiresOne?: string[];
      };
    }>;
  }>;
  toggles: Array<{
    sku: string;
    category: string;
    name: string;
    price: number;
    description: string;
    constraints?: {
      incompatibleWith?: string[];
      requiresAll?: string[];
      requiresOne?: string[];
    };
  }>;
  selectedSkus: string[];
};

const CAR_MODELS: CarModelSpec[] = [
  {
    slug: 'geely-monjaro',
    productSku: 'TASCO-GEELY-MONJARO',
    productName: 'Geely Monjaro',
    tagline: 'Premium D-SUV with a 2.0TD drivetrain, AWD, and a tech-heavy executive cabin.',
    summary: 'The Monjaro brings Geely\'s larger premium SUV formula to Vietnam with 238 hp, 350 Nm, 8AT AWD hardware, and a high-spec interior built around Geely One OS.',
    dealerName: 'Geely Vietnam / Tasco Auto',
    rangeMiles: '680 km',
    zeroToSixty: '7.5 sec',
    cargo: '570 L',
    bodyStyle: 'D-SUV',
    basePrice: 1_149_000_000,
    preDeliveryCost: 15_000_000,
    shipmentTransport: 0,
    dealershipExtras: [
      { sku: 'MONJARO-EXTRA-ACCESSORIES', name: 'Geely Monjaro genuine accessories package', priceLocal: 12_000_000 },
    ],
    standardEquipment: [
      {
        title: 'Powertrain',
        items: ['2.0TD engine with 8-speed automatic transmission', 'AWD with intelligent torque distribution', '238 hp / 350 Nm output'],
      },
      {
        title: 'Interior & Comfort',
        items: ['12-way power driver seat with massage function', '3-zone climate control with PM2.5 filtration', 'Panoramic sunroof with one-touch operation'],
      },
      {
        title: 'Chassis & Safety',
        items: ['CCD continuously controlled damping', '540-degree camera view', 'AEB, BSD, LKA, ACC, SLIF, TSI, and RCTA support'],
      },
    ],
    selectGroups: [
      {
        id: 'paint',
        name: 'Exterior Paint',
        options: [
          { sku: 'ECL-PAINT-GRAPHITE', name: 'Graphite Mist', price: 0, description: 'A satin-inspired metallic grey that emphasizes the Eclipse GT silhouette.', defaultOption: true },
          { sku: 'ECL-PAINT-WHITE', name: 'Glacier White', price: 18_000_000, description: 'Bright pearl white that makes the fastback proportions feel lighter and more architectural.' },
          { sku: 'ECL-PAINT-RED', name: 'Solar Red', price: 28_000_000, description: 'A deep, performance-led red with a rich, lacquered finish.' },
        ],
      },
      {
        id: 'interior',
        name: 'Interior Theme',
        options: [
          { sku: 'ECL-INT-CHARCOAL', name: 'Charcoal Mono', price: 0, description: 'A dark, technical interior with matte metal details and recycled woven trim.', defaultOption: true },
          { sku: 'ECL-INT-TWOTONE', name: 'Two-Tone Nappa', price: 82_000_000, description: 'Contrasting saddle and black Nappa leather with contrast piping and a bold two-tone dash finish.' },
          { sku: 'ECL-INT-IVORY', name: 'Ivory Lounge', price: 90_000_000, description: 'Open-pore wood and a bright lounge-inspired cabin palette.' },
        ],
      },
    ],
    toggles: [
      { sku: 'ECL-360CAM', category: 'Driver Assistance', name: '360° Surround Camera', price: 32_000_000, description: 'Four-lens surround view system stitched into a seamless bird\'s-eye display with blind-spot overlays.' },
    ],
    selectedSkus: ['ECL-PAINT-GRAPHITE', 'ECL-INT-CHARCOAL'],
  },
  {
    slug: 'atlas-touring',
    productSku: 'ARX-ATLAS-TOURING',
    productName: 'Aurix Atlas Touring',
    tagline: 'A luxury electric wagon built for family mileage and fast weekends away.',
    summary: 'Spacious electric touring wagon with premium seating, flexible cargo room, and effortless long-distance comfort.',
    dealerName: 'Aurix Studio Hanoi',
    rangeMiles: '631 km',
    zeroToSixty: '4.6 sec',
    cargo: '1.161 L',
    bodyStyle: 'Touring Wagon',
    basePrice: 3_180_000_000,
    preDeliveryCost: 20_000_000,
    shipmentTransport: 15_000_000,
    dealershipExtras: [
      { sku: 'ATL-EXTRA-RACK', name: 'Crossbar and cargo management fitting', priceLocal: 19_000_000 },
    ],
    standardEquipment: [
      {
        title: 'Travel Comfort',
        items: ['Tri-zone climate control', 'Second-row recline seats', 'Soft-close doors'],
      },
      {
        title: 'Utility',
        items: ['Power tailgate', 'Underfloor cargo storage', 'Tow-ready wiring harness'],
      },
      {
        title: 'Safety',
        items: ['Adaptive matrix headlights', 'Cross-traffic braking', 'Driver attention monitor'],
      },
    ],
    selectGroups: [
      {
        id: 'paint',
        name: 'Exterior Paint',
        options: [
          { sku: 'ATL-PAINT-NIGHT', name: 'Midnight Sapphire', price: 0, description: 'A deep blue-black that gives the Atlas a refined touring presence.', defaultOption: true },
          { sku: 'ATL-PAINT-SILVER', name: 'Alpine Silver', price: 15_000_000, description: 'Clean metallic silver that suits the long roofline beautifully.' },
          { sku: 'ATL-PAINT-FOREST', name: 'Forest Graphite', price: 24_000_000, description: 'A moody green-grey for a more understated, premium look.' },
        ],
      },
      {
        id: 'interior',
        name: 'Interior Theme',
        options: [
          { sku: 'ATL-INT-SLATE', name: 'Slate Microfiber', price: 0, description: 'Dark, hard-wearing trim made for family use and everyday travel.', defaultOption: true },
          { sku: 'ATL-INT-COGNAC', name: 'Cognac Leather', price: 72_000_000, description: 'Warm leather upholstery with a more classic luxury feel.' },
          { sku: 'ATL-INT-CLOUD', name: 'Cloud Linen', price: 88_000_000, description: 'Bright premium textiles paired with light oak trim.' },
        ],
      },
    ],
    toggles: [
      { sku: 'ATL-PILOT', category: 'Driver Assistance', name: 'Pilot Suite Plus', price: 88_000_000, description: 'Adds route-aware adaptive cruise, lane centering, and remote smart parking.' },
      { sku: 'ATL-LONGTRIP', category: 'Travel', name: 'Long Trip Comfort Pack', price: 74_000_000, description: 'Ventilated massage front seats, acoustic glass, and additional ambient lighting.' },
      { sku: 'ATL-TOW', category: 'Utility', name: 'Retractable Tow Package', price: 52_000_000, description: 'Electrically deployable tow bar with trailer assist and rear cooling prep.' },
      { sku: 'ATL-LOWER', category: 'Chassis', name: 'Adaptive Lowered Chassis', price: 46_000_000, description: 'Drops ride height and tightens damping for a more planted touring setup.', constraints: { incompatibleWith: ['ATL-WHL-ALLROAD'] } },
      { sku: 'ATL-HEATPUMP', category: 'Climate', name: 'Nordic Climate Pack', price: 38_000_000, description: 'Heat pump, heated steering wheel, and rapid cabin preconditioning.' },
    ],
    selectedSkus: ['ATL-PAINT-FOREST', 'ATL-INT-COGNAC', 'ATL-PILOT', 'ATL-LONGTRIP', 'ATL-TOW'],
  },
  {
    slug: 'nova-rs',
    productSku: 'ARX-NOVA-RS',
    productName: 'Aurix Nova RS',
    tagline: 'A compact sport sedan with instant torque and a design-forward cabin.',
    summary: 'Compact performance EV that blends city agility with a bold, digital-first interior.',
    dealerName: 'Aurix Studio Da Nang',
    rangeMiles: '544 km',
    zeroToSixty: '3.4 sec',
    cargo: '538 L',
    bodyStyle: 'Sport Sedan',
    basePrice: 2_450_000_000,
    preDeliveryCost: 16_000_000,
    shipmentTransport: 12_000_000,
    dealershipExtras: [
      { sku: 'NOV-EXTRA-TINT', name: 'Ceramic tint and paint protection consultation', priceLocal: 21_000_000 },
    ],
    standardEquipment: [
      {
        title: 'Driving',
        items: ['Adaptive dampers', 'Launch control', 'Variable steering ratio'],
      },
      {
        title: 'Digital Cabin',
        items: ['Panoramic HUD', 'Curved driver display', 'Wireless device dock'],
      },
      {
        title: 'Convenience',
        items: ['Frameless doors', 'Phone-as-key', 'Fast-route charging planner'],
      },
    ],
    selectGroups: [
      {
        id: 'paint',
        name: 'Exterior Paint',
        options: [
          { sku: 'NOV-PAINT-BLACK', name: 'Jet Black', price: 0, description: 'A glossy black finish for a stealthy RS look.', defaultOption: true },
          { sku: 'NOV-PAINT-SILVER', name: 'Liquid Silver', price: 16_000_000, description: 'Bright liquid silver that accentuates the car’s crisp lines.' },
          { sku: 'NOV-PAINT-LIME', name: 'Volt Lime', price: 30_000_000, description: 'A high-energy launch color built to stand out.' },
        ],
      },
      {
        id: 'interior',
        name: 'Interior Theme',
        options: [
          { sku: 'NOV-INT-ONYX', name: 'Onyx Alcantara', price: 0, description: 'Dark performance trim with microfiber seating surfaces.', defaultOption: true },
          { sku: 'NOV-INT-EMBER', name: 'Ember Sport Leather', price: 68_000_000, description: 'Black leather with red accents and deeper side bolsters.' },
          { sku: 'NOV-INT-MIST', name: 'Mist Performance Knit', price: 54_000_000, description: 'A lighter knit cabin with copper accents and a more modern feel.' },
        ],
      },
    ],
    toggles: [
      { sku: 'NOV-TRACK', category: 'Performance', name: 'Track Pack', price: 125_000_000, description: 'Carbon bucket seats, upgraded brake cooling, and telemetry pages.', constraints: { incompatibleWith: ['NOV-WHL-WINTER'] } },
      { sku: 'NOV-PILOT', category: 'Driver Assistance', name: 'Pilot Suite', price: 76_000_000, description: 'Adds highway lane changes, blind-spot visualization, and park memory.' },
      { sku: 'NOV-AUDIO', category: 'Cabin Tech', name: 'Pulse Audio Upgrade', price: 58_000_000, description: 'A tighter, more dynamic 16-speaker audio system with subwoofer enhancement.' },
      { sku: 'NOV-HEATPUMP', category: 'Climate', name: 'Heat Pump', price: 32_000_000, description: 'Boosts efficiency in colder weather and supports faster winter cabin prep.' },
      { sku: 'NOV-CARBON', category: 'Exterior', name: 'Gloss Carbon Exterior Pack', price: 84_000_000, description: 'Carbon mirror caps, splitter trim, and rear deck spoiler.' },
    ],
    selectedSkus: ['NOV-PAINT-LIME', 'NOV-INT-EMBER', 'NOV-TRACK', 'NOV-AUDIO', 'NOV-PILOT'],
  },
];

function mergeConstraints(
  constraints?: CarModelSpec['toggles'][number]['constraints'],
) {
  return {
    incompatibleWith: constraints?.incompatibleWith ?? [],
    requiresAll: constraints?.requiresAll ?? [],
    requiresOne: constraints?.requiresOne ?? [],
  };
}

function buildProductData(model: CarModelSpec): ProductData {
  const options: ProductData['options'] = {};
  const selectGroups: ProductData['selectGroups'] = {};
  const categories: ProductData['categories'] = [];
  const optionsOrder: string[] = [];
  const selectGroupsOrder: string[] = [];

  for (const group of model.selectGroups) {
    selectGroups[group.id] = {
      id: group.id,
      name: text(group.name),
      optionIds: group.options.map((option) => option.sku),
      allowNone: false,
      defaultLabel: group.defaultLabel ? text(group.defaultLabel) : undefined,
    };
    selectGroupsOrder.push(group.id);

    for (const option of group.options) {
      options[option.sku] = {
        sku: option.sku,
        name: text(option.name),
        description: text(option.description),
        price: option.price,
        defaultOption: option.defaultOption ?? false,
        constraints: mergeConstraints(option.constraints),
      };
      optionsOrder.push(option.sku);
    }
  }

  const toggleCategories = Array.from(new Set(model.toggles.map((item) => item.category)));

  categories.push({
    id: 'paint-and-design',
    name: text('Paint & Design'),
    children: model.selectGroups.map((group) => ({ id: group.id, type: 'select_group' as const })),
  });

  for (const category of toggleCategories) {
    const categoryOptions = model.toggles.filter((item) => item.category === category);
    categories.push({
      id: category.toLowerCase().replace(/\s+/g, '-'),
      name: text(category),
      children: categoryOptions.map((item) => ({ id: item.sku, type: 'option' as const })),
    });

    for (const option of categoryOptions) {
      options[option.sku] = {
        sku: option.sku,
        name: text(option.name),
        description: text(option.description),
        price: option.price,
        defaultOption: false,
        constraints: mergeConstraints(option.constraints),
      };
      optionsOrder.push(option.sku);
    }
  }

  return {
    baseSku: model.productSku,
    name: text(model.productName),
    categories,
    options,
    selectGroups,
    optionsOrder,
    selectGroupsOrder,
  };
}

function findCategoryName(productData: ProductData, sku: string): string {
  for (const category of productData.categories) {
    for (const child of category.children) {
      if (child.type === 'option' && child.id === sku) return category.name.en;
      if (child.type === 'select_group') {
        const group = productData.selectGroups[child.id];
        if (group?.optionIds.includes(sku)) return category.name.en;
      }
    }
  }
  return 'Option';
}

function buildQuote(model: CarModelSpec, productData: ProductData): Quote {
  const selectedOptions: SelectedOption[] = [
    {
      sku: `${model.productSku}-BASE`,
      name: text(`${model.productName} Signature Build`),
      priceEur: model.basePrice,
      categoryName: text('Vehicle'),
    },
    ...model.selectedSkus.map((sku) => ({
      sku,
      name: productData.options[sku].name,
      priceEur: productData.options[sku].price,
      categoryName: text(findCategoryName(productData, sku)),
    })),
  ];

  const productSubtotal = selectedOptions.reduce((sum, option) => sum + option.priceEur, 0);
  const extrasSubtotal = model.dealershipExtras.reduce((sum, extra) => sum + extra.priceLocal, 0);
  const subTotalBeforeTax = productSubtotal + extrasSubtotal + model.preDeliveryCost + model.shipmentTransport;
  const tax = subTotalBeforeTax * (BASE_SETTINGS.vatPercent / 100);

  return {
    id: `quote-${model.slug}`,
    userId: 'demo-user',
    email: 'driver@aurixmotors.com',
    recipientEmail: 'studio@aurixmotors.com',
    productSku: model.productSku,
    createdAt: '2026-03-20T10:00:00.000Z',
    dealershipId: `dealer-${model.slug}`,
    dealershipLocationId: `studio-${model.slug}`,
    status: 'open',
    totalOptions: model.selectedSkus.length,
    totalPrice: subTotalBeforeTax + tax,
    pricingSnapshot: {
      preDeliveryCostEur: model.preDeliveryCost,
      shipmentTransportEur: model.shipmentTransport,
      product: {
        baseSku: model.productSku,
        name: text(model.productName),
        standardEquipment: model.standardEquipment.map((section) => ({
          title: text(section.title),
          items: section.items.map((item) => ({ name: text(item) })),
        })),
        selectedOptions,
      },
      dealershipExtras: model.dealershipExtras.map((extra) => ({
        sku: extra.sku,
        name: text(extra.name),
        priceLocal: extra.priceLocal,
        vatClassPercent: BASE_SETTINGS.vatPercent,
      })),
    },
    settingsSnapshot: {
      ...BASE_SETTINGS,
      companyName: model.dealerName,
      quoteWelcomeTitle: `Meet the ${model.productName}`,
      quoteWelcomeText: `${model.tagline} ${model.summary} Use this studio to compare finishes, performance upgrades, cabin themes, and travel-oriented packages before you lock in your preferred build.`,
    },
  };
}

const PRODUCT_DATA = Object.fromEntries(
  CAR_MODELS.map((model) => {
    const productData = buildProductData(model);
    return [model.productSku, productData];
  }),
) as Record<string, ProductData>;

export const LEGACY_DEMO_MODELS = CAR_MODELS.map((model) => ({
  slug: model.slug,
  name: model.productName,
  summary: model.summary,
  tagline: model.tagline,
  quote: buildQuote(model, PRODUCT_DATA[model.productSku]),
  specs: {
    rangeMiles: model.rangeMiles,
    zeroToSixty: model.zeroToSixty,
    cargo: model.cargo,
    bodyStyle: model.bodyStyle,
  },
}));

export const LEGACY_DEMO_QUOTES_BY_SLUG: Record<string, Quote> = Object.fromEntries(
  LEGACY_DEMO_MODELS.map((model) => [model.slug, model.quote]),
);

export const LEGACY_CAR_PRODUCTS_BY_SKU = PRODUCT_DATA;
