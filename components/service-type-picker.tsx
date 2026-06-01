import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity } from 'react-native';

import { ALL_SERVICE_TYPES, SERVICE_ICONS, SERVICE_LABELS } from '@/constants/services';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ServiceType } from '@/types';
import { ThemedText } from './themed-text';

interface Props {
  value: ServiceType;
  onChange: (type: ServiceType) => void;
}

export function ServiceTypePicker({ value, onChange }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll}>
      {ALL_SERVICE_TYPES.map((type) => {
        const selected = type === value;
        return (
          <TouchableOpacity
            key={type}
            onPress={() => onChange(type)}
            style={[
              styles.chip,
              {
                backgroundColor: selected ? colors.tint : colors.card,
                borderColor: selected ? colors.tint : colors.border,
              },
            ]}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons
              name={(SERVICE_ICONS[type] ?? 'wrench') as any}
              size={16}
              color={selected ? '#fff' : colors.muted}
              style={styles.chipIcon}
            />
            <ThemedText
              style={[styles.chipLabel, { color: selected ? '#fff' : colors.text }]}
            >
              {SERVICE_LABELS[type]}
            </ThemedText>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    marginBottom: 14,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  chipIcon: {
    marginRight: 5,
  },
  chipLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
});
