import React, { useState } from 'react';
import { Modal, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useToast } from '@/hooks/use-toast';
import { useStore } from '@/store';
import { RtoResult, RtoValidYears } from '@/types';
import { addDaysToIso, defaultRtoValidYears, formatDateInput, generateId, parseDateInput } from '@/utils';

interface Props {
  carId: string;
  carYear: number;
  visible: boolean;
  onClose: () => void;
}

export function RtoModal({ carId, carYear, visible, onClose }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { showToast } = useToast();
  const addRtoRecord = useStore((s) => s.addRtoRecord);

  const smartDefault = defaultRtoValidYears(carYear);
  const today = formatDateInput(new Date().toISOString());

  const [date, setDate] = useState(today);
  const [result, setResult] = useState<RtoResult>('approved');
  const [validYears, setValidYears] = useState<RtoValidYears>(smartDefault);
  const [notes, setNotes] = useState('');

  const reset = () => {
    setDate(today);
    setResult('approved');
    setValidYears(smartDefault);
    setNotes('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSave = () => {
    const parsed = parseDateInput(date);
    if (!parsed) {
      showToast('Fecha inválida. Usá el formato DD/MM/AAAA', 'error');
      return;
    }

    const iso = parsed.toISOString();
    addRtoRecord({
      id: generateId(),
      carId,
      date: iso,
      result,
      validYears,
      repairDeadline: result === 'conditional' ? addDaysToIso(iso, 60) : undefined,
      notes: notes.trim() || undefined,
    });

    const msg =
      result === 'approved'
        ? `RTO aprobada. Válida por ${validYears} año${validYears > 1 ? 's' : ''}.`
        : 'RTO condicional registrada. Tenés 60 días para realizar las reparaciones.';
    showToast(msg, result === 'approved' ? 'success' : 'info');
    handleClose();
  };

  const VALID_YEARS_OPTIONS: RtoValidYears[] = [1, 2, 5];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={[styles.box, { backgroundColor: colors.card }]}>
          <View style={styles.handle} />
          <ThemedText style={styles.title}>Registrar RTO</ThemedText>

          <ThemedText style={[styles.label, { color: colors.muted }]}>FECHA DE REALIZACIÓN</ThemedText>
          <TextInput
            style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
            placeholder="DD/MM/AAAA"
            placeholderTextColor={colors.muted}
            value={date}
            onChangeText={setDate}
            keyboardType="number-pad"
          />

          <ThemedText style={[styles.label, { color: colors.muted }]}>RESULTADO</ThemedText>
          <View style={[styles.segmented, { borderColor: colors.border }]}>
            {(['approved', 'conditional'] as RtoResult[]).map((r) => {
              const selected = result === r;
              const bg = selected ? (r === 'approved' ? colors.success : colors.warning ?? '#f59e0b') : 'transparent';
              return (
                <TouchableOpacity
                  key={r}
                  style={[styles.segment, { backgroundColor: bg }]}
                  onPress={() => setResult(r)}
                >
                  <ThemedText style={[styles.segmentLabel, { color: selected ? '#fff' : colors.text }]}>
                    {r === 'approved' ? '✓ Aprobada' : '⚠ Condicional'}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </View>

          {result === 'conditional' && (
            <View style={[styles.warningBox, { backgroundColor: (colors.warning ?? '#f59e0b') + '20', borderColor: colors.warning ?? '#f59e0b' }]}>
              <ThemedText style={[styles.warningText, { color: colors.warning ?? '#f59e0b' }]}>
                Tenés 60 días para realizar las reparaciones y volver a la verificación, o deberás realizar la RTO completa nuevamente.
              </ThemedText>
            </View>
          )}

          <ThemedText style={[styles.label, { color: colors.muted }]}>
            VIGENCIA (sugerido: {smartDefault} año{smartDefault > 1 ? 's' : ''} según el año del auto)
          </ThemedText>
          <View style={styles.yearsRow}>
            {VALID_YEARS_OPTIONS.map((y) => {
              const selected = validYears === y;
              return (
                <TouchableOpacity
                  key={y}
                  style={[styles.yearChip, { borderColor: selected ? colors.tint : colors.border, backgroundColor: selected ? colors.tint : 'transparent' }]}
                  onPress={() => setValidYears(y)}
                >
                  <ThemedText style={[styles.yearLabel, { color: selected ? '#fff' : colors.text }]}>
                    {y === 5 ? '5 años' : `${y} año${y > 1 ? 's' : ''}`}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </View>

          <ThemedText style={[styles.label, { color: colors.muted }]}>NOTAS (OPCIONAL)</ThemedText>
          <TextInput
            style={[styles.input, styles.notesInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
            placeholder="Ej: Observaciones del inspector..."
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
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  box: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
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
  segment: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  segmentLabel: { fontSize: 14, fontWeight: '600' },
  warningBox: { borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 16 },
  warningText: { fontSize: 13, lineHeight: 18 },
  yearsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  yearChip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  yearLabel: { fontSize: 14, fontWeight: '600' },
  actions: { gap: 10, marginTop: 8 },
});
