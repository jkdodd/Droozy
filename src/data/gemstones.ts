export type TierKey =
  | 'white'
  | 'light'
  | 'bright'
  | 'medium'
  | 'dark'
  | 'black';

export type SpecimenHabit =
  | 'point'
  | 'cluster'
  | 'columnar'
  | 'nodule'
  | 'raw'
  | 'banded'
  | 'faceted';

export type TextureMode = 'polished' | 'rough';

export interface GemstoneProps {
  /** 0 = matte dielectric, 1 = mirror metallic */
  metallic: number;
  /** 0 = opaque rock, 1 = water-clear crystal */
  transparency: number;
  /** 0 = silky smooth, 1 = coarse granular */
  grain: number;
  /** 0 = solid tone, 1 = strong concentric/wave banding */
  banding: number;
  /** 0 = isotropic, 1 = strong parallel lengthwise striations */
  striation: number;
  /** 0 = clean, 1 = heavy matrix veining/breccia */
  veining: number;
  /** Secondary mineral tone (internal glow, highlight shift, or bands) */
  secondaryHex: string;
  /** Deep shadow / matrix vein tone */
  matrixHex: string;
  /** Preferred natural crystal habit */
  primaryHabit: SpecimenHabit;
  /** Alternate natural habits for multi-specimen collage */
  altHabits: SpecimenHabit[];
}

export interface Gemstone {
  id: string;
  name: string;
  tier: TierKey;
  hex: string;
  formula: string;
  mohs: string;
  crystalSystem: string;
  luster: string;
  transparencyLabel: 'Transparent' | 'Translucent' | 'Opaque';
  origin: string;
  note: string;
  visual: GemstoneProps;
}

export interface PaletteSlot {
  slotId: string;
  tier: TierKey;
  label: string;
  gemId: string;
  locked: boolean;
}

export interface SavedPalette {
  id: string;
  name: string;
  createdAt: number;
  texture: TextureMode;
  slots: PaletteSlot[];
}

export const TIER_ORDER: TierKey[] = [
  'white',
  'light',
  'bright',
  'medium',
  'dark',
  'black',
];

export const TIER_LABELS: Record<TierKey, string> = {
  white: 'White',
  light: 'Light',
  bright: 'Bright',
  medium: 'Medium',
  dark: 'Dark',
  black: 'Black',
};

