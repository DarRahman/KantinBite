import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { formatRupiah } from '../utils/formatters';

export const DonutIncomeRatio = ({ posAmount = 145000, consignmentAmount = 175000 }) => {
  const [focusChannel, setFocusChannel] = useState('all'); // 'all' | 'pos' | 'canteen'
  const total = Math.max(1, posAmount + consignmentAmount);
  const posRatio = Math.round((posAmount / total) * 100);
  const csnRatio = 100 - posRatio;

  const size = 86;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const posStrokeDashoffset = circumference - (circumference * posRatio) / 100;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() =>
        setFocusChannel((prev) =>
          prev === 'all' ? 'canteen' : prev === 'canteen' ? 'pos' : 'all'
        )
      }
      style={styles.container}
    >
      <View style={styles.donutWrap}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#EA580C"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#059669"
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={posStrokeDashoffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        <View style={styles.centerTextWrap}>
          <Text style={styles.centerNumber}>
            {focusChannel === 'canteen' ? `${csnRatio}%` : `${posRatio}%`}
          </Text>
          <Text style={styles.centerLabel}>
            {focusChannel === 'canteen' ? 'Kantin' : 'Kasir'}
          </Text>
        </View>
      </View>

      <View style={styles.legendWrap}>
        <Text style={styles.cardHeaderTitle}>Porsi Sumber Pemasukan</Text>
        <View style={styles.legendRow}>
          <View style={[styles.barSwatch, { backgroundColor: '#059669' }]} />
          <Text style={styles.legendTitle}>Kasir Eceran</Text>
          <Text style={styles.legendAmount}>{formatRupiah(posAmount)} ({posRatio}%)</Text>
        </View>

        <View style={styles.legendRow}>
          <View style={[styles.barSwatch, { backgroundColor: '#EA580C' }]} />
          <Text style={styles.legendTitle}>Setoran Kantin</Text>
          <Text style={styles.legendAmount}>{formatRupiah(consignmentAmount)} ({csnRatio}%)</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFDF9',
    borderRadius: 22,
    padding: 15,
    borderWidth: 1.5,
    borderColor: '#FED7AA',
    borderBottomWidth: 4,
    borderBottomColor: '#FDBA74',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  donutWrap: {
    width: 86,
    height: 86,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  centerTextWrap: {
    position: 'absolute',
    alignItems: 'center',
  },
  centerNumber: {
    fontSize: 14,
    fontWeight: '900',
    color: '#431407',
  },
  centerLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#9A3412',
  },
  legendWrap: {
    flex: 1,
  },
  cardHeaderTitle: {
    fontSize: 13.5,
    fontWeight: '900',
    color: '#431407',
    marginBottom: 6,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 3.5,
  },
  barSwatch: {
    width: 14,
    height: 6,
    borderRadius: 3,
    marginRight: 8,
  },
  legendTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#78350F',
    flex: 1,
  },
  legendAmount: {
    fontSize: 11.5,
    fontWeight: '900',
    color: '#431407',
  },
});
