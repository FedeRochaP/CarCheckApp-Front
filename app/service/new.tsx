import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { FormField } from '@/components/form-field';
import { ScreenHeader } from '@/components/screen-header';
import { ServiceTypePicker } from '@/components/service-type-picker';
import { ThemedText } from '@/components/themed-text';
import { ALL_SERVICE_TYPES, SERVICE_INTERVALS_KM, SERVICE_LABELS, TYPES_WITH_ATTRIBUTES } from '@/constants/services';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useStore } from '@/store';
import { ProductAttribute, ServiceRecord, ServiceType } from '@/types';
import { generateId } from '@/utils';

export default function NewServiceScreen() {
  const { carId, type: typeParam } = useLocalSearchParams<{ carId: string; type?: string }>();
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const car = useStore((s) => s.cars.find((c) => c.id === carId));
  const addServiceRecord = useStore((s) => s.addServiceRecord);

  const initialType: ServiceType =
    typeParam && ALL_SERVICE_TYPES.includes(typeParam as ServiceType)
      ? (typeParam as ServiceType)
      : 'oil_change';
  const typeLocked = !!typeParam && typeParam !== 'other';

  const [type, setType] = useState<ServiceType>(initialType);
  const [mileage, setMileage] = useState(car ? String(car.currentMileage) : '');
  const [notes, setNotes] = useState('');
  const [cost, setCost] = useState('');
  const [nextKm, setNextKm] = useState(
    car ? String(car.currentMileage + (SERVICE_INTERVALS_KM[initialType] ?? 0)) : '',
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [attributes, setAttributes] = useState<ProductAttribute[]>([]);

  const addAttribute = () =>
    setAttributes((prev) => [...prev, { label: '', value: '' }]);

  const updateAttribute = (index: number, field: keyof ProductAttribute, text: string) =>
    setAttributes((prev) =>
      prev.map((a, i) => (i === index ? { ...a, [field]: text } : a)),
    );

  const removeAttribute = (index: number) =>
    setAttributes((prev) => prev.filter((_, i) => i !== index));

  const showAttributes = TYPES_WITH_ATTRIBUTES.includes(type);

  const handleTypeChange = (t: ServiceType) => {
    setType(t);
    const interval = SERVICE_INTERVALS_KM[t];
    const base = parseInt(mileage, 10);
    if (!isNaN(base) && interval) {
      setNextKm(String(base + interval));
    } else {
      setNextKm('');
    }
    if (!TYPES_WITH_ATTRIBUTES.includes(t)) setAttributes([]);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    const km = parseInt(mileage, 10);
    if (isNaN(km) || km < 0) e.mileage = 'Kilometraje inválido';
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }

    const record: ServiceRecord = {
      id: generateId(),
      carId: carId!,
      type,
      date: new Date().toISOString(),
      mileage: parseInt(mileage, 10),
      notes: notes.trim() || undefined,
      cost: cost ? parseFloat(cost) : undefined,
      nextServiceMileage: nextKm ? parseInt(nextKm, 10) : undefined,
      productAttributes: attributes.filter((a) => a.label.trim() || a.value.trim()).length > 0
        ? attributes.filter((a) => a.label.trim() || a.value.trim())
        : undefined,
    };

    addServiceRecord(record);
    router.back();
  };

  if (!car) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Error" onBack={() => router.back()} />
        <ThemedText style={{ padding: 20 }}>Auto no encontrado.</ThemedText>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Nuevo service" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ThemedText style={[styles.label, { color: colors.muted }]}>TIPO DE SERVICE</ThemedText>
        {typeLocked ? (
          <ThemedText style={[styles.lockedType, { color: colors.tint }]}>
            {SERVICE_LABELS[type]}
          </ThemedText>
        ) : (
          <ServiceTypePicker value={type} onChange={handleTypeChange} />
        )}

        <FormField
          label="Kilometraje al hacer el service *"
          value={mileage}
          onChangeText={(v) => {
            setMileage(v);
            const km = parseInt(v, 10);
            const interval = SERVICE_INTERVALS_KM[type];
            if (!isNaN(km) && interval) setNextKm(String(km + interval));
          }}
          keyboardType="number-pad"
          error={errors.mileage}
        />
        <FormField
          label="Próximo service (km)"
          value={nextKm}
          onChangeText={setNextKm}
          keyboardType="number-pad"
          placeholder="Se calcula automáticamente"
        />
        <FormField
          label="Costo ($)"
          value={cost}
          onChangeText={setCost}
          keyboardType="decimal-pad"
          placeholder="Opcional"
        />
        <FormField
          label="Notas"
          value={notes}
          onChangeText={setNotes}
          placeholder="Opcional — ej: Cambié el filtro también"
          multiline
          numberOfLines={3}
          style={styles.textarea}
        />

        {showAttributes && <ThemedText style={[styles.label, { color: colors.muted, marginTop: 8 }]}>
          CARACTERÍSTICAS DEL PRODUCTO (OPCIONAL)
        </ThemedText>}
        {showAttributes && attributes.map((attr, index) => (
          <View key={index} style={[styles.attrCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.attrCardHeader}>
              <ThemedText style={[styles.attrCardIndex, { color: colors.muted }]}>#{index + 1}</ThemedText>
              <TouchableOpacity onPress={() => removeAttribute(index)}>
                <MaterialCommunityIcons name="close-circle" size={18} color={colors.danger} />
              </TouchableOpacity>
            </View>
            <View style={styles.attrFields}>
              <View style={styles.attrField}>
                <ThemedText style={[styles.attrFieldLabel, { color: colors.muted }]}>Nombre</ThemedText>
                <TextInput
                  style={[styles.attrInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                  placeholder="Ej: Marca"
                  placeholderTextColor={colors.muted}
                  value={attr.label}
                  onChangeText={(t) => updateAttribute(index, 'label', t)}
                />
              </View>
              <View style={styles.attrField}>
                <ThemedText style={[styles.attrFieldLabel, { color: colors.muted }]}>Valor</ThemedText>
                <TextInput
                  style={[styles.attrInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                  placeholder=""
                  placeholderTextColor={colors.muted}
                  value={attr.value}
                  onChangeText={(t) => updateAttribute(index, 'value', t)}
                />
              </View>
            </View>
          </View>
        ))}
        {showAttributes && <TouchableOpacity style={[styles.addAttrBtn, { borderColor: colors.tint }]} onPress={addAttribute}>
          <MaterialCommunityIcons name="plus-circle-outline" size={18} color={colors.tint} />
          <ThemedText style={[styles.addAttrLabel, { color: colors.tint }]}>Agregar característica</ThemedText>
        </TouchableOpacity>}

        <View style={styles.actions}>
          <AppButton label="Guardar service" icon="content-save" onPress={handleSave} />
          <AppButton label="Cancelar" variant="ghost" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 20, paddingVertical: 16, paddingBottom: 40 },
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginBottom: 10 },
  lockedType: { fontSize: 17, fontWeight: '700', marginBottom: 16 },
  textarea: { height: 80, textAlignVertical: 'top', paddingTop: 10 },
  actions: { gap: 10, marginTop: 8 },
  attributeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  attrCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  attrCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  attrCardIndex: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  attrFields: { flexDirection: 'row', gap: 10 },
  attrField: { flex: 1 },
  attrFieldLabel: { fontSize: 11, fontWeight: '600', marginBottom: 4 },
  attrInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 14,
  },
  attrInputValue: { flex: 1.5 },
  attrRemove: { padding: 4 },
  addAttrBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  addAttrLabel: { fontSize: 14, fontWeight: '600' },
});
