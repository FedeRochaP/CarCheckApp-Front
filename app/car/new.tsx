import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { FormField } from '@/components/form-field';
import { ScreenHeader } from '@/components/screen-header';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useStore } from '@/store';
import { Car } from '@/types';
import { generateId } from '@/utils';

export default function NewCarScreen() {
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const addCar = useStore((s) => s.addCar);

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [plate, setPlate] = useState('');
  const [color, setColor] = useState('');
  const [mileage, setMileage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'El nombre es requerido';
    if (!brand.trim()) e.brand = 'La marca es requerida';
    if (!model.trim()) e.model = 'El modelo es requerido';
    const y = parseInt(year, 10);
    if (isNaN(y) || y < 1900 || y > new Date().getFullYear() + 1) e.year = 'Año inválido';
    const km = parseInt(mileage, 10);
    if (isNaN(km) || km < 0) e.mileage = 'Kilometraje inválido';
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }

    const car: Car = {
      id: generateId(),
      name: name.trim(),
      brand: brand.trim(),
      model: model.trim(),
      year: parseInt(year, 10),
      plate: plate.trim() || undefined,
      color: color.trim() || undefined,
      currentMileage: parseInt(mileage, 10),
    };

    addCar(car);
    router.back();
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Nuevo auto" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <FormField
          label="Nombre / Apodo *"
          placeholder="Ej: Mi Toyota"
          value={name}
          onChangeText={setName}
          error={errors.name}
        />
        <FormField
          label="Marca *"
          placeholder="Ej: Toyota"
          value={brand}
          onChangeText={setBrand}
          error={errors.brand}
        />
        <FormField
          label="Modelo *"
          placeholder="Ej: Corolla"
          value={model}
          onChangeText={setModel}
          error={errors.model}
        />
        <FormField
          label="Año *"
          placeholder="Ej: 2019"
          value={year}
          onChangeText={setYear}
          keyboardType="number-pad"
          error={errors.year}
        />
        <FormField
          label="Kilometraje actual *"
          placeholder="Ej: 45000"
          value={mileage}
          onChangeText={setMileage}
          keyboardType="number-pad"
          error={errors.mileage}
        />
        <FormField
          label="Patente"
          placeholder="Ej: AB 123 CD"
          value={plate}
          onChangeText={setPlate}
          autoCapitalize="characters"
        />
        <FormField
          label="Color"
          placeholder="Ej: Blanco"
          value={color}
          onChangeText={setColor}
        />

        <View style={styles.actions}>
          <AppButton label="Guardar auto" icon="content-save" onPress={handleSave} />
          <AppButton
            label="Cancelar"
            variant="ghost"
            onPress={() => router.back()}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 20, paddingVertical: 16, paddingBottom: 40 },
  actions: { gap: 10, marginTop: 8 },
});
