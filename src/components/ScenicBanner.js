import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, {
  Rect,
  Path,
  Circle,
  G,
  Defs,
  LinearGradient,
  Stop,
  Line,
  Ellipse,
} from 'react-native-svg';
import { Mascot } from './Mascot';

/**
 * ScenicBanner — Header Pemandangan Dapur & Kantin Hangat (100% Kompatibel Android SVG)
 * - Mempertahankan fixed height: 220 pada wrapper & svgBackdrop agar aman di Yoga Flexbox Android ScrollView
 * - Menata dekorasi jendela dapur & stoples agar tidak pernah bertabrakan dengan tombol kanan atas
 * - Menampilkan suasana Dapur & Kantin Hangat beserta maskot Chef Bitey multi-pose
 */
export const ScenicBanner = ({
  scene = 'kitchen_morning',
  title,
  subtitle,
  onBackPress,
  actionLabel,
  onActionPress,
  rightAvatarOnPress,
  children,
}) => {
  const getScenePalette = () => {
    switch (scene) {
      case 'canteen_morning':
      case 'canteen_afternoon':
        return {
          skyTop: '#FFF7ED',
          skyBottom: '#FEF3C7',
          wallShade: '#FDE68A',
          counterTop: '#FCD34D',
          awningA: '#EA580C',
          awningB: '#FFFBEB',
          mascotPose: scene === 'canteen_morning' ? 'canteen_drop' : 'celebrate',
        };
      case 'pos_bakery':
        return {
          skyTop: '#FFFBEB',
          skyBottom: '#FFEDD5',
          wallShade: '#FDE68A',
          counterTop: '#FDBA74',
          awningA: '#EA580C',
          awningB: '#FFFFFF',
          mascotPose: 'cashier',
        };
      case 'hpp_kitchen':
        return {
          skyTop: '#FFFBEB',
          skyBottom: '#FEF3C7',
          wallShade: '#FDE68A',
          counterTop: '#FCD34D',
          awningA: '#D97706',
          awningB: '#FFF7ED',
          mascotPose: 'notebook',
        };
      case 'stock_pantry':
        return {
          skyTop: '#FFF7ED',
          skyBottom: '#FEF3C7',
          wallShade: '#FED7AA',
          counterTop: '#FDBA74',
          awningA: '#C2410C',
          awningB: '#FFFBEB',
          mascotPose: 'stock_chef',
        };
      case 'market_dawn':
        return {
          skyTop: '#FFFBEB',
          skyBottom: '#FEF3C7',
          wallShade: '#FDE68A',
          counterTop: '#FCD34D',
          awningA: '#EA580C',
          awningB: '#FFFFFF',
          mascotPose: 'baker_box',
        };
      default:
        return {
          skyTop: '#FFF7ED',
          skyBottom: '#FEF3C7',
          wallShade: '#FDE68A',
          counterTop: '#FCD34D',
          awningA: '#EA580C',
          awningB: '#FFFFFF',
          mascotPose: 'baker_box',
        };
    }
  };

  const theme = getScenePalette();
  const hasTopNav = Boolean(onBackPress || actionLabel || rightAvatarOnPress);
  const hasSlot = Boolean(children);

  return (
    <View style={styles.wrapper}>
      {/* LAPISAN 1: LATAR DINDING DAPUR & MEJA KANTIN HANGAT (FIXED HEIGHT 220 ANDROID-SAFE) */}
      <View style={styles.svgBackdrop}>
        <Svg width="100%" height="100%" viewBox="0 0 400 220" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="bgWallGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={theme.skyTop} />
              <Stop offset="100%" stopColor={theme.skyBottom} />
            </LinearGradient>
          </Defs>

          {/* Dinding Krem Dapur Hangat */}
          <Rect x="0" y="0" width="400" height="220" fill="url(#bgWallGrad)" />

          {/* Gelombang Meja & Lantai Dapur Hangat (Kurva Bezier C Eksplisit untuk Android) */}
          <Path
            d="M0 166 C110 148, 260 180, 400 156 L400 220 L0 220 Z"
            fill={theme.wallShade}
          />
          <Path
            d="M0 184 C140 168, 270 194, 400 174 L400 220 L0 220 Z"
            fill={theme.counterTop}
          />
        </Svg>
      </View>

      {/* LAPISAN 2: ILUSTRASI JENDELA DAPUR, RAK STOPLES & UAP KUE (BEBAS TABRAKAN TOMBOL ATAS) */}
      <View style={styles.scenicDecorLayer} pointerEvents="none">
        <Svg width={190} height={116} viewBox="0 0 190 116">
          {/* Jendela Dapur Bercahaya Hangat */}
          <Rect
            x="68"
            y="14"
            width="54"
            height="48"
            rx="9"
            fill="#FFFBEB"
            stroke="#F59E0B"
            strokeWidth="2.4"
          />
          {/* Kisi Jendela Dapur */}
          <Line x1="95" y1="14" x2="95" y2="62" stroke="#F59E0B" strokeWidth="1.8" />
          <Line x1="68" y1="38" x2="122" y2="38" stroke="#F59E0B" strokeWidth="1.8" />
          {/* Kusen Bawah Jendela */}
          <Rect x="64" y="60" width="62" height="5" rx="2.5" fill="#D97706" />

          {/* Cahaya Pagi Hangat di Belakang Chef Bitey */}
          <Circle cx="156" cy="40" r="22" fill="#FDE047" />
          <Circle cx="156" cy="40" r="14" fill="#FACC15" />

          {/* Rak Dapur & Stoples Kue */}
          <Rect x="8" y="46" width="48" height="4.5" rx="2" fill="#D97706" />
          <Rect x="13" y="29" width="14" height="17" rx="3.5" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.6" />
          <Rect x="15" y="25" width="10" height="4" rx="2" fill="#EA580C" />
          <Rect x="32" y="33" width="16" height="13" rx="4" fill="#FED7AA" stroke="#C2410C" strokeWidth="1.6" />
          <Rect x="34" y="29" width="12" height="4" rx="2" fill="#9A3412" />

          {/* Kepulan Uap Kue Hangat */}
          <Path
            d="M126 92 C123 84, 131 79, 127 71"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M138 97 C135 89, 143 84, 139 76"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <Ellipse cx="44" cy="80" rx="16" ry="5" fill="#FDE68A" />
        </Svg>
      </View>

      {/* LAPISAN 3: KANOPI TOKO KUE / KANTIN DI PUNCAK ATAS */}
      <View style={styles.awningTopBar} pointerEvents="none">
        <Svg width="100%" height={16} viewBox="0 0 400 16" preserveAspectRatio="none">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
            const x1 = i * 40;
            const x2 = x1 + 20;
            const x3 = x1 + 40;
            return (
              <G key={i}>
                <Path
                  d={`M${x1} 0 L${x2} 0 L${x2} 9 C${x2} 14.5, ${x1} 14.5, ${x1} 9 Z`}
                  fill={theme.awningA}
                />
                <Path
                  d={`M${x2} 0 L${x3} 0 L${x3} 9 C${x3} 14.5, ${x2} 14.5, ${x2} 9 Z`}
                  fill={theme.awningB}
                />
              </G>
            );
          })}
        </Svg>
      </View>

      {/* LAPISAN 4: KONTEN UTAMA HEADER */}
      <View style={[styles.contentWrap, hasSlot ? styles.contentWrapWithSlot : styles.contentWrapCompact]}>
        {/* Baris Navigasi Atas */}
        {hasTopNav ? (
          <View style={styles.topNavRow}>
            <View style={styles.leftRow}>
              {onBackPress ? (
                <TouchableOpacity
                  style={styles.backButton}
                  activeOpacity={0.75}
                  onPress={onBackPress}
                >
                  <Svg
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#431407"
                    strokeWidth={2.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <Line x1="19" y1="12" x2="5" y2="12" />
                    <Path d="M12 19L5 12L12 5" />
                  </Svg>
                </TouchableOpacity>
              ) : null}
            </View>

            {actionLabel ? (
              <TouchableOpacity
                style={styles.actionCtaBtn}
                activeOpacity={0.85}
                onPress={onActionPress}
              >
                <Text style={styles.actionCtaText}>{actionLabel}</Text>
              </TouchableOpacity>
            ) : rightAvatarOnPress ? (
              <TouchableOpacity
                style={styles.profilePillBtn}
                activeOpacity={0.8}
                onPress={rightAvatarOnPress}
              >
                <Text style={styles.profilePillText}>Profil Toko ›</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        {/* Baris Hero Judul + Maskot Chef Bitey */}
        <View style={[styles.heroRow, !hasTopNav && styles.heroRowNoTopNav]}>
          <View style={styles.titleColumn}>
            <Text style={styles.heroTitle} numberOfLines={1} adjustsFontSizeToFit>
              {title}
            </Text>
            {subtitle ? (
              <Text style={styles.heroSubtitle} numberOfLines={2}>
                {subtitle}
              </Text>
            ) : null}
          </View>

          <View style={styles.mascotBox}>
            <Mascot size={hasSlot ? 74 : 84} pose={theme.mascotPose} animated />
          </View>
        </View>

        {/* Slot Tambahan (Search Bar / Switcher Sesi) */}
        {hasSlot ? <View style={styles.slotWrap}>{children}</View> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    width: '100%',
    height: 220,
    overflow: 'hidden',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    backgroundColor: '#FEF3C7',
    borderBottomWidth: 2.5,
    borderBottomColor: '#FDBA74',
  },
  svgBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  scenicDecorLayer: {
    position: 'absolute',
    top: 52,
    right: 68,
    width: 190,
    height: 116,
  },
  awningTopBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 16,
  },
  contentWrap: {
    flex: 1,
    paddingTop: 22,
    paddingHorizontal: 18,
    paddingBottom: 14,
  },
  contentWrapWithSlot: {
    justifyContent: 'space-between',
  },
  contentWrapCompact: {
    justifyContent: 'center',
  },
  topNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 36,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 34,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FDBA74',
    borderBottomWidth: 3,
    borderBottomColor: '#EA580C',
  },
  actionCtaBtn: {
    backgroundColor: '#EA580C',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: '#C2410C',
    borderBottomWidth: 3.5,
    borderBottomColor: '#9A3412',
  },
  actionCtaText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  profilePillBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: '#FDBA74',
    borderBottomWidth: 3,
    borderBottomColor: '#EA580C',
  },
  profilePillText: {
    fontSize: 11.5,
    fontWeight: '900',
    color: '#9A3412',
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  heroRowNoTopNav: {
    marginTop: 14,
  },
  titleColumn: {
    flex: 1,
    paddingRight: 10,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#431407',
    letterSpacing: -0.5,
    lineHeight: 26,
  },
  heroSubtitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#78350F',
    marginTop: 3,
    lineHeight: 17,
  },
  mascotBox: {
    width: 82,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotWrap: {
    marginTop: 4,
  },
});
