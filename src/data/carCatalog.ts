import { ProductData } from '@/types/product';
import { Quote, SelectedOption, SettingsSnapshot } from '@/types/quote';

const text = (en: string) => ({ en });

const USD = {
  symbol: '$',
  position: 'before' as const,
  decimalSeparator: '.',
  thousandSeparator: ',',
};

const BASE_SETTINGS: SettingsSnapshot = {
  companyName: 'Aurix Studio Chicago',
  quoteWelcomeTitle: 'Build An EV That Feels Tailored To Your Life',
  quoteWelcomeText:
    'Welcome to the Aurix digital studio. Explore the current range, compare cabin themes, powertrains, and driver packages, then shape a configuration that fits your commute, your weekends, and your charging routine.',
  contactDetails: 'studio@aurixmotors.com | +1 312 555 0192',
  offerValidity: 'Offer valid for 14 days.',
  terms: [],
  paymentAndDeliveryTerms: 'A $1,000 refundable reservation secures your production slot. Final payment is due before delivery.',
  additionalInformation: 'All vehicles shown are demo configurations for the Aurix Studio experience.',
  pricingInformation: 'Taxes, incentives, and registration are estimates. Final figures depend on delivery state and selected retailer.',
  vatPercent: 8.25,
  stateTaxPercent: 0,
  dutyTaxPercent: 0,
  deliveryVatPercent: 0,
  currency: USD,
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
    slug: 'eclipse-gt',
    productSku: 'ARX-ECLIPSE-GT',
    productName: 'Aurix Eclipse GT',
    tagline: 'A low, elegant fastback tuned for long-range daily speed.',
    summary: 'Long-range fastback with dual-motor pace, a quiet cabin, and a design-led interior.',
    dealerName: 'Aurix Studio Chicago',
    rangeMiles: '410 mi',
    zeroToSixty: '3.8 sec',
    cargo: '28 cu ft',
    bodyStyle: 'Fastback GT',
    basePrice: 78900,
    preDeliveryCost: 1495,
    shipmentTransport: 1295,
    dealershipExtras: [
      { sku: 'ECL-EXTRA-CHARGER', name: 'Aurix Wallbox home charger consultation', priceLocal: 690 },
    ],
    standardEquipment: [
      {
        title: 'Performance',
        items: ['Dual-motor all-wheel drive', 'Adaptive air suspension', 'Torque-vector rear axle'],
      },
      {
        title: 'Cabin',
        items: ['Panoramic glass roof', '14-speaker spatial audio', 'Heated front and rear seats'],
      },
      {
        title: 'Charging & Safety',
        items: ['22 kW AC charging', 'Hands-on highway assist', '360-degree camera system'],
      },
    ],
    selectGroups: [
      {
        id: 'paint',
        name: 'Exterior Paint',
        options: [
          { sku: 'ECL-PAINT-GRAPHITE', name: 'Graphite Mist', price: 0, description: 'A satin-inspired metallic grey that emphasizes the Eclipse GT silhouette.', defaultOption: true },
          { sku: 'ECL-PAINT-WHITE', name: 'Glacier White', price: 1200, description: 'Bright pearl white that makes the fastback proportions feel lighter and more architectural.' },
          { sku: 'ECL-PAINT-RED', name: 'Solar Red', price: 1800, description: 'A deep, performance-led red with a rich, lacquered finish.' },
        ],
      },
      {
        id: 'wheels',
        name: 'Wheel Design',
        options: [
          { sku: 'ECL-WHL-AERO', name: '20" Aero Turbine', price: 0, description: 'Efficiency-focused wheels with a quieter highway character.', defaultOption: true },
          { sku: 'ECL-WHL-FORGED', name: '21" Forged Five-Spoke', price: 2600, description: 'A more aggressive forged setup that sharpens stance and steering response.' },
          { sku: 'ECL-WHL-WINTER', name: '20" Winter Touring Set', price: 1900, description: 'Cold-weather wheel and tire package for grip and comfort in colder climates.', constraints: { incompatibleWith: ['ECL-CARBON'] } },
        ],
      },
      {
        id: 'interior',
        name: 'Interior Theme',
        options: [
          { sku: 'ECL-INT-CHARCOAL', name: 'Charcoal Tech Weave', price: 0, description: 'A dark, technical interior with matte metal details and recycled woven trim.', defaultOption: true },
          { sku: 'ECL-INT-SADDLE', name: 'Saddle Nappa', price: 3200, description: 'Warm saddle leather with contrast piping for a richer grand-touring feel.' },
          { sku: 'ECL-INT-IVORY', name: 'Ivory Lounge', price: 3400, description: 'Open-pore wood and a bright lounge-inspired cabin palette.' },
        ],
      },
    ],
    toggles: [
      { sku: 'ECL-PILOT', category: 'Driver Assistance', name: 'Pilot Suite', price: 2900, description: 'Expanded highway automation, smart lane changes, and enhanced park assist.' },
      { sku: 'ECL-AUDIO', category: 'Cabin Tech', name: 'Studio Reference Audio', price: 2400, description: '19-speaker immersive audio tuned for crisp vocals and strong low-end detail.' },
      { sku: 'ECL-HEATPUMP', category: 'Climate', name: 'Cold Weather Heat Pump', price: 1100, description: 'Improves winter efficiency and cabin warm-up times in colder regions.' },
      { sku: 'ECL-CARBON', category: 'Exterior', name: 'Carbon Aero Pack', price: 3500, description: 'Adds a carbon front splitter, rear diffuser, and gloss black aero details.', constraints: { incompatibleWith: ['ECL-WHL-WINTER'] } },
      { sku: 'ECL-REARSTEER', category: 'Handling', name: 'Active Rear Steering', price: 1800, description: 'Improves low-speed maneuverability and stability in quick transitions.' },
    ],
    selectedSkus: ['ECL-PAINT-GRAPHITE', 'ECL-WHL-FORGED', 'ECL-INT-SADDLE', 'ECL-PILOT', 'ECL-AUDIO', 'ECL-REARSTEER'],
  },
  {
    slug: 'atlas-touring',
    productSku: 'ARX-ATLAS-TOURING',
    productName: 'Aurix Atlas Touring',
    tagline: 'A luxury electric wagon built for family mileage and fast weekends away.',
    summary: 'Spacious electric touring wagon with premium seating, flexible cargo room, and effortless long-distance comfort.',
    dealerName: 'Aurix Studio Seattle',
    rangeMiles: '392 mi',
    zeroToSixty: '4.6 sec',
    cargo: '41 cu ft',
    bodyStyle: 'Touring Wagon',
    basePrice: 82400,
    preDeliveryCost: 1495,
    shipmentTransport: 1495,
    dealershipExtras: [
      { sku: 'ATL-EXTRA-RACK', name: 'Crossbar and cargo management fitting', priceLocal: 780 },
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
          { sku: 'ATL-PAINT-SILVER', name: 'Alpine Silver', price: 900, description: 'Clean metallic silver that suits the long roofline beautifully.' },
          { sku: 'ATL-PAINT-FOREST', name: 'Forest Graphite', price: 1600, description: 'A moody green-grey for a more understated, premium look.' },
        ],
      },
      {
        id: 'wheels',
        name: 'Wheel Design',
        options: [
          { sku: 'ATL-WHL-TOUR', name: '20" Touring Multispoke', price: 0, description: 'Comfort-oriented wheel design with excellent ride quality.', defaultOption: true },
          { sku: 'ATL-WHL-SPORT', name: '21" Sport Mesh', price: 2100, description: 'A more athletic wheel setup with stronger visual presence.' },
          { sku: 'ATL-WHL-ALLROAD', name: '20" All-Road Wheel Set', price: 1800, description: 'Chunkier sidewall setup for rougher roads and all-season touring.', constraints: { incompatibleWith: ['ATL-LOWER'] } },
        ],
      },
      {
        id: 'interior',
        name: 'Interior Theme',
        options: [
          { sku: 'ATL-INT-SLATE', name: 'Slate Microfiber', price: 0, description: 'Dark, hard-wearing trim made for family use and everyday travel.', defaultOption: true },
          { sku: 'ATL-INT-COGNAC', name: 'Cognac Leather', price: 2800, description: 'Warm leather upholstery with a more classic luxury feel.' },
          { sku: 'ATL-INT-CLOUD', name: 'Cloud Linen', price: 3300, description: 'Bright premium textiles paired with light oak trim.' },
        ],
      },
    ],
    toggles: [
      { sku: 'ATL-PILOT', category: 'Driver Assistance', name: 'Pilot Suite Plus', price: 3200, description: 'Adds route-aware adaptive cruise, lane centering, and remote smart parking.' },
      { sku: 'ATL-LONGTRIP', category: 'Travel', name: 'Long Trip Comfort Pack', price: 2600, description: 'Ventilated massage front seats, acoustic glass, and additional ambient lighting.' },
      { sku: 'ATL-TOW', category: 'Utility', name: 'Retractable Tow Package', price: 1700, description: 'Electrically deployable tow bar with trailer assist and rear cooling prep.' },
      { sku: 'ATL-LOWER', category: 'Chassis', name: 'Adaptive Lowered Chassis', price: 1400, description: 'Drops ride height and tightens damping for a more planted touring setup.', constraints: { incompatibleWith: ['ATL-WHL-ALLROAD'] } },
      { sku: 'ATL-HEATPUMP', category: 'Climate', name: 'Nordic Climate Pack', price: 1350, description: 'Heat pump, heated steering wheel, and rapid cabin preconditioning.' },
    ],
    selectedSkus: ['ATL-PAINT-FOREST', 'ATL-WHL-TOUR', 'ATL-INT-COGNAC', 'ATL-PILOT', 'ATL-LONGTRIP', 'ATL-TOW'],
  },
  {
    slug: 'nova-rs',
    productSku: 'ARX-NOVA-RS',
    productName: 'Aurix Nova RS',
    tagline: 'A compact sport sedan with instant torque and a design-forward cabin.',
    summary: 'Compact performance EV that blends city agility with a bold, digital-first interior.',
    dealerName: 'Aurix Studio Austin',
    rangeMiles: '338 mi',
    zeroToSixty: '3.4 sec',
    cargo: '19 cu ft',
    bodyStyle: 'Sport Sedan',
    basePrice: 69800,
    preDeliveryCost: 1295,
    shipmentTransport: 1195,
    dealershipExtras: [
      { sku: 'NOV-EXTRA-TINT', name: 'Ceramic tint and paint protection consultation', priceLocal: 850 },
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
          { sku: 'NOV-PAINT-SILVER', name: 'Liquid Silver', price: 1100, description: 'Bright liquid silver that accentuates the car’s crisp lines.' },
          { sku: 'NOV-PAINT-LIME', name: 'Volt Lime', price: 2100, description: 'A high-energy launch color built to stand out.' },
        ],
      },
      {
        id: 'wheels',
        name: 'Wheel Design',
        options: [
          { sku: 'NOV-WHL-RS', name: '20" RS Blade', price: 0, description: 'Standard RS wheel with a dense aero-inspired spoke layout.', defaultOption: true },
          { sku: 'NOV-WHL-CUP', name: '20" Cup Forged', price: 2400, description: 'A lighter forged wheel aimed at sharper transient response.' },
          { sku: 'NOV-WHL-WINTER', name: '19" Performance Winter Set', price: 1750, description: 'Cold-climate wheel and tire setup for year-round use.', constraints: { incompatibleWith: ['NOV-TRACK'] } },
        ],
      },
      {
        id: 'interior',
        name: 'Interior Theme',
        options: [
          { sku: 'NOV-INT-ONYX', name: 'Onyx Alcantara', price: 0, description: 'Dark performance trim with microfiber seating surfaces.', defaultOption: true },
          { sku: 'NOV-INT-EMBER', name: 'Ember Sport Leather', price: 2600, description: 'Black leather with red accents and deeper side bolsters.' },
          { sku: 'NOV-INT-MIST', name: 'Mist Performance Knit', price: 1900, description: 'A lighter knit cabin with copper accents and a more modern feel.' },
        ],
      },
    ],
    toggles: [
      { sku: 'NOV-TRACK', category: 'Performance', name: 'Track Pack', price: 4200, description: 'Carbon bucket seats, upgraded brake cooling, and telemetry pages.', constraints: { incompatibleWith: ['NOV-WHL-WINTER'] } },
      { sku: 'NOV-PILOT', category: 'Driver Assistance', name: 'Pilot Suite', price: 2500, description: 'Adds highway lane changes, blind-spot visualization, and park memory.' },
      { sku: 'NOV-AUDIO', category: 'Cabin Tech', name: 'Pulse Audio Upgrade', price: 1800, description: 'A tighter, more dynamic 16-speaker audio system with subwoofer enhancement.' },
      { sku: 'NOV-HEATPUMP', category: 'Climate', name: 'Heat Pump', price: 1000, description: 'Boosts efficiency in colder weather and supports faster winter cabin prep.' },
      { sku: 'NOV-CARBON', category: 'Exterior', name: 'Gloss Carbon Exterior Pack', price: 2900, description: 'Carbon mirror caps, splitter trim, and rear deck spoiler.' },
    ],
    selectedSkus: ['NOV-PAINT-LIME', 'NOV-WHL-CUP', 'NOV-INT-EMBER', 'NOV-TRACK', 'NOV-AUDIO', 'NOV-PILOT'],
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

export const DEMO_MODELS = CAR_MODELS.map((model) => ({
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

export const DEMO_QUOTES_BY_SLUG: Record<string, Quote> = Object.fromEntries(
  DEMO_MODELS.map((model) => [model.slug, model.quote]),
);

export const CAR_PRODUCTS_BY_SKU = PRODUCT_DATA;

export const CAR_OPTION_MESSAGES_BY_SKU: Record<string, string> = Object.fromEntries(
  Object.values(PRODUCT_DATA).flatMap((productData) =>
    Object.entries(productData.options).map(([sku, option]) => [sku, option.description?.en ?? option.name.en]),
  ),
);

export const CAR_STANDARD_MESSAGES_BY_NAME: Record<string, string> = Object.fromEntries(
  DEMO_MODELS.flatMap((model) =>
    (model.quote.pricingSnapshot?.product.standardEquipment ?? []).flatMap((section) =>
      section.items.map((item) => [
        item.name.en.toLowerCase(),
        `${section.title.en}: ${item.name.en}.`,
      ]),
    ),
  ),
);
