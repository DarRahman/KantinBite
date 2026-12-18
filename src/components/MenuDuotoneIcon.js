import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Rect, Line, Polyline, G } from 'react-native-svg';
import { COLORS, RADIUS } from '../theme/tokens';

const ICON_PALETTE = {
  kasir: { bg: '#E6F4EE', stroke: '#115E48' },
  titip: { bg: '#E8F1FD', stroke: '#1D4ED8' },
  belanja: { bg: '#FEF3D6', stroke: '#B45309' },
  hpp: { bg: '#EFEAFC', stroke: '#6D28D9' },
  stok: { bg: '#E6F6F5', stroke: '#0F766E' },
  piutang: { bg: '#FDECEC', stroke: '#BE123C' },
  laporan: { bg: '#EAEFFB', stroke: '#3730A3' },
  mitra: { bg: '#EAF5EC', stroke: '#15803D' },
  racik: { bg: '#FBF0E6', stroke: '#C2410C' },
  laci: { bg: '#E6F4EE', stroke: '#115E48' },
  pengaturan: { bg: '#EFF1F5', stroke: '#374151' },
  kunci: { bg: '#F3EFFA', stroke: '#5B21B6' },
  semua: { bg: '#F0F2F4', stroke: COLORS.inkPrimary },
};

/**
 * MenuDuotoneIcon — Ikon garis presisi dengan sentuhan warna pastel lembut
 * yang berbeda & serasi per fungsi (terinspirasi kemudahan pindai GoFood Merchant).
 */
export const MenuDuotoneIcon = ({ name = 'kasir', size = 21, containerSize = 46 }) => {
  const palette = ICON_PALETTE[name] || ICON_PALETTE.semua;
  const stroke = palette.stroke;
  const common = {
    stroke,
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill: 'none',
  };

  const renderArt = () => {
    switch (name) {
      case 'kasir':
        return (
          <G>
            <Rect x="3.5" y="6.5" width="17" height="13" rx="2.5" {...common} />
            <Line x1="3.5" y1="11.2" x2="20.5" y2="11.2" {...common} />
            <Line x1="7.5" y1="15.3" x2="11" y2="15.3" {...common} />
            <Path d="M8 6.5V5A1.5 1.5 0 0 1 9.5 3.5h5A1.5 1.5 0 0 1 16 5v1.5" {...common} />
          </G>
        );
      case 'titip':
        return (
          <G>
            <Path d="M3.5 9.5L5 4.5h14l1.5 5" {...common} />
            <Path
              d="M3.5 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 2-0.5"
              {...common}
            />
            <Path d="M5 12v7.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V12" {...common} />
            <Path d="M9.5 21v-5h5v5" {...common} />
          </G>
        );
      case 'belanja':
        return (
          <G>
            <Path d="M4 10h16l-1.5 8.8A2 2 0 0 1 16.5 20.5h-9a2 2 0 0 1-2-1.7L4 10Z" {...common} />
            <Line x1="9" y1="10" x2="11" y2="4.5" {...common} />
            <Line x1="15" y1="10" x2="13" y2="4.5" {...common} />
            <Line x1="9.5" y1="14" x2="9.5" y2="17" {...common} />
            <Line x1="14.5" y1="14" x2="14.5" y2="17" {...common} />
          </G>
        );
      case 'hpp':
        return (
          <G>
            <Rect x="5" y="3.5" width="14" height="17" rx="2.5" {...common} />
            <Line x1="8.5" y1="8" x2="15.5" y2="8" {...common} />
            <Circle cx="9" cy="12.5" r="0.95" fill={stroke} stroke="none" />
            <Circle cx="12" cy="12.5" r="0.95" fill={stroke} stroke="none" />
            <Circle cx="15" cy="12.5" r="0.95" fill={stroke} stroke="none" />
            <Circle cx="9" cy="16" r="0.95" fill={stroke} stroke="none" />
            <Line x1="12" y1="16" x2="15.5" y2="16" {...common} />
          </G>
        );
      case 'stok':
        return (
          <G>
            <Path d="M12 3.5L4.5 7.7v8.6L12 20.5l7.5-4.2V7.7L12 3.5Z" {...common} />
            <Polyline points="4.5 7.7 12 12 19.5 7.7" {...common} />
            <Line x1="12" y1="12" x2="12" y2="20.5" {...common} />
          </G>
        );
      case 'piutang':
        return (
          <G>
            <Rect x="4.5" y="3.5" width="15" height="17" rx="2.2" {...common} />
            <Line x1="8.5" y1="9" x2="15.5" y2="9" {...common} />
            <Line x1="8.5" y1="13" x2="15.5" y2="13" {...common} />
            <Line x1="8.5" y1="16.5" x2="12.5" y2="16.5" {...common} />
          </G>
        );
      case 'laporan':
        return (
          <G>
            <Line x1="4" y1="19.5" x2="20" y2="19.5" {...common} />
            <Rect x="5.5" y="13" width="3" height="6.5" rx="1" {...common} />
            <Rect x="10.5" y="9" width="3" height="10.5" rx="1" {...common} />
            <Rect x="15.5" y="5" width="3" height="14.5" rx="1" {...common} />
          </G>
        );
      case 'mitra':
        return (
          <G>
            <Circle cx="9.2" cy="8.5" r="3" {...common} />
            <Path d="M3.5 19.5a5.8 5.8 0 0 1 11.4 0" {...common} />
            <Circle cx="16.5" cy="9.2" r="2.2" {...common} />
            <Path d="M16.5 14.5a4.2 4.2 0 0 1 4 4.5" {...common} />
          </G>
        );
      case 'racik':
        return (
          <G>
            <Circle cx="12" cy="12" r="8.5" {...common} />
            <Line x1="12" y1="8.5" x2="12" y2="15.5" {...common} />
            <Line x1="8.5" y1="12" x2="15.5" y2="12" {...common} />
          </G>
        );
      case 'laci':
        return (
          <G>
            <Rect x="3.5" y="5.5" width="17" height="13" rx="2.5" {...common} />
            <Path d="M15 10.5h5.5v3.5H15a1.75 1.75 0 0 1 0-3.5Z" {...common} />
          </G>
        );
      case 'pengaturan':
        return (
          <G>
            <Circle cx="12" cy="12" r="3" {...common} />
            <Path
              d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
              {...common}
            />
          </G>
        );
      case 'kunci':
        return (
          <G>
            <Rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5" {...common} />
            <Path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" {...common} />
          </G>
        );
      case 'semua':
      default:
        return (
          <G>
            <Circle cx="8.5" cy="8.5" r="2.2" fill={stroke} />
            <Circle cx="15.5" cy="8.5" r="2.2" fill={stroke} />
            <Circle cx="8.5" cy="15.5" r="2.2" fill={stroke} />
            <Circle cx="15.5" cy="15.5" r="2.2" fill={stroke} />
          </G>
        );
    }
  };

  return (
    <View
      style={[
        styles.circleWrap,
        {
          width: containerSize,
          height: containerSize,
          borderRadius: RADIUS.pill,
          backgroundColor: palette.bg,
        },
      ]}
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        {renderArt()}
      </Svg>
    </View>
  );
};

export const MenuLineIcon = MenuDuotoneIcon;

const styles = StyleSheet.create({
  circleWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
