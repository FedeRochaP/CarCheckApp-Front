import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, { useState } from 'react';
import { Modal, StyleSheet, Switch, TextInput, TouchableOpacity, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useToast } from '@/hooks/use-toast';
import { useStore } from '@/store';
import { InsuranceFrequency } from '@/types';
import { formatDateInput, generateId, parseDateInput } from '@/utils';

interface Props {
  carId: string;
  visible: boolean;
  onClose: () => void;
}

export function InsuranceModal({ carId, visible, onClose }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { showToast } = useToast();
  const addInsuranceRecord = useStore((s) => s.addInsuranceRecord);

  const today = formatDateInput(new Date().toISOString());
  const [startDate, setStartDate] = useState(today);
  const [frequency, setFrequency] = useState<InsuranceFrequency>('annual');
  const [provider, setProvider] = useState('');

  const reset = () => {
    setStartDate(today);
    setFrequency('annual');
    setProvider('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSave = () => {
    const parsed = parseDateInput(startDate);
    if (!parsed) {
      showToast('Fecha inválida. Usá el formato DD/MM/AAAA', 'error');
      return;
    }

    addInsuranceRecord({
      id: generateId(),
      carId,
      startDate: parsed.toISOString(),
      frequency,
      provider: provider.trim() || undefined,
    });

    showToast('Seguro registrado correctamente', 'success');
    handleClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={[styles.box, { backgroundColor: colors.card }]}>
          <View style={styles.handle} />
          <ThemedText style={styles.title}>Registrar seguro</ThemedText>

          <ThemedText style={[styles.label, { color: colors.muted }]}>FECHA DE INICIO</ThemedText>
          <TextInput
            style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
            placeholder="DD/MM/AAAA"
            placeholderTextColor={colors.muted}
            value={startDate}
            onChangeText={setStartDate}
            keyboardType="number-pad"
          />

          <ThemedText style={[styles.label, { color: colors.muted }]}>FRECUENCIA</ThemedText>
          <View style={[styles.segmented, { borderColor: colors.border }]}>
            {(['monthly', 'annual'] as InsuranceFrequency[]).map((f) => {
              const selected = frequency === f;
              return (
                <TouchableOpacity
                  key={f}
                  style={[styles.segment, selected && { backgroundColor: colors.tint }]}
                  onPress={() => setFrequency(f)}
                >
                  <ThemedText style={[styles.segmentLabel, { color: selected ? '#fff' : colors.text }]}>
                    {f === 'monthly' ? 'Mensual' : 'Anual'}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </View>

          <ThemedText style={[styles.label, { color: colors.muted }]}>COMPAÑÍA (OPCIONAL)</ThemedText>
          <TextInput
            style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
            placeholder="Ej: La Caja, MAPFRE..."
            placeholderTextColor={colors.muted}
            value={provider}
            onChangeText={setProvider}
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
  segmented: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 16,
  },
  segment: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  segmentLabel: { fontSize: 14, fontWeight: '600' },
  actions: { gap: 10, marginTop: 8 },
});
