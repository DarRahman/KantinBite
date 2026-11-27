import React from 'react';
import Svg, { Path, Circle, Rect, Line, Polyline, G } from 'react-native-svg';

/**
 * MenuDuotoneIcon — Ikon duotone bersih bergaya modern tanpa kotak kaku,
 * diselaraskan dengan palet tonal KantinBite 2.0 agar tiap menu mudah dibedakan sekilas.
 */
export const MenuDuotoneIcon = ({ name = 'kasir', size = 34 }) => {
  const renderArt = () => {
    switch (name) {
      case 'kasir':
        return (
          <G>
            <Rect x="4" y="10" width="28" height="20" rx="5.5" fill="#C9ECD9" />
            <Rect x="9" y="5" width="18" height="7" rx="3" fill="#115E48" />
            <Line x1="4" y1="16.5" x2="32" y2="16.5" stroke="#115E48" strokeWidth="2.2" />
            <Rect x="9" y="20.5" width="7" height="4.5" rx="2" fill="#115E48" />
            <Circle cx="24.5" cy="22.8" r="2.2" fill="#115E48" />
          </G>
        );
      case 'titip':
        return (
          <G>
            <Path d="M6 15.5V28a3 3 0 0 0 3 3h18a3 3 0 0 0 3-3V15.5Z" fill="#FADFC1" />
            <Path
              d="M5 12.5L7.6 6.2A2 2 0 0 1 9.4 5h17.2a2 2 0 0 1 1.8 1.2L31 12.5a3.5 3.5 0 0 1-6.5 1.8 3.5 3.5 0 0 1-6.5 0 3.5 3.5 0 0 1-6.5 0A3.5 3.5 0 0 1 5 12.5Z"
              fill="#C2641A"
            />
            <Rect x="14" y="21" width="8" height="10" rx="2.5" fill="#C2641A" />
          </G>
        );
      case 'belanja':
        return (
          <G>
            <Path d="M5 14h26l-2.6 13.4a3.2 3.2 0 0 1-3.1 2.6H10.7a3.2 3.2 0 0 1-3.1-2.6L5 14Z" fill="#FAD6D3" />
            <Rect x="4" y="12" width="28" height="4.5" rx="2.2" fill="#C9453E" />
            <Path d="M12 12L15 5.5" stroke="#C9453E" strokeWidth="2.5" strokeLinecap="round" />
            <Path d="M24 12L21 5.5" stroke="#C9453E" strokeWidth="2.5" strokeLinecap="round" />
            <Line x1="13.5" y1="20.5" x2="13.5" y2="25.5" stroke="#C9453E" strokeWidth="2.4" strokeLinecap="round" />
            <Line x1="18" y1="20.5" x2="18" y2="25.5" stroke="#C9453E" strokeWidth="2.4" strokeLinecap="round" />
            <Line x1="22.5" y1="20.5" x2="22.5" y2="25.5" stroke="#C9453E" strokeWidth="2.4" strokeLinecap="round" />
          </G>
        );
      case 'hpp':
        return (
          <G>
            <Rect x="7" y="4.5" width="22" height="27" rx="5" fill="#E0DDFB" />
            <Rect x="11.5" y="9.5" width="13" height="5.5" rx="2.2" fill="#5A52D5" />
            <Circle cx="13" cy="20" r="2" fill="#5A52D5" />
            <Circle cx="18" cy="20" r="2" fill="#5A52D5" />
            <Circle cx="23" cy="20" r="2" fill="#5A52D5" />
            <Circle cx="13" cy="25.5" r="2" fill="#5A52D5" />
            <Rect x="16.5" y="23.5" width="8.5" height="4" rx="2" fill="#5A52D5" />
          </G>
        );
      case 'stok':
        return (
          <G>
            <Path d="M18 4.5L30.5 11.2v13.6L18 31.5 5.5 24.8V11.2L18 4.5Z" fill="#F4DFC8" />
            <Path d="M18 4.5L30.5 11.2 18 18 5.5 11.2 18 4.5Z" fill="#AD6223" />
            <Line x1="18" y1="18" x2="18" y2="31.5" stroke="#AD6223" strokeWidth="2.4" strokeLinecap="round" />
            <Line x1="11.8" y1="7.8" x2="24.2" y2="14.5" stroke="#FFF6EC" strokeWidth="2" strokeLinecap="round" />
          </G>
        );
      case 'piutang':
        return (
          <G>
            <Path
              d="M8 5h20a2.5 2.5 0 0 1 2.5 2.5v22.2l-3.8-2.4-3.7 2.4-3.8-2.4-3.7 2.4-3.8-2.4-3.7 2.4V7.5A2.5 2.5 0 0 1 8 5Z"
              fill="#F8D6DC"
            />
            <Line x1="12.5" y1="12" x2="23.5" y2="12" stroke="#C2324F" strokeWidth="2.5" strokeLinecap="round" />
            <Line x1="12.5" y1="17.5" x2="20" y2="17.5" stroke="#C2324F" strokeWidth="2.5" strokeLinecap="round" />
            <Circle cx="23.5" cy="22" r="3" fill="#C2324F" />
          </G>
        );
      case 'laporan':
        return (
          <G>
            <Rect x="5.5" y="19" width="6.5" height="11.5" rx="2.8" fill="#BCE8DA" />
            <Rect x="14.8" y="13.5" width="6.5" height="17" rx="2.8" fill="#6EC7AE" />
            <Rect x="24" y="7.5" width="6.5" height="23" rx="2.8" fill="#0F6B56" />
            <Polyline
              points="8 13.5 15.5 8.5 21 10.5 27.5 5"
              stroke="#0F6B56"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </G>
        );
      case 'mitra':
        return (
          <G>
            <Circle cx="24" cy="13.5" r="4.5" fill="#DAD7FA" />
            <Path d="M18.5 28.5c0-3.8 2.8-6.5 6.5-6.5s6 2.7 6 6.5" fill="#DAD7FA" />
            <Circle cx="14.5" cy="12" r="5.2" fill="#4E46BA" />
            <Path d="M5.5 29c0-5 4-8.5 9-8.5s9 3.5 9 8.5Z" fill="#4E46BA" />
          </G>
        );
      case 'racik':
        return (
          <G>
            <Rect x="6" y="6" width="24" height="24" rx="7" fill="#CBEFDE" />
            <Line x1="18" y1="12" x2="18" y2="24" stroke="#115E48" strokeWidth="3" strokeLinecap="round" />
            <Line x1="12" y1="18" x2="24" y2="18" stroke="#115E48" strokeWidth="3" strokeLinecap="round" />
          </G>
        );
      case 'laci':
        return (
          <G>
            <Rect x="4.5" y="8" width="27" height="20" rx="5.5" fill="#E3E5EC" />
            <Path d="M22 15h9.5v6H22a3 3 0 0 1 0-6Z" fill="#1F2229" />
            <Circle cx="22.8" cy="18" r="1.4" fill="#FFFFFF" />
            <Line x1="9.5" y1="14" x2="16.5" y2="14" stroke="#1F2229" strokeWidth="2.3" strokeLinecap="round" />
          </G>
        );
      case 'pengaturan':
        return (
          <G>
            <Circle cx="18" cy="18" r="11" fill="#E4E6EE" />
            <Circle cx="18" cy="18" r="4.8" fill="#2A2E37" />
            <Line x1="18" y1="4.5" x2="18" y2="8.5" stroke="#2A2E37" strokeWidth="3" strokeLinecap="round" />
            <Line x1="18" y1="27.5" x2="18" y2="31.5" stroke="#2A2E37" strokeWidth="3" strokeLinecap="round" />
            <Line x1="4.5" y1="18" x2="8.5" y2="18" stroke="#2A2E37" strokeWidth="3" strokeLinecap="round" />
            <Line x1="27.5" y1="18" x2="31.5" y2="18" stroke="#2A2E37" strokeWidth="3" strokeLinecap="round" />
          </G>
        );
      case 'kunci':
        return (
          <G>
            <Path d="M12.5 15.5V12a5.5 5.5 0 0 1 11 0v3.5" stroke="#26282F" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <Rect x="7.5" y="15" width="21" height="15.5" rx="5" fill="#E4E5EC" />
            <Circle cx="18" cy="22" r="2.6" fill="#26282F" />
            <Line x1="18" y1="24" x2="18" y2="26.5" stroke="#26282F" strokeWidth="2.4" strokeLinecap="round" />
          </G>
        );
      case 'semua':
      default:
        return (
          <G>
            <Circle cx="12.5" cy="12.5" r="4.5" fill="#6E727C" />
            <Circle cx="23.5" cy="12.5" r="4.5" fill="#6E727C" />
            <Circle cx="12.5" cy="23.5" r="4.5" fill="#6E727C" />
            <Circle cx="23.5" cy="23.5" r="4.5" fill="#6E727C" />
          </G>
        );
    }
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 36 36">
      {renderArt()}
    </Svg>
  );
};
