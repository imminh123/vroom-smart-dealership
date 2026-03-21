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
  companyName: 'Tasco Auto',
  quoteWelcomeTitle: 'Explore Real Tasco Auto Models',
  quoteWelcomeText:
    'Browse officially published Tasco Auto brand data, compare current model highlights, and review published pricing in VND before moving into a live dealer conversation.',
  contactDetails: 'info@tascoauto.com | 024 6668 6863',
  offerValidity: 'Research snapshot verified on March 22, 2026.',
  terms: [],
  paymentAndDeliveryTerms:
    'This studio reflects officially published MSRP and product highlights. Availability, promotions, and final delivery timing are confirmed by the dealer.',
  additionalInformation:
    'Published pricing shown here is used as a catalog reference. Registration, insurance, and plate fees are excluded unless the source explicitly states otherwise.',
  pricingInformation:
    'MSRP data is sourced from official brand and Tasco Auto pages checked on March 22, 2026.',
  vatPercent: 0,
  stateTaxPercent: 0,
  dutyTaxPercent: 0,
  deliveryVatPercent: 0,
  currency: VND,
};

type HeadlineSpec = {
  label: string;
  value: string;
};

type VehicleRecommendationProfile = {
  budgetFit: string[];
  primaryUse: string[];
  drivingMix: string[];
  financeIntent: string[];
  lifeStage: string[];
  strengths: string[];
};

type VehicleCatalogSpec = {
  slug: string;
  brand: string;
  productSku: string;
  productName: string;
  tagline: string;
  summary: string;
  dealerName: string;
  bodyStyle: string;
  priceLabel: string;
  heroImage: string;
  detailImage?: string;
  sourceUrls: string[];
  headlineSpecs: HeadlineSpec[];
  recommendation: VehicleRecommendationProfile;
  basePrice: number;
  standardEquipment: Array<{ title: string; items: string[] }>;
  selectGroups: Array<{
    id: string;
    name: string;
    options: Array<{
      sku: string;
      name: string;
      price: number;
      description: string;
      defaultOption?: boolean;
    }>;
  }>;
  selectedSkus: string[];
};