export const GEMSTONES: Gemstone[] = [
  // ======================== WHITE ========================
  {
    id: 'snow-quartz',
    name: 'Snow Quartz',
    tier: 'white',
    hex: '#F6F5F2',
    formula: 'SiO₂',
    mohs: '7.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Brazil · Madagascar',
    note: 'Milky quartz clouded by microscopic fluid inclusions, soft and chalk-bright.',
    visual: {
      metallic: 0.04,
      transparency: 0.42,
      grain: 0.28,
      banding: 0.14,
      striation: 0.2,
      veining: 0.58,
      secondaryHex: '#FFFFFF',
      matrixHex: '#6E6D68',
      primaryHabit: 'nodule',
      altHabits: ['cluster', 'raw', 'point'],
    },
  },
  {
    id: 'moonstone',
    name: 'Moonstone',
    tier: 'white',
    hex: '#EEF0F4',
    formula: 'KAlSi₃O₈',
    mohs: '6.0–6.5',
    crystalSystem: 'Monoclinic',
    luster: 'Pearly',
    transparencyLabel: 'Translucent',
    origin: 'Sri Lanka · India',
    note: 'Orthoclase feldspar famed for drifting blue-white adularescence.',
    visual: {
      metallic: 0.16,
      transparency: 0.58,
      grain: 0.12,
      banding: 0.22,
      striation: 0.12,
      veining: 0.18,
      secondaryHex: '#CFE0F5',
      matrixHex: '#8C97A8',
      primaryHabit: 'faceted',
      altHabits: ['nodule', 'point', 'raw'],
    },
  },
  {
    id: 'howlite',
    name: 'Howlite',
    tier: 'white',
    hex: '#F1EFEA',
    formula: 'Ca₂B₅SiO₉(OH)₅',
    mohs: '3.5',
    crystalSystem: 'Monoclinic',
    luster: 'Sub-vitreous',
    transparencyLabel: 'Opaque',
    origin: 'Nova Scotia · California',
    note: 'Porcelain-white borate nodules webbed with fine charcoal veining.',
    visual: {
      metallic: 0.02,
      transparency: 0.06,
      grain: 0.36,
      banding: 0.1,
      striation: 0.05,
      veining: 0.88,
      secondaryHex: '#FAFAF7',
      matrixHex: '#3B3D3F',
      primaryHabit: 'nodule',
      altHabits: ['raw', 'banded', 'faceted'],
    },
  },
  {
    id: 'selenite',
    name: 'Selenite',
    tier: 'white',
    hex: '#F2F4F3',
    formula: 'CaSO₄·2H₂O',
    mohs: '2.0',
    crystalSystem: 'Monoclinic',
    luster: 'Silky',
    transparencyLabel: 'Translucent',
    origin: 'Morocco · Mexico',
    note: 'Fibrous satin-spar gypsum etched with luminous parallel striations.',
    visual: {
      metallic: 0.12,
      transparency: 0.64,
      grain: 0.15,
      banding: 0.08,
      striation: 0.94,
      veining: 0.14,
      secondaryHex: '#FFFFFF',
      matrixHex: '#A7B0AE',
      primaryHabit: 'columnar',
      altHabits: ['point', 'cluster', 'raw'],
    },
  },
  {
    id: 'white-opal',
    name: 'White Opal',
    tier: 'white',
    hex: '#F4F1EE',
    formula: 'SiO₂·nH₂O',
    mohs: '5.5–6.5',
    crystalSystem: 'Amorphous',
    luster: 'Waxy',
    transparencyLabel: 'Translucent',
    origin: 'Australia · Ethiopia',
    note: 'Warm milky silica carrying hushed prismatic flashes of rose and cyan.',
    visual: {
      metallic: 0.18,
      transparency: 0.56,
      grain: 0.16,
      banding: 0.3,
      striation: 0.08,
      veining: 0.25,
      secondaryHex: '#D8ECEF',
      matrixHex: '#B6A8B2',
      primaryHabit: 'faceted',
      altHabits: ['nodule', 'raw', 'banded'],
    },
  },
  {
    id: 'calcite',
    name: 'Clear Calcite',
    tier: 'white',
    hex: '#ECEBE6',
    formula: 'CaCO₃',
    mohs: '3.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Iceland · Mexico',
    note: 'Iceland spar rhombohedrons displaying crisp optical double refraction.',
    visual: {
      metallic: 0.08,
      transparency: 0.84,
      grain: 0.1,
      banding: 0.12,
      striation: 0.32,
      veining: 0.24,
      secondaryHex: '#FFFFFF',
      matrixHex: '#8E8C84',
      primaryHabit: 'faceted',
      altHabits: ['point', 'cluster', 'raw'],
    },
  },
  {
    id: 'alabaster',
    name: 'Alabaster',
    tier: 'white',
    hex: '#F3ECE4',
    formula: 'CaSO₄·2H₂O',
    mohs: '2.0',
    crystalSystem: 'Monoclinic',
    luster: 'Pearly',
    transparencyLabel: 'Translucent',
    origin: 'Tuscany · England',
    note: 'Warm ivory gypsum prized for glowing feathered stone translucency.',
    visual: {
      metallic: 0.04,
      transparency: 0.38,
      grain: 0.26,
      banding: 0.42,
      striation: 0.14,
      veining: 0.34,
      secondaryHex: '#FFFDF9',
      matrixHex: '#B4A18D',
      primaryHabit: 'banded',
      altHabits: ['nodule', 'raw', 'faceted'],
    },
  },
  {
    id: 'diamond',
    name: 'Diamond',
    tier: 'white',
    hex: '#F5F7FA',
    formula: 'C',
    mohs: '10',
    crystalSystem: 'Cubic',
    luster: 'Adamantine',
    transparencyLabel: 'Transparent',
    origin: 'Botswana · Canada',
    note: 'Crisp blue-white octahedral carbon prized for unmatched fire and brilliance.',
    visual: {
      metallic: 0.24,
      transparency: 0.94,
      grain: 0.04,
      banding: 0.04,
      striation: 0.14,
      veining: 0.06,
      secondaryHex: '#FFFFFF',
      matrixHex: '#94A1B2',
      primaryHabit: 'faceted',
      altHabits: ['raw', 'point', 'nodule'],
    },
  },
  {
    id: 'freshwater-pearl',
    name: 'Freshwater Pearl',
    tier: 'white',
    hex: '#F7F3EC',
    formula: 'CaCO₃',
    mohs: '2.5–4.5',
    crystalSystem: 'Orthorhombic',
    luster: 'Pearly',
    transparencyLabel: 'Opaque',
    origin: 'Japan · China',
    note: 'Warm cream-ivory nacre layered in concentric iridescent calcium carbonate.',
    visual: {
      metallic: 0.22,
      transparency: 0.18,
      grain: 0.14,
      banding: 0.26,
      striation: 0.04,
      veining: 0.08,
      secondaryHex: '#FFFDF8',
      matrixHex: '#B6AA99',
      primaryHabit: 'nodule',
      altHabits: ['faceted', 'raw', 'banded'],
    },
  },
  {
    id: 'scolecite',
    name: 'Scolecite',
    tier: 'white',
    hex: '#F4F0F2',
    formula: 'CaAl₂Si₃O₁₀·3H₂O',
    mohs: '5.0–5.5',
    crystalSystem: 'Monoclinic',
    luster: 'Silky',
    transparencyLabel: 'Translucent',
    origin: 'India · Iceland',
    note: 'Whisper-blush radiating zeolite sprays with delicate needle-fine luster.',
    visual: {
      metallic: 0.08,
      transparency: 0.56,
      grain: 0.22,
      banding: 0.06,
      striation: 0.88,
      veining: 0.12,
      secondaryHex: '#FFFFFF',
      matrixHex: '#A698A0',
      primaryHabit: 'cluster',
      altHabits: ['columnar', 'point', 'raw'],
    },
  },
  {
    id: 'apophyllite',
    name: 'Apophyllite',
    tier: 'white',
    hex: '#EFF5F2',
    formula: 'KCa₄Si₈O₂₀(F,OH)·8H₂O',
    mohs: '4.5–5.0',
    crystalSystem: 'Tetragonal',
    luster: 'Pearly',
    transparencyLabel: 'Transparent',
    origin: 'Maharashtra, India',
    note: 'Frosty mint-white pyramidal clusters reflecting crisp pearly basal planes.',
    visual: {
      metallic: 0.14,
      transparency: 0.86,
      grain: 0.1,
      banding: 0.08,
      striation: 0.24,
      veining: 0.16,
      secondaryHex: '#F9FCFA',
      matrixHex: '#849A90',
      primaryHabit: 'cluster',
      altHabits: ['faceted', 'point', 'raw'],
    },
  },
  {
    id: 'petalite',
    name: 'Petalite',
    tier: 'white',
    hex: '#F3F0F6',
    formula: 'LiAlSi₄O₁₀',
    mohs: '6.0–6.5',
    crystalSystem: 'Monoclinic',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Namibia · Brazil',
    note: 'Subtle frost-lavender lithium feldspar with glassy cleavage sheen.',
    visual: {
      metallic: 0.06,
      transparency: 0.72,
      grain: 0.12,
      banding: 0.1,
      striation: 0.36,
      veining: 0.16,
      secondaryHex: '#FCFAFE',
      matrixHex: '#9C94A8',
      primaryHabit: 'faceted',
      altHabits: ['columnar', 'raw', 'point'],
    },
  },
  {
    id: 'clear-quartz',
    name: 'Clear Quartz',
    tier: 'white',
    hex: '#F1F2F2',
    formula: 'SiO₂',
    mohs: '7.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Brazil · Arkansas · Alps',
    note: 'Water-clear rock crystal prized for pure glassy clarity and hexagonal points.',
    visual: {
      metallic: 0.05,
      transparency: 0.92,
      grain: 0.06,
      banding: 0.06,
      striation: 0.34,
      veining: 0.24,
      secondaryHex: '#FFFFFF',
      matrixHex: '#696C6E',
      primaryHabit: 'point',
      altHabits: ['cluster', 'faceted', 'columnar'],
    },
  },
  {
    id: 'white-jade',
    name: 'White Jade',
    tier: 'white',
    hex: '#EFF2EA',
    formula: 'Ca₂(Mg,Fe)₅Si₈O₂₂(OH)₂',
    mohs: '6.0–6.5',
    crystalSystem: 'Monoclinic',
    luster: 'Waxy',
    transparencyLabel: 'Translucent',
    origin: 'Xinjiang · Burma',
    note: 'Mutton-fat nephrite prized for a soft celadon-ivory warmth and silky polish.',
    visual: {
      metallic: 0.04,
      transparency: 0.44,
      grain: 0.2,
      banding: 0.14,
      striation: 0.08,
      veining: 0.32,
      secondaryHex: '#E3E9DC',
      matrixHex: '#62685B',
      primaryHabit: 'nodule',
      altHabits: ['raw', 'banded', 'columnar'],
    },
  },

  // ======================== LIGHT ========================
  {
    id: 'angelite',
    name: 'Angelite',
    tier: 'light',
    hex: '#AFC7E8',
    formula: 'CaSO₄',
    mohs: '3.0–3.5',
    crystalSystem: 'Orthorhombic',
    luster: 'Pearly',
    transparencyLabel: 'Opaque',
    origin: 'Peru · Britain',
    note: 'Compressed celestite anhydrite in a calm, powdery glacier blue.',
    visual: {
      metallic: 0.04,
      transparency: 0.26,
      grain: 0.32,
      banding: 0.18,
      striation: 0.14,
      veining: 0.34,
      secondaryHex: '#DCE9FA',
      matrixHex: '#5A7396',
      primaryHabit: 'raw',
      altHabits: ['nodule', 'faceted', 'point'],
    },
  },
  {
    id: 'rose-quartz',
    name: 'Rose Quartz',
    tier: 'light',
    hex: '#E6B8C2',
    formula: 'SiO₂',
    mohs: '7.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Brazil · Namibia',
    note: 'Blush-tinted macrocrystalline quartz diffused with dusky rose mist.',
    visual: {
      metallic: 0.04,
      transparency: 0.56,
      grain: 0.2,
      banding: 0.14,
      striation: 0.22,
      veining: 0.26,
      secondaryHex: '#F9E1E6',
      matrixHex: '#8D5864',
      primaryHabit: 'point',
      altHabits: ['raw', 'faceted', 'cluster'],
    },
  },
  {
    id: 'aquamarine',
    name: 'Aquamarine',
    tier: 'light',
    hex: '#9ED6D8',
    formula: 'Be₃Al₂Si₆O₁₈',
    mohs: '7.5–8.0',
    crystalSystem: 'Hexagonal',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Pakistan · Brazil',
    note: 'Luminous hexagonal beryl prisms ranging from misted sea-glass to ice.',
    visual: {
      metallic: 0.1,
      transparency: 0.86,
      grain: 0.08,
      banding: 0.12,
      striation: 0.68,
      veining: 0.16,
      secondaryHex: '#DCF7F7',
      matrixHex: '#3B7479',
      primaryHabit: 'point',
      altHabits: ['columnar', 'faceted', 'cluster'],
    },
  },
  {
    id: 'celestine',
    name: 'Celestine',
    tier: 'light',
    hex: '#B8D0E8',
    formula: 'SrSO₄',
    mohs: '3.0–3.5',
    crystalSystem: 'Orthorhombic',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Madagascar · Sicily',
    note: 'Sparkling drusy clusters of sky-washed strontium sulfate blades.',
    visual: {
      metallic: 0.08,
      transparency: 0.72,
      grain: 0.16,
      banding: 0.08,
      striation: 0.42,
      veining: 0.2,
      secondaryHex: '#EBF4FC',
      matrixHex: '#596C7E',
      primaryHabit: 'cluster',
      altHabits: ['point', 'raw', 'faceted'],
    },
  },
  {
    id: 'kunzite',
    name: 'Kunzite',
    tier: 'light',
    hex: '#DFC1E0',
    formula: 'LiAlSi₂O₆',
    mohs: '6.5–7.0',
    crystalSystem: 'Monoclinic',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Afghanistan · California',
    note: 'Pleochroic spodumene laths glowing soft lilac along striated axes.',
    visual: {
      metallic: 0.08,
      transparency: 0.8,
      grain: 0.1,
      banding: 0.14,
      striation: 0.76,
      veining: 0.14,
      secondaryHex: '#F7E7F8',
      matrixHex: '#7A567C',
      primaryHabit: 'columnar',
      altHabits: ['point', 'faceted', 'raw'],
    },
  },
  {
    id: 'chalcedony',
    name: 'Blue Chalcedony',
    tier: 'light',
    hex: '#BCC8D4',
    formula: 'SiO₂',
    mohs: '6.5–7.0',
    crystalSystem: 'Trigonal',
    luster: 'Waxy',
    transparencyLabel: 'Translucent',
    origin: 'Namibia · Turkey',
    note: 'Waxy microcrystalline silica with quiet pewter-blue cloudy layers.',
    visual: {
      metallic: 0.04,
      transparency: 0.48,
      grain: 0.16,
      banding: 0.56,
      striation: 0.08,
      veining: 0.22,
      secondaryHex: '#E1E9F0',
      matrixHex: '#63717F',
      primaryHabit: 'banded',
      altHabits: ['nodule', 'faceted', 'raw'],
    },
  },
  {
    id: 'citrine-mist',
    name: 'Butter Quartz',
    tier: 'light',
    hex: '#ECE0B6',
    formula: 'SiO₂',
    mohs: '7.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Zambia · Brazil',
    note: 'Sun-bleached pale quartz tinged with warm champagne and straw.',
    visual: {
      metallic: 0.06,
      transparency: 0.72,
      grain: 0.16,
      banding: 0.18,
      striation: 0.34,
      veining: 0.18,
      secondaryHex: '#FBF5DE',
      matrixHex: '#8E7D4A',
      primaryHabit: 'point',
      altHabits: ['cluster', 'faceted', 'raw'],
    },
  },
  {
    id: 'morganite',
    name: 'Morganite',
    tier: 'light',
    hex: '#F0C9B8',
    formula: 'Be₃Al₂Si₆O₁₈',
    mohs: '7.5–8.0',
    crystalSystem: 'Hexagonal',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Madagascar · Brazil',
    note: 'Peach-apricot hexagonal beryl tinted gently by trace manganese.',
    visual: {
      metallic: 0.08,
      transparency: 0.84,
      grain: 0.08,
      banding: 0.12,
      striation: 0.44,
      veining: 0.12,
      secondaryHex: '#FBE8DF',
      matrixHex: '#9C6C5A',
      primaryHabit: 'faceted',
      altHabits: ['point', 'columnar', 'raw'],
    },
  },
  {
    id: 'prehnite',
    name: 'Prehnite',
    tier: 'light',
    hex: '#C5D9AE',
    formula: 'Ca₂Al₂Si₃O₁₀(OH)₂',
    mohs: '6.0–6.5',
    crystalSystem: 'Orthorhombic',
    luster: 'Pearly',
    transparencyLabel: 'Translucent',
    origin: 'South Africa · Mali',
    note: 'Soft pistachio-green botryoidal mounds glowing like translucent grape jelly.',
    visual: {
      metallic: 0.06,
      transparency: 0.62,
      grain: 0.24,
      banding: 0.2,
      striation: 0.18,
      veining: 0.34,
      secondaryHex: '#E5F0D6',
      matrixHex: '#60734B',
      primaryHabit: 'nodule',
      altHabits: ['raw', 'cluster', 'faceted'],
    },
  },
  {
    id: 'green-aventurine',
    name: 'Green Aventurine',
    tier: 'light',
    hex: '#A9CEB8',
    formula: 'SiO₂',
    mohs: '6.5–7.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'India · Brazil',
    note: 'Sea-mint quartz shimmering softly with suspended microscopic fuchsite mica.',
    visual: {
      metallic: 0.12,
      transparency: 0.48,
      grain: 0.34,
      banding: 0.18,
      striation: 0.08,
      veining: 0.26,
      secondaryHex: '#D8EEE0',
      matrixHex: '#4C735B',
      primaryHabit: 'nodule',
      altHabits: ['raw', 'faceted', 'banded'],
    },
  },
  {
    id: 'larimar',
    name: 'Larimar',
    tier: 'light',
    hex: '#8FD0DE',
    formula: 'NaCa₂Si₃O₈(OH)',
    mohs: '4.5–5.0',
    crystalSystem: 'Triclinic',
    luster: 'Silky',
    transparencyLabel: 'Opaque',
    origin: 'Dominican Republic',
    note: 'Rare volcanic pectolite swirling with sunlit reef-aqua and white foam.',
    visual: {
      metallic: 0.06,
      transparency: 0.2,
      grain: 0.26,
      banding: 0.72,
      striation: 0.24,
      veining: 0.64,
      secondaryHex: '#DCF4F8',
      matrixHex: '#357482',
      primaryHabit: 'banded',
      altHabits: ['nodule', 'raw', 'faceted'],
    },
  },
  {
    id: 'lepidolite',
    name: 'Lepidolite',
    tier: 'light',
    hex: '#CFC2DC',
    formula: 'K(Li,Al)₃(Al,Si,Rb)₄O₁₀(F,OH)₂',
    mohs: '2.5–3.0',
    crystalSystem: 'Monoclinic',
    luster: 'Pearly',
    transparencyLabel: 'Translucent',
    origin: 'Brazil · Zimbabwe',
    note: 'Dusty lavender-mauve lithium mica sparkling with layered flaky sheets.',
    visual: {
      metallic: 0.22,
      transparency: 0.34,
      grain: 0.42,
      banding: 0.38,
      striation: 0.56,
      veining: 0.32,
      secondaryHex: '#EDE6F4',
      matrixHex: '#695C78',
      primaryHabit: 'banded',
      altHabits: ['raw', 'nodule', 'faceted'],
    },
  },
  {
    id: 'peach-moonstone',
    name: 'Peach Moonstone',
    tier: 'light',
    hex: '#EED4C1',
    formula: 'KAlSi₃O₈',
    mohs: '6.0–6.5',
    crystalSystem: 'Monoclinic',
    luster: 'Pearly',
    transparencyLabel: 'Translucent',
    origin: 'Madagascar · India',
    note: 'Warm apricot-sand feldspar washed with silvery adularescent drift.',
    visual: {
      metallic: 0.16,
      transparency: 0.44,
      grain: 0.18,
      banding: 0.28,
      striation: 0.14,
      veining: 0.22,
      secondaryHex: '#FBEFE5',
      matrixHex: '#967660',
      primaryHabit: 'nodule',
      altHabits: ['faceted', 'raw', 'banded'],
    },
  },
  {
    id: 'pink-opal',
    name: 'Pink Opal',
    tier: 'light',
    hex: '#F0CBD1',
    formula: 'SiO₂·nH₂O',
    mohs: '5.5–6.5',
    crystalSystem: 'Amorphous',
    luster: 'Waxy',
    transparencyLabel: 'Opaque',
    origin: 'Peru · Australia',
    note: 'Porcelain petal-pink common opal with calm, matte silky opacity.',
    visual: {
      metallic: 0.04,
      transparency: 0.18,
      grain: 0.16,
      banding: 0.24,
      striation: 0.06,
      veining: 0.38,
      secondaryHex: '#FCEAEF',
      matrixHex: '#966870',
      primaryHabit: 'nodule',
      altHabits: ['raw', 'banded', 'faceted'],
    },
  },
  {
    id: 'honey-calcite',
    name: 'Honey Calcite',
    tier: 'light',
    hex: '#EFDAA0',
    formula: 'CaCO₃',
    mohs: '3.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Mexico · Brazil',
    note: 'Warm golden-cream carbonate glowing with soft amber honey translucence.',
    visual: {
      metallic: 0.04,
      transparency: 0.64,
      grain: 0.16,
      banding: 0.22,
      striation: 0.14,
      veining: 0.42,
      secondaryHex: '#E5BF6A',
      matrixHex: '#7A5F28',
      primaryHabit: 'faceted',
      altHabits: ['raw', 'nodule', 'banded'],
    },
  },
  {
    id: 'blue-lace-agate',
    name: 'Blue Lace Agate',
    tier: 'light',
    hex: '#C3D3EA',
    formula: 'SiO₂',
    mohs: '6.5–7.0',
    crystalSystem: 'Trigonal',
    luster: 'Waxy',
    transparencyLabel: 'Translucent',
    origin: 'Namibia · South Africa',
    note: 'Periwinkle-sky chalcedony traced with wispy ivory-white ribbon bands.',
    visual: {
      metallic: 0.03,
      transparency: 0.46,
      grain: 0.18,
      banding: 0.9,
      striation: 0.14,
      veining: 0.36,
      secondaryHex: '#F3F6FA',
      matrixHex: '#50647F',
      primaryHabit: 'banded',
      altHabits: ['nodule', 'cluster', 'raw'],
    },
  },
  {
    id: 'green-calcite',
    name: 'Green Calcite',
    tier: 'light',
    hex: '#CFE3B2',
    formula: 'CaCO₃',
    mohs: '3.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Mexico · Pakistan',
    note: 'Fresh pistachio-mint rhombs with a milky waxy sheen and delicate cleavage.',
    visual: {
      metallic: 0.03,
      transparency: 0.56,
      grain: 0.18,
      banding: 0.24,
      striation: 0.14,
      veining: 0.38,
      secondaryHex: '#B6D491',
      matrixHex: '#52683A',
      primaryHabit: 'faceted',
      altHabits: ['raw', 'nodule', 'banded'],
    },
  },
  {
    id: 'pink-tourmaline',
    name: 'Pink Tourmaline',
    tier: 'light',
    hex: '#EABBD1',
    formula: 'Na(Li₁.₅Al₁.₅)Al₆Si₆O₁₈(BO₃)₃(OH)₄',
    mohs: '7.0–7.5',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Brazil · California',
    note: 'Blossom-orchid elbaite prisms striped softly lengthwise with silky sheen.',
    visual: {
      metallic: 0.06,
      transparency: 0.72,
      grain: 0.12,
      banding: 0.22,
      striation: 0.82,
      veining: 0.28,
      secondaryHex: '#D893B5',
      matrixHex: '#7A425E',
      primaryHabit: 'columnar',
      altHabits: ['point', 'columnar', 'faceted'],
    },
  },
  {
    id: 'dalmatian-jasper',
    name: 'Dalmatian Jasper',
    tier: 'light',
    hex: '#DBD2C3',
    formula: 'SiO₂ + Fe-rich amphibole',
    mohs: '6.5–7.0',
    crystalSystem: 'Trigonal',
    luster: 'Waxy',
    transparencyLabel: 'Opaque',
    origin: 'Chihuahua, Mexico',
    note: 'Warm cream-sandstone quartz dotted playfully with dark arfvedsonite spots.',
    visual: {
      metallic: 0.02,
      transparency: 0.06,
      grain: 0.64,
      banding: 0.1,
      striation: 0.06,
      veining: 0.22,
      secondaryHex: '#35312D',
      matrixHex: '#635A4E',
      primaryHabit: 'nodule',
      altHabits: ['raw', 'banded', 'cluster'],
    },
  },

  // ======================== BRIGHT ========================
  {
    id: 'malachite',
    name: 'Malachite',
    tier: 'bright',
    hex: '#009E82',
    formula: 'Cu₂CO₃(OH)₂',
    mohs: '3.5–4.0',
    crystalSystem: 'Monoclinic',
    luster: 'Silky',
    transparencyLabel: 'Opaque',
    origin: 'DR Congo · Ural Mountains',
    note: 'Vibrant copper carbonate banded in concentric peacock-teal ripples.',
    visual: {
      metallic: 0.14,
      transparency: 0.16,
      grain: 0.22,
      banding: 0.92,
      striation: 0.34,
      veining: 0.44,
      secondaryHex: '#68E2C6',
      matrixHex: '#04382E',
      primaryHabit: 'banded',
      altHabits: ['raw', 'nodule', 'point'],
    },
  },
  {
    id: 'turquoise',
    name: 'Turquoise',
    tier: 'bright',
    hex: '#19A6B5',
    formula: 'CuAl₆(PO₄)₄(OH)₈·4H₂O',
    mohs: '5.0–6.0',
    crystalSystem: 'Triclinic',
    luster: 'Waxy',
    transparencyLabel: 'Opaque',
    origin: 'Iran · Arizona',
    note: 'Robin-egg copper phosphate laced with dark iron-oxide spiderweb matrix.',
    visual: {
      metallic: 0.06,
      transparency: 0.12,
      grain: 0.32,
      banding: 0.18,
      striation: 0.06,
      veining: 0.84,
      secondaryHex: '#7BE0E8',
      matrixHex: '#2C241E',
      primaryHabit: 'nodule',
      altHabits: ['raw', 'faceted', 'banded'],
    },
  },
  {
    id: 'amethyst',
    name: 'Amethyst',
    tier: 'bright',
    hex: '#7E4EC4',
    formula: 'SiO₂',
    mohs: '7.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Uruguay · Brazil',
    note: 'Iron-irradiated quartz geodes bristling with royal violet terminations.',
    visual: {
      metallic: 0.1,
      transparency: 0.78,
      grain: 0.14,
      banding: 0.26,
      striation: 0.46,
      veining: 0.22,
      secondaryHex: '#CBB1F5',
      matrixHex: '#2E1452',
      primaryHabit: 'cluster',
      altHabits: ['point', 'faceted', 'raw'],
    },
  },
  {
    id: 'citrine',
    name: 'Citrine',
    tier: 'bright',
    hex: '#E09F1F',
    formula: 'SiO₂',
    mohs: '7.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Brazil · Madagascar',
    note: 'Honeyed golden quartz crystal radiating saturated amber warmth.',
    visual: {
      metallic: 0.12,
      transparency: 0.84,
      grain: 0.12,
      banding: 0.2,
      striation: 0.48,
      veining: 0.14,
      secondaryHex: '#FFE27D',
      matrixHex: '#6C4305',
      primaryHabit: 'point',
      altHabits: ['faceted', 'cluster', 'raw'],
    },
  },
  {
    id: 'peridot',
    name: 'Peridot',
    tier: 'bright',
    hex: '#79B530',
    formula: '(Mg,Fe)₂SiO₄',
    mohs: '6.5–7.0',
    crystalSystem: 'Orthorhombic',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Egypt · Arizona',
    note: 'Volcanic olivine crystals gleaming with crisp spring-chartreuse fire.',
    visual: {
      metallic: 0.08,
      transparency: 0.82,
      grain: 0.16,
      banding: 0.1,
      striation: 0.34,
      veining: 0.18,
      secondaryHex: '#C9EE7A',
      matrixHex: '#2F4D0E',
      primaryHabit: 'faceted',
      altHabits: ['raw', 'point', 'cluster'],
    },
  },
  {
    id: 'rhodochrosite',
    name: 'Rhodochrosite',
    tier: 'bright',
    hex: '#D64C6E',
    formula: 'MnCO₃',
    mohs: '3.5–4.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Argentina · Colorado',
    note: 'Raspberry manganese carbonate rippled with lacy pink-cream stalactite bands.',
    visual: {
      metallic: 0.06,
      transparency: 0.46,
      grain: 0.2,
      banding: 0.9,
      striation: 0.2,
      veining: 0.48,
      secondaryHex: '#F7B4C4',
      matrixHex: '#61162B',
      primaryHabit: 'banded',
      altHabits: ['raw', 'nodule', 'point'],
    },
  },
  {
    id: 'azurite',
    name: 'Azurite',
    tier: 'bright',
    hex: '#1E54BA',
    formula: 'Cu₃(CO₃)₂(OH)₂',
    mohs: '3.5–4.0',
    crystalSystem: 'Monoclinic',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Morocco · Namibia',
    note: 'Electric ultramarine copper rosettes sparkling over shadowed rock.',
    visual: {
      metallic: 0.18,
      transparency: 0.38,
      grain: 0.28,
      banding: 0.24,
      striation: 0.4,
      veining: 0.36,
      secondaryHex: '#6FA3FF',
      matrixHex: '#0A1C45',
      primaryHabit: 'cluster',
      altHabits: ['raw', 'point', 'faceted'],
    },
  },
  {
    id: 'chrysocolla',
    name: 'Chrysocolla',
    tier: 'bright',
    hex: '#0E97A8',
    formula: 'Cu₂₋ₓAlₓ(H₂₋ₓSi₂O₅)(OH)₄',
    mohs: '2.5–3.5',
    crystalSystem: 'Orthorhombic',
    luster: 'Vitreous',
    transparencyLabel: 'Opaque',
    origin: 'Peru · Arizona',
    note: 'Botryoidal lagoon-cyan silicate veined with oxidized russet earth.',
    visual: {
      metallic: 0.04,
      transparency: 0.2,
      grain: 0.38,
      banding: 0.62,
      striation: 0.12,
      veining: 0.64,
      secondaryHex: '#6CE0DC',
      matrixHex: '#3B2C1F',
      primaryHabit: 'raw',
      altHabits: ['banded', 'nodule', 'cluster'],
    },
  },
  {
    id: 'ruby',
    name: 'Ruby',
    tier: 'bright',
    hex: '#C41E3A',
    formula: 'Al₂O₃',
    mohs: '9.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Myanmar · Mozambique',
    note: 'Vivid chromium-tinted corundum glowing with unmistakable crimson fire.',
    visual: {
      metallic: 0.16,
      transparency: 0.78,
      grain: 0.1,
      banding: 0.16,
      striation: 0.38,
      veining: 0.18,
      secondaryHex: '#F26B83',
      matrixHex: '#4A0813',
      primaryHabit: 'faceted',
      altHabits: ['raw', 'point', 'cluster'],
    },
  },
  {
    id: 'emerald',
    name: 'Emerald',
    tier: 'bright',
    hex: '#0F9D58',
    formula: 'Be₃Al₂Si₆O₁₈',
    mohs: '7.5–8.0',
    crystalSystem: 'Hexagonal',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Colombia · Zambia',
    note: 'Classic hexagonal beryl saturated with pure, velvety garden-green chromium.',
    visual: {
      metallic: 0.1,
      transparency: 0.74,
      grain: 0.16,
      banding: 0.12,
      striation: 0.62,
      veining: 0.36,
      secondaryHex: '#73E0A9',
      matrixHex: '#063D22',
      primaryHabit: 'columnar',
      altHabits: ['faceted', 'point', 'raw'],
    },
  },
  {
    id: 'fire-opal',
    name: 'Fire Opal',
    tier: 'bright',
    hex: '#E86420',
    formula: 'SiO₂·nH₂O',
    mohs: '5.5–6.5',
    crystalSystem: 'Amorphous',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Mexico · Ethiopia',
    note: 'Sunlit tangerine silica glowing internally like molten volcanic embers.',
    visual: {
      metallic: 0.1,
      transparency: 0.82,
      grain: 0.1,
      banding: 0.18,
      striation: 0.06,
      veining: 0.16,
      secondaryHex: '#FFAF7A',
      matrixHex: '#632304',
      primaryHabit: 'nodule',
      altHabits: ['faceted', 'raw', 'banded'],
    },
  },
  {
    id: 'heliodor',
    name: 'Heliodor',
    tier: 'bright',
    hex: '#E8C52E',
    formula: 'Be₃Al₂Si₆O₁₈',
    mohs: '7.5–8.0',
    crystalSystem: 'Hexagonal',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Ukraine · Brazil',
    note: 'Luminous canary-lemon beryl prisms etched with crisp vertical growth lines.',
    visual: {
      metallic: 0.12,
      transparency: 0.88,
      grain: 0.08,
      banding: 0.1,
      striation: 0.72,
      veining: 0.1,
      secondaryHex: '#FFF099',
      matrixHex: '#695708',
      primaryHabit: 'columnar',
      altHabits: ['point', 'faceted', 'cluster'],
    },
  },
  {
    id: 'kyanite',
    name: 'Blue Kyanite',
    tier: 'bright',
    hex: '#2678D6',
    formula: 'Al₂SiO₅',
    mohs: '4.5–7.0',
    crystalSystem: 'Triclinic',
    luster: 'Pearly',
    transparencyLabel: 'Translucent',
    origin: 'Nepal · Brazil',
    note: 'Bladed cerulean silicate flashing pearly highlights along deep striations.',
    visual: {
      metallic: 0.16,
      transparency: 0.6,
      grain: 0.18,
      banding: 0.24,
      striation: 0.94,
      veining: 0.24,
      secondaryHex: '#8BC0F7',
      matrixHex: '#0C2F5C',
      primaryHabit: 'columnar',
      altHabits: ['point', 'cluster', 'raw'],
    },
  },
  {
    id: 'tanzanite',
    name: 'Tanzanite',
    tier: 'bright',
    hex: '#4E49C9',
    formula: 'Ca₂Al₃(SiO₄)(Si₂O₇)O(OH)',
    mohs: '6.0–7.0',
    crystalSystem: 'Orthorhombic',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Merelani, Tanzania',
    note: 'Rare pleochroic zoisite shifting dramatically from electric cobalt to violet.',
    visual: {
      metallic: 0.12,
      transparency: 0.84,
      grain: 0.08,
      banding: 0.16,
      striation: 0.68,
      veining: 0.12,
      secondaryHex: '#A7A3F5',
      matrixHex: '#1D1B5C',
      primaryHabit: 'faceted',
      altHabits: ['columnar', 'point', 'raw'],
    },
  },
  {
    id: 'rubellite',
    name: 'Rubellite Tourmaline',
    tier: 'bright',
    hex: '#D13B8C',
    formula: 'Na(Li₁.₅Al₁.₅)Al₆(BO₃)₃Si₆O₁₈(OH)₄',
    mohs: '7.0–7.5',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Brazil · Madagascar',
    note: 'Saturated fuchsia-magenta elbaite prisms striped with glassy ribs.',
    visual: {
      metallic: 0.1,
      transparency: 0.78,
      grain: 0.12,
      banding: 0.2,
      striation: 0.88,
      veining: 0.14,
      secondaryHex: '#F797CC',
      matrixHex: '#591238',
      primaryHabit: 'columnar',
      altHabits: ['cluster', 'point', 'faceted'],
    },
  },
  {
    id: 'spessartine',
    name: 'Spessartine Garnet',
    tier: 'bright',
    hex: '#D94B2B',
    formula: 'Mn₃Al₂(SiO₄)₃',
    mohs: '6.5–7.5',
    crystalSystem: 'Cubic',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Namibia · China',
    note: 'Blazing vermilion-mandarin garnet crystals clustering tightly over quartz.',
    visual: {
      metallic: 0.18,
      transparency: 0.74,
      grain: 0.16,
      banding: 0.08,
      striation: 0.14,
      veining: 0.2,
      secondaryHex: '#FA9E87',
      matrixHex: '#59180B',
      primaryHabit: 'cluster',
      altHabits: ['faceted', 'raw', 'nodule'],
    },
  },
  {
    id: 'chrysoprase',
    name: 'Chrysoprase',
    tier: 'bright',
    hex: '#38B86A',
    formula: 'SiO₂:Ni',
    mohs: '6.5–7.0',
    crystalSystem: 'Trigonal',
    luster: 'Waxy',
    transparencyLabel: 'Translucent',
    origin: 'Australia · Poland',
    note: 'Vivid apple-mint chalcedony lit naturally by trace nickel silicates.',
    visual: {
      metallic: 0.03,
      transparency: 0.48,
      grain: 0.18,
      banding: 0.18,
      striation: 0.08,
      veining: 0.34,
      secondaryHex: '#7ADCA0',
      matrixHex: '#13542C',
      primaryHabit: 'nodule',
      altHabits: ['raw', 'banded', 'cluster'],
    },
  },
  {
    id: 'blue-apatite',
    name: 'Blue Apatite',
    tier: 'bright',
    hex: '#1A96C4',
    formula: 'Ca₅(PO₄)₃(F,Cl,OH)',
    mohs: '5.0',
    crystalSystem: 'Hexagonal',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Madagascar · Brazil',
    note: 'Electric ocean-teal phosphate prized for neon saturation and glassy luster.',
    visual: {
      metallic: 0.05,
      transparency: 0.54,
      grain: 0.2,
      banding: 0.16,
      striation: 0.48,
      veining: 0.36,
      secondaryHex: '#68CAE8',
      matrixHex: '#0A445E',
      primaryHabit: 'columnar',
      altHabits: ['point', 'raw', 'faceted'],
    },
  },
  {
    id: 'sugilite',
    name: 'Sugilite',
    tier: 'bright',
    hex: '#A33EB5',
    formula: 'KNa₂(Fe,Mn,Al)₂Li₃Si₁₂O₃₀',
    mohs: '5.5–6.5',
    crystalSystem: 'Hexagonal',
    luster: 'Waxy',
    transparencyLabel: 'Opaque',
    origin: 'South Africa',
    note: 'Rare vibrant orchid-magenta cyclosilicate threaded with manganese veins.',
    visual: {
      metallic: 0.03,
      transparency: 0.12,
      grain: 0.34,
      banding: 0.26,
      striation: 0.12,
      veining: 0.54,
      secondaryHex: '#C97ED6',
      matrixHex: '#43154E',
      primaryHabit: 'raw',
      altHabits: ['nodule', 'banded', 'cluster'],
    },
  },

  // ======================== MEDIUM ========================
  {
    id: 'carnelian',
    name: 'Carnelian',
    tier: 'medium',
    hex: '#A83226',
    formula: 'SiO₂',
    mohs: '6.5–7.0',
    crystalSystem: 'Trigonal',
    luster: 'Waxy',
    transparencyLabel: 'Translucent',
    origin: 'India · Brazil',
    note: 'Iron-rich chalcedony glowing with deep burnt-sienna and brick undertones.',
    visual: {
      metallic: 0.06,
      transparency: 0.56,
      grain: 0.18,
      banding: 0.52,
      striation: 0.14,
      veining: 0.32,
      secondaryHex: '#DF7A58',
      matrixHex: '#42100B',
      primaryHabit: 'raw',
      altHabits: ['banded', 'nodule', 'faceted'],
    },
  },
  {
    id: 'tigers-eye',
    name: "Tiger's Eye",
    tier: 'medium',
    hex: '#9B6523',
    formula: 'SiO₂',
    mohs: '7.0',
    crystalSystem: 'Trigonal',
    luster: 'Silky',
    transparencyLabel: 'Opaque',
    origin: 'South Africa · Australia',
    note: 'Chatoyant golden-bronze quartz swept by silky mahogany light bands.',
    visual: {
      metallic: 0.36,
      transparency: 0.12,
      grain: 0.18,
      banding: 0.88,
      striation: 0.86,
      veining: 0.24,
      secondaryHex: '#E0A44B',
      matrixHex: '#301C09',
      primaryHabit: 'banded',
      altHabits: ['columnar', 'nodule', 'faceted'],
    },
  },
  {
    id: 'amazonite',
    name: 'Amazonite',
    tier: 'medium',
    hex: '#3E8D86',
    formula: 'KAlSi₃O₈',
    mohs: '6.0–6.5',
    crystalSystem: 'Triclinic',
    luster: 'Pearly',
    transparencyLabel: 'Opaque',
    origin: 'Colorado · Russia',
    note: 'Muted sea-sage microcline feldspar hatched with pale ivory striations.',
    visual: {
      metallic: 0.08,
      transparency: 0.22,
      grain: 0.26,
      banding: 0.24,
      striation: 0.64,
      veining: 0.52,
      secondaryHex: '#A6D6CE',
      matrixHex: '#1C4742',
      primaryHabit: 'raw',
      altHabits: ['point', 'columnar', 'faceted'],
    },
  },
  {
    id: 'garnet',
    name: 'Almandine Garnet',
    tier: 'medium',
    hex: '#7E2438',
    formula: 'Fe₃Al₂(SiO₄)₃',
    mohs: '7.0–7.5',
    crystalSystem: 'Cubic',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'India · Austria',
    note: 'Dense wine-crimson dodecahedrons holding glowing ember-red interiors.',
    visual: {
      metallic: 0.2,
      transparency: 0.62,
      grain: 0.14,
      banding: 0.08,
      striation: 0.12,
      veining: 0.22,
      secondaryHex: '#C95A71',
      matrixHex: '#2E0913',
      primaryHabit: 'faceted',
      altHabits: ['raw', 'nodule', 'cluster'],
    },
  },
  {
    id: 'fluorite',
    name: 'Purple Fluorite',
    tier: 'medium',
    hex: '#5D569E',
    formula: 'CaF₂',
    mohs: '4.0',
    crystalSystem: 'Cubic',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'England · China',
    note: 'Zoned twilight-indigo cubes shifting between slate-violet and teal.',
    visual: {
      metallic: 0.08,
      transparency: 0.84,
      grain: 0.12,
      banding: 0.68,
      striation: 0.2,
      veining: 0.22,
      secondaryHex: '#9DC4C8',
      matrixHex: '#24204D',
      primaryHabit: 'faceted',
      altHabits: ['cluster', 'point', 'banded'],
    },
  },
  {
    id: 'amber',
    name: 'Baltic Amber',
    tier: 'medium',
    hex: '#B3631E',
    formula: 'C₁₀H₁₆O',
    mohs: '2.0–2.5',
    crystalSystem: 'Amorphous',
    luster: 'Resinous',
    transparencyLabel: 'Translucent',
    origin: 'Baltic Coast · Poland',
    note: 'Fossilized tree resin steeped in glowing cognac and smoked honey.',
    visual: {
      metallic: 0.08,
      transparency: 0.86,
      grain: 0.1,
      banding: 0.26,
      striation: 0.08,
      veining: 0.3,
      secondaryHex: '#F2AE57',
      matrixHex: '#462105',
      primaryHabit: 'nodule',
      altHabits: ['faceted', 'raw', 'banded'],
    },
  },
  {
    id: 'red-jasper',
    name: 'Red Jasper',
    tier: 'medium',
    hex: '#93483A',
    formula: 'SiO₂',
    mohs: '6.5–7.0',
    crystalSystem: 'Trigonal',
    luster: 'Earthy',
    transparencyLabel: 'Opaque',
    origin: 'South Africa · Brazil',
    note: 'Dense hematite-stained terracotta quartz with matte earthen weight.',
    visual: {
      metallic: 0.04,
      transparency: 0.06,
      grain: 0.44,
      banding: 0.38,
      striation: 0.1,
      veining: 0.62,
      secondaryHex: '#C7806F',
      matrixHex: '#3C1B15',
      primaryHabit: 'raw',
      altHabits: ['nodule', 'banded', 'faceted'],
    },
  },
  {
    id: 'labradorite',
    name: 'Labradorite',
    tier: 'medium',
    hex: '#466173',
    formula: '(Ca,Na)(Al,Si)₄O₈',
    mohs: '6.0–6.5',
    crystalSystem: 'Triclinic',
    luster: 'Pearly',
    transparencyLabel: 'Opaque',
    origin: 'Labrador · Madagascar',
    note: 'Storm-slate plagioclase flashing sudden sheets of spectral blue-gold.',
    visual: {
      metallic: 0.42,
      transparency: 0.2,
      grain: 0.24,
      banding: 0.44,
      striation: 0.56,
      veining: 0.36,
      secondaryHex: '#7BC4D4',
      matrixHex: '#18242C',
      primaryHabit: 'banded',
      altHabits: ['raw', 'faceted', 'columnar'],
    },
  },
  {
    id: 'blue-sapphire',
    name: 'Blue Sapphire',
    tier: 'medium',
    hex: '#245299',
    formula: 'Al₂O₃',
    mohs: '9.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Sri Lanka · Kashmir',
    note: 'Timeless royal-cornflower corundum displaying deep velvety blue saturation.',
    visual: {
      metallic: 0.16,
      transparency: 0.8,
      grain: 0.08,
      banding: 0.18,
      striation: 0.42,
      veining: 0.14,
      secondaryHex: '#7FA8EB',
      matrixHex: '#0C1F3D',
      primaryHabit: 'faceted',
      altHabits: ['point', 'columnar', 'raw'],
    },
  },
  {
    id: 'nephrite-jade',
    name: 'Nephrite Jade',
    tier: 'medium',
    hex: '#4A7E5C',
    formula: 'Ca₂(Mg,Fe)₅Si₈O₂₂(OH)₂',
    mohs: '6.0–6.5',
    crystalSystem: 'Monoclinic',
    luster: 'Waxy',
    transparencyLabel: 'Translucent',
    origin: 'British Columbia · New Zealand',
    note: 'Tough interlocking leaf-green silicate with a serene, oiled satin finish.',
    visual: {
      metallic: 0.06,
      transparency: 0.34,
      grain: 0.24,
      banding: 0.36,
      striation: 0.16,
      veining: 0.48,
      secondaryHex: '#9AC4A8',
      matrixHex: '#1B3624',
      primaryHabit: 'nodule',
      altHabits: ['raw', 'banded', 'faceted'],
    },
  },
  {
    id: 'rhodonite',
    name: 'Rhodonite',
    tier: 'medium',
    hex: '#B35C73',
    formula: '(Mn,Fe,Mg,Ca)SiO₃',
    mohs: '5.5–6.5',
    crystalSystem: 'Triclinic',
    luster: 'Vitreous',
    transparencyLabel: 'Opaque',
    origin: 'Sweden · Australia',
    note: 'Dusty rose-berry silicate threaded boldly with ink-black manganese veins.',
    visual: {
      metallic: 0.06,
      transparency: 0.12,
      grain: 0.32,
      banding: 0.22,
      striation: 0.12,
      veining: 0.82,
      secondaryHex: '#E3A6B7',
      matrixHex: '#2C1B20',
      primaryHabit: 'raw',
      altHabits: ['nodule', 'banded', 'faceted'],
    },
  },
  {
    id: 'sunstone',
    name: 'Sunstone',
    tier: 'medium',
    hex: '#C46B43',
    formula: '(Ca,Na)(Al,Si)₄O₈',
    mohs: '6.0–6.5',
    crystalSystem: 'Triclinic',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Oregon · Norway',
    note: 'Copper-apricot feldspar catching bright metallic aventurescent flashes.',
    visual: {
      metallic: 0.36,
      transparency: 0.48,
      grain: 0.28,
      banding: 0.22,
      striation: 0.24,
      veining: 0.26,
      secondaryHex: '#F2B191',
      matrixHex: '#4F2411',
      primaryHabit: 'faceted',
      altHabits: ['nodule', 'raw', 'banded'],
    },
  },
  {
    id: 'charoite',
    name: 'Charoite',
    tier: 'medium',
    hex: '#744C8E',
    formula: 'K(Ca,Na)₂Si₄O₁₀(OH,F)·H₂O',
    mohs: '5.0–6.0',
    crystalSystem: 'Monoclinic',
    luster: 'Silky',
    transparencyLabel: 'Opaque',
    origin: 'Yakutia, Siberia',
    note: 'Silky fibrous plum-violet stone swirled with lilac and black aegirine.',
    visual: {
      metallic: 0.16,
      transparency: 0.14,
      grain: 0.3,
      banding: 0.84,
      striation: 0.62,
      veining: 0.68,
      secondaryHex: '#C2A3D9',
      matrixHex: '#271733',
      primaryHabit: 'banded',
      altHabits: ['raw', 'nodule', 'faceted'],
    },
  },
  {
    id: 'green-fluorite',
    name: 'Green Fluorite',
    tier: 'medium',
    hex: '#3F8A6B',
    formula: 'CaF₂',
    mohs: '4.0',
    crystalSystem: 'Cubic',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Namibia · China',
    note: 'Glass-clear sea-pine octahedrons zoned with pale aqua phantom layers.',
    visual: {
      metallic: 0.08,
      transparency: 0.86,
      grain: 0.1,
      banding: 0.56,
      striation: 0.16,
      veining: 0.18,
      secondaryHex: '#96D4BA',
      matrixHex: '#153829',
      primaryHabit: 'faceted',
      altHabits: ['cluster', 'raw', 'point'],
    },
  },
  {
    id: 'iolite',
    name: 'Iolite',
    tier: 'medium',
    hex: '#4C4D8C',
    formula: 'Mg₂Al₄Si₅O₁₈',
    mohs: '7.0–7.5',
    crystalSystem: 'Orthorhombic',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'India · Sri Lanka',
    note: 'Smoky twilight-indigo cordierite famous for strong blue-to-grey pleochroism.',
    visual: {
      metallic: 0.12,
      transparency: 0.78,
      grain: 0.1,
      banding: 0.16,
      striation: 0.28,
      veining: 0.18,
      secondaryHex: '#9899CC',
      matrixHex: '#1B1C38',
      primaryHabit: 'faceted',
      altHabits: ['raw', 'point', 'nodule'],
    },
  },
  {
    id: 'unakite',
    name: 'Unakite',
    tier: 'medium',
    hex: '#7B7F50',
    formula: 'Ca₂(Al,Fe³⁺)₃(SiO₄)₃(OH)',
    mohs: '6.0–7.0',
    crystalSystem: 'Monoclinic',
    luster: 'Sub-vitreous',
    transparencyLabel: 'Opaque',
    origin: 'North Carolina · South Africa',
    note: 'Earthy olive-pistachio epidote granite mottled with soft salmon feldspar.',
    visual: {
      metallic: 0.04,
      transparency: 0.08,
      grain: 0.46,
      banding: 0.28,
      striation: 0.08,
      veining: 0.74,
      secondaryHex: '#C79B86',
      matrixHex: '#31331D',
      primaryHabit: 'raw',
      altHabits: ['nodule', 'banded', 'faceted'],
    },
  },
  {
    id: 'yellow-jasper',
    name: 'Yellow Jasper',
    tier: 'medium',
    hex: '#C49A34',
    formula: 'SiO₂ + FeO(OH)',
    mohs: '6.5–7.0',
    crystalSystem: 'Trigonal',
    luster: 'Earthy',
    transparencyLabel: 'Opaque',
    origin: 'South Africa · Brazil',
    note: 'Sun-baked ochre-mustard microcrystalline quartz warmed by iron oxides.',
    visual: {
      metallic: 0.02,
      transparency: 0.04,
      grain: 0.46,
      banding: 0.24,
      striation: 0.08,
      veining: 0.44,
      secondaryHex: '#E0C165',
      matrixHex: '#594212',
      primaryHabit: 'nodule',
      altHabits: ['raw', 'banded', 'nodule'],
    },
  },
  {
    id: 'moldavite',
    name: 'Moldavite',
    tier: 'medium',
    hex: '#5C7A3D',
    formula: 'SiO₂ + Al₂O₃',
    mohs: '5.5–6.0',
    crystalSystem: 'Amorphous',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Czech Republic',
    note: 'Sculpted bottle-olive impact glass etched with natural lechatelierite ripples.',
    visual: {
      metallic: 0.06,
      transparency: 0.68,
      grain: 0.58,
      banding: 0.2,
      striation: 0.42,
      veining: 0.52,
      secondaryHex: '#8CA868',
      matrixHex: '#283619',
      primaryHabit: 'raw',
      altHabits: ['point', 'nodule', 'raw'],
    },
  },
  {
    id: 'rhodolite',
    name: 'Rhodolite Garnet',
    tier: 'medium',
    hex: '#9C3B6E',
    formula: '(Mg,Fe)₃Al₂(SiO₄)₃',
    mohs: '7.0–7.5',
    crystalSystem: 'Cubic',
    luster: 'Vitreous',
    transparencyLabel: 'Transparent',
    origin: 'Tanzania · Sri Lanka',
    note: 'Raspberry-plum garnet bridging vivid violet-pink and classic deep wine.',
    visual: {
      metallic: 0.09,
      transparency: 0.72,
      grain: 0.14,
      banding: 0.08,
      striation: 0.1,
      veining: 0.28,
      secondaryHex: '#CE6B9F',
      matrixHex: '#42152E',
      primaryHabit: 'faceted',
      altHabits: ['nodule', 'raw', 'cluster'],
    },
  },
  {
    id: 'picture-jasper',
    name: 'Picture Jasper',
    tier: 'medium',
    hex: '#9D836A',
    formula: 'SiO₂',
    mohs: '6.5–7.0',
    crystalSystem: 'Trigonal',
    luster: 'Earthy',
    transparencyLabel: 'Opaque',
    origin: 'Oregon · Idaho',
    note: 'Warm sandstone-taupe jasper layered with desert-horizon sedimentary waves.',
    visual: {
      metallic: 0.02,
      transparency: 0.03,
      grain: 0.52,
      banding: 0.78,
      striation: 0.12,
      veining: 0.48,
      secondaryHex: '#C7B097',
      matrixHex: '#48392B',
      primaryHabit: 'banded',
      altHabits: ['banded', 'raw', 'nodule'],
    },
  },

  // ======================== DARK ========================
  {
    id: 'pyrite',
    name: 'Pyrite',
    tier: 'dark',
    hex: '#5D5B3E',
    formula: 'FeS₂',
    mohs: '6.0–6.5',
    crystalSystem: 'Cubic',
    luster: 'Metallic',
    transparencyLabel: 'Opaque',
    origin: 'Spain · Peru',
    note: 'Olive-brass iron sulfide throwing crisp specular reflections off cubic faces.',
    visual: {
      metallic: 0.9,
      transparency: 0.04,
      grain: 0.32,
      banding: 0.14,
      striation: 0.54,
      veining: 0.28,
      secondaryHex: '#B8B37F',
      matrixHex: '#1F1E13',
      primaryHabit: 'point',
      altHabits: ['raw', 'cluster', 'faceted'],
    },
  },
  {
    id: 'smoky-quartz',
    name: 'Smoky Quartz',
    tier: 'dark',
    hex: '#4E433C',
    formula: 'SiO₂',
    mohs: '7.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Scotland · Switzerland',
    note: 'Peat-brown translucent prisms tinted naturally by earthen radiation.',
    visual: {
      metallic: 0.12,
      transparency: 0.68,
      grain: 0.16,
      banding: 0.22,
      striation: 0.46,
      veining: 0.22,
      secondaryHex: '#9A887B',
      matrixHex: '#1A1512',
      primaryHabit: 'point',
      altHabits: ['columnar', 'faceted', 'cluster'],
    },
  },
  {
    id: 'lapis-lazuli',
    name: 'Lapis Lazuli',
    tier: 'dark',
    hex: '#22366B',
    formula: '(Na,Ca)₈(AlSiO₄)₆(S,SO₄,Cl)₂',
    mohs: '5.0–5.5',
    crystalSystem: 'Cubic',
    luster: 'Sub-vitreous',
    transparencyLabel: 'Opaque',
    origin: 'Afghanistan · Chile',
    note: 'Midnight lazurite matrix dusted with golden pyrite flecks and white calcite.',
    visual: {
      metallic: 0.26,
      transparency: 0.06,
      grain: 0.4,
      banding: 0.28,
      striation: 0.08,
      veining: 0.72,
      secondaryHex: '#C2A864',
      matrixHex: '#0B1329',
      primaryHabit: 'raw',
      altHabits: ['nodule', 'banded', 'faceted'],
    },
  },
  {
    id: 'moss-agate',
    name: 'Moss Agate',
    tier: 'dark',
    hex: '#2D4F40',
    formula: 'SiO₂',
    mohs: '6.5–7.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'India · Oregon',
    note: 'Pine-green chlorite filaments suspended in foggy translucent silica.',
    visual: {
      metallic: 0.06,
      transparency: 0.48,
      grain: 0.34,
      banding: 0.36,
      striation: 0.16,
      veining: 0.86,
      secondaryHex: '#7DAA91',
      matrixHex: '#0F1E18',
      primaryHabit: 'nodule',
      altHabits: ['banded', 'raw', 'faceted'],
    },
  },
  {
    id: 'bloodstone',
    name: 'Bloodstone',
    tier: 'dark',
    hex: '#2B3F3B',
    formula: 'SiO₂',
    mohs: '6.5–7.0',
    crystalSystem: 'Trigonal',
    luster: 'Waxy',
    transparencyLabel: 'Opaque',
    origin: 'India · Brazil',
    note: 'Deep forest-slate jasper flecked with sparse oxblood iron inclusions.',
    visual: {
      metallic: 0.08,
      transparency: 0.12,
      grain: 0.36,
      banding: 0.22,
      striation: 0.1,
      veining: 0.76,
      secondaryHex: '#8C3830',
      matrixHex: '#0F1917',
      primaryHabit: 'raw',
      altHabits: ['nodule', 'faceted', 'banded'],
    },
  },
  {
    id: 'bronzite',
    name: 'Bronzite',
    tier: 'dark',
    hex: '#4C3B2A',
    formula: '(Mg,Fe)₂Si₂O₆',
    mohs: '5.5',
    crystalSystem: 'Orthorhombic',
    luster: 'Submetallic',
    transparencyLabel: 'Opaque',
    origin: 'Austria · Brazil',
    note: 'Espresso enstatite brushed with warm metallic copper-bronze sheen.',
    visual: {
      metallic: 0.68,
      transparency: 0.08,
      grain: 0.28,
      banding: 0.42,
      striation: 0.66,
      veining: 0.32,
      secondaryHex: '#A6835C',
      matrixHex: '#1C140D',
      primaryHabit: 'columnar',
      altHabits: ['raw', 'nodule', 'banded'],
    },
  },
  {
    id: 'serpentine',
    name: 'Serpentine',
    tier: 'dark',
    hex: '#3F5239',
    formula: 'Mg₃Si₂O₅(OH)₄',
    mohs: '3.0–4.0',
    crystalSystem: 'Monoclinic',
    luster: 'Waxy',
    transparencyLabel: 'Translucent',
    origin: 'New Zealand · Italy',
    note: 'Lichen-green metamorphic stone veined with waxy pale chrysotile.',
    visual: {
      metallic: 0.06,
      transparency: 0.3,
      grain: 0.36,
      banding: 0.46,
      striation: 0.2,
      veining: 0.66,
      secondaryHex: '#8BA67F',
      matrixHex: '#182115',
      primaryHabit: 'banded',
      altHabits: ['nodule', 'raw', 'faceted'],
    },
  },
  {
    id: 'mahogany-obsidian',
    name: 'Mahogany Obsidian',
    tier: 'dark',
    hex: '#4D241E',
    formula: 'SiO₂ (glass)',
    mohs: '5.0–5.5',
    crystalSystem: 'Amorphous',
    luster: 'Vitreous',
    transparencyLabel: 'Opaque',
    origin: 'Oregon · Mexico',
    note: 'Volcanic glass marbled deeply with iron-oxidized chestnut and oxblood.',
    visual: {
      metallic: 0.24,
      transparency: 0.12,
      grain: 0.1,
      banding: 0.56,
      striation: 0.16,
      veining: 0.48,
      secondaryHex: '#94564B',
      matrixHex: '#1C0B08',
      primaryHabit: 'faceted',
      altHabits: ['nodule', 'raw', 'banded'],
    },
  },
  {
    id: 'sodalite',
    name: 'Sodalite',
    tier: 'dark',
    hex: '#1F2F54',
    formula: 'Na₈(Al₆Si₆O₂₄)Cl₂',
    mohs: '5.5–6.0',
    crystalSystem: 'Cubic',
    luster: 'Vitreous',
    transparencyLabel: 'Opaque',
    origin: 'Canada · Brazil',
    note: 'Denim-navy tectosilicate broken by crisp ribbons of milky white calcite.',
    visual: {
      metallic: 0.08,
      transparency: 0.1,
      grain: 0.28,
      banding: 0.34,
      striation: 0.08,
      veining: 0.78,
      secondaryHex: '#A6B8D6',
      matrixHex: '#0A1121',
      primaryHabit: 'raw',
      altHabits: ['nodule', 'banded', 'faceted'],
    },
  },
  {
    id: 'dark-amethyst',
    name: 'Dark Amethyst',
    tier: 'dark',
    hex: '#3C234B',
    formula: 'SiO₂',
    mohs: '7.0',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Artigas, Uruguay',
    note: 'Siberian-grade aubergine quartz steeped in brooding velvet plum.',
    visual: {
      metallic: 0.14,
      transparency: 0.62,
      grain: 0.14,
      banding: 0.28,
      striation: 0.42,
      veining: 0.2,
      secondaryHex: '#8E68A6',
      matrixHex: '#140B1A',
      primaryHabit: 'cluster',
      altHabits: ['point', 'faceted', 'raw'],
    },
  },
  {
    id: 'indicolite',
    name: 'Indicolite',
    tier: 'dark',
    hex: '#193B47',
    formula: 'Na(Li₁.₅Al₁.₅)Al₆(BO₃)₃Si₆O₁₈(OH)₄',
    mohs: '7.0–7.5',
    crystalSystem: 'Trigonal',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Brazil · Afghanistan',
    note: 'Abyssal petrol-teal tourmaline rods deeply scored with parallel ridges.',
    visual: {
      metallic: 0.18,
      transparency: 0.64,
      grain: 0.14,
      banding: 0.16,
      striation: 0.92,
      veining: 0.18,
      secondaryHex: '#5E93A6',
      matrixHex: '#07141A',
      primaryHabit: 'columnar',
      altHabits: ['point', 'cluster', 'raw'],
    },
  },
  {
    id: 'slate',
    name: 'Slate',
    tier: 'dark',
    hex: '#343940',
    formula: 'SiO₂·Al₂O₃',
    mohs: '3.0–4.0',
    crystalSystem: 'Foliated',
    luster: 'Earthy',
    transparencyLabel: 'Opaque',
    origin: 'Wales · Vermont',
    note: 'Architectural cool charcoal metamorphic rock split along fine matte planes.',
    visual: {
      metallic: 0.1,
      transparency: 0.02,
      grain: 0.42,
      banding: 0.48,
      striation: 0.36,
      veining: 0.32,
      secondaryHex: '#7A8390',
      matrixHex: '#121417',
      primaryHabit: 'banded',
      altHabits: ['raw', 'faceted', 'nodule'],
    },
  },
  {
    id: 'pietersite',
    name: 'Pietersite',
    tier: 'dark',
    hex: '#4B3424',
    formula: 'SiO₂',
    mohs: '6.5–7.0',
    crystalSystem: 'Trigonal',
    luster: 'Silky',
    transparencyLabel: 'Opaque',
    origin: 'Namibia · China',
    note: 'Brecciated storm-quartz swirling dark umber bronze with midnight blue silk.',
    visual: {
      metallic: 0.38,
      transparency: 0.08,
      grain: 0.28,
      banding: 0.78,
      striation: 0.44,
      veining: 0.76,
      secondaryHex: '#9E7858',
      matrixHex: '#1A110B',
      primaryHabit: 'banded',
      altHabits: ['raw', 'nodule', 'faceted'],
    },
  },
  {
    id: 'burgundy-garnet',
    name: 'Pyrope Garnet',
    tier: 'dark',
    hex: '#4F1824',
    formula: 'Mg₃Al₂(SiO₄)₃',
    mohs: '7.0–7.5',
    crystalSystem: 'Cubic',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Bohemia · Arizona',
    note: 'Deep claret-oxblood isometric crystals gleaming with low-lit ruby depth.',
    visual: {
      metallic: 0.22,
      transparency: 0.56,
      grain: 0.14,
      banding: 0.06,
      striation: 0.1,
      veining: 0.18,
      secondaryHex: '#A64E61',
      matrixHex: '#1C060B',
      primaryHabit: 'faceted',
      altHabits: ['nodule', 'raw', 'cluster'],
    },
  },
  {
    id: 'kambaba-jasper',
    name: 'Kambaba Jasper',
    tier: 'dark',
    hex: '#2D4230',
    formula: 'SiO₂ + fossilized stromatolite',
    mohs: '6.5–7.0',
    crystalSystem: 'Trigonal',
    luster: 'Waxy',
    transparencyLabel: 'Opaque',
    origin: 'Madagascar',
    note: 'Moody mossy forest-green stone swirled with ancient dark orbicular rings.',
    visual: {
      metallic: 0.02,
      transparency: 0.03,
      grain: 0.48,
      banding: 0.62,
      striation: 0.1,
      veining: 0.54,
      secondaryHex: '#5D7B5F',
      matrixHex: '#101A12',
      primaryHabit: 'nodule',
      altHabits: ['raw', 'banded', 'nodule'],
    },
  },
  {
    id: 'plum-fluorite',
    name: 'Plum Fluorite',
    tier: 'dark',
    hex: '#4C2647',
    formula: 'CaF₂',
    mohs: '4.0',
    crystalSystem: 'Cubic',
    luster: 'Vitreous',
    transparencyLabel: 'Translucent',
    origin: 'Illinois · China',
    note: 'Velvety aubergine-mulberry cubic fluorite glowing faintly plum at the edges.',
    visual: {
      metallic: 0.05,
      transparency: 0.48,
      grain: 0.14,
      banding: 0.46,
      striation: 0.16,
      veining: 0.28,
      secondaryHex: '#844A7D',
      matrixHex: '#1D0C1B',
      primaryHabit: 'faceted',
      altHabits: ['faceted', 'cluster', 'raw'],
    },
  },
  {
    id: 'hawks-eye',
    name: "Hawk's Eye",
    tier: 'dark',
    hex: '#283B45',
    formula: 'SiO₂ + crocidolite',
    mohs: '6.5–7.0',
    crystalSystem: 'Trigonal',
    luster: 'Silky',
    transparencyLabel: 'Opaque',
    origin: 'South Africa',
    note: 'Deep stormy slate-teal quartz rippling with cool blue-grey chatoyant silk.',
    visual: {
      metallic: 0.22,
      transparency: 0.04,
      grain: 0.2,
      banding: 0.72,
      striation: 0.86,
      veining: 0.22,
      secondaryHex: '#567887',
      matrixHex: '#0D151A',
      primaryHabit: 'banded',
      altHabits: ['banded', 'columnar', 'raw'],
    },
  },

  // ======================== BLACK ========================
  {
    id: 'hematite',
    name: 'Hematite',
    tier: 'black',
    hex: '#141518',
    formula: 'Fe₂O₃',
    mohs: '5.5–6.5',
    crystalSystem: 'Trigonal',
    luster: 'Metallic',
    transparencyLabel: 'Opaque',
    origin: 'Brazil · England',
    note: 'Mirror-dark iron oxide carrying cool graphite-silver specular flashes.',
    visual: {
      metallic: 0.92,
      transparency: 0.02,
      grain: 0.22,
      banding: 0.16,
      striation: 0.48,
      veining: 0.18,
      secondaryHex: '#6F7785',
      matrixHex: '#050608',
      primaryHabit: 'columnar',
      altHabits: ['raw', 'nodule', 'faceted'],
    },
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    tier: 'black',
    hex: '#111214',
    formula: 'SiO₂ (glass)',
    mohs: '5.0–5.5',
    crystalSystem: 'Amorphous',
    luster: 'Vitreous',
    transparencyLabel: 'Opaque',
    origin: 'Iceland · Mexico',
    note: 'Volcanic natural glass cleaved into razor-smooth conchoidal ripples.',
    visual: {
      metallic: 0.38,
      transparency: 0.14,
      grain: 0.06,
      banding: 0.28,
      striation: 0.2,
      veining: 0.16,
      secondaryHex: '#59616E',
      matrixHex: '#030304',
      primaryHabit: 'faceted',
      altHabits: ['raw', 'point', 'nodule'],
    },
  },
  {
    id: 'black-tourmaline',
    name: 'Black Tourmaline',
    tier: 'black',
    hex: '#161412',
    formula: 'NaFe²⁺₃Al₆(BO₃)₃Si₆O₁₈(OH)₄',
    mohs: '7.0–7.5',
    crystalSystem: 'Trigonal',
    luster: 'Resinous',
    transparencyLabel: 'Opaque',
    origin: 'Brazil · Namibia',
    note: 'Schorl prisms carved with deep, sharp parallel lengthwise ridges.',
    visual: {
      metallic: 0.34,
      transparency: 0.02,
      grain: 0.32,
      banding: 0.08,
      striation: 0.96,
      veining: 0.16,
      secondaryHex: '#544F4B',
      matrixHex: '#060504',
      primaryHabit: 'columnar',
      altHabits: ['raw', 'cluster', 'point'],
    },
  },
  {
    id: 'onyx',
    name: 'Black Onyx',
    tier: 'black',
    hex: '#18181A',
    formula: 'SiO₂',
    mohs: '6.5–7.0',
    crystalSystem: 'Trigonal',
    luster: 'Waxy',
    transparencyLabel: 'Opaque',
    origin: 'Brazil · Yemen',
    note: 'Velvet-black banded chalcedony etched with whisper-fine ash lines.',
    visual: {
      metallic: 0.14,
      transparency: 0.08,
      grain: 0.14,
      banding: 0.62,
      striation: 0.12,
      veining: 0.22,
      secondaryHex: '#63636A',
      matrixHex: '#060607',
      primaryHabit: 'banded',
      altHabits: ['nodule', 'faceted', 'raw'],
    },
  },
  {
    id: 'shungite',
    name: 'Shungite',
    tier: 'black',
    hex: '#17191C',
    formula: 'C (fullerenes)',
    mohs: '3.5–4.0',
    crystalSystem: 'Amorphous',
    luster: 'Submetallic',
    transparencyLabel: 'Opaque',
    origin: 'Karelia, Russia',
    note: 'Ancient carbon mineral with a brooding matte-graphite sheen.',
    visual: {
      metallic: 0.54,
      transparency: 0.02,
      grain: 0.46,
      banding: 0.12,
      striation: 0.14,
      veining: 0.38,
      secondaryHex: '#5D6570',
      matrixHex: '#07080A',
      primaryHabit: 'raw',
      altHabits: ['nodule', 'faceted', 'columnar'],
    },
  },
  {
    id: 'jet',
    name: 'Jet',
    tier: 'black',
    hex: '#1B191B',
    formula: 'C (lignite)',
    mohs: '2.5–4.0',
    crystalSystem: 'Amorphous',
    luster: 'Resinous',
    transparencyLabel: 'Opaque',
    origin: 'Whitby, England',
    note: 'Warm fossilized wood polishes to a featherlight satin-velvet black.',
    visual: {
      metallic: 0.22,
      transparency: 0.04,
      grain: 0.22,
      banding: 0.34,
      striation: 0.42,
      veining: 0.2,
      secondaryHex: '#5C545B',
      matrixHex: '#070607',
      primaryHabit: 'nodule',
      altHabits: ['columnar', 'raw', 'faceted'],
    },
  },
  {
    id: 'snowflake-obsidian',
    name: 'Snowflake Obsidian',
    tier: 'black',
    hex: '#1C1E22',
    formula: 'SiO₂ (glass)',
    mohs: '5.0–5.5',
    crystalSystem: 'Amorphous',
    luster: 'Vitreous',
    transparencyLabel: 'Opaque',
    origin: 'Utah · Mexico',
    note: 'Satin black volcanic glass dotted with pale grey cristobalite inclusions.',
    visual: {
      metallic: 0.28,
      transparency: 0.08,
      grain: 0.24,
      banding: 0.14,
      striation: 0.08,
      veining: 0.72,
      secondaryHex: '#B5BAC2',
      matrixHex: '#08090A',
      primaryHabit: 'nodule',
      altHabits: ['raw', 'faceted', 'banded'],
    },
  },
  {
    id: 'black-spinel',
    name: 'Black Spinel',
    tier: 'black',
    hex: '#0E131D',
    formula: 'MgAl₂O₄',
    mohs: '8.0',
    crystalSystem: 'Cubic',
    luster: 'Vitreous',
    transparencyLabel: 'Opaque',
    origin: 'Thailand · Myanmar',
    note: 'Crisp mirror-sharp octahedral pitch black with diamond-like surface polish.',
    visual: {
      metallic: 0.56,
      transparency: 0.06,
      grain: 0.06,
      banding: 0.06,
      striation: 0.1,
      veining: 0.08,
      secondaryHex: '#636B78',
      matrixHex: '#030304',
      primaryHabit: 'faceted',
      altHabits: ['cluster', 'raw', 'point'],
    },
  },
  {
    id: 'nuummite',
    name: 'Nuummite',
    tier: 'black',
    hex: '#141C14',
    formula: '(Mg,Fe)₇Si₈O₂₂(OH)₂',
    mohs: '5.5–6.0',
    crystalSystem: 'Orthorhombic',
    luster: 'Submetallic',
    transparencyLabel: 'Opaque',
    origin: 'Nuuk, Greenland',
    note: 'Ancient charcoal amphibole flickering softly with mossy olive-gold iridescence.',
    visual: {
      metallic: 0.46,
      transparency: 0.02,
      grain: 0.36,
      banding: 0.28,
      striation: 0.44,
      veining: 0.32,
      secondaryHex: '#6B6E5C',
      matrixHex: '#060706',
      primaryHabit: 'columnar',
      altHabits: ['raw', 'nodule', 'faceted'],
    },
  },
  {
    id: 'basalt',
    name: 'Basalt',
    tier: 'black',
    hex: '#1D2024',
    formula: 'Fe,Mg-SiO₂',
    mohs: '6.0',
    crystalSystem: 'Microcrystalline',
    luster: 'Earthy',
    transparencyLabel: 'Opaque',
    origin: 'Iceland · Oregon',
    note: 'Dense fine-grained volcanic charcoal worn smooth by cold northern surf.',
    visual: {
      metallic: 0.12,
      transparency: 0.01,
      grain: 0.52,
      banding: 0.12,
      striation: 0.22,
      veining: 0.26,
      secondaryHex: '#596069',
      matrixHex: '#08090B',
      primaryHabit: 'nodule',
      altHabits: ['raw', 'columnar', 'banded'],
    },
  },
  {
    id: 'melanite',
    name: 'Melanite',
    tier: 'black',
    hex: '#211216',
    formula: 'Ca₃Fe₂(SiO₄)₃',
    mohs: '6.5–7.0',
    crystalSystem: 'Cubic',
    luster: 'Submetallic',
    transparencyLabel: 'Opaque',
    origin: 'Mali · Russia',
    note: 'Titanium-rich black garnet with a whisper of warm oxblood depth.',
    visual: {
      metallic: 0.28,
      transparency: 0.02,
      grain: 0.16,
      banding: 0.06,
      striation: 0.1,
      veining: 0.22,
      secondaryHex: '#4F373B',
      matrixHex: '#090607',
      primaryHabit: 'faceted',
      altHabits: ['raw', 'cluster', 'point'],
    },
  },
  {
    id: 'black-jade',
    name: 'Black Jade',
    tier: 'black',
    hex: '#0E1F1A',
    formula: 'Ca₂(Mg,Fe)₅Si₈O₂₂(OH)₂',
    mohs: '6.0–6.5',
    crystalSystem: 'Monoclinic',
    luster: 'Waxy',
    transparencyLabel: 'Opaque',
    origin: 'Wyoming · Australia',
    note: 'Dense velvety nephrite leaning softly toward deep nocturnal pine-teal.',
    visual: {
      metallic: 0.08,
      transparency: 0.03,
      grain: 0.22,
      banding: 0.12,
      striation: 0.08,
      veining: 0.26,
      secondaryHex: '#3B4F49',
      matrixHex: '#050807',
      primaryHabit: 'nodule',
      altHabits: ['raw', 'banded', 'nodule'],
    },
  },
  {
    id: 'graphite',
    name: 'Graphite',
    tier: 'black',
    hex: '#1D1D1B',
    formula: 'C',
    mohs: '1.0–2.0',
    crystalSystem: 'Hexagonal',
    luster: 'Submetallic',
    transparencyLabel: 'Opaque',
    origin: 'Sri Lanka · Madagascar',
    note: 'Soft silvery-pewter carbon with a quiet warm pencil-lead sheen.',
    visual: {
      metallic: 0.56,
      transparency: 0.01,
      grain: 0.42,
      banding: 0.1,
      striation: 0.28,
      veining: 0.18,
      secondaryHex: '#5C5C56',
      matrixHex: '#080807',
      primaryHabit: 'banded',
      altHabits: ['raw', 'nodule', 'columnar'],
    },
  },
  {
    id: 'hypersthene',
    name: 'Hypersthene',
    tier: 'black',
    hex: '#22160E',
    formula: '(Mg,Fe)SiO₃',
    mohs: '5.5–6.0',
    crystalSystem: 'Orthorhombic',
    luster: 'Submetallic',
    transparencyLabel: 'Opaque',
    origin: 'Canada · Norway',
    note: 'Espresso-black pyroxene catching subtle warm bronze-copper flashes.',
    visual: {
      metallic: 0.34,
      transparency: 0.02,
      grain: 0.26,
      banding: 0.38,
      striation: 0.62,
      veining: 0.22,
      secondaryHex: '#634E3C',
      matrixHex: '#080605',
      primaryHabit: 'columnar',
      altHabits: ['raw', 'banded', 'nodule'],
    },
  },
];

