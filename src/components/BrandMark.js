import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { COLORS } from '../theme/tokens';

/**
 * BrandMark — Simbol vektor monogram geometris KB KantinBite.
 * Selaras persis dengan ikon APK, adaptive icon, splash screen, dan favicon.
 */
export const BrandMark = ({
  size = 56,
  color = COLORS.inkInverse,
  cutoutColor = COLORS.accentPandan,
}) => (
  <Svg width={size} height={size} viewBox="0 0 256 256">
    <G transform="translate(126,128) scale(1.06) translate(-128,-128)">
      <Rect x="48" y="70" width="24" height="116" rx="12" fill={color} />
      <Path
        d="M 65 130 L 106 82"
        stroke={color}
        strokeWidth="22"
        strokeLinecap="round"
      />
      <Path
        d="M 71 122 L 109 174"
        stroke={color}
        strokeWidth="22"
        strokeLinecap="round"
      />
      <Path
        d="M 130 82 C 130 75.4 135.4 70 142 70 H 176 C 194.8 70 208 82.8 208 100.5 C 208 112.4 201.4 121.2 191.2 125.4 C 204.2 129.8 212 140.4 212 154 C 212 173.4 197.2 186 177.5 186 H 142 C 135.4 186 130 180.6 130 174 Z"
        fill={color}
      />
      <Rect x="156" y="92" width="22" height="24" rx="11" fill={cutoutColor} />
      <Rect x="156" y="138" width="28" height="28" rx="13" fill={cutoutColor} />
      <Circle cx="206" cy="78" r="18.5" fill={cutoutColor} />
    </G>
  </Svg>
);