const VEHICLES: VehicleCatalogSpec[] = [
  {
    slug: 'geely-coolray',
    brand: 'Geely',
    productSku: 'TASCO-GEELY-COOLRAY',
    productName: 'Geely Coolray',
    tagline: 'Urban B-SUV with 1.5L turbo power, ADAS, and a low entry price in Tasco Auto’s current lineup.',
    summary:
      'Officially launched in Vietnam with three versions, the Coolray combines 177 hp, 255 Nm, and a 7-speed wet dual-clutch transmission in a compact city-friendly package.',
    dealerName: 'Geely Vietnam / Tasco Auto',
    bodyStyle: 'B-SUV',
    priceLabel: '538.000.000 - 628.000.000 VND',
    heroImage: '/vehicles/geely-coolray.jpg',
    sourceUrls: [
      'https://geely.vn/san-pham/coolray/',
      'https://geely.vn/tin-tuc/geely-viet-nam-chinh-thuc-cong-bo-gia-ban-xe-geely-coolray/',
    ],
    headlineSpecs: [
      { label: 'Power', value: '177 hp' },
      { label: 'Torque', value: '255 Nm' },
      { label: '0-100', value: '7.9 sec' },
    ],
    recommendation: {
      budgetFit: ['under-700m', '700m-1b'],
      primaryUse: ['commuting', 'adventure', 'status'],
      drivingMix: ['mostly-city', 'balanced'],
      financeIntent: ['bank-loan', 'monthly-payment', 'compare-options'],
      lifeStage: ['first-time-buyer', 'young-professional'],
      strengths: ['Lowest entry price', 'Strong city performance', 'ADAS-ready urban SUV'],
    },
    basePrice: 538_000_000,
    standardEquipment: [
      {
        title: 'Powertrain',
        items: [
          '1.5L turbo engine with 7-speed wet DCT',
          '177 hp and 255 Nm',
          '0-100 km/h in 7.9 seconds',
        ],
      },
      {
        title: 'Cabin Tech',
        items: [
          '10.25-inch center touchscreen',
          'Apple CarPlay and Android Auto',
          'D-cut steering wheel with integrated controls',
        ],
      },
      {
        title: 'Safety',
        items: [
          'ADAS with AEB, BSD, LKA, ACC, TJA, and ICA',
          '360-degree camera',
          '5-year or 150,000 km warranty',
        ],
      },
    ],
    selectGroups: [
      {
        id: 'version',
        name: 'Official Version',
        options: [
          {
            sku: 'COOLRAY-STANDARD',
            name: 'Coolray Standard',
            price: 0,
            description: 'Published launch MSRP for the Standard version: 538.000.000 VND including VAT.',
            defaultOption: true,
          },
          {
            sku: 'COOLRAY-PREMIUM',
            name: 'Coolray Premium',
            price: 40_000_000,
            description: 'Published launch MSRP for the Premium version: 578.000.000 VND including VAT.',
          },
          {
            sku: 'COOLRAY-FLAGSHIP',
            name: 'Coolray Flagship',
            price: 90_000_000,
            description: 'Published launch MSRP for the Flagship version: 628.000.000 VND including VAT.',
          },
        ],
      },
    ],
    selectedSkus: ['COOLRAY-PREMIUM'],
  },
  {
    slug: 'geely-ex5',
    brand: 'Geely',
    productSku: 'TASCO-GEELY-EX5',
    productName: 'Geely EX5',
    tagline: 'Family-oriented electric crossover with a 60.22 kWh battery and long published NEDC range.',
    summary:
      'Geely positions the EX5 as a smart EV crossover for Vietnam, pairing a 160 kW motor, 495 km NEDC range, L2+ ADAS, and a two-version price ladder.',
    dealerName: 'Geely Vietnam / Tasco Auto',
    bodyStyle: 'Electric crossover',
    priceLabel: '839.000.000 - 889.000.000 VND',
    heroImage: '/vehicles/geely-ex5.jpg',
    sourceUrls: [
      'https://geely.vn/san-pham/geely-ex5/',
      'https://geely.vn/san-pham/',
    ],
    headlineSpecs: [
      { label: 'Range', value: '495 km NEDC' },
      { label: 'Power', value: '160 kW' },
      { label: '0-100', value: '6.9 sec' },
    ],
    recommendation: {
      budgetFit: ['700m-1b', '1b-1_5b'],
      primaryUse: ['commuting', 'family', 'status'],
      drivingMix: ['mostly-city', 'balanced', 'weekend-trips'],
      financeIntent: ['bank-loan', 'monthly-payment', 'compare-options'],
      lifeStage: ['young-professional', 'growing-family', 'executive-owner'],
      strengths: ['EV value sweet spot', '495 km published range', 'Feature-rich family crossover'],
    },
    basePrice: 839_000_000,
    standardEquipment: [
      {
        title: 'Electric Driveline',
        items: [
          '60.22 kWh battery pack',
          '160 kW motor and 320 Nm',
          '495 km published NEDC driving range',
        ],
      },
      {
        title: 'Charging & Audio',
        items: [
          'DC fast charge from 30% to 80% in about 20 minutes',
          '16-speaker Flyme Sound system rated at 1,000 W',
          '12 ultrasonic sensors and 360-degree camera',
        ],
      },
      {
        title: 'Driver Assistance',
        items: [
          'L2+ ADAS package',
          'AEB, ACC, and lane-support functions',
          'Vehicle-to-load friendly EV ownership story',
        ],
      },
    ],
    selectGroups: [
      {
        id: 'version',
        name: 'Official Version',
        options: [
          {
            sku: 'EX5-PRO',
            name: 'Geely EX5 Pro',
            price: 0,
            description: 'Published MSRP from official Vietnam launch coverage: 839.000.000 VND.',
            defaultOption: true,
          },
          {
            sku: 'EX5-MAX',
            name: 'Geely EX5 Max',
            price: 50_000_000,
            description: 'Published MSRP from official Vietnam launch coverage: 889.000.000 VND.',
          },
        ],
      },
    ],
    selectedSkus: ['EX5-MAX'],
  },
  {
    slug: 'geely-monjaro',
    brand: 'Geely',
    productSku: 'TASCO-GEELY-MONJARO',
    productName: 'Geely Monjaro',
    tagline: 'Premium D-SUV with a 2.0TD drivetrain, AWD, and a tech-heavy executive cabin.',
    summary:
      'The Monjaro brings Geely’s larger premium SUV formula to Vietnam with 238 hp, 350 Nm, 8AT AWD hardware, and a high-spec interior built around Geely One OS.',
    dealerName: 'Geely Vietnam / Tasco Auto',
    bodyStyle: 'D-SUV',
    priceLabel: '1.149.000.000 - 1.199.000.000 VND',
    heroImage: '/vehicles/geely-monjaro.jpg',
    sourceUrls: [
      'https://geely.vn/san-pham/monjaro/',
      'https://geely.vn/san-pham/',
      'https://geely.vn/tin-tuc/geely-viet-nam-chinh-thuc-cong-bo-gia-ban-xe-geely-monjaro-tai-thi-truong-viet-nam/',
    ],
    headlineSpecs: [
      { label: 'Power', value: '238 hp' },
      { label: 'Torque', value: '350 Nm' },
      { label: 'Driveline', value: 'AWD 8AT' },
    ],
    recommendation: {
      budgetFit: ['1b-1_5b', '1_5b-plus'],
      primaryUse: ['family', 'business', 'status', 'adventure'],
      drivingMix: ['balanced', 'mostly-highway', 'weekend-trips'],
      financeIntent: ['cash', 'bank-loan', 'compare-options'],
      lifeStage: ['established-family', 'executive-owner', 'growing-family'],
      strengths: ['Executive-size cabin', 'Premium safety stack', 'Best highway cruiser in the set'],
    },
    basePrice: 1_149_000_000,
    standardEquipment: [
      {
        title: 'Powertrain',
        items: [
          '2.0TD engine with 8-speed automatic transmission',
          '238 hp and 350 Nm',
          'All-wheel drive and multiple drive modes',
        ],
      },
      {
        title: 'Cabin & Comfort',
        items: [
          'Geely One OS powered by Snapdragon 8155',
          '12-way power driver seat with massage function',
          '3-zone climate control with PM2.5 filtration',
        ],
      },
      {
        title: 'Chassis & Safety',
        items: [
          'CCD continuously controlled damping',
          '540-degree camera view',
          'AEB, BSD, LKA, ACC, SLIF, TSI, and RCTA support',
        ],
      },
    ],
    selectGroups: [
      {
        id: 'version',
        name: 'Official Version',
        options: [
          {
            sku: 'MONJARO-PREMIUM',
            name: 'Monjaro Premium',
            price: 0,
            description: 'Published MSRP for the Premium version: 1.149.000.000 VND.',
            defaultOption: true,
          },
          {
            sku: 'MONJARO-FLAGSHIP',
            name: 'Monjaro Flagship',
            price: 50_000_000,
            description: 'Published MSRP for the Flagship version: 1.199.000.000 VND.',
          },
        ],
      },
    ],
    selectedSkus: ['MONJARO-FLAGSHIP'],
  },
  {
    slug: 'volvo-ec40',
    brand: 'Volvo',
    productSku: 'TASCO-VOLVO-EC40',
    productName: 'Volvo EC40',
    tagline: 'Premium electric crossover coupe distributed in Vietnam by Tasco Auto’s Volvo business.',
    summary:
      'Volvo’s first pure EV in Vietnam combines dual-motor AWD performance, a published 510 km range, and fast charging in a premium five-seat crossover body.',
    dealerName: 'Volvo Cars Vietnam / Tasco Auto',
    bodyStyle: 'Electric crossover coupe',
    priceLabel: 'From 1.779.000.000 VND',
    heroImage: '/vehicles/volvo-ec40.jpg',
    sourceUrls: [
      'https://www.volvocars.com/vi-vn/cars/ec40-electric/',
      'https://tascoauto.com/volvo-cars-chinh-thuc-ra-mat-mau-xe-thuan-dien-dau-tien-tai-viet-nam-ec40-sau-khi-hoan-thien-dai-san-pham-plug-in-hybrid/',
    ],
    headlineSpecs: [
      { label: 'Range', value: '510 km' },
      { label: 'Power', value: '408 hp' },
      { label: '0-100', value: '4.7 sec' },
    ],
    recommendation: {
      budgetFit: ['1_5b-plus'],
      primaryUse: ['business', 'status', 'family'],
      drivingMix: ['mostly-city', 'balanced', 'mostly-highway'],
      financeIntent: ['cash', 'bank-loan'],
      lifeStage: ['executive-owner', 'established-family'],
      strengths: ['Premium EV flagship', 'Fastest model here', 'Strong brand-led business presence'],
    },
    basePrice: 1_779_000_000,
    standardEquipment: [
      {
        title: 'Electric Performance',
        items: [
          'Twin motor all-wheel drive',
          '300 kW / 408 hp and 660 Nm',
          '0-100 km/h in 4.7 seconds',
        ],
      },
      {
        title: 'Range & Charging',
        items: [
          'Published range up to 510 km',
          'DC fast charge from 10% to 80% in about 28 minutes',
          'Battery warranty up to 8 years or 160,000 km',
        ],
      },
      {
        title: 'Vietnam Launch Package',
        items: [
          '5-year vehicle warranty',
          'Complimentary 7 kW wallbox at launch',
          'Camera, radar, and sensor-led active safety suite',
        ],
      },
    ],
    selectGroups: [
      {
        id: 'version',
        name: 'Official Configuration',
        options: [
          {
            sku: 'EC40-TWIN-MOTOR',
            name: 'EC40 Twin Motor AWD',
            price: 0,
            description: 'Official Vietnam launch configuration referenced by Volvo Cars and Tasco Auto.',
            defaultOption: true,
          },
        ],
      },
    ],
    selectedSkus: ['EC40-TWIN-MOTOR'],
  },
  {
    slug: 'lynkco-01',
    brand: 'Lynk & Co',
    productSku: 'TASCO-LYNKCO-01',
    productName: 'Lynk & Co 01',
    tagline: 'Premium city SUV with published dual-trim pricing, strong active safety coverage, and an easy everyday footprint.',
    summary:
      'The official Lynk & Co Vietnam page positions the 01 as a city SUV balancing performance, safety technology, and daily usability, with 215 hp, 325 Nm, Aisin 8-speed automatic hardware, and up to 23 ADAS functions.',
    dealerName: 'Lynk & Co Vietnam / Greenlynk / Tasco Auto',
    bodyStyle: 'Premium city SUV',
    priceLabel: '919.000.000 - 999.000.000 VND',
    heroImage: '/vehicles/lynkco-01.png',
    sourceUrls: ['https://lynkco.com.vn/en/lynk-co-01-en', 'https://lynkco.com.vn/en'],
    headlineSpecs: [
      { label: 'Power', value: '215 hp' },
      { label: 'Torque', value: '325 Nm' },
      { label: 'ADAS', value: '23 functions' },
    ],
    recommendation: {
      budgetFit: ['700m-1b', '1b-1_5b'],
      primaryUse: ['commuting', 'family', 'status'],
      drivingMix: ['mostly-city', 'balanced'],
      financeIntent: ['bank-loan', 'monthly-payment', 'compare-options'],
      lifeStage: ['young-professional', 'growing-family', 'executive-owner'],
      strengths: ['Strong safety count', 'Usable premium SUV size', 'Well-priced two-trim ladder'],
    },
    basePrice: 919_000_000,
    standardEquipment: [
      {
        title: 'Driving Hardware',
        items: [
          '215 hp and 325 Nm published output',
          'Aisin 8-speed automatic transmission',
          'City-SUV packaging for daily commuting and family use',
        ],
      },
      {
        title: 'Cabin Tech',
        items: [
          '12.3-inch driver display and 12.8-inch floating center touchscreen',
          'Apple CarPlay and Android Auto',
          'Lynk & Co 2.0 infotainment backed by dual Qualcomm Snapdragon 820A chips',
        ],
      },
      {
        title: 'Safety & Structure',
        items: [
          'Up to 23 ADAS functions',
          '540-degree panoramic camera with underbody view',
          'High-strength steel and aluminum-heavy body structure',
        ],
      },
    ],
    selectGroups: [
      {
        id: 'version',
        name: 'Official Version',
        options: [
          {
            sku: 'LYNKCO01-HYPER',
            name: 'Lynk & Co 01 Hyper',
            price: 0,
            description: 'Official published MSRP on Lynk & Co Vietnam: 919.000.000 VND.',
            defaultOption: true,
          },
          {
            sku: 'LYNKCO01-HYPER-PRO',
            name: 'Lynk & Co 01 Hyper Pro | Louder',
            price: 80_000_000,
            description: 'Official published MSRP on Lynk & Co Vietnam: 999.000.000 VND.',
          },
        ],
      },
    ],
    selectedSkus: ['LYNKCO01-HYPER-PRO'],
  },
  {
    slug: 'lynkco-03-plus',
    brand: 'Lynk & Co',
    productSku: 'TASCO-LYNKCO-03PLUS',
    productName: 'Lynk & Co 03+',
    tagline: 'High-performance sports sedan with race-led character, carbon-fiber detailing, and all-wheel-drive hardware.',
    summary:
      'Lynk & Co Vietnam presents the 03+ as a performance sedan for driving enthusiasts, pairing 261 hp, 380 Nm, 22 ADAS functions, a Drive-E turbo engine story, and sixth-generation BorgWarner all-wheel drive.',
    dealerName: 'Lynk & Co Vietnam / Greenlynk / Tasco Auto',
    bodyStyle: 'Performance sedan',
    priceLabel: 'From 1.899.000.000 VND',
    heroImage: '/vehicles/lynkco-03-plus.png',
    sourceUrls: ['https://lynkco.com.vn/en/lynk-co-03-en', 'https://lynkco.com.vn/en'],
    headlineSpecs: [
      { label: 'Power', value: '261 hp' },
      { label: 'Torque', value: '380 Nm' },
      { label: 'Driveline', value: 'AWD' },
    ],
    recommendation: {
      budgetFit: ['1_5b-plus'],
      primaryUse: ['status', 'business', 'adventure'],
      drivingMix: ['balanced', 'mostly-highway', 'weekend-trips'],
      financeIntent: ['cash', 'bank-loan'],
      lifeStage: ['young-professional', 'executive-owner'],
      strengths: ['Only dedicated sports sedan here', 'Carbon-fiber visual drama', 'AWD performance identity'],
    },
    basePrice: 1_899_000_000,
    standardEquipment: [
      {
        title: 'Performance Focus',
        items: [
          '261 hp and 380 Nm published output',
          '2.0TD T5 EVO Drive-E turbocharged engine story',
          'Sixth-generation BorgWarner all-wheel-drive system',
        ],
      },
      {
        title: 'Track-Led Design',
        items: [
          'Carbon-fiber aeropack details',
          'Dual exhaust layout and aerodynamic rear spoiler',
          'Sport-focused body treatment unique to the 03+',
        ],
      },
      {
        title: 'Driver Support',
        items: [
          '22 advanced driver-assistance functions',
          '360-degree panoramic camera with underbody view',
          'AEB-based active safety support',
        ],
      },
    ],
    selectGroups: [
      {
        id: 'version',
        name: 'Official Version',
        options: [
          {
            sku: 'LYNKCO03PLUS',
            name: 'Lynk & Co 03+',
            price: 0,
            description: 'Official published MSRP on Lynk & Co Vietnam: 1.899.000.000 VND.',
            defaultOption: true,
          },
        ],
      },
    ],
    selectedSkus: ['LYNKCO03PLUS'],
  },
  {
    slug: 'lynkco-06',
    brand: 'Lynk & Co',
    productSku: 'TASCO-LYNKCO-06',
    productName: 'Lynk & Co 06',
    tagline: 'Compact urban SUV with youthful styling, a low published entry point, and a stronger safety stack in the upper trim.',
    summary:
      'The official Vietnam page frames the 06 as a younger urban SUV, combining 178 hp, 290 Nm, a Volvo-developed 7-speed wet dual-clutch transmission, and a two-step trim ladder that starts well below 700 million VND.',
    dealerName: 'Lynk & Co Vietnam / Greenlynk / Tasco Auto',
    bodyStyle: 'Compact urban SUV',
    priceLabel: '679.000.000 - 739.000.000 VND',
    heroImage: '/vehicles/lynkco-06.png',
    sourceUrls: ['https://lynkco.com.vn/en/lynk-co-06-en', 'https://lynkco.com.vn/en'],
    headlineSpecs: [
      { label: 'Power', value: '178 hp' },
      { label: 'Torque', value: '290 Nm' },
      { label: 'ADAS', value: '17 functions' },
    ],
    recommendation: {
      budgetFit: ['under-700m', '700m-1b'],
      primaryUse: ['commuting', 'status'],
      drivingMix: ['mostly-city', 'balanced'],
      financeIntent: ['bank-loan', 'monthly-payment', 'compare-options'],
      lifeStage: ['first-time-buyer', 'young-professional'],
      strengths: ['Lowest-cost premium-badged entry', 'Youthful city footprint', 'Upgraded safety in Hyper Pro trim'],
    },
    basePrice: 679_000_000,
    standardEquipment: [
      {
        title: 'Powertrain',
        items: [
          '178 hp and 290 Nm published output',
          'Volvo-developed 7-speed wet dual-clutch transmission',
          'Compact SUV sizing for dense urban use',
        ],
      },
      {
        title: 'Cabin Tech',
        items: [
          '10.25-inch driver display and 12.3-inch floating center touchscreen',
          'One-piece sporty front seats',
          'Premium-material, youth-focused interior layout',
        ],
      },
      {
        title: 'Safety & Driver Assist',
        items: [
          '17 ADAS functions',
          '540-degree camera support with rear parking sensors',
          'Adaptive cruise and AEB in the safety story',
        ],
      },
    ],
    selectGroups: [
      {
        id: 'version',
        name: 'Official Version',
        options: [
          {
            sku: 'LYNKCO06-CORE-PLUS',
            name: 'Lynk & Co 06 Core Plus',
            price: 0,
            description: 'Official published MSRP on Lynk & Co Vietnam: 679.000.000 VND.',
            defaultOption: true,
          },
          {
            sku: 'LYNKCO06-HYPER-PRO',
            name: 'Lynk & Co 06 Hyper Pro',
            price: 60_000_000,
            description: 'Official published MSRP on Lynk & Co Vietnam: 739.000.000 VND.',
          },
        ],
      },
    ],
    selectedSkus: ['LYNKCO06-HYPER-PRO'],
  },
  {
    slug: 'lynkco-08-emp',
    brand: 'Lynk & Co',
    productSku: 'TASCO-LYNKCO-08EMP',
    productName: 'Lynk & Co 08 EM-P',
    tagline: 'Long-range premium PHEV SUV with a strong all-electric story, flagship cabin features, and public Vietnam pricing from 1.299 billion VND.',
    summary:
      'The official Lynk & Co Vietnam product page positions the 08 EM-P as a next-generation PHEV SUV with 345 hp, 580 Nm, a 39.6 kWh CATL NCM battery, up to 200 km all-electric range, and a published maximum travel distance of 1,400 km++.',
    dealerName: 'Lynk & Co Vietnam / Greenlynk / Tasco Auto',
    bodyStyle: 'Premium PHEV SUV',
    priceLabel: 'From 1.299.000.000 VND',
    heroImage: '/vehicles/lynkco-08-emp.png',
    sourceUrls: [
      'https://lynkco.com.vn/en/lynk-co-08-em-p-en',
      'https://lynkco.com.vn/en/lynk-co-08-em-p-chinh-thuc-ra-mat-tai-viet-nam-suv-phev-cao-cap-voi-cong-nghe-em-p-super-hybrid-tien-phong-1',
    ],
    headlineSpecs: [
      { label: 'Power', value: '345 hp' },
      { label: 'EV range', value: '200 km' },
      { label: 'Total range', value: '1,400 km++' },
    ],
    recommendation: {
      budgetFit: ['1b-1_5b', '1_5b-plus'],
      primaryUse: ['family', 'business', 'status'],
      drivingMix: ['balanced', 'mostly-city', 'weekend-trips'],
      financeIntent: ['cash', 'bank-loan', 'compare-options'],
      lifeStage: ['growing-family', 'executive-owner', 'established-family'],
      strengths: ['Best mixed EV-and-long-trip story', 'Flagship cabin amenities', 'Strong value versus premium EVs'],
    },
    basePrice: 1_299_000_000,
    standardEquipment: [
      {
        title: 'Hybrid Driveline',
        items: [
          '345 hp and 580 Nm published output',
          'Published maximum travel distance of 1,400 km++',
          '0-100 km/h in 6.75 seconds',
        ],
      },
      {
        title: 'Battery & Range',
        items: [
          '39.6 kWh CATL NCM battery pack',
          'Up to 200 km all-electric driving range',
          'PHEV ownership story aimed at both city EV use and long-distance travel',
        ],
      },
      {
        title: 'Cabin & Safety',
        items: [
          '25 active-safety features in the ADAS package',
          'Nappa leather seats with cooling, heating, and massage functions',
          'Integrated headrest speakers for the driver seat',
        ],
      },
    ],
    selectGroups: [
      {
        id: 'version',
        name: 'Official Version',
        options: [
          {
            sku: 'LYNKCO08EMP',
            name: 'Lynk & Co 08 EM-P',
            price: 0,
            description: 'Official published Vietnam pricing starts from 1.299.000.000 VND, with Halo and Pro versions shown on the official product page.',
            defaultOption: true,
          },
        ],
      },
    ],
    selectedSkus: ['LYNKCO08EMP'],
  },
  {
    slug: 'lynkco-09',
    brand: 'Lynk & Co',
    productSku: 'TASCO-LYNKCO-09',
    productName: 'Lynk & Co 09',
    tagline: 'Large premium SUV for flagship-family or business use, with a calmer cabin and a higher-end arrival experience.',
    summary:
      'Lynk & Co Vietnam presents the 09 as a premium large SUV, centered on spaciousness, quietness, and comprehensive safety, with 251 hp, 350 Nm, 22 ADAS functions, and a published Vietnam price of 2.199 billion VND.',
    dealerName: 'Lynk & Co Vietnam / Greenlynk / Tasco Auto',
    bodyStyle: 'Large premium SUV',
    priceLabel: 'From 2.199.000.000 VND',
    heroImage: '/vehicles/lynkco-09.png',
    sourceUrls: ['https://lynkco.com.vn/en/lynk-co-09-en', 'https://tascoauto.com/lynk-co-center-chinh-thuc-ra-mat-tai-thanh-pho-ho-chi-minh/'],
    headlineSpecs: [
      { label: 'Power', value: '251 hp' },
      { label: 'Torque', value: '350 Nm' },
      { label: 'ADAS', value: '22 functions' },
    ],
    recommendation: {
      budgetFit: ['1_5b-plus'],
      primaryUse: ['family', 'business', 'status'],
      drivingMix: ['balanced', 'mostly-highway', 'weekend-trips'],
      financeIntent: ['cash', 'bank-loan'],
      lifeStage: ['established-family', 'executive-owner'],
      strengths: ['Largest SUV presence in the set', 'Quiet luxury cabin', 'Flagship family-and-business positioning'],
    },
    basePrice: 2_199_000_000,
    standardEquipment: [
      {
        title: 'Flagship SUV Brief',
        items: [
          '251 hp and 350 Nm published output',
          'Large premium-SUV positioning for long journeys',
          '22-function ADAS package',
        ],
      },
      {
        title: 'Cabin Comfort',
        items: [
          'Luxury Nappa seating with massage function',
          '10.25-inch driver display and 12.3-inch center touchscreen',
          'Quiet, spacious interior focus for family and executive use',
        ],
      },
      {
        title: 'Awareness & Safety',
        items: [
          '360-degree panoramic camera with underbody view',
          'AEB in the core safety stack',
          'Premium-support ownership story through Tasco Auto’s Lynk & Co network',
        ],
      },
    ],
    selectGroups: [
      {
        id: 'version',
        name: 'Official Version',
        options: [
          {
            sku: 'LYNKCO09',
            name: 'Lynk & Co 09',
            price: 0,
            description: 'Official published MSRP on Lynk & Co Vietnam: 2.199.000.000 VND.',
            defaultOption: true,
          },
        ],
      },
    ],
    selectedSkus: ['LYNKCO09'],
  },
];