export const GEMSTONE_MAP: Record<string, Gemstone> = Object.fromEntries(
  GEMSTONES.map((gem) => [gem.id, gem])
);

export const DEFAULT_PALETTE_SLOTS: PaletteSlot[] = [
  { slotId: 'slot-white', tier: 'white', label: 'White', gemId: 'snow-quartz', locked: false },
  { slotId: 'slot-light', tier: 'light', label: 'Light', gemId: 'angelite', locked: false },
  { slotId: 'slot-bright', tier: 'bright', label: 'Bright', gemId: 'malachite', locked: false },
  { slotId: 'slot-medium', tier: 'medium', label: 'Medium', gemId: 'carnelian', locked: false },
  { slotId: 'slot-dark', tier: 'dark', label: 'Dark', gemId: 'pyrite', locked: false },
  { slotId: 'slot-black', tier: 'black', label: 'Black', gemId: 'hematite', locked: false },
];

function makeSixTierSlots(
  white: string,
  light: string,
  bright: string,
  medium: string,
  dark: string,
  black: string
): PaletteSlot[] {
  return [
    { slotId: 'slot-white', tier: 'white', label: 'White', gemId: white, locked: false },
    { slotId: 'slot-light', tier: 'light', label: 'Light', gemId: light, locked: false },
    { slotId: 'slot-bright', tier: 'bright', label: 'Bright', gemId: bright, locked: false },
    { slotId: 'slot-medium', tier: 'medium', label: 'Medium', gemId: medium, locked: false },
    { slotId: 'slot-dark', tier: 'dark', label: 'Dark', gemId: dark, locked: false },
    { slotId: 'slot-black', tier: 'black', label: 'Black', gemId: black, locked: false },
  ];
}

