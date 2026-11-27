import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Rect, Ellipse, G } from 'react-native-svg';
import { SNACK_ASSETS } from '../assets';
import { RADIUS } from '../theme/tokens';

/**
 * SnackThumbnail — Menampilkan foto asli pedagang (`customImageUri`), foto studio kuliner bersih
 * ala Sogee POS untuk 4 jajanan utama, serta ilustrasi vektor bersih untuk varian tambahan.
 */
export const SnackThumbnail = ({
  icon = 'risoles_rogout',
  customImageUri,
  size = 56,
  borderRadius = RADIUS.lg,
}) => {
  if (customImageUri) {
    return (
      <View style={[styles.wrap, { width: size, height: size, borderRadius }]}>
        <Image
          source={{ uri: customImageUri }}
          style={{ width: size, height: size, borderRadius }}
          resizeMode="cover"
        />
      </View>
    );
  }

  const studioAsset = SNACK_ASSETS[icon];
  if (studioAsset) {
    return (
      <View
        style={[
          styles.wrap,
          styles.studioFrame,
          { width: size, height: size, borderRadius },
        ]}
      >
        <Image
          source={studioAsset}
          style={{ width: size, height: size, borderRadius }}
          resizeMode="cover"
        />
      </View>
    );
  }

  const getFallbackVisual = () => {
    switch (icon) {
      case 'klepon_pandan':
      case 'klepon':
        return {
          bg: '#EEF4F0',
          svg: (
            <G>
              <Ellipse cx="32" cy="46" rx="22" ry="7" fill="#2A7B50" />
              <Ellipse cx="32" cy="45" rx="19" ry="5" fill="#3B9B67" />
              <Circle cx="23" cy="38" r="9.5" fill="#248B59" />
              <Circle cx="41" cy="38" r="9.5" fill="#248B59" />
              <Circle cx="32" cy="27" r="10" fill="#2FA66B" />
              <Circle cx="29" cy="24" r="1.7" fill="#FFFFFF" />
              <Circle cx="35" cy="25" r="1.5" fill="#FFFFFF" />
              <Circle cx="32" cy="29" r="1.6" fill="#FFFFFF" />
              <Circle cx="21" cy="36" r="1.5" fill="#FFFFFF" />
              <Circle cx="41" cy="37" r="1.5" fill="#FFFFFF" />
            </G>
          ),
        };
      case 'donat_kentang':
      case 'donat':
        return {
          bg: '#F8F2EE',
          svg: (
            <G>
              <Ellipse cx="32" cy="49" rx="20" ry="5" fill="#E8D8CE" />
              <Circle cx="32" cy="33" r="18" fill="#E39D52" />
              <Circle cx="32" cy="31" r="15.5" fill="#FFF8F1" />
              <Circle cx="32" cy="32" r="6" fill="#F8F2EE" />
              <Rect x="22" y="23" width="4" height="2" rx="1" fill="#D97757" transform="rotate(-25 24 24)" />
              <Rect x="38" y="24" width="4" height="2" rx="1" fill="#1F8A5B" transform="rotate(20 40 25)" />
              <Rect x="25" y="40" width="4" height="2" rx="1" fill="#C9564E" transform="rotate(15 27 41)" />
            </G>
          ),
        };
      default:
        return {
          bg: '#F5F4F1',
          svg: (
            <G>
              <Ellipse cx="32" cy="46" rx="20" ry="5" fill="#DFDBD2" />
              <Circle cx="32" cy="32" r="15" fill="#E29A48" />
              <Circle cx="32" cy="30" r="11" fill="#F1BA6D" />
              <Path d="M26 26 C29 24 35 24 38 26" stroke="#FFF4DE" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            </G>
          ),
        };
    }
  };

  const visual = getFallbackVisual();

  return (
    <View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          borderRadius,
          backgroundColor: visual.bg,
        },
      ]}
    >
      <Svg width={size * 0.88} height={size * 0.88} viewBox="0 0 64 64">
        {visual.svg}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#F5F4F1',
  },
  studioFrame: {
    backgroundColor: '#F5F4F1',
  },
});