function buildProductData(model: VehicleCatalogSpec): ProductData {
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
    };
    selectGroupsOrder.push(group.id);

    for (const option of group.options) {
      options[option.sku] = {
        sku: option.sku,
        name: text(option.name),
        description: text(option.description),
        price: option.price,
        defaultOption: option.defaultOption ?? false,
        constraints: {
          incompatibleWith: [],
          requiresAll: [],
          requiresOne: [],
        },
      };
      optionsOrder.push(option.sku);
    }
  }

  if (model.selectGroups.length > 0) {
    categories.push({
      id: 'official-config',
      name: text('Official Configuration'),
      children: model.selectGroups.map((group) => ({ id: group.id, type: 'select_group' as const })),
    });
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

function buildQuote(model: VehicleCatalogSpec, productData: ProductData): Quote {
  const selectedOptions: SelectedOption[] = [
    {
      sku: `${model.productSku}-BASE`,
      name: text(model.productName),
      priceEur: model.basePrice,
      categoryName: text('Vehicle'),
    },
    ...model.selectedSkus.map((sku) => ({
      sku,
      name: productData.options[sku].name,
      priceEur: productData.options[sku].price,
      categoryName: text('Official Configuration'),
    })),
  ];

  const total = selectedOptions.reduce((sum, option) => sum + option.priceEur, 0);

  return {
    id: `quote-${model.slug}`,
    userId: 'catalog-user',
    email: 'info@tascoauto.com',
    recipientEmail: 'info@tascoauto.com',
    productSku: model.productSku,
    createdAt: '2026-03-22T08:00:00.000Z',
    dealershipId: `dealer-${model.slug}`,
    dealershipLocationId: `catalog-${model.slug}`,
    status: 'open',
    totalOptions: model.selectedSkus.length,
    totalPrice: total,
    pricingSnapshot: {
      preDeliveryCostEur: 0,
      shipmentTransportEur: 0,
      product: {
        baseSku: model.productSku,
        name: text(model.productName),
        standardEquipment: model.standardEquipment.map((section) => ({
          title: text(section.title),
          items: section.items.map((item) => ({ name: text(item) })),
        })),
        selectedOptions,
      },
      dealershipExtras: [],
    },
    settingsSnapshot: {
      ...BASE_SETTINGS,
      companyName: model.dealerName,
      quoteWelcomeTitle: `Meet the ${model.productName}`,
      quoteWelcomeText: `${model.tagline} ${model.summary}`,
    },
  };
}

const PRODUCT_DATA = Object.fromEntries(
  VEHICLES.map((model) => {
    const productData = buildProductData(model);
    return [model.productSku, productData];
  }),
) as Record<string, ProductData>;

export const DEMO_MODELS = VEHICLES.map((model) => ({
  slug: model.slug,
  brand: model.brand,
  name: model.productName,
  summary: model.summary,
  tagline: model.tagline,
  bodyStyle: model.bodyStyle,
  priceLabel: model.priceLabel,
  heroImage: model.heroImage,
  detailImage: model.detailImage ?? model.heroImage,
  sourceUrls: model.sourceUrls,
  headlineSpecs: model.headlineSpecs,
  recommendation: model.recommendation,
  quote: buildQuote(model, PRODUCT_DATA[model.productSku]),
  specs: {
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