export const EXAMPLE_PALETTES: SavedPalette[] = [
  {
    id: 'example-moss-boss',
    name: 'Moss Boss',
    texture: 'rough',
    createdAt: 0,
    slots: makeSixTierSlots('apophyllite', 'prehnite', 'peridot', 'unakite', 'moss-agate', 'nuummite'),
  },
  {
    id: 'example-pixie-dust',
    name: 'Pixie Dust',
    texture: 'polished',
    createdAt: 0,
    slots: makeSixTierSlots('petalite', 'kunzite', 'rubellite', 'charoite', 'dark-amethyst', 'jet'),
  },
  {
    id: 'example-aqua-splash',
    name: 'Aqua Splash',
    texture: 'polished',
    createdAt: 0,
    slots: makeSixTierSlots('selenite', 'larimar', 'turquoise', 'amazonite', 'indicolite', 'shungite'),
  },
  {
    id: 'example-ancient-abode',
    name: 'Ancient Abode',
    texture: 'rough',
    createdAt: 0,
    slots: makeSixTierSlots('alabaster', 'peach-moonstone', 'spessartine', 'sunstone', 'bronzite', 'black-tourmaline'),
  },
  {
    id: 'example-space-captain',
    name: 'Space Captain',
    texture: 'polished',
    createdAt: 0,
    slots: makeSixTierSlots('moonstone', 'celestine', 'tanzanite', 'iolite', 'sodalite', 'black-spinel'),
  },
  {
    id: 'example-chocolate-teapot',
    name: 'Chocolate Teapot',
    texture: 'polished',
    createdAt: 0,
    slots: makeSixTierSlots('freshwater-pearl', 'citrine-mist', 'citrine', 'tigers-eye', 'smoky-quartz', 'black-tourmaline'),
  },
];

