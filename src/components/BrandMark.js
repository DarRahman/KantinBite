import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { COLORS } from '../theme/tokens';

/**
 * BrandMark — Simbol vektor tudung saji / nampan jajanan minimalis
 * dengan pegangan daun pandan miring dan lekuk gigitan (bite notch).
 * Serasi persis dengan assets/icon.png, adaptive-icon.png, splash.png, dan favicon.png.
 */
export const BrandMark = ({
  size = 64,
  color = COLORS.inkInverse,
  cutoutColor = COLORS.accentPandan,
}) => (
  <Svg width={size} height={size} viewBox="0 0 256 256">
    <G transform="translate(128,128) scale(1.06) translate(-128,-128)">
      <G transform="translate(0, 7)">
        {/* Pegangan daun pandan kecil miring di atas kubah */}
        <Path
          d="M 122 76 C 122 55 137 42 158 41 C 156 62 142 76 122 76 Z"
          fill={color}
        />
        {/* Kubah tudung saji tegas dengan lekuk gigitan kanan atas */}
        <Path
          d="M 58 148 C 58 109 89 83 128 83 C 167 83 198 109 198 148 C 198 152.6 194.4 156 190 156 H 66 C 61.6 156 58 152.6 58 148 Z"
          fill={color}
        />
        <Circle cx="190" cy="109" r="24" fill={cutoutColor} />
        {/* Alas nampan jajanan bersih */}
        <Rect x="46" y="166" width="164" height="20" rx="10" fill={color} />
      </G>
    </G>
  </Svg>
);
