import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { COLORS, RADIUS } from '../theme/tokens';

export const SNACK_VISUAL_CATALOG = [
  { id: 'risoles_rogout', label: 'Risoles Rogout', category: 'Gorengan Gurih' },
  { id: 'pastel_telur', label: 'Pastel Sayur', category: 'Gorengan Gurih' },
  { id: 'dadar_gulung', label: 'Dadar Gulung', category: 'Kue Basah' },
  { id: 'lemper_ayam', label: 'Lemper Ayam', category: 'Kue Basah' },
  { id: 'klepon_pandan', label: 'Klepon Pandan', category: 'Manis' },
  { id: 'donat_kentang', label: 'Donat Kentang', category: 'Manis' },
  { id: 'tahu_isi', label: 'Tahu Isi', category: 'Gorengan Gurih' },
  { id: 'kue_lapis', label: 'Kue Lapis Pandan', category: 'Kue Basah' },
];

/**
 * SnackThumbnail — Visual Jajanan Flat-Culinary Modern (tanpa outline kartun tebal)
 * Memprioritaskan foto asli unggahan pedagang (customImageUri) jika tersedia.
 */
export const SnackThumbnail = ({
  icon = 'risoles_rogout',
  customImageUri,
  size = 52,
  radius = RADIUS.md,
  style,
}) => {
  if (customImageUri) {
    return (
      <View
        style={[
          styles.frame,
          { width: size, height: size, borderRadius: radius },
          style,
        ]}
      >
        <Image
          source={{ uri: customImageUri }}
          style={styles.photo}
          resizeMode="cover"
        />
      </View>
    );
  }

  const renderSnackVector = () => {
    switch (icon) {
      case 'pastel_telur':
        return (
          <>
            <Path
              d="M10 34C10 21 18 14 28 14C38 14 46 21 46 34C46 37 43 39 39 39H17C13 39 10 37 10 34Z"
              fill="#D98A32"
            />
            <Path
              d="M14 34C14 24 20 19 28 19C36 19 42 24 42 34H14Z"
              fill="#EDA84E"
            />
            <Circle cx="15" cy="36" r="2.2" fill="#C47420" />
            <Circle cx="21.5" cy="37" r="2.2" fill="#C47420" />
            <Circle cx="28" cy="37.4" r="2.2" fill="#C47420" />
            <Circle cx="34.5" cy="37" r="2.2" fill="#C47420" />
            <Circle cx="41" cy="36" r="2.2" fill="#C47420" />
            <Path d="M35 16C39 12 43 13 44 16C41 18 37 18 35 16Z" fill="#1F7A5A" />
          </>
        );
      case 'dadar_gulung':
        return (
          <>
            <Rect x="10" y="22" width="36" height="16" rx="8" fill="#1F7A5A" />
            <Rect x="12" y="24" width="30" height="8" rx="4" fill="#329973" />
            <Ellipse cx="41" cy="30" rx="4.5" ry="6.5" fill="#134E3A" />
            <Ellipse cx="41" cy="30" rx="2.4" ry="3.8" fill="#8D4C26" />
            <Circle cx="20" cy="28" r="1.4" fill="#134E3A" opacity={0.35} />
            <Circle cx="27" cy="31" r="1.2" fill="#134E3A" opacity={0.35} />
            <Circle cx="32" cy="27" r="1.3" fill="#134E3A" opacity={0.35} />
          </>
        );
      case 'lemper_ayam':
        return (
          <>
            <Path d="M8 29L14 22H42L48 29L42 36H14L8 29Z" fill="#16694E" />
            <Rect x="16" y="21" width="24" height="16" rx="4" fill="#2A8F6B" />
            <Rect x="21" y="21" width="14" height="16" rx="2" fill="#E8E1D3" />
            <Rect x="24" y="24" width="8" height="10" rx="2" fill="#F7F5F0" />
            <Path d="M16 29H21M35 29H40" stroke="#0E4A36" strokeWidth="1.6" strokeLinecap="round" />
          </>
        );
      case 'klepon_pandan':
        return (
          <>
            <Ellipse cx="28" cy="39" rx="17" ry="4" fill="#1F7A5A" opacity={0.22} />
            <Circle cx="21" cy="31" r="8.5" fill="#1F7A5A" />
            <Circle cx="35" cy="31" r="8.5" fill="#186449" />
            <Circle cx="28" cy="22" r="8.5" fill="#2A916D" />
            <Circle cx="25" cy="19" r="1.4" fill="#FFFFFF" />
            <Circle cx="30" cy="21" r="1.2" fill="#FFFFFF" />
            <Circle cx="19" cy="29" r="1.3" fill="#FFFFFF" />
            <Circle cx="36" cy="29" r="1.2" fill="#FFFFFF" />
            <Circle cx="28" cy="25" r="1.2" fill="#FFFFFF" />
          </>
        );
      case 'donat_kentang':
        return (
          <>
            <Circle cx="28" cy="28" r="16" fill="#C97B2E" />
            <Circle cx="28" cy="27" r="13.5" fill="#E29A49" />
            <Path
              d="M16 26C17 19 22 15 28 15C34 15 39 19 40 26C37 28 34 25 31 27C28 29 25 25 22 27C19 29 17 28 16 26Z"
              fill="#FFFFFF"
              opacity={0.92}
            />
            <Circle cx="28" cy="28" r="5.2" fill={COLORS.surfaceWarmSand} />
          </>
        );
      case 'tahu_isi':
        return (
          <>
            <Path d="M13 22L28 15L43 22V35L28 42L13 35V22Z" fill="#CF7F29" />
            <Path d="M13 22L28 15L43 22L28 29L13 22Z" fill="#E79E46" />
            <Path d="M28 29L43 22V35L28 42V29Z" fill="#B96C1D" />
            <Path d="M21 20L32 24" stroke="#1F7A5A" strokeWidth="2.4" strokeLinecap="round" />
            <Circle cx="29" cy="20" r="1.8" fill="#D4572A" />
          </>
        );
      case 'kue_lapis':
        return (
          <>
            <Rect x="13" y="16" width="30" height="25" rx="5" fill="#FFFFFF" />
            <Rect x="13" y="16" width="30" height="6" rx="3" fill="#1F7A5A" />
            <Rect x="13" y="26" width="30" height="5" fill="#2A916D" />
            <Rect x="13" y="35" width="30" height="6" rx="3" fill="#115E48" />
          </>
        );
      case 'risoles_rogout':
      default:
        return (
          <>
            <Ellipse cx="28" cy="39" rx="17" ry="4" fill="#181512" opacity={0.08} />
            <Rect x="10" y="21" width="36" height="17" rx="8.5" fill="#CC7A24" />
            <Rect x="12" y="23" width="32" height="10" rx="5" fill="#E59A3E" />
            <Circle cx="18" cy="27" r="1.3" fill="#A65E15" />
            <Circle cx="24" cy="30" r="1.1" fill="#A65E15" />
            <Circle cx="31" cy="26" r="1.3" fill="#A65E15" />
            <Circle cx="37" cy="29" r="1.1" fill="#A65E15" />
            <Path d="M35 16C39 12 44 13 45 17C42 19 37 19 35 16Z" fill="#115E48" />
          </>
        );
    }
  };

  return (
    <View
      style={[
        styles.frame,
        { width: size, height: size, borderRadius: radius },
        style,
      ]}
    >
      <Svg width={size * 0.86} height={size * 0.86} viewBox="0 0 56 56">
        {renderSnackVector()}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  frame: {
    backgroundColor: COLORS.surfaceWarmSand,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
});