export const EXTRA_TIER_SEQUENCE: TierKey[] = ['bright', 'medium', 'light'];

export function getGemById(id: string): Gemstone {
  return GEMSTONE_MAP[id] ?? GEMSTONES[0];
}

export function getGemsByTier(tier: TierKey): Gemstone[] {
  return GEMSTONES.filter((g) => g.tier === tier);
}

// ---------- Color math helpers ----------

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function mixHex(hexA: string, hexB: string, t: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return rgbToHex(
    a.r + (b.r - a.r) * t,
    a.g + (b.g - a.g) * t,
    a.b + (b.b - a.b) * t
  );
}

export function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = getRelativeLuminance(hexA);
  const l2 = getRelativeLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const { r: r0, g: g0, b: b0 } = hexToRgb(hex);
  const r = r0 / 255;
  const g = g0 / 255;
  const b = b0 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hexToOklch(hex: string): { l: number; c: number; h: number } {
  const { r: r0, g: g0, b: b0 } = hexToRgb(hex);
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const r = lin(r0);
  const g = lin(g0);
  const b = lin(b0);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const C = Math.sqrt(A * A + B * B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;

  return {
    l: Number(L.toFixed(3)),
    c: Number(C.toFixed(3)),
    h: Math.round(H),
  };
}

function oklchToLinearRgb(
  L: number,
  C: number,
  H: number
): { r: number; g: number; b: number } {
  const rad = (H * Math.PI) / 180;
  const A = C * Math.cos(rad);
  const B = C * Math.sin(rad);

  const l_ = L + 0.3963377774 * A + 0.2158037573 * B;
  const m_ = L - 0.1055613458 * A - 0.0638541728 * B;
  const s_ = L - 0.0894841775 * A - 1.291485548 * B;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return {
    r: +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  };
}

function inSrgbGamut(rgb: { r: number; g: number; b: number }): boolean {
  const eps = -0.0005;
  const max = 1.0005;
  return (
    rgb.r >= eps &&
    rgb.r <= max &&
    rgb.g >= eps &&
    rgb.g <= max &&
    rgb.b >= eps &&
    rgb.b <= max
  );
}

export function oklchToHex(L: number, C: number, H: number): string {
  const clampedL = Math.max(0, Math.min(1, L));
  let c = Math.max(0, C);
  let rgb = oklchToLinearRgb(clampedL, c, H);

  // Preserve hue cleanly by binary-searching the highest in-gamut chroma
  if (!inSrgbGamut(rgb)) {
    let lo = 0;
    let hi = c;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) * 0.5;
      const test = oklchToLinearRgb(clampedL, mid, H);
      if (inSrgbGamut(test)) {
        lo = mid;
        rgb = test;
      } else {
        hi = mid;
      }
    }
    rgb = oklchToLinearRgb(clampedL, lo, H);
  }

  const toSrgb = (v: number) => {
    const x = Math.max(0, Math.min(1, v));
    return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
  };
  return rgbToHex(toSrgb(rgb.r) * 255, toSrgb(rgb.g) * 255, toSrgb(rgb.b) * 255);
}

