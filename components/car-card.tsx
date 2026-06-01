import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Car } from '@/types';
import { formatKm } from '@/utils';
import { Card } from './card';
import { ThemedText } from './themed-text';

interface Props {
  car: Car;
  onPress: () => void;
  onLongPress?: () => void;
}

export function CarCard({ car, onPress, onLongPress }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  return (
    <TouchableOpacity onPress={onPress} onLongPress={onLongPress} activeOpacity={0.8}>
      <Card style={styles.card}>
        <View style={[styles.iconBox, { backgroundColor: colors.tint + '22' }]}>
          <MaterialCommunityIcons name="car" size={32} color={colors.tint} />
        </View>
        <View style={styles.info}>
          <ThemedText style={styles.name}>{car.name}</ThemedText>
          <ThemedText style={[styles.sub, { color: colors.muted }]}>
            {car.brand} {car.model} · {car.year}
          </ThemedText>
          {car.plate && (
            <ThemedText style={[styles.plate, { color: colors.muted }]}>{car.plate}</ThemedText>
          )}
        </View>
        <View style={styles.mileageBox}>
          <ThemedText style={[styles.mileage, { color: colors.tint }]}>
            {formatKm(car.currentMileage)}
          </ThemedText>
          <MaterialCommunityIcons name="chevron-right" size={20} color={colors.muted} />
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
  },
  sub: {
    fontSize: 13,
  },
  plate: {
    fontSize: 12,
    fontWeight: '500',
  },
  mileageBox: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 2,
  },
  mileage: {
    fontSize: 14,
    fontWeight: '700',
  },
});
