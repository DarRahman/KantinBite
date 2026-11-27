import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Rect, Ellipse, G } from 'react-native-svg';
import { COLORS, RADIUS } from '../theme/tokens';

/**
 * SnackThumbnail — Visual jajanan pasar proporsional yang penuh mengisi bingkai (bukan ikon mungil)
 * serta mendukung foto asli pedagang (`customImageUri`).
 */
export const SnackThumbnail = ({
  icon = 'risoles_rogout',
  customImageUri,
  size = 58,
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

  const getVisual = () => {
    switch (icon) {
      case 'risoles_rogout':
      case 'risoles':
        return {
          bg: '#F8EFE3',
          svg: (
            <G>
              {/* Bayangan lembut di piring */}
              <Ellipse cx="32" cy="48" rx="22" ry="5" fill="#E9D6BE" />
              {/* Risoles belakang */}
              <Rect x="10" y="21" width="34" height="16" rx="8" fill="#D9822B" transform="rotate(-12 27 29)" />
              {/* Risoles depan golden crispy */}
              <Rect x="14" y="27" width="38" height="17" rx="8.5" fill="#E89A3C" />
              <Rect x="17" y="30" width="32" height="6" rx="3" fill="#F4B760" opacity={0.75} />
              {/* Tekstur tepung panir */}
              <Circle cx="23" cy="37" r="1.4" fill="#B5651D" />
              <Circle cx="30" cy="39" r="1.3" fill="#B5651D" />
              <Circle cx="39" cy="36" r="1.5" fill="#B5651D" />
              <Circle cx="44" cy="39" r="1.2" fill="#B5651D" />
              {/* Cabai rawit hijau segar */}
              <Path d="M40 20 C45 18 50 21 51 25 C47 26 42 24 40 20 Z" fill="#1F8A5B" />
              <Path d="M38 19 L41 20" stroke="#145A3B" strokeWidth="2" strokeLinecap="round" />
            </G>
          ),
        };
      case 'pastel_telur':
      case 'pastel':
        return {
          bg: '#FAF0DF',
          svg: (
            <G>
              <Ellipse cx="32" cy="49" rx="22" ry="5" fill="#EAD7B9" />
              {/* Badan pastel setengah bulan */}
              <Path d="M10 38 C10 20 20 14 32 14 C44 14 54 20 54 38 C46 44 18 44 10 38 Z" fill="#E59A38" />
              <Path d="M15 35 C16 23 23 18 32 18 C41 18 48 23 49 35 C42 39 22 39 15 35 Z" fill="#F2B454" />
              {/* Pilinan pinggiran khas pastel */}
              <Circle cx="13" cy="37" r="3.4" fill="#CE7E22" />
              <Circle cx="19" cy="40" r="3.4" fill="#CE7E22" />
              <Circle cx="26" cy="41.5" r="3.4" fill="#CE7E22" />
              <Circle cx="33" cy="42" r="3.4" fill="#CE7E22" />
              <Circle cx="40" cy="41.5" r="3.4" fill="#CE7E22" />
              <Circle cx="47" cy="40" r="3.4" fill="#CE7E22" />
              <Circle cx="52" cy="37" r="3.2" fill="#CE7E22" />
              {/* Kilau panggang */}
              <Path d="M23 24 C27 21 35 21 40 24" stroke="#FDE2AA" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            </G>
          ),
        };
      case 'dadar_gulung':
      case 'dadar':
        return {
          bg: '#E8F4EC',
          svg: (
            <G>
              <Ellipse cx="32" cy="48" rx="22" ry="5" fill="#C9E4D2" />
              {/* Gulungan belakang */}
              <Rect x="10" y="21" width="38" height="15" rx="7.5" fill="#1E7D54" transform="rotate(-8 29 28)" />
              {/* Gulungan depan pandan */}
              <Rect x="13" y="28" width="40" height="16" rx="8" fill="#2FA36E" />
              {/* Bintik pori kulit dadar */}
              <Circle cx="22" cy="33" r="1.4" fill="#1D754E" />
              <Circle cx="30" cy="38" r="1.5" fill="#1D754E" />
              <Circle cx="37" cy="33" r="1.3" fill="#1D754E" />
              {/* Penampang spiral unti kelapa gula merah */}
              <Circle cx="45" cy="36" r="7.5" fill="#63C794" />
              <Circle cx="45" cy="36" r="5" fill="#7D431E" />
              <Circle cx="45" cy="36" r="2.2" fill="#A9602D" />
            </G>
          ),
        };
      case 'lemper_ayam':
      case 'lemper':
        return {
          bg: '#EAF3E6',
          svg: (
            <G>
              <Ellipse cx="32" cy="49" rx="22" ry="5" fill="#CFE1C6" />
              {/* Ujung daun pisang kiri & kanan */}
              <Path d="M6 34 L16 26 L16 42 Z" fill="#2B7A4B" />
              <Path d="M58 34 L48 26 L48 42 Z" fill="#2B7A4B" />
              {/* Badan lemper bungkus daun */}
              <Rect x="14" y="23" width="36" height="22" rx="7" fill="#3E965F" />
              <Rect x="14" y="28" width="36" height="5" fill="#54AF75" opacity={0.65} />
              {/* Lidi semat di ujung */}
              <Path d="M16 21 L16 47" stroke="#E0C08B" strokeWidth="2.4" strokeLinecap="round" />
              <Path d="M48 21 L48 47" stroke="#E0C08B" strokeWidth="2.4" strokeLinecap="round" />
              {/* Stiker pita kecil di tengah */}
              <Rect x="27" y="23" width="10" height="22" rx="2" fill="#F5F3EC" />
              <Circle cx="32" cy="34" r="2.6" fill="#1F6F4A" />
            </G>
          ),
        };
      case 'klepon_pandan':
      case 'klepon':
        return {
          bg: '#E9F5EE',
          svg: (
            <G>
              {/* Alas daun takir */}
              <Ellipse cx="32" cy="46" rx="22" ry="7" fill="#2A7B50" />
              <Ellipse cx="32" cy="45" rx="19" ry="5" fill="#3B9B67" />
              {/* 3 bola klepon pandan */}
              <Circle cx="23" cy="38" r="9.5" fill="#248B59" />
              <Circle cx="41" cy="38" r="9.5" fill="#248B59" />
              <Circle cx="32" cy="27" r="10" fill="#2FA66B" />
              {/* Taburan parutan kelapa putih */}
              <Circle cx="29" cy="24" r="1.7" fill="#FFFFFF" />
              <Circle cx="35" cy="25" r="1.5" fill="#FFFFFF" />
              <Circle cx="32" cy="29" r="1.6" fill="#FFFFFF" />
              <Circle cx="21" cy="36" r="1.5" fill="#FFFFFF" />
              <Circle cx="25" cy="39" r="1.5" fill="#FFFFFF" />
              <Circle cx="39" cy="36" r="1.6" fill="#FFFFFF" />
              <Circle cx="43" cy="39" r="1.4" fill="#FFFFFF" />
            </G>
          ),
        };
      case 'donat_kentang':
      case 'donat':
        return {
          bg: '#FBF0EC',
          svg: (
            <G>
              <Ellipse cx="32" cy="49" rx="20" ry="5" fill="#EDD6CE" />
              {/* Donat empuk keemasan */}
              <Circle cx="32" cy="33" r="18" fill="#E39D52" />
              {/* Taburan gula halus salju */}
              <Circle cx="32" cy="31" r="15.5" fill="#FFF8F1" />
              <Circle cx="32" cy="32" r="13.5" fill="#F4C78D" opacity={0.32} />
              {/* Lubang tengah donat */}
              <Circle cx="32" cy="32" r="6" fill="#FBF0EC" />
              {/* Meses/sprinkle warna lembut */}
              <Rect x="22" y="23" width="4" height="2" rx="1" fill="#D97757" transform="rotate(-25 24 24)" />
              <Rect x="38" y="24" width="4" height="2" rx="1" fill="#1F8A5B" transform="rotate(20 40 25)" />
              <Rect x="25" y="40" width="4" height="2" rx="1" fill="#C9564E" transform="rotate(15 27 41)" />
              <Rect x="39" y="38" width="4" height="2" rx="1" fill="#D49A3A" transform="rotate(-18 41 39)" />
            </G>
          ),
        };
      default:
        return {
          bg: '#F3F1EC',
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

  const visual = getVisual();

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
      <Svg width={size * 0.9} height={size * 0.9} viewBox="0 0 64 64">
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
    backgroundColor: COLORS.bgSurfaceSubtle,
  },
});
