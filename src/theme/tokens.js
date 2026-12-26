export const FONT = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
};

export const COLORS = {
  // Permukaan & Kanvas (90% Bersih & Tenang ala Finora + Onigakari)
  bgPure: '#FFFFFF',
  bgCanvas: '#F7F7F9',
  bgSurface: '#FFFFFF',
  bgSurfaceSubtle: '#F1F2F5',
  bgSurfaceMuted: '#E9ECEF',
  bgTonalPandan: '#E8F4EE',
  overlay: 'rgba(18, 18, 18, 0.44)',

  // Tipografi & Tinta Utama (Charcoal Hitam Tajam)
  inkPrimary: '#121212',
  inkSecondary: '#5F6368',
  inkMuted: '#8E929B',
  inkInverse: '#FFFFFF',

  // Aksen Merek 10% (Deep Pandan #115E48) & Semantik Finansial
  charcoal: '#121212',
  charcoalSoft: '#262629',
  accentPandan: '#115E48',
  accentPandanDark: '#0D4A38',
  accentPandanLight: '#187B5E',
  accentPandanSoft: '#E6F4EE',
  accentPandanBorder: '#C7E4D8',
  accentEmerald: '#15803D',
  accentEmeraldSoft: '#DCFCE7',
  accentDanger: '#DC2626',
  accentDangerSoft: '#FEE2E2',
  accentAmber: '#B45309',
  accentAmberSoft: '#FEF3C7',

  // Pil Lencana Solid Tajam (Persis +2.5% / -2.5% Sales Management)
  badgeMint: '#86EFAC',
  badgeCoral: '#F29C96',
  badgeNeutral: '#EFEFF3',

  // Identitas Tombol WhatsApp (Kontras Tajam WCAG AA)
  whatsappGreen: '#25D366',
  whatsappIcon: '#1FAF53',
  whatsappText: '#107A3D',
  whatsappSoft: '#EAFBF0',
  whatsappBorder: '#B4E8C7',
  whatsappButton: '#118341',

  // Kartu Metrik Tonal Lembut (2x2 KPI Grid)
  tileSage: '#EAF5F0',
  tileRose: '#FBECEB',
  tileSand: '#F7F1E8',
  tileLilac: '#EFEDF8',

  // Grafik Tren & Peta Ramai 28 Hari (Keluarga Deep Pandan #115E48 + Sage/Mint Serasi)
  chartBar: '#B8D4C9',
  chartCoral: '#B8D4C9',
  chartActive: '#115E48',
  chartTrack: '#F2F4F5',
  heat0: '#F2F4F5',
  heat1: '#D9ECE4',
  heat2: '#9ECDBB',
  heat3: '#4F9A80',
  heat4: '#115E48',

  // Floating Pill Dock
  pillDockBg: '#EFF1F3',
  pillActiveBg: '#FFFFFF',

  // Garis Pemisah Tipis (Hairline Divider)
  borderSubtle: '#ECEEF1',
  borderStrong: '#DCDFE4',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 28,
  pill: 999,
};

export const SHADOWS = {
  card: {
    shadowColor: '#121212',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.045,
    shadowRadius: 16,
    elevation: 2,
  },
  subtle: {
    shadowColor: '#121212',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  floating: {
    shadowColor: '#121212',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 22,
    elevation: 8,
  },
  pillActive: {
    shadowColor: '#121212',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
};

export const TABULAR_NUMS = {
  fontVariant: ['tabular-nums'],
};

/**
 * Catatan Android: Jangan menggabungkan `fontWeight` dengan nama font Google berbobot
 * seperti `PlusJakartaSans_700Bold` agar Android tidak kembali ke font sistem HP.
 */
export const TYPOGRAPHY = {
  displayHero: {
    fontFamily: FONT.extraBold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.9,
    color: COLORS.inkPrimary,
  },
  heroBalance: {
    fontFamily: FONT.extraBold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.9,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  greetingDisplay: {
    fontFamily: FONT.bold,
    fontSize: 24,
    lineHeight: 31,
    letterSpacing: -0.6,
    color: COLORS.inkPrimary,
  },
  screenTitle: {
    fontFamily: FONT.bold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.3,
    color: COLORS.inkPrimary,
  },
  sectionTitle: {
    fontFamily: FONT.bold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: -0.25,
    color: COLORS.inkPrimary,
  },
  cardTitle: {
    fontFamily: FONT.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkPrimary,
  },
  kpiNumber: {
    fontFamily: FONT.bold,
    fontSize: 19,
    lineHeight: 25,
    letterSpacing: -0.4,
    color: COLORS.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  body: {
    fontFamily: FONT.regular,
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.inkPrimary,
  },
  bodyMuted: {
    fontFamily: FONT.regular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.inkSecondary,
  },
  caption: {
    fontFamily: FONT.medium,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSecondary,
  },
  button: {
    fontFamily: FONT.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.inkInverse,
  },
};
