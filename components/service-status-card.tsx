import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { SERVICE_ICONS, SERVICE_LABELS } from '@/constants/services';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ServiceType } from '@/types';
import { formatDate, formatKm, serviceStatus } from '@/utils';
import { Card } from './card';
import { ThemedText } from './themed-text';

interface Props {
  type: ServiceType;
  lastDate?: string;
  lastMileage?: number;
  remainingKm: number | null;
  onPress?: () => void;
}

const STATUS_COLORS = {
  ok: { bg: '#D1FAE5', icon: '#16A34A' },
  soon: { bg: '#FEF9C3', icon: '#CA8A04' },
  overdue: { bg: '#FEE2E2', icon: '#DC2626' },
  unknown: { bg: '#F3F4F6', icon: '#6B7280' },
};

export function ServiceStatusCard({ type, lastDate, lastMileage, remainingKm, onPress }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const hasRecord = lastDate !== undefined && lastMileage !== undefined;
  const status = hasRecord ? serviceStatus(remainingKm, type) : 'unknown';
  const statusColors = STATUS_COLORS[status];

  const remainingLabel = !hasRecord
    ? 'Nunca realizado'
    : remainingKm === null
      ? 'Sin datos'
      : remainingKm <= 0
        ? `Atrasado ${formatKm(Math.abs(remainingKm))}`
        : `Faltan ${formatKm(remainingKm)}`;

  const content = (
    <Card style={styles.card}>
      <View style={[styles.iconWrapper, { backgroundColor: statusColors.bg }]}>
        <MaterialCommunityIcons
          name={(SERVICE_ICONS[type] ?? 'wrench') as any}
          size={22}
          color={statusColors.icon}
        />
      </View>
      <View style={styles.info}>
        <ThemedText style={styles.label}>{SERVICE_LABELS[type]}</ThemedText>
        <ThemedText style={[styles.meta, { color: colors.muted }]}>
          {hasRecord
            ? `Último: ${formatDate(lastDate!)} · ${formatKm(lastMileage!)}`
            : 'Tocá para registrar el primero'}
        </ThemedText>
      </View>
      <View style={styles.right}>
        <View style={[styles.badge, { backgroundColor: statusColors.bg }]}>
          <ThemedText style={[styles.badgeText, { color: statusColors.icon }]}>
            {remainingLabel}
          </ThemedText>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={16} color={colors.muted} />
      </View>
    </Card>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.75}>
        {content}
      </TouchableOpacity>
    );
  }
  return content;
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 12,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
  },
  meta: {
    fontSize: 12,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
