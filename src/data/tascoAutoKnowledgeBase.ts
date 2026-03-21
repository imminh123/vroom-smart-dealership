export type SourceReliability = 'current_official' | 'recent_official' | 'historical_official';

export interface TascoKnowledgeSource {
  id: string;
  label: string;
  url: string;
  publishedOn?: string;
  checkedOn: string;
  reliability: SourceReliability;
}

export interface TascoPortfolioSnapshot {
  asOf: string;
  showrooms: string;
  brandCount: string;
  marketShare?: string;
  note: string;
  sourceIds: string[];
}

export interface TascoBrandRecord {
  id: string;
  name: string;
  aliases: string[];
  relationship: 'exclusive_distribution' | 'dealer_network';
  segment: 'mass_market' | 'premium' | 'luxury' | 'electric' | 'commercial';
  confidence: 'high' | 'medium';
  summary: string;
  vietnamDetails: string[];
  knownModels: string[];
  sourceIds: string[];
}

export interface TascoEcosystemRecord {
  id: string;
  name: string;
  aliases: string[];
  summary: string;
  details: string[];
  sourceIds: string[];
}

export interface TascoAutoKnowledgeBase {
  lastVerifiedOn: string;
  researchNotes: string[];
  sources: Record<string, TascoKnowledgeSource>;
  company: {
    name: string;
    headquarters: string;
    contact: {
      phone: string;
      email: string;
    };
    positioning: string;
    portfolioSnapshots: TascoPortfolioSnapshot[];
    strategicHighlights: string[];
    sourceIds: string[];
  };
  brands: TascoBrandRecord[];
  ecosystem: TascoEcosystemRecord[];
}