export const RAMP_STEPS = [
  '50',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
  '950',
] as const;

export type RampStepKey = (typeof RAMP_STEPS)[number];

export interface ColorRampStop {
  step: RampStepKey;
  hex: string;
  isBase: boolean;
}

const RAMP_TARGET_LIGHTNESS: Record<RampStepKey, number> = {
  '50': 0.965,
  '100': 0.925,
  '200': 0.855,
  '300': 0.77,
  '400': 0.675,
  '500': 0.58,
  '600': 0.49,
  '700': 0.4,
  '800': 0.315,
  '900': 0.24,
  '950': 0.165,
};

// Generates an 11-step perceptually uniform OKLCH ramp (50..950) anchored
// verbatim on the gemstone's exact hex at its closest lightness step.
export function generateColorRamp(hex: string): ColorRampStop[] {
  const base = hexToOklch(hex);
  const normalizedHex = hex.toUpperCase();

  let anchorIdx = 0;
  let minDist = Infinity;
  RAMP_STEPS.forEach((step, idx) => {
    const d = Math.abs(RAMP_TARGET_LIGHTNESS[step] - base.l);
    if (d < minDist) {
      minDist = d;
      anchorIdx = idx;
    }
  });

  // Keep truly neutral stones calm and neutral. For tinted dark/black and muted stones,
  // sRGB compresses OKLCH chroma at low lightness, so lift midtone chroma proportionally
  // to match the mineral illustration's visible undertone and vibrancy.
  const isNeutral = base.c < 0.006;
  const darkLift = base.l < 0.38 ? 1 + (0.38 - base.l) * 6.5 : 1;
  const lightLift = base.l > 0.78 ? 1 + (base.l - 0.78) * 3.0 : 1;
  const rawPeak = isNeutral
    ? base.c
    : Math.min(0.22, Math.max(base.c, base.c * Math.max(darkLift, lightLift, 1.15)));
  const peakChroma = isNeutral
    ? base.c
    : base.l < 0.35 && base.c < 0.04
      ? Math.min(0.062, rawPeak)
      : rawPeak;

  return RAMP_STEPS.map((step, idx) => {
    if (idx === anchorIdx) {
      return { step, hex: normalizedHex, isBase: true };
    }

    const t = idx / (RAMP_STEPS.length - 1); // 0 (light) .. 1 (dark)
    const targetL = RAMP_TARGET_LIGHTNESS[step];

    // Smooth perceptual bell: vivid midtones, soft tints & rich deep shades
    // (never collapsing tinted stones down to flat grey)
    const bell = Math.pow(Math.sin(Math.PI * (0.1 + t * 0.8)), 0.75);
    const chroma = isNeutral
      ? base.c * (0.55 + 0.45 * bell)
      : idx < anchorIdx
        ? Math.max(peakChroma * 0.24, peakChroma * bell * (0.85 + 0.15 * t))
        : Math.max(peakChroma * 0.42, peakChroma * bell);

    // Light steps move smoothly down/up from actual anchor lightness so monotonic order holds
    let L = targetL;
    if (idx < anchorIdx) {
      const span = anchorIdx;
      const frac = span > 0 ? idx / span : 0;
      const topL = Math.max(RAMP_TARGET_LIGHTNESS['50'], Math.min(0.985, base.l + 0.03 * span));
      const linearL = topL + (base.l - topL) * frac;
      L = targetL * 0.55 + linearL * 0.45;
      // Guarantee strictly lighter than base
      L = Math.max(L, base.l + 0.018 * (anchorIdx - idx));
      L = Math.min(0.985, L);
    } else {
      const span = RAMP_STEPS.length - 1 - anchorIdx;
      const frac = span > 0 ? (idx - anchorIdx) / span : 1;
      const botL = Math.min(RAMP_TARGET_LIGHTNESS['950'], Math.max(0.08, base.l - 0.04 * span));
      const linearL = base.l + (botL - base.l) * frac;
      L = targetL * 0.55 + linearL * 0.45;
      // Guarantee strictly darker than base
      L = Math.min(L, base.l - 0.018 * (idx - anchorIdx));
      L = Math.max(0.075, L);
    }

    return {
      step,
      hex: oklchToHex(L, chroma, base.h),
      isBase: false,
    };
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// ---------- Shuffle helpers ----------

export function shuffleSlots(slots: PaletteSlot[]): PaletteSlot[] {
  const usedIds = new Set<string>();
  slots.forEach((slot) => {
    if (slot.locked) usedIds.add(slot.gemId);
  });

  return slots.map((slot) => {
    if (slot.locked) return slot;
    const pool = getGemsByTier(slot.tier).filter((g) => !usedIds.has(g.id));
    const withoutCurrent = pool.filter((g) => g.id !== slot.gemId);
    const candidates =
      withoutCurrent.length > 0
        ? withoutCurrent
        : pool.length > 0
        ? pool
        : getGemsByTier(slot.tier);
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    usedIds.add(pick.id);
    return { ...slot, gemId: pick.id };
  });
}

// ---------- Token Exporters ----------

export type ExportFormat = 'css' | 'tailwind' | 'json' | 'scss' | 'svg';
export type NamingScheme = 'semantic' | 'mineral' | 'numeric';

const NUMERIC_SCALE = ['50', '100', '200', '400', '600', '800', '900', '950', '975'];

function getTokenName(
  slot: PaletteSlot,
  index: number,
  scheme: NamingScheme,
  duplicates: Map<string, number>
): string {
  const gem = getGemById(slot.gemId);
  if (scheme === 'mineral') return slugify(gem.name);
  if (scheme === 'numeric') return NUMERIC_SCALE[index] ?? `${(index + 1) * 100}`;
  const base = slugify(slot.label);
  const count = duplicates.get(base) ?? 0;
  duplicates.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

export function generateExport(
  slots: PaletteSlot[],
  format: ExportFormat,
  scheme: NamingScheme,
  texture: TextureMode,
  includeRamp = false
): string {
  const dupes = new Map<string, number>();
  const entries = slots.map((slot, i) => {
    const gem = getGemById(slot.gemId);
    const token = getTokenName(slot, i, scheme, dupes);
    const ramp = includeRamp ? generateColorRamp(gem.hex) : null;
    const baseStop = ramp?.find((s) => s.isBase) ?? null;
    return { slot, gem, token, ramp, baseStop };
  });

  if (format === 'css') {
    if (includeRamp) {
      const blocks = entries.map(({ token, gem, ramp, baseStop }) => {
        const stepLines = (ramp ?? []).map(
          (stop) =>
            `  --color-${token}-${stop.step}: ${stop.hex};${stop.isBase ? ' /* base */' : ''}`
        );
        const alias = baseStop
          ? `\n  --color-${token}: var(--color-${token}-${baseStop.step});`
          : '';
        return `  /* ${gem.name} · ${gem.formula} */\n${stepLines.join('\n')}${alias}`;
      });
      return `:root {\n  /* DROOZY Gemstone Palette · Finish: ${texture} · 11-step OKLCH ramps */\n${blocks.join('\n\n')}\n}`;
    }
    const lines = entries.map(
      ({ token, gem }) =>
        `  --color-${token}: ${gem.hex}; /* ${gem.name} · ${gem.formula} */`
    );
    return `:root {\n  /* DROOZY Gemstone Palette · Finish: ${texture} */\n${lines.join('\n')}\n}`;
  }

  if (format === 'tailwind') {
    if (includeRamp) {
      const blocks = entries.map(({ token, gem, ramp }) => {
        const stepLines = (ramp ?? []).map(
          (stop) =>
            `  --color-gem-${token}-${stop.step}: ${stop.hex};${stop.isBase ? ' /* base */' : ''}`
        );
        return `  /* ${gem.name} */\n${stepLines.join('\n')}`;
      });
      return `@import "tailwindcss";\n\n@theme {\n  /* DROOZY Gemstone Palette · Finish: ${texture} · 11-step OKLCH ramps */\n${blocks.join('\n\n')}\n}`;
    }
    const lines = entries.map(
      ({ token, gem }) => `  --color-gem-${token}: ${gem.hex}; /* ${gem.name} */`
    );
    return `@import "tailwindcss";\n\n@theme {\n  /* DROOZY Gemstone Palette · Finish: ${texture} */\n${lines.join('\n')}\n}`;
  }

  if (format === 'scss') {
    if (includeRamp) {
      const varBlocks = entries.map(({ token, gem, ramp }) => {
        const stepLines = (ramp ?? []).map(
          (stop) =>
            `$gem-${token}-${stop.step}: ${stop.hex};${stop.isBase ? ' // base' : ''}`
        );
        return `// ${gem.name} (${gem.tier})\n${stepLines.join('\n')}`;
      });
      const mapBlocks = entries.map(({ token, ramp }) => {
        const stepLines = (ramp ?? []).map(
          (stop) => `    ${stop.step}: ${stop.hex},`
        );
        return `  '${token}': (\n${stepLines.join('\n')}\n  ),`;
      });
      return `// DROOZY Gemstone Palette · Finish: ${texture} · 11-step OKLCH ramps\n${varBlocks.join('\n\n')}\n\n$gem-palette: (\n${mapBlocks.join('\n')}\n);`;
    }
    const lines = entries.map(
      ({ token, gem }) => `$gem-${token}: ${gem.hex}; // ${gem.name} (${gem.tier})`
    );
    const mapLines = entries.map(
      ({ token, gem }) => `  '${token}': ${gem.hex},`
    );
    return `// DROOZY Gemstone Palette · Finish: ${texture}\n${lines.join('\n')}\n\n$gem-palette: (\n${mapLines.join('\n')}\n);`;
  }

  if (format === 'json') {
    const colorMap: Record<string, unknown> = {};
    const tokens: Record<string, unknown> = {
      $description: includeRamp
        ? `DROOZY Gemstone Palette (${texture} finish, 11-step OKLCH ramps)`
        : `DROOZY Gemstone Palette (${texture} finish)`,
      color: colorMap,
    };
    entries.forEach(({ token, gem, slot, ramp, baseStop }) => {
      const oklch = hexToOklch(gem.hex);
      const { r, g, b } = hexToRgb(gem.hex);
      const extensions = {
        'droozy.mineral': {
          name: gem.name,
          tier: slot.tier,
          formula: gem.formula,
          mohs: gem.mohs,
          luster: gem.luster,
          finish: texture,
          rgb: `rgb(${r}, ${g}, ${b})`,
          oklch: `oklch(${oklch.l} ${oklch.c} ${oklch.h})`,
          ...(baseStop ? { baseStep: baseStop.step, baseHex: baseStop.hex } : {}),
        },
      };

      if (includeRamp && ramp) {
        const group: Record<string, unknown> = {
          $description: `${gem.name} (${slot.label} tier) — ${gem.formula}, Mohs ${gem.mohs}, ${gem.luster} luster`,
          $extensions: extensions,
        };
        ramp.forEach((stop) => {
          group[stop.step] = {
            $type: 'color',
            $value: stop.hex,
            ...(stop.isBase ? { $description: `${gem.name} base swatch` } : {}),
          };
        });
        colorMap[token] = group;
      } else {
        colorMap[token] = {
          $type: 'color',
          $value: gem.hex,
          $description: `${gem.name} (${slot.label} tier) — ${gem.formula}, Mohs ${gem.mohs}, ${gem.luster} luster`,
          $extensions: extensions,
        };
      }
    });
    return JSON.stringify(tokens, null, 2);
  }

  const escapeXml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

  // SVG Swatch card
  const width = 960;
  if (includeRamp) {
    const labelW = 190;
    const padX = 48;
    const gridW = width - padX * 2 - labelW;
    const stepW = gridW / RAMP_STEPS.length;
    const rowH = 54;
    const headerH = 104;
    const height = headerH + entries.length * rowH + 36;

    const stepHeaders = RAMP_STEPS.map((step, j) => {
      const x = padX + labelW + j * stepW + stepW * 0.5;
      return `  <text x="${x.toFixed(1)}" y="${headerH - 12}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" fill="#737373">${step}</text>`;
    }).join('\n');

    const rows = entries
      .map(({ token, gem, slot, ramp }, i) => {
        const y = headerH + i * rowH;
        const cells = (ramp ?? [])
          .map((stop, j) => {
            const x = padX + labelW + j * stepW;
            const stroke = getRelativeLuminance(stop.hex) > 0.9 ? '#E4E4E7' : 'none';
            const dotColor = getRelativeLuminance(stop.hex) > 0.45 ? '#171717' : '#FFFFFF';
            const dot = stop.isBase
              ? `<circle cx="${(x + stepW * 0.5).toFixed(1)}" cy="${(y + 20).toFixed(1)}" r="3.5" fill="${dotColor}" />`
              : '';
            return `    <rect x="${(x + 1.5).toFixed(1)}" y="${y}" width="${(stepW - 3).toFixed(1)}" height="40" rx="6" fill="${stop.hex}" stroke="${stroke}" stroke-width="1" />${dot}`;
          })
          .join('\n');
        return `  <g>
    <text x="${padX}" y="${y + 18}" font-family="system-ui, sans-serif" font-size="12" font-weight="600" fill="#171717">${escapeXml(gem.name)}</text>
    <text x="${padX}" y="${y + 34}" font-family="ui-monospace, monospace" font-size="10" fill="#737373">${gem.hex} · ${escapeXml(slot.label)} · ${escapeXml(token)}</text>
${cells}
  </g>`;
      })
      .join('\n');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <rect width="${width}" height="${height}" fill="#FFFFFF" />
  <text x="${padX}" y="52" font-family="system-ui, sans-serif" font-size="22" font-weight="800" letter-spacing="0.02em" fill="#0A0A0A">DROOZY</text>
  <text x="${width - padX}" y="50" text-anchor="end" font-family="system-ui, sans-serif" font-size="12" fill="#737373">${texture === 'polished' ? 'Smooth finish' : 'Rough finish'} · ${entries.length} specimens · 11-step ramps</text>
${stepHeaders}
${rows}
</svg>`;
  }

  const height = 360;
  const colW = (width - 96) / entries.length;
  const swatches = entries
    .map(({ token, gem, slot }, i) => {
      const x = 48 + i * colW;
      const stroke = getRelativeLuminance(gem.hex) > 0.85 ? '#D4D4D8' : 'none';
      return `  <g transform="translate(${x.toFixed(1)}, 96)">
    <rect width="${(colW - 16).toFixed(1)}" height="168" rx="14" fill="${gem.hex}" stroke="${stroke}" stroke-width="1" />
    <text x="0" y="196" font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="#171717">${escapeXml(gem.name)}</text>
    <text x="0" y="214" font-family="ui-monospace, monospace" font-size="11" fill="#525252">${gem.hex}</text>
    <text x="0" y="230" font-family="system-ui, sans-serif" font-size="10" fill="#737373">${escapeXml(slot.label)} · ${escapeXml(token)}</text>
  </g>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <rect width="${width}" height="${height}" fill="#FFFFFF" />
  <text x="48" y="56" font-family="system-ui, sans-serif" font-size="22" font-weight="800" letter-spacing="0.02em" fill="#0A0A0A">DROOZY</text>
  <text x="${width - 48}" y="54" text-anchor="end" font-family="system-ui, sans-serif" font-size="12" fill="#737373">${texture === 'polished' ? 'Smooth finish' : 'Rough finish'} · ${entries.length} specimens</text>
${swatches}
</svg>`;
}

// Mineral-specific colour associations for boundary hues & classic trade names
const COLOUR_KEYWORD_OVERRIDES: Record<string, string[]> = {
  ruby: ['red', 'crimson', 'ruby', 'magenta'],
  carnelian: ['red', 'orange', 'terracotta', 'rust'],
  'red-jasper': ['red', 'terracotta', 'rust', 'brown'],
  garnet: ['red', 'burgundy', 'maroon', 'wine', 'crimson'],
  'burgundy-garnet': ['red', 'burgundy', 'maroon', 'wine', 'crimson'],
  'mahogany-obsidian': ['red', 'brown', 'mahogany', 'rust', 'chestnut'],
  spessartine: ['orange', 'red', 'rust', 'vermilion'],
  'fire-opal': ['orange', 'red', 'coral'],
  rhodochrosite: ['pink', 'red', 'rose', 'coral'],
  rhodonite: ['pink', 'rose', 'red', 'mauve'],
  rubellite: ['pink', 'magenta', 'red', 'berry', 'fuchsia'],
  'rose-quartz': ['pink', 'rose', 'blush'],
  'pink-opal': ['pink', 'rose', 'blush'],
  morganite: ['pink', 'peach', 'coral', 'rose'],
  'peach-moonstone': ['peach', 'orange', 'pink', 'cream', 'apricot'],
  sunstone: ['orange', 'copper', 'peach', 'terracotta'],
  amber: ['orange', 'amber', 'brown', 'gold', 'honey'],
  'tigers-eye': ['brown', 'gold', 'amber', 'yellow', 'bronze'],
  citrine: ['yellow', 'gold', 'amber', 'honey'],
  heliodor: ['yellow', 'gold'],
  'citrine-mist': ['yellow', 'cream', 'butter', 'gold'],
  pyrite: ['gold', 'brass', 'olive', 'yellow', 'brown', 'metallic'],
  bronzite: ['brown', 'bronze', 'espresso'],
  'smoky-quartz': ['brown', 'taupe', 'smoke', 'grey', 'gray'],
  pietersite: ['brown', 'blue', 'gold', 'bronze'],
  unakite: ['green', 'olive', 'moss', 'pink'],
  prehnite: ['green', 'lime', 'sage', 'mint'],
  'green-aventurine': ['green', 'mint', 'sage'],
  peridot: ['green', 'lime', 'chartreuse', 'olive'],
  malachite: ['green', 'teal', 'emerald'],
  emerald: ['green', 'emerald'],
  'nephrite-jade': ['green', 'jade', 'forest'],
  'green-fluorite': ['green', 'teal', 'mint'],
  'moss-agate': ['green', 'forest', 'moss'],
  bloodstone: ['green', 'teal', 'forest', 'red'],
  serpentine: ['green', 'olive', 'sage'],
  amazonite: ['teal', 'turquoise', 'green', 'blue', 'aqua'],
  aquamarine: ['aqua', 'turquoise', 'teal', 'blue', 'cyan', 'mint'],
  turquoise: ['turquoise', 'teal', 'cyan', 'blue', 'aqua'],
  chrysocolla: ['teal', 'turquoise', 'cyan', 'blue'],
  larimar: ['blue', 'aqua', 'turquoise', 'cyan'],
  indicolite: ['teal', 'blue', 'indigo', 'cyan'],
  angelite: ['blue', 'sky', 'periwinkle'],
  celestine: ['blue', 'sky'],
  chalcedony: ['blue', 'grey', 'gray', 'slate'],
  kyanite: ['blue', 'cobalt', 'royal'],
  azurite: ['blue', 'cobalt', 'royal', 'navy'],
  'blue-sapphire': ['blue', 'navy', 'royal'],
  'lapis-lazuli': ['blue', 'navy', 'indigo', 'royal'],
  sodalite: ['blue', 'navy', 'denim'],
  labradorite: ['blue', 'grey', 'gray', 'slate', 'teal'],
  slate: ['grey', 'gray', 'slate', 'blue', 'charcoal'],
  tanzanite: ['blue', 'purple', 'violet', 'indigo', 'periwinkle'],
  iolite: ['blue', 'purple', 'violet', 'indigo'],
  fluorite: ['purple', 'violet', 'indigo'],
  amethyst: ['purple', 'violet'],
  'dark-amethyst': ['purple', 'violet', 'plum', 'aubergine'],
  charoite: ['purple', 'violet', 'lavender'],
  kunzite: ['pink', 'lavender', 'lilac', 'purple'],
  lepidolite: ['purple', 'lavender', 'lilac', 'pink'],
  petalite: ['white', 'pink', 'lavender', 'clear'],
  scolecite: ['white', 'cream', 'pink', 'ivory'],
  apophyllite: ['white', 'mint', 'green', 'clear'],
  moonstone: ['white', 'blue', 'silver', 'grey', 'gray', 'clear'],
  diamond: ['white', 'clear', 'silver', 'blue'],
  selenite: ['white', 'clear', 'ivory', 'silver'],
  'snow-quartz': ['white', 'cream', 'ivory'],
  howlite: ['white', 'cream', 'grey', 'gray', 'ivory'],
  'white-opal': ['white', 'cream', 'ivory', 'pearl'],
  calcite: ['white', 'cream', 'ivory', 'clear'],
  alabaster: ['white', 'cream', 'ivory', 'beige'],
  'freshwater-pearl': ['white', 'pearl', 'cream', 'ivory'],
  hematite: ['black', 'grey', 'gray', 'charcoal', 'silver'],
  obsidian: ['black', 'charcoal'],
  'black-tourmaline': ['black', 'charcoal'],
  onyx: ['black', 'charcoal'],
  shungite: ['black', 'charcoal'],
  jet: ['black', 'charcoal'],
  'snowflake-obsidian': ['black', 'charcoal', 'grey', 'gray', 'white'],
  'black-spinel': ['black', 'charcoal', 'navy'],
  nuummite: ['black', 'charcoal', 'green'],
  basalt: ['black', 'charcoal', 'grey', 'gray', 'slate'],
  'clear-quartz': ['white', 'clear', 'crystal', 'silver'],
  'white-jade': ['white', 'cream', 'ivory', 'celadon', 'green'],
  'honey-calcite': ['yellow', 'gold', 'honey', 'amber', 'cream'],
  'blue-lace-agate': ['blue', 'sky', 'periwinkle', 'pastel', 'lavender'],
  'green-calcite': ['green', 'mint', 'pistachio', 'pastel'],
  'pink-tourmaline': ['pink', 'blossom', 'orchid', 'rose', 'pastel'],
  'dalmatian-jasper': ['cream', 'beige', 'sand', 'neutral', 'tan', 'spotted'],
  chrysoprase: ['green', 'apple', 'mint', 'emerald'],
  'blue-apatite': ['blue', 'teal', 'aqua', 'cyan', 'turquoise'],
  sugilite: ['purple', 'magenta', 'orchid', 'violet', 'berry'],
  'yellow-jasper': ['yellow', 'mustard', 'ochre', 'gold', 'brown'],
  moldavite: ['green', 'olive', 'moss', 'forest'],
  rhodolite: ['red', 'pink', 'raspberry', 'plum', 'berry', 'magenta'],
  'picture-jasper': ['brown', 'taupe', 'tan', 'sandstone', 'beige', 'neutral'],
  'kambaba-jasper': ['green', 'forest', 'moss', 'olive', 'dark'],
  'plum-fluorite': ['purple', 'plum', 'aubergine', 'mulberry', 'violet'],
  'hawks-eye': ['blue', 'teal', 'slate', 'grey', 'gray', 'dark'],
  melanite: ['black', 'charcoal', 'red', 'oxblood', 'burgundy'],
  'black-jade': ['black', 'charcoal', 'green', 'teal', 'pine'],
  graphite: ['black', 'charcoal', 'grey', 'gray', 'silver', 'pewter'],
  hypersthene: ['black', 'charcoal', 'brown', 'bronze', 'espresso'],
};

const colourKeywordCache = new Map<string, string[]>();

export function getGemColourKeywords(gem: Gemstone): string[] {
  const cached = colourKeywordCache.get(gem.id);
  if (cached) return cached;
  const words = new Set<string>();
  const { h, s, l } = hexToHsl(gem.hex);

  // Tone / lightness descriptors
  if (gem.tier === 'white' || l >= 90) {
    words.add('white');
    words.add('pale');
    words.add('light');
    if (h >= 20 && h <= 65 && s >= 12) words.add('cream');
    if (h >= 20 && h <= 65 && s >= 12) words.add('ivory');
  } else if (gem.tier === 'black' || l <= 14) {
    words.add('black');
    words.add('dark');
    words.add('charcoal');
  } else if (l >= 70) {
    words.add('light');
    words.add('pale');
    words.add('pastel');
  } else if (l <= 30) {
    words.add('dark');
    words.add('deep');
  }

  // Neutral grey/silver vs chromatic hues
  if (s <= 14 && l > 14 && l < 90) {
    words.add('grey');
    words.add('gray');
    if (l >= 55) words.add('silver');
  } else if (l > 12 && l < 91 && s > 14) {
    if (h >= 340 || h <= 14) {
      if (l >= 55 && s < 72) {
        words.add('pink');
        words.add('rose');
      } else {
        words.add('red');
      }
      if (l <= 32) words.add('burgundy');
    } else if (h > 14 && h <= 38) {
      if (l >= 74) {
        words.add('peach');
        words.add('orange');
      } else if (l <= 36 && s < 55) {
        words.add('brown');
      } else {
        words.add('orange');
      }
    } else if (h > 38 && h <= 62) {
      if (l <= 34) {
        words.add('brown');
        words.add('gold');
      } else {
        words.add('yellow');
        words.add('gold');
      }
    } else if (h > 62 && h <= 165) {
      words.add('green');
      if (h <= 95) words.add('olive');
    } else if (h > 165 && h <= 198) {
      words.add('teal');
      words.add('turquoise');
      words.add('cyan');
      words.add('aqua');
    } else if (h > 198 && h <= 248) {
      words.add('blue');
      if (l <= 28) words.add('navy');
    } else if (h > 248 && h <= 305) {
      words.add('purple');
      words.add('violet');
      if (l >= 72) words.add('lavender');
    } else if (h > 305 && h < 340) {
      words.add('pink');
      words.add('magenta');
    }
  }

  const overrides = COLOUR_KEYWORD_OVERRIDES[gem.id];
  if (overrides) {
    for (const kw of overrides) words.add(kw);
  }

  // Keep British/US grey spelling synced automatically
  if (words.has('grey')) words.add('gray');
  if (words.has('gray')) words.add('grey');

  const result = Array.from(words);
  colourKeywordCache.set(gem.id, result);
  return result;
}
