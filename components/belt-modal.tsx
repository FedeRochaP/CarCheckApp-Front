import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Switch, TextInput, TouchableOpacity, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useToast } from '@/hooks/use-toast';
import { useStore } from '@/store';
import { BeltRecord, DrivetrainType } from '@/types';
import { addMonthsToIso, formatDateInput, generateId, parseDateInput } from '@/utils';

// Default service intervals
const TIMING_BELT_KM = 60000;
const TIMING_BELT_MONTHS = 48;
const ACCESSORY_BELT_KM = 60000;
const ACCESSORY_BELT_MONTHS = 48;

interface Props {
  carId: string;
  currentMileage: number;
  visible: boolean;
  onClose: () => void;
}

export function BeltModal({ carId, currentMileage, visible, onClose }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { showToast } = useToast();
  const addBeltRecord = useStore((s) => s.addBeltRecord);

  const today = formatDateInput(new Date().toISOString());

  const [drivetrainType, setDrivetrainType] = useState<DrivetrainType>('belt');
  const [date, setDate] = useState(today);
  const [mileage, setMileage] = useState(String(currentMileage));

  // Belt-specific state
  const [timingReplaced, setTimingReplaced] = useState(true);
  const [accessoryReplaced, setAccessoryReplaced] = useState(true);
  const [timingKm, setTimingKm] = useState(String(TIMING_BELT_KM));
  const [timingMonths, setTimingMonths] = useState(String(TIMING_BELT_MONTHS));
  const [accessoryKm, setAccessoryKm] = useState(String(ACCESSORY_BELT_KM));
  const [accessoryMonths, setAccessoryMonths] = useState(String(ACCESSORY_BELT_MONTHS));

  // Common
  const [cost, setCost] = useState('');
  const [notes, setNotes] = useState('');

  const reset = () => {
    setDrivetrainType('belt');
    setDate(today);
    setMileage(String(currentMileage));
    setTimingReplaced(true);
    setAccessoryReplaced(true);
    setTimingKm(String(TIMING_BELT_KM));
    setTimingMonths(String(TIMING_BELT_MONTHS));
    setAccessoryKm(String(ACCESSORY_BELT_KM));
    setAccessoryMonths(String(ACCESSORY_BELT_MONTHS));
    setCost('');
    setNotes('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  // Computed next service
  const computedNextKmTiming = (() => {
    const km = parseInt(mileage, 10);
    const iv = parseInt(timingKm, 10);
    if (!isNaN(km) && !isNaN(iv) && iv > 0) return km + iv;
    return null;
  })();

  const computedNextDateTiming = (() => {
    const parsed = parseDateInput(date);
    const months = parseInt(timingMonths, 10);
    if (parsed && !isNaN(months) && months > 0) return addMonthsToIso(parsed.toISOString(), months);
    return null;
  })();

  const computedNextKmAccessory = (() => {
    const km = parseInt(mileage, 10);
    const iv = parseInt(accessoryKm, 10);
    if (!isNaN(km) && !isNaN(iv) && iv > 0) return km + iv;
    return null;
  })();

  const computedNextDateAccessory = (() => {
    const parsed = parseDateInput(date);
    const months = parseInt(accessoryMonths, 10);
    if (parsed && !isNaN(months) && months > 0) return addMonthsToIso(parsed.toISOString(), months);
    return null;
  })();

  const handleSave = () => {
    const parsed = parseDateInput(date);
    if (!parsed) {
      showToast('Fecha inválida. Usá el formato DD/MM/AAAA', 'error');
      return;
    }
    const km = parseInt(mileage, 10);
    if (isNaN(km) || km < 0) {
      showToast('Kilometraje inválido', 'error');
      return;
    }
    if (drivetrainType === 'belt' && !timingReplaced && !accessoryReplaced) {
      showToast('Seleccioná al menos una correa para registrar', 'error');
      return;
    }

    const iso = parsed.toISOString();
    const record: BeltRecord = {
      id: generateId(),
      carId,
      date: iso,
      mileage: km,
      drivetrainType,
      cost: cost.trim() ? parseFloat(cost.replace(',', '.')) : undefined,
      notes: notes.trim() || undefined,
    };

    if (drivetrainType === 'belt') {
      if (timingReplaced) {
        record.timingBeltReplaced = true;
        record.nextKmTiming = computedNextKmTiming ?? undefined;
        record.nextDateTiming = computedNextDateTiming ?? undefined;
      }
      if (accessoryReplaced) {
        record.accessoryBeltReplaced = true;
        record.nextKmAccessory = computedNextKmAccessory ?? undefined;
        record.nextDateAccessory = computedNextDateAccessory ?? undefined;
      }
    }

    addBeltRecord(record);
    showToast(
      drivetrainType === 'chain'
        ? 'Inspección de cadena registrada'
        : 'Service de correas registrado correctamente',
      'success',
    );
    handleClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={[styles.box, { backgroundColor: colors.card }]}>
          <View style={styles.handle} />
          <ThemedText style={styles.title}>Correa / Cadena</ThemedText>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

            {/* Drivetrain type */}
            <ThemedText style={[styles.label, { color: colors.muted }]}>TIPO DE TRANSMISIÓN</ThemedText>
            <View style={[styles.segmented, { borderColor: colors.border }]}>
              {(['belt', 'chain'] as DrivetrainType[]).map((t) => {
                const selected = drivetrainType === t;
                return (
                  <TouchableOpacity
                    key={t}
                    style={[styles.segment, { backgroundColor: selected ? colors.tint : 'transparent' }]}
                    onPress={() => setDrivetrainType(t)}
                  >
                    <MaterialCommunityIcons
                      name={t === 'belt' ? 'link-variant' : 'link-lock'}
                      size={15}
                      color={selected ? '#fff' : colors.muted}
                      style={{ marginRight: 5 }}
                    />
                    <ThemedText style={[styles.segmentLabel, { color: selected ? '#fff' : colors.text }]}>
                      {t === 'belt' ? 'Correa' : 'Cadena'}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Date */}
            <ThemedText style={[styles.label, { color: colors.muted }]}>FECHA</ThemedText>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder="DD/MM/AAAA"
              placeholderTextColor={colors.muted}
              value={date}
              onChangeText={setDate}
              keyboardType="number-pad"
            />

            {/* Mileage */}
            <ThemedText style={[styles.label, { color: colors.muted }]}>KILOMETRAJE</ThemedText>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder="Ej: 85000"
              placeholderTextColor={colors.muted}
              value={mileage}
              onChangeText={setMileage}
              keyboardType="number-pad"
            />

            {/* Belt-specific */}
            {drivetrainType === 'belt' && (
              <>
                <ThemedText style={[styles.label, { color: colors.muted }]}>¿QUÉ SE REEMPLAZÓ?</ThemedText>

                {/* Timing belt */}
                <View style={[styles.beltCard, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <View style={styles.beltCardHeader}>
                    <View style={styles.beltCardTitle}>
                      <MaterialCommunityIcons name="link-variant" size={16} color={timingReplaced ? colors.tint : colors.muted} />
                      <ThemedText style={[styles.beltCardLabel, { color: timingReplaced ? colors.text : colors.muted }]}>
                        Correa de distribución
                      </ThemedText>
                    </View>
                    <Switch
                      value={timingReplaced}
                      onValueChange={setTimingReplaced}
                      thumbColor={timingReplaced ? colors.tint : '#ccc'}
                      trackColor={{ false: colors.border, true: colors.tint + '55' }}
                    />
                  </View>
                  {timingReplaced && (
                    <View style={styles.intervalRow}>
                      <View style={styles.intervalField}>
                        <ThemedText style={[styles.intervalLabel, { color: colors.muted }]}>Km hasta próximo</ThemedText>
                        <TextInput
                          style={[styles.intervalInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                          value={timingKm}
                          onChangeText={setTimingKm}
                          keyboardType="number-pad"
                          placeholder="60000"
                          placeholderTextColor={colors.muted}
                        />
                      </View>
                      <View style={styles.intervalField}>
                        <ThemedText style={[styles.intervalLabel, { color: colors.muted }]}>Meses hasta próximo</ThemedText>
                        <TextInput
                          style={[styles.intervalInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                          value={timingMonths}
                          onChangeText={setTimingMonths}
                          keyboardType="number-pad"
                          placeholder="48"
                          placeholderTextColor={colors.muted}
                        />
                      </View>
                    </View>
                  )}
                  {timingReplaced && (computedNextKmTiming || computedNextDateTiming) && (
                    <View style={[styles.nextRow, { borderTopColor: colors.border }]}>
                      {computedNextKmTiming && (
                        <View style={styles.nextItem}>
                          <MaterialCommunityIcons name="counter" size={13} color={colors.success} />
                          <ThemedText style={[styles.nextValue, { color: colors.success }]}>
                            {computedNextKmTiming.toLocaleString('es-AR')} km
                          </ThemedText>
                        </View>
                      )}
                      {computedNextDateTiming && (
                        <View style={styles.nextItem}>
                          <MaterialCommunityIcons name="calendar" size={13} color={colors.success} />
                          <ThemedText style={[styles.nextValue, { color: colors.success }]}>
                            {new Date(computedNextDateTiming).toLocaleDateString('es-AR')}
                          </ThemedText>
                        </View>
                      )}
                    </View>
                  )}
                </View>

                {/* Accessory belt */}
                <View style={[styles.beltCard, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <View style={styles.beltCardHeader}>
                    <View style={styles.beltCardTitle}>
                      <MaterialCommunityIcons name="link-variant" size={16} color={accessoryReplaced ? colors.tint : colors.muted} />
                      <ThemedText style={[styles.beltCardLabel, { color: accessoryReplaced ? colors.text : colors.muted }]}>
                        Correa de accesorios
                      </ThemedText>
                    </View>
                    <Switch
                      value={accessoryReplaced}
                      onValueChange={setAccessoryReplaced}
                      thumbColor={accessoryReplaced ? colors.tint : '#ccc'}
                      trackColor={{ false: colors.border, true: colors.tint + '55' }}
                    />
                  </View>
                  {accessoryReplaced && (
                    <View style={styles.intervalRow}>
                      <View style={styles.intervalField}>
                        <ThemedText style={[styles.intervalLabel, { color: colors.muted }]}>Km hasta próximo</ThemedText>
                        <TextInput
                          style={[styles.intervalInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                          value={accessoryKm}
                          onChangeText={setAccessoryKm}
                          keyboardType="number-pad"
                          placeholder="60000"
                          placeholderTextColor={colors.muted}
                        />
                      </View>
                      <View style={styles.intervalField}>
                        <ThemedText style={[styles.intervalLabel, { color: colors.muted }]}>Meses hasta próximo</ThemedText>
                        <TextInput
                          style={[styles.intervalInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                          value={accessoryMonths}
                          onChangeText={setAccessoryMonths}
                          keyboardType="number-pad"
                          placeholder="48"
                          placeholderTextColor={colors.muted}
                        />
                      </View>
                    </View>
                  )}
                  {accessoryReplaced && (computedNextKmAccessory || computedNextDateAccessory) && (
                    <View style={[styles.nextRow, { borderTopColor: colors.border }]}>
                      {computedNextKmAccessory && (
                        <View style={styles.nextItem}>
                          <MaterialCommunityIcons name="counter" size={13} color={colors.success} />
                          <ThemedText style={[styles.nextValue, { color: colors.success }]}>
                            {computedNextKmAccessory.toLocaleString('es-AR')} km
                          </ThemedText>
                        </View>
                      )}
                      {computedNextDateAccessory && (
                        <View style={styles.nextItem}>
                          <MaterialCommunityIcons name="calendar" size={13} color={colors.success} />
                          <ThemedText style={[styles.nextValue, { color: colors.success }]}>
                            {new Date(computedNextDateAccessory).toLocaleDateString('es-AR')}
                          </ThemedText>
                        </View>
                      )}
                    </View>
                  )}
                </View>
              </>
            )}

            {/* Chain info */}
            {drivetrainType === 'chain' && (
              <View style={[styles.infoCard, { backgroundColor: colors.tint + '15', borderColor: colors.tint + '40' }]}>
                <MaterialCommunityIcons name="information-outline" size={16} color={colors.tint} />
                <ThemedText style={[styles.infoText, { color: colors.text }]}>
                  La cadena de distribución no tiene un intervalo de reemplazo fijo — dura toda la vida del motor en condiciones normales. Este registro documenta inspecciones o reemplazos puntuales.
                </ThemedText>
              </View>
            )}

            {/* Cost */}
            <ThemedText style={[styles.label, { color: colors.muted }]}>COSTO (OPCIONAL)</ThemedText>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder="$ 0.00"
              placeholderTextColor={colors.muted}
              value={cost}
              onChangeText={setCost}
              keyboardType="decimal-pad"
            />

            {/* Notes */}
            <ThemedText style={[styles.label, { color: colors.muted }]}>NOTAS (OPCIONAL)</ThemedText>
            <TextInput
              style={[styles.input, styles.notesInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder={
                drivetrainType === 'belt'
                  ? 'Ej: Reemplacé también el tensor y la polea'
                  : 'Ej: Inspección preventiva, todo en orden'
              }
              placeholderTextColor={colors.muted}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={2}
            />

            <View style={styles.actions}>
              <AppButton label="Guardar" icon="content-save" onPress={handleSave} />
              <AppButton label="Cancelar" variant="ghost" onPress={handleClose} />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  box: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, maxHeight: '90%' },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#ccc', alignSelf: 'center', marginBottom: 16 },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 20 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginBottom: 8, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 16,
  },
  notesInput: { height: 64, textAlignVertical: 'top', paddingTop: 10 },
  segmented: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 16,
  },
  segment: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10 },
  segmentLabel: { fontSize: 14, fontWeight: '600' },
  beltCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  beltCardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  beltCardTitle: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  beltCardLabel: { fontSize: 14, fontWeight: '600' },
  intervalRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  intervalField: { flex: 1 },
  intervalLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 0.4, marginBottom: 4 },
  intervalInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 14,
  },
  nextRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  nextItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  nextValue: { fontSize: 12, fontWeight: '700' },
  infoCard: {
    flexDirection: 'row',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  infoText: { flex: 1, fontSize: 13, lineHeight: 19 },
  actions: { gap: 10, marginTop: 8, marginBottom: 8 },
});
