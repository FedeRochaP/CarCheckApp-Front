import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/card';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useNotifications } from '@/hooks/use-notifications';
import { useStore } from '@/store';

const PRESETS = [
  { label: '7 días', value: 7 },
  { label: '15 días', value: 15 },
  { label: '1 mes', value: 30 },
  { label: '3 meses', value: 90 },
  { label: '6 meses', value: 180 },
];

export default function SettingsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const settings = useStore((s) => s.notificationSettings);
  const updateNotificationSettings = useStore((s) => s.updateNotificationSettings);
  const { requestPermissions } = useNotifications();

  const isPreset = PRESETS.some((p) => p.value === settings.intervalDays);
  const [usePreset, setUsePreset] = useState(isPreset);
  const [rawDays, setRawDays] = useState(String(settings.intervalDays));

  const handleToggle = async (value: boolean) => {
    if (value) {
      const granted = await requestPermissions();
      if (!granted) return;
    }
    updateNotificationSettings({ enabled: value });
  };

  const handleRawDaysChange = (v: string) => {
    setRawDays(v);
    const n = parseInt(v, 10);
    if (!isNaN(n) && n > 0) updateNotificationSettings({ intervalDays: n });
  };

  const handlePresetSelect = (value: number) => {
    updateNotificationSettings({ intervalDays: value });
    setRawDays(String(value));
  };

  const handleModeSwitch = (val: boolean) => {
    setUsePreset(val);
    if (val) {
      const closest = PRESETS.reduce((prev, curr) =>
        Math.abs(curr.value - settings.intervalDays) < Math.abs(prev.value - settings.intervalDays) ? curr : prev,
      );
      handlePresetSelect(closest.value);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText style={styles.title}>Configuración</ThemedText>

        <ThemedText style={[styles.section, { color: colors.muted }]}>NOTIFICACIONES</ThemedText>
        <Card style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowInfo}>
              <ThemedText style={styles.rowLabel}>Recordatorio de kilometraje</ThemedText>
              <ThemedText style={[styles.rowDesc, { color: colors.muted }]}>
                Recibí un recordatorio periódico para ingresar el km actual
              </ThemedText>
            </View>
            <Switch
              value={settings.enabled}
              onValueChange={handleToggle}
              trackColor={{ false: colors.border, true: colors.tint }}
            />
          </View>

          {settings.enabled && (
            <View style={[styles.separator, { borderTopColor: colors.border }]}>
              {/* Mode toggle */}
              <View style={[styles.modeRow, { marginTop: 14 }]}>
                <ThemedText style={[styles.modeLabel, { color: colors.muted }]}>Usar opciones predefinidas</ThemedText>
                <Switch
                  value={usePreset}
                  onValueChange={handleModeSwitch}
                  trackColor={{ false: colors.border, true: colors.tint }}
                  style={styles.modeSwitch}
                />
              </View>

              {usePreset ? (
                <View style={styles.presets}>
                  {PRESETS.map((p) => {
                    const selected = settings.intervalDays === p.value;
                    return (
                      <TouchableOpacity
                        key={p.value}
                        onPress={() => handlePresetSelect(p.value)}
                        style={[
                          styles.presetChip,
                          {
                            backgroundColor: selected ? colors.tint : colors.background,
                            borderColor: selected ? colors.tint : colors.border,
                          },
                        ]}
                      >
                        <ThemedText style={[styles.presetLabel, { color: selected ? '#fff' : colors.text }]}>
                          {p.label}
                        </ThemedText>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ) : (
                <View style={styles.manualRow}>
                  <TextInput
                    style={[styles.manualInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                    value={rawDays}
                    onChangeText={handleRawDaysChange}
                    keyboardType="number-pad"
                    selectTextOnFocus
                  />
                  <ThemedText style={[styles.manualSuffix, { color: colors.muted }]}>días</ThemedText>
                </View>
              )}
            </View>
          )}
        </Card>

        <ThemedText style={[styles.section, { color: colors.muted }]}>ACERCA DE</ThemedText>
        <Card style={styles.card}>
          <View style={styles.row}>
            <ThemedText style={styles.rowLabel}>Service Control</ThemedText>
            <ThemedText style={{ color: colors.muted }}>v1.0.0</ThemedText>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 110 },
  title: { fontSize: 28, fontWeight: '800', paddingTop: 8, marginBottom: 24 },
  section: { fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginBottom: 8, marginTop: 16 },
  card: { marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  rowInfo: { flex: 1 },
  rowLabel: { fontSize: 15, fontWeight: '500' },
  rowDesc: { fontSize: 12, marginTop: 2, lineHeight: 16 },
  separator: { borderTopWidth: StyleSheet.hairlineWidth },
  modeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  modeLabel: { fontSize: 13 },
  modeSwitch: { transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  presetChip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  presetLabel: { fontSize: 13, fontWeight: '500' },
  manualRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  manualInput: {
    width: 80,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  manualSuffix: { fontSize: 15 },
});