export const TASCO_AUTO_KNOWLEDGE_BASE: TascoAutoKnowledgeBase = {
  lastVerifiedOn: '2026-03-21',
  researchNotes: [
    'Tasco Auto public materials use both "15 major brands" and "16 brands" depending on the page and publication date.',
    'The official sources verified here directly name 14 current automotive brands. The remaining count gap is preserved as uncertainty instead of being guessed.',
    'Portfolio size should be answered with a date, because the showroom and brand counts changed across 2024-2026.',
  ],
  sources: {
    homepage: {
      id: 'homepage',
      label: 'Tasco Auto homepage',
      url: 'https://tascoauto.com/',
      checkedOn: '2026-03-21',
      reliability: 'current_official',
    },
    about: {
      id: 'about',
      label: 'Tasco Auto about page',
      url: 'https://tascoauto.com/gioi-thieu/',
      checkedOn: '2026-03-21',
      reliability: 'current_official',
    },
    geelyLaunch: {
      id: 'geelyLaunch',
      label: 'Geely official Vietnam launch via Tasco Auto',
      url: 'https://tascoauto.com/thuong-hieu-o-to-geely-chinh-thuc-ra-mat-tai-viet-nam-gioi-thieu-03-mau-xe-geely-coolray-monjaro-va-ex5/',
      publishedOn: '2025-03-22',
      checkedOn: '2026-03-21',
      reliability: 'recent_official',
    },
    geelyJv: {
      id: 'geelyJv',
      label: 'Tasco - Geely assembly and distribution joint venture',
      url: 'https://tascoauto.com/tasco-va-geely-nha-san-xuat-o-to-top-10-the-gioi-lien-doanh-lap-rap-phan-phoi-xe-tai-viet-nam/',
      publishedOn: '2024-09-24',
      checkedOn: '2026-03-21',
      reliability: 'recent_official',
    },
    zeekr: {
      id: 'zeekr',
      label: 'Zeekr official distribution announcement',
      url: 'https://tascoauto.com/tasco-auto-tro-thanh-nha-phan-phoi-chinh-thuc-cua-thuong-hieu-o-to-dien-cao-cap-zeekr-tai-thi-truong-viet-nam/',
      publishedOn: '2024-09-09',
      checkedOn: '2026-03-21',
      reliability: 'recent_official',
    },
    lynkCo: {
      id: 'lynkCo',
      label: 'Lynk & Co Center launch in Ho Chi Minh City',
      url: 'https://tascoauto.com/lynk-co-center-chinh-thuc-ra-mat-tai-thanh-pho-ho-chi-minh/',
      publishedOn: '2024-01-22',
      checkedOn: '2026-03-21',
      reliability: 'recent_official',
    },
    volvoEc40: {
      id: 'volvoEc40',
      label: 'Volvo EC40 Vietnam launch via Tasco Auto',
      url: 'https://tascoauto.com/volvo-cars-chinh-thuc-ra-mat-mau-xe-thuan-dien-dau-tien-tai-viet-nam-ec40-sau-khi-hoan-thien-dai-san-pham-plug-in-hybrid/',
      publishedOn: '2024-11-25',
      checkedOn: '2026-03-21',
      reliability: 'recent_official',
    },
    volvoSafexpert: {
      id: 'volvoSafexpert',
      label: 'Volvo SafeXpert Driving Experience in Vietnam',
      url: 'https://tascoauto.com/volvo-safexpert-driving-experience-su-kien-lai-thu-lan-dau-tien-volvo-to-chuc-tai-viet-nam/',
      publishedOn: '2025-03-10',
      checkedOn: '2026-03-21',
      reliability: 'recent_official',
    },
    esky: {
      id: 'esky',
      label: 'Tasco Auto - Esky charging partnership',
      url: 'https://tascoauto.com/tasco-auto-va-esky-ky-ket-hop-tac-chien-luoc-phat-trien-he-thong-tram-sac-nhanh-cho-xe-dien-tai-viet-nam/',
      publishedOn: '2025-11-29',
      checkedOn: '2026-03-21',
      reliability: 'recent_official',
    },
    savicoSystem: {
      id: 'savicoSystem',
      label: 'Savico system page',
      url: 'https://savico.com.vn/he-thong-savico.html',
      checkedOn: '2026-03-21',
      reliability: 'historical_official',
    },
    savicoHomepage: {
      id: 'savicoHomepage',
      label: 'Savico homepage',
      url: 'https://www.savico.com.vn/',
      checkedOn: '2026-03-21',
      reliability: 'historical_official',
    },
  },
  company: {
    name: 'Tasco Auto',
    headquarters: 'Toa nha Tasco, Pham Hung, Nam Tu Liem, Ha Noi, Vietnam',
    contact: {
      phone: '024 6668 6863',
      email: 'info@tascoauto.com',
    },
    positioning:
      'Tasco Auto positions itself as Vietnam\'s largest auto distributor and part of Tasco\'s broader "One-Stop Mobility Solution" ecosystem.',
    portfolioSnapshots: [
      {
        asOf: '2025-03-22',
        showrooms: '106 showrooms nationwide',
        brandCount: '16 official automotive brands',
        marketShare: '13.7% market share (VAMA reference in the article)',
        note:
          'This dated Geely launch article is the clearest official snapshot tying showroom count, market share, and total brand count together.',
        sourceIds: ['geelyLaunch'],
      },
      {
        asOf: '2025-11-29',
        showrooms: '160 showrooms nationwide',
        brandCount: '16 official automotive brands',
        marketShare: '13.7% market share',
        note:
          'This later Esky partnership article suggests the network expanded materially during 2025 and adds EV charging as part of the ecosystem story.',
        sourceIds: ['esky'],
      },
      {
        asOf: '2026-03-21',
        showrooms: 'more than 150 showrooms nationwide',
        brandCount: '15 major automotive brands highlighted on the homepage',
        note:
          'The current homepage emphasizes 15 major brands and explicitly highlights exclusive distribution for Volvo, Geely, Lynk & Co, Zeekr, and Lotus.',
        sourceIds: ['homepage'],
      },
    ],
    strategicHighlights: [
      'The homepage highlights exclusive distribution for Volvo, Geely, Lynk & Co, Zeekr, and Lotus.',
      'The Geely joint venture announcement describes a CKD assembly project in Thai Binh with phase-1 design capacity of 75,000 vehicles per year on a 30-hectare site, with expected investment of about USD 168 million and a 64% Tasco / 36% Geely structure.',
      'Tasco describes its services as extending beyond new-car sales into used cars, service and repair, finance, aftersales, ETC, and EV charging.',
    ],
    sourceIds: ['homepage', 'about', 'geelyLaunch', 'geelyJv', 'esky'],
  },
  brands: [
    {
      id: 'volvo',
      name: 'Volvo',
      aliases: ['volvo', 'volvo cars'],
      relationship: 'exclusive_distribution',
      segment: 'premium',
      confidence: 'high',
      summary:
        'Volvo is one of the premium brands Tasco Auto publicly highlights as an exclusive distribution brand in Vietnam.',
      vietnamDetails: [
        'Tasco\'s official Volvo coverage shows the brand active in Vietnam across both plug-in hybrid and battery-electric products.',
        'Volvo EC40 was officially launched in Vietnam in November 2024 as the brand\'s first BEV in the market.',
        'A March 2025 Tasco article says customers could experience S90, XC40, XC60, XC90, and EC40 in Vietnam.',
      ],
      knownModels: ['EC40', 'S90 Plug-in Hybrid Ultra', 'XC60 Plug-in Hybrid Ultra', 'XC90 Plug-in Hybrid Ultra', 'XC40'],
      sourceIds: ['homepage', 'volvoEc40', 'volvoSafexpert'],
    },
    {
      id: 'geely',
      name: 'Geely',
      aliases: ['geely', 'geely auto'],
      relationship: 'exclusive_distribution',
      segment: 'mass_market',
      confidence: 'high',
      summary:
        'Geely officially entered Vietnam with Tasco Auto in March 2025, and Tasco also signed a local assembly and distribution joint venture with Geely in 2024.',
      vietnamDetails: [
        'Tasco\'s March 2025 launch article introduced Geely Coolray, Monjaro, and EX5 for Vietnam.',
        'The Geely-Tasco JV announcement says the first locally assembled lines are expected to focus on Geely and Lynk & Co products.',
      ],
      knownModels: ['Coolray', 'Monjaro', 'EX5'],
      sourceIds: ['homepage', 'geelyLaunch', 'geelyJv'],
    },
    {
      id: 'lynk-co',
      name: 'Lynk & Co',
      aliases: ['lynk', 'lynk co', 'lynk & co', 'lynkco'],
      relationship: 'exclusive_distribution',
      segment: 'premium',
      confidence: 'high',
      summary:
        'Lynk & Co is one of Tasco Auto\'s flagship exclusive-distribution brands in Vietnam and is positioned as a design- and technology-led premium offering.',
      vietnamDetails: [
        'A Lynk & Co Center officially opened in Ho Chi Minh City in January 2024.',
        'Tasco\'s launch coverage specifically describes Lynk & Co 09 as a flagship 7-seat model for Vietnam.',
        'The Geely-Tasco JV article says future local assembly can expand from Geely to Lynk & Co products.',
      ],
      knownModels: ['01', '03+', '06', '08 EM-P', '09'],
      sourceIds: ['homepage', 'lynkCo', 'geelyJv'],
    },
    {
      id: 'zeekr',
      name: 'Zeekr',
      aliases: ['zeekr'],
      relationship: 'exclusive_distribution',
      segment: 'electric',
      confidence: 'high',
      summary:
        'Zeekr is positioned by Tasco Auto as a premium electric-vehicle brand for Vietnam.',
      vietnamDetails: [
        'Tasco announced official Zeekr distribution for Vietnam in September 2024.',
        'The Tasco announcement frames Zeekr as a high-end EV brand and links the partnership to wider EV adoption and service support.',
      ],
      knownModels: [],
      sourceIds: ['homepage', 'zeekr', 'esky'],
    },
    {
      id: 'lotus',
      name: 'Lotus',
      aliases: ['lotus'],
      relationship: 'exclusive_distribution',
      segment: 'luxury',
      confidence: 'high',
      summary:
        'Lotus is repeatedly named by Tasco Auto as one of its premium brands in Vietnam and is grouped with Volvo, Zeekr, Lynk & Co, and Geely in strategic partnership messaging.',
      vietnamDetails: [
        'The Tasco homepage includes Lotus in the list of exclusive distribution brands.',
        'The November 2025 Esky article also names Lotus among Tasco\'s premium brand partnerships.',
      ],
      knownModels: [],
      sourceIds: ['homepage', 'esky'],
    },
    {
      id: 'toyota',
      name: 'Toyota',
      aliases: ['toyota'],
      relationship: 'dealer_network',
      segment: 'mass_market',
      confidence: 'high',
      summary:
        'Toyota is one of Tasco Auto\'s large-volume dealer-network brands and has been a core part of the broader Savico distribution system for years.',
      vietnamDetails: [
        'Toyota is named on the Tasco homepage logo carousel and in multiple Tasco / Savico official pages.',
        'Historical Savico system pages show multiple Toyota dealerships in the network.',
      ],
      knownModels: [],
      sourceIds: ['homepage', 'savicoSystem'],
    },
    {
      id: 'ford',
      name: 'Ford',
      aliases: ['ford'],
      relationship: 'dealer_network',
      segment: 'mass_market',
      confidence: 'high',
      summary:
        'Ford is one of Tasco Auto\'s key dealer-network brands and has historically been one of the network\'s largest contributors.',
      vietnamDetails: [
        'Ford appears in Tasco\'s homepage logo carousel and in Savico system pages.',
        'A Tasco article about Savico\'s 2022 results identified Ford as a major sales and profit contributor.',
      ],
      knownModels: [],
      sourceIds: ['homepage', 'savicoSystem'],
    },
    {
      id: 'mitsubishi',
      name: 'Mitsubishi',
      aliases: ['mitsubishi', 'mitsubishi motors'],
      relationship: 'dealer_network',
      segment: 'mass_market',
      confidence: 'high',
      summary:
        'Mitsubishi is part of Tasco Auto\'s mainstream dealer-network portfolio.',
      vietnamDetails: [
        'Mitsubishi appears in the current Tasco homepage logo set.',
        'Savico system pages and historical coverage also show Mitsubishi dealerships inside the group network.',
      ],
      knownModels: [],
      sourceIds: ['homepage', 'savicoSystem'],
    },
    {
      id: 'hyundai',
      name: 'Hyundai',
      aliases: ['hyundai'],
      relationship: 'dealer_network',
      segment: 'mass_market',
      confidence: 'high',
      summary:
        'Hyundai remains one of the large mainstream brands in the Tasco / Savico distribution network.',
      vietnamDetails: [
        'Hyundai is named in the current Tasco homepage logo carousel.',
        'Older Savico pages list Hyundai dealerships and describe the brand as part of the direct distribution system.',
      ],
      knownModels: [],
      sourceIds: ['homepage', 'savicoHomepage', 'savicoSystem'],
    },
    {
      id: 'honda',
      name: 'Honda',
      aliases: ['honda'],
      relationship: 'dealer_network',
      segment: 'mass_market',
      confidence: 'high',
      summary:
        'Honda is part of Tasco Auto\'s dealer network in Vietnam.',
      vietnamDetails: [
        'Honda is visible in Tasco\'s current homepage brand carousel.',
        'Savico system pages show Honda Can Tho inside the broader network.',
      ],
      knownModels: [],
      sourceIds: ['homepage', 'savicoSystem'],
    },
    {
      id: 'nissan',
      name: 'Nissan',
      aliases: ['nissan'],
      relationship: 'dealer_network',
      segment: 'mass_market',
      confidence: 'high',
      summary:
        'Nissan appears in Tasco Auto\'s current brand carousel and in the Savico system network.',
      vietnamDetails: [
        'The Tasco homepage currently shows Nissan in the brand logo carousel.',
        'Savico system pages include Nissan Tan Phu in the broader network.',
      ],
      knownModels: [],
      sourceIds: ['homepage', 'savicoSystem'],
    },
    {
      id: 'suzuki',
      name: 'Suzuki',
      aliases: ['suzuki'],
      relationship: 'dealer_network',
      segment: 'mass_market',
      confidence: 'high',
      summary:
        'Suzuki is one of the long-running dealer-network brands in the Tasco / Savico system.',
      vietnamDetails: [
        'Suzuki is named in the current Tasco homepage logo carousel.',
        'Savico\'s homepage metadata also historically included Suzuki among the group\'s core brands.',
      ],
      knownModels: [],
      sourceIds: ['homepage', 'savicoHomepage'],
    },
    {
      id: 'isuzu',
      name: 'Isuzu',
      aliases: ['isuzu'],
      relationship: 'dealer_network',
      segment: 'commercial',
      confidence: 'high',
      summary:
        'Isuzu is publicly visible in Tasco Auto\'s current homepage brand set and also appears in historical Savico distribution pages.',
      vietnamDetails: [
        'Isuzu is explicitly shown in the current Tasco homepage logo carousel.',
        'Savico\'s service-trade description historically names Isuzu as part of the direct distribution system.',
      ],
      knownModels: [],
      sourceIds: ['homepage', 'savicoHomepage'],
    },
    {
      id: 'vinfast',
      name: 'VinFast',
      aliases: ['vinfast', 'vin fast'],
      relationship: 'dealer_network',
      segment: 'electric',
      confidence: 'high',
      summary:
        'VinFast appears in Tasco Auto\'s homepage brand set and was previously part of the broader Savico distribution system.',
      vietnamDetails: [
        'VinFast is shown on the current Tasco homepage logo carousel.',
        'Historical Tasco coverage about Savico\'s 2022 results mentions VinFast sales through the network.',
      ],
      knownModels: [],
      sourceIds: ['homepage', 'savicoSystem'],
    },
  ],
  ecosystem: [
    {
      id: 'carpla',
      name: 'Carpla',
      aliases: ['carpla', 'used cars', 'used car', 'xe cu', 'xe da qua su dung'],
      summary:
        'Carpla is Tasco\'s used-car platform and automall business rather than a vehicle brand.',
      details: [
        'Tasco positions Carpla as part of its end-to-end mobility offer alongside new-car sales and aftersales services.',
        'The Tasco homepage includes Carpla in the partner carousel, which is useful to distinguish from the actual vehicle brands.',
      ],
      sourceIds: ['homepage'],
    },
    {
      id: 'vetc',
      name: 'VETC',
      aliases: ['vetc', 'etc', 'electronic toll collection', 'thu phi khong dung'],
      summary:
        'VETC is Tasco\'s electronic toll collection business and a major part of the broader mobility ecosystem.',
      details: [
        'Tasco Auto articles repeatedly mention VETC as serving millions of vehicle owners and holding about 75% ETC market share.',
        'This matters for chat answers about Tasco as a mobility platform, not just a car distributor.',
      ],
      sourceIds: ['geelyLaunch', 'esky'],
    },
    {
      id: 'ev-charging',
      name: 'EV charging',
      aliases: ['charging', 'charger', 'trạm sạc', 'tram sac', 'esky', 'dc charging'],
      summary:
        'Tasco Auto is building EV charging into the customer journey through its partnership with Esky.',
      details: [
        'The November 29, 2025 Esky announcement says phase 1 targets more than 50 DC fast-charging stations at Tasco showrooms in early 2026.',
        'The same article says Tasco intends to expand charging across the full showroom and service ecosystem and give EV customers from Tasco-distributed brands a 35% charging-fee discount.',
      ],
      sourceIds: ['esky'],
    },
  ],
};
