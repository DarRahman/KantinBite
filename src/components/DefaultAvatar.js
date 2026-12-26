import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { COLORS } from '../theme/tokens';

/**
 * DefaultAvatar — Foto profil bawaan ber-kontras tajam gaya toko modern.
 * Menampilkan foto asli jika `uri` tersedia, atau siluet vektor putih bersih:
 * - `variant="store"` + `tone="pandan"`: ikon toko putih di atas Deep Pandan (#115E48)
 * - `variant="store"` + `tone="neutral"`: ikon toko putih di atas abu netral (#9CA3AF) untuk toko non-aktif
 * - `variant="partner"`: siluet kontak putih di atas abu netral tegas (#C7CDD6)
 */
export const DefaultAvatar = ({
  uri = null,
  size = 42,
  variant = 'store',
  tone = 'pandan',
  style,
}) => {
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: COLORS.bgCanvas,
          },
          style,
        ]}
        resizeMode="cover"
      />
    );
  }

  const isPartner = variant === 'partner';
  const bg = isPartner
    ? '#C7CDD6'
    : tone === 'neutral'
    ? '#9CA3AF'
    : COLORS.accentPandan;
  const fg = COLORS.inkInverse;
  const svgSize = Math.round(size * (isPartner ? 0.68 : 0.56));

  return (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bg,
        },
        style,
      ]}
    >
      {isPartner ? (
        <Svg width={svgSize} height={svgSize} viewBox="0 0 24 24">
          <Circle cx="12" cy="8.2" r="4.15" fill={fg} />
          <Path
            d="M3.9 20.5c.6-4.15 3.8-6.75 8.1-6.75s7.5 2.6 8.1 6.75c.08.6-.38 1.05-.96 1.05H4.86c-.58 0-1.04-.45-.96-1.05Z"
            fill={fg}
          />
        </Svg>
      ) : (
        <Svg width={svgSize} height={svgSize} viewBox="0 0 24 24">
          <Path
            d="M4.2 4.4h15.6c.56 0 1.04.38 1.16.92l.82 3.68a2.55 2.55 0 0 1-2.5 3.1c-.94 0-1.76-.5-2.2-1.26-.44.76-1.26 1.26-2.2 1.26-.95 0-1.77-.5-2.21-1.26-.44.76-1.26 1.26-2.2 1.26s-1.77-.5-2.21-1.26a2.54 2.54 0 0 1-2.2 1.26 2.55 2.55 0 0 1-2.5-3.1l.82-3.68c.12-.54.6-.92 1.16-.92Z"
            fill={fg}
          />
          <Path
            d="M4.8 13.4h14.4V19a2 2 0 0 1-2 2H6.8a2 2 0 0 1-2-2v-5.6Z"
            fill={fg}
          />
          <Rect x="9.6" y="15.3" width="4.8" height="5.7" rx="1.1" fill={bg} />
        </Svg>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
