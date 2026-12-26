import React from 'react';
import Svg, { Path, Circle, Rect, Line, Polyline } from 'react-native-svg';
import { COLORS } from '../theme/tokens';

/**
 * AppIcon — Ikon Vektor Garis Minimalis Seragam (strokeWidth: 1.9, ujung membulat)
 * Tajam di seluruh kepadatan layar Android tanpa ketergantungan font ikon eksternal.
 */
export const AppIcon = ({
  name = 'home',
  size = 20,
  color = COLORS.inkPrimary,
  strokeWidth = 1.9,
  filled = false,
}) => {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill: 'none',
  };

  const renderPaths = () => {
    switch (name) {
      case 'home':
        return (
          <>
            <Path
              d="M3.5 10.5L12 3.5l8.5 7V19.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5v-9Z"
              {...common}
              fill={filled ? color : 'none'}
              fillOpacity={filled ? 0.24 : 0}
            />
            <Path
              d="M9.5 21v-6h5v6"
              {...common}
              fill={filled ? '#FFFFFF' : 'none'}
              fillOpacity={filled ? 0.92 : 0}
            />
          </>
        );
      case 'store':
        return (
          <>
            <Path
              d="M3.5 9.5L5 4.5h14l1.5 5"
              {...common}
              fill={filled ? color : 'none'}
              fillOpacity={filled ? 0.24 : 0}
            />
            <Path
              d="M3.5 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 2-0.5"
              {...common}
            />
            <Path
              d="M5 12v7.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V12"
              {...common}
              fill={filled ? color : 'none'}
              fillOpacity={filled ? 0.2 : 0}
            />
            <Path d="M9.5 21v-5h5v5" {...common} />
          </>
        );
      case 'cashier':
        return (
          <>
            <Rect
              x="3.5"
              y="6.5"
              width="17"
              height="13"
              rx="2.5"
              {...common}
              fill={filled ? color : 'none'}
              fillOpacity={filled ? 0.24 : 0}
            />
            <Line x1="3.5" y1="11.2" x2="20.5" y2="11.2" {...common} />
            <Line x1="7.5" y1="15.3" x2="10.8" y2="15.3" {...common} />
            <Path d="M8 6.5V5A1.5 1.5 0 0 1 9.5 3.5h5A1.5 1.5 0 0 1 16 5v1.5" {...common} />
          </>
        );
      case 'recipe':
        return (
          <>
            <Path
              d="M6 3.5h9.5L19.5 7.5V19.5a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19.5V5A1.5 1.5 0 0 1 6 3.5Z"
              {...common}
              fill={filled ? color : 'none'}
              fillOpacity={filled ? 0.22 : 0}
            />
            <Polyline points="15 3.5 15 8 19.5 8" {...common} />
            <Line x1="8" y1="12" x2="15.5" y2="12" {...common} />
            <Line x1="8" y1="16" x2="13.5" y2="16" {...common} />
          </>
        );
      case 'shop':
        return (
          <>
            <Circle
              cx="12"
              cy="8"
              r="3.8"
              {...common}
              fill={filled ? color : 'none'}
              fillOpacity={filled ? 0.26 : 0}
            />
            <Path
              d="M4.5 20.5a7.5 7.5 0 0 1 15 0"
              {...common}
              fill={filled ? color : 'none'}
              fillOpacity={filled ? 0.2 : 0}
            />
          </>
        );
      case 'settings':
        return (
          <>
            <Circle cx="12" cy="12" r="3" {...common} />
            <Path
              d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
              {...common}
            />
          </>
        );
      case 'arrow-right':
        return (
          <>
            <Line x1="5" y1="12" x2="19" y2="12" {...common} />
            <Polyline points="13 6 19 12 13 18" {...common} />
          </>
        );
      case 'arrow-left':
        return (
          <>
            <Line x1="19" y1="12" x2="5" y2="12" {...common} />
            <Polyline points="11 6 5 12 11 18" {...common} />
          </>
        );
      case 'search':
        return (
          <>
            <Circle cx="11" cy="11" r="6.8" {...common} />
            <Line x1="16.2" y1="16.2" x2="20.5" y2="20.5" {...common} />
          </>
        );
      case 'eye':
        return (
          <>
            <Path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" {...common} />
            <Circle cx="12" cy="12" r="2.6" {...common} />
          </>
        );
      case 'eye-off':
        return (
          <>
            <Path d="M9.9 5.8A9.8 9.8 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16.8 16.8 0 0 1-3.1 4" {...common} />
            <Path d="M6.4 7.7C4 9.4 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.5 0 2.8-.3 4-.9" {...common} />
            <Line x1="3.5" y1="3.5" x2="20.5" y2="20.5" {...common} />
          </>
        );
      case 'wallet':
        return (
          <>
            <Rect x="3" y="5.5" width="18" height="13.5" rx="2.5" {...common} />
            <Path d="M15.5 10.5H21v3.5h-5.5a1.75 1.75 0 0 1 0-3.5Z" {...common} />
          </>
        );
      case 'arrow-up-right':
        return (
          <>
            <Line x1="7" y1="17" x2="17" y2="7" {...common} />
            <Polyline points="9 7 17 7 17 15" {...common} />
          </>
        );
      case 'arrow-down-left':
        return (
          <>
            <Line x1="17" y1="7" x2="7" y2="17" {...common} />
            <Polyline points="15 17 7 17 7 9" {...common} />
          </>
        );
      case 'check-circle':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...common} />
            <Polyline points="8.5 12.2 11 14.7 15.8 9.5" {...common} />
          </>
        );
      case 'check':
        return <Polyline points="5 12.5 10 17.5 19.5 7.5" {...common} />;
      case 'plus':
        return (
          <>
            <Line x1="12" y1="5" x2="12" y2="19" {...common} />
            <Line x1="5" y1="12" x2="19" y2="12" {...common} />
          </>
        );
      case 'minus':
        return <Line x1="5.5" y1="12" x2="18.5" y2="12" {...common} />;
      case 'chevron-right':
        return <Polyline points="9.5 6 15.5 12 9.5 18" {...common} />;
      case 'chevron-left':
        return <Polyline points="14.5 6 8.5 12 14.5 18" {...common} />;
      case 'package':
        return (
          <>
            <Path d="M12 3L4 7.5v9L12 21l8-4.5v-9L12 3Z" {...common} />
            <Polyline points="4 7.5 12 12 20 7.5" {...common} />
            <Line x1="12" y1="12" x2="12" y2="21" {...common} />
          </>
        );
      case 'shopping-basket':
        return (
          <>
            <Path d="M4 10h16l-1.5 9a2 2 0 0 1-2 1.5h-9a2 2 0 0 1-2-1.5L4 10Z" {...common} />
            <Line x1="9" y1="10" x2="11" y2="4.5" {...common} />
            <Line x1="15" y1="10" x2="13" y2="4.5" {...common} />
            <Line x1="9.5" y1="14" x2="9.5" y2="17" {...common} />
            <Line x1="14.5" y1="14" x2="14.5" y2="17" {...common} />
          </>
        );
      case 'users':
        return (
          <>
            <Circle cx="9" cy="8.5" r="3.2" {...common} />
            <Path d="M3 19.5a6 6 0 0 1 12 0" {...common} />
            <Circle cx="16.5" cy="9.2" r="2.4" {...common} />
            <Path d="M16.5 14.5a4.5 4.5 0 0 1 4.5 4.5" {...common} />
          </>
        );
      case 'file-text':
        return (
          <>
            <Rect x="4.5" y="3.5" width="15" height="17" rx="2" {...common} />
            <Line x1="8.5" y1="9" x2="15.5" y2="9" {...common} />
            <Line x1="8.5" y1="13" x2="15.5" y2="13" {...common} />
            <Line x1="8.5" y1="16.5" x2="12.5" y2="16.5" {...common} />
          </>
        );
      case 'bar-chart':
        return (
          <>
            <Line x1="4" y1="20" x2="20" y2="20" {...common} />
            <Rect x="5.5" y="12.5" width="3" height="7.5" rx="1" {...common} />
            <Rect x="10.5" y="8" width="3" height="12" rx="1" {...common} />
            <Rect x="15.5" y="4.5" width="3" height="15.5" rx="1" {...common} />
          </>
        );
      case 'lock':
        return (
          <>
            <Rect x="5" y="10.5" width="14" height="10" rx="2.5" {...common} />
            <Path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" {...common} />
          </>
        );
      case 'delete':
        return (
          <>
            <Path d="M20.5 6H9.2L3.5 12l5.7 6h11.3a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 20.5 6Z" {...common} />
            <Line x1="12" y1="9.5" x2="17" y2="14.5" {...common} />
            <Line x1="17" y1="9.5" x2="12" y2="14.5" {...common} />
          </>
        );
      case 'x':
        return (
          <>
            <Line x1="6" y1="6" x2="18" y2="18" {...common} />
            <Line x1="18" y1="6" x2="6" y2="18" {...common} />
          </>
        );
      case 'alert-circle':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...common} />
            <Line x1="12" y1="8" x2="12" y2="12.5" {...common} />
            <Circle cx="12" cy="16" r="0.8" fill={color} stroke="none" />
          </>
        );
      case 'trending-up':
        return (
          <>
            <Polyline points="3.5 16.5 9.5 10.5 13.5 14.5 20.5 7.5" {...common} />
            <Polyline points="15.5 7.5 20.5 7.5 20.5 12.5" {...common} />
          </>
        );
      case 'message-circle':
        return (
          <Path
            d="M20 11.5a8 8 0 0 1-11.9 7L4 20l1.5-3.9A8 8 0 1 1 20 11.5Z"
            {...common}
          />
        );
      case 'whatsapp':
        return (
          <>
            <Path
              d="M12.04 2.5C6.8 2.5 2.55 6.72 2.55 11.92c0 1.66.44 3.28 1.27 4.71L2.5 21.5l5.02-1.31a9.52 9.52 0 0 0 4.52 1.14h.01c5.23 0 9.48-4.22 9.48-9.42 0-2.52-.99-4.88-2.78-6.66a9.47 9.47 0 0 0-6.71-2.75Zm0 17.24h-.01a7.9 7.9 0 0 1-4.01-1.09l-.29-.17-2.98.78.8-2.89-.19-.3a7.77 7.77 0 0 1-1.2-4.15c0-4.32 3.55-7.83 7.92-7.83 2.11 0 4.1.82 5.59 2.3a7.76 7.76 0 0 1 2.32 5.54c0 4.32-3.55 7.81-7.91 7.81Z"
              fill={color}
              stroke="none"
            />
            <Path
              d="M16.38 14.12c-.24-.12-1.4-.69-1.62-.77-.22-.08-.37-.12-.53.12-.16.24-.61.76-.75.92-.14.16-.28.18-.51.06-.24-.12-1-.37-1.91-1.17-.71-.62-1.18-1.4-1.32-1.63-.14-.24-.01-.36.11-.48.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.53-1.27-.73-1.74-.19-.46-.39-.4-.53-.4h-.45c-.16 0-.42.06-.63.3-.22.24-.83.81-.83 1.97 0 1.16.85 2.29.97 2.45.12.16 1.67 2.53 4.05 3.55.57.24 1.01.39 1.35.5.57.18 1.08.15 1.49.09.45-.07 1.4-.57 1.6-1.12.2-.55.2-1.02.14-1.12-.06-.1-.22-.16-.46-.28Z"
              fill={color}
              stroke="none"
            />
          </>
        );
      case 'share':
        return (
          <>
            <Path d="M4 13.5v5a1.5 1.5 0 0 0 1.5 1.5h13a1.5 1.5 0 0 0 1.5-1.5v-5" {...common} />
            <Polyline points="8 8.5 12 4.5 16 8.5" {...common} />
            <Line x1="12" y1="4.5" x2="12" y2="15" {...common} />
          </>
        );
      case 'copy':
        return (
          <>
            <Rect x="9" y="9" width="11" height="11" rx="2" {...common} />
            <Path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" {...common} />
          </>
        );
      case 'camera':
        return (
          <>
            <Path d="M4 8.5A2 2 0 0 1 6 6.5h2l1.5-2h5l1.5 2h2a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8.5Z" {...common} />
            <Circle cx="12" cy="13" r="3" {...common} />
          </>
        );
      case 'trash':
        return (
          <>
            <Line x1="4.5" y1="6.5" x2="19.5" y2="6.5" {...common} />
            <Path d="M9.5 6.5V4.8a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1.7" {...common} />
            <Path d="M6.5 6.5l1 12.5a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5l1-12.5" {...common} />
          </>
        );
      case 'calendar':
        return (
          <>
            <Rect x="4" y="5.5" width="16" height="15" rx="2.5" {...common} />
            <Line x1="4" y1="10" x2="20" y2="10" {...common} />
            <Line x1="8.5" y1="3.5" x2="8.5" y2="7" {...common} />
            <Line x1="15.5" y1="3.5" x2="15.5" y2="7" {...common} />
          </>
        );
      case 'book-open':
        return (
          <>
            <Path
              d="M3 5.5A2.5 2.5 0 0 1 5.5 4H10a2.5 2.5 0 0 1 2 1 2.5 2.5 0 0 1 2-1h4.5A2.5 2.5 0 0 1 21 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14a2 2 0 0 0-2 1.5A2 2 0 0 0 10 20H4.5A1.5 1.5 0 0 1 3 18.5v-13Z"
              {...common}
            />
            <Line x1="12" y1="5" x2="12" y2="20" {...common} />
            <Line x1="6" y1="8.5" x2="9.2" y2="8.5" {...common} />
            <Line x1="14.8" y1="8.5" x2="18" y2="8.5" {...common} />
          </>
        );
      default:
        return <Circle cx="12" cy="12" r="8" {...common} />;
    }
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {renderPaths()}
    </Svg>
  );
};
