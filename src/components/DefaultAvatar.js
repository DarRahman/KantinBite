import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { COLORS } from '../theme/tokens';

/**
 * DefaultAvatar — Foto profil bawaan gaya WhatsApp / toko modern.
 * Menampilkan foto asli jika `uri` tersedia, atau siluet vektor bersih yang hangat
 * untuk toko (`variant="store"`) maupun kontak pengurus kantin (`variant="partner"`).
 */
export const DefaultAvatar = ({
  uri = null,
  size = 42,
  variant = 'store',
  tone = 'neutral',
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

  const isPandan = tone === 'pandan';
  const bg = isPandan ? '#D7EAE2' : '#E7ECEF';
  const fg = isPandan ? COLORS.accentPandan : '#5E6873';
  const svgSize = Math.round(size * 0.62);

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
      {variant === 'partner' ? (
        <Svg width={svgSize} height={svgSize} viewBox="0 0 24 24">
          <Circle cx="12" cy="8.2" r="4.1" fill={fg} />
          <Path
            d="M4.2 20.4c.55-4.05 3.7-6.6 7.8-6.6s7.25 2.55 7.8 6.6c.08.62-.38 1.1-.98 1.1H5.18c-.6 0-1.06-.48-.98-1.1Z"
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
            fillOpacity="0.92"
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
