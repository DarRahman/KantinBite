/**
 * KantinBite 2.0 — Design Tokens (Warm Commercial Fintech-POS)
 * Sumber kebenaran: docs/DESIGN.md & AGENTS.md
 * Palet 60-30-10 tunggal: Deep Pandan Forest (#115E48) + Charcoal (#181512) di atas Warm Porcelain (#F7F6F2)
 */

export const COLORS = {
  // 60% Kanvas Dasar (Ruang Istirahat Mata)
  bgCanvas: '#F7F6F2',

  // 30% Permukaan Konten & Tonal
  surfaceCard: '#FFFFFF',
  surfaceTonal: '#F1EFE9',
  surfacePandanSoft: '#E8F3EE',
  surfaceWarmSand: '#F4EFE6',
  borderHairline: '#E8E4DC',
  dividerLight: '#EFECE6',

  // 10% Warna Jagoan Tunggal & Teks
  brandPrimary: '#115E48',
  brandPrimaryDark: '#0B4333',
  brandPrimaryTint: '#D1EAE0',
  brandPrimaryMuted: '#A7D7C5',
  inkPrimary: '#181512',
  inkSecondary: '#625C54',
  inkMuted: '#8C857B',
  white: '#FFFFFF',

  // Warna Semantik Terbatas (Hanya untuk Status Bermakna)
  semanticSuccess: '#0F7657',
  semanticSuccessSoft: '#E6F4EF',
  semanticDanger: '#C62828',
  semanticDangerSoft: '#FDECEC',
  semanticDangerInk: '#991B1B',
  semanticWarning: '#B45309',
  semanticWarningSoft: '#FEF3C7',
  semanticWarningInk: '#92400E',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const RADIUS = {
  sm: 10,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
};

export const TABULAR_NUMS = {
  fontVariant: ['tabular-nums'],
};

export const TYPOGRAPHY = {
  displayHero: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  screenTitle: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  sectionTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  cardTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  bodyMedium: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  labelRegular: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
  },
};

export const SHADOWS = {
  subtle: {
    shadowColor: '#181512',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  hero: {
    shadowColor: '#0B4333',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 4,
  },
  dock: {
    shadowColor: '#181512',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 6,
  },
};
