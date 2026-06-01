import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { FormField } from '@/components/form-field';
import { ServiceTypePicker } from '@/components/service-type-picker';
import { ThemedText } from '@/components/themed-text';
import { ALL_SERVICE_TYPES, SERVICE_INTERVALS_KM, SERVICE_LABELS, SERVICE_NOTES_PLACEHOLDER, TYPES_WITH_ATTRIBUTES } from '@/constants/services';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useStore } from '@/store';
import { ProductAttribute, ServiceRecord, ServiceType } from '@/types';
import { generateId } from '@/utils';

interface Props {
	carId: string;
	currentMileage: number;
	initialType?: ServiceType;
	typeLocked?: boolean;
	onDone: () => void;
}

export function NewServiceForm({ carId, currentMileage, initialType = 'oil_change', typeLocked = false, onDone }: Props) {
	const scheme = useColorScheme() ?? 'light';
	const colors = Colors[scheme];
	const addServiceRecord = useStore((s) => s.addServiceRecord);

	const [type, setType] = useState<ServiceType>(
		ALL_SERVICE_TYPES.includes(initialType) ? initialType : 'oil_change',
	);
	const [mileage, setMileage] = useState(String(currentMileage));
	const [notes, setNotes] = useState('');
	const [cost, setCost] = useState('');
	const [interval, setInterval] = useState(
		String(SERVICE_INTERVALS_KM[initialType] ?? 0),
	);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [attributes, setAttributes] = useState<ProductAttribute[]>([]);

	const computedNextKm = (() => {
		const km = parseInt(mileage, 10);
		const iv = parseInt(interval, 10);
		if (!isNaN(km) && !isNaN(iv) && iv > 0) return km + iv;
		return null;
	})();

	const showAttributes = TYPES_WITH_ATTRIBUTES.includes(type);

	const handleTypeChange = (t: ServiceType) => {
		setType(t);
		setInterval(String(SERVICE_INTERVALS_KM[t] ?? 0));
		if (!TYPES_WITH_ATTRIBUTES.includes(t)) setAttributes([]);
	};

	const addAttribute = () => setAttributes((prev) => [...prev, { label: '', value: '' }]);

	const updateAttribute = (index: number, field: keyof ProductAttribute, text: string) =>
		setAttributes((prev) => prev.map((a, i) => (i === index ? { ...a, [field]: text } : a)));

	const removeAttribute = (index: number) =>
		setAttributes((prev) => prev.filter((_, i) => i !== index));

	const handleSave = () => {
		const e: Record<string, string> = {};
		const km = parseInt(mileage, 10);
		if (isNaN(km) || km < 0) e.mileage = 'Kilometraje inválido';
		if (Object.keys(e).length > 0) { setErrors(e); return; }

		const filtered = attributes.filter((a) => a.label.trim() || a.value.trim());
		const record: ServiceRecord = {
			id: generateId(),
			carId,
			type,
			date: new Date().toISOString(),
			mileage: km,
			notes: notes.trim() || undefined,
			cost: cost ? parseFloat(cost) : undefined,
			nextServiceMileage: computedNextKm ?? undefined,
			productAttributes: filtered.length > 0 ? filtered : undefined,
		};

		addServiceRecord(record);
		onDone();
	};

	return (
		<ScrollView
			contentContainerStyle={styles.content}
			keyboardShouldPersistTaps="handled"
			showsVerticalScrollIndicator={false}
		>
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
				onChangeText={(v) => setMileage(v)}
				keyboardType="number-pad"
				error={errors.mileage}
			/>

			<View style={styles.intervalRow}>
				<View style={styles.intervalInput}>
					<FormField
						label="Cambiar cada (km)"
						value={interval}
						onChangeText={setInterval}
						keyboardType="number-pad"
						placeholder={String(SERVICE_INTERVALS_KM[type] || 0)}
					/>
				</View>
				<View style={styles.intervalResult}>
					<ThemedText style={[styles.intervalResultLabel, { color: colors.muted }]}>Próximo service</ThemedText>
					<ThemedText style={[styles.intervalResultValue, { color: computedNextKm ? colors.success : colors.muted }]}>
						{computedNextKm ? `${computedNextKm.toLocaleString('es-AR')} km` : '—'}
					</ThemedText>
				</View>
			</View>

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
				placeholder={SERVICE_NOTES_PLACEHOLDER[type]}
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
				<AppButton label="Cancelar" variant="ghost" onPress={onDone} />
			</View>
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 },
	label: { fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginBottom: 10 },
	lockedType: { fontSize: 17, fontWeight: '700', marginBottom: 16 },
	textarea: { height: 80, textAlignVertical: 'top', paddingTop: 10 },
	actions: { gap: 10, marginTop: 8 },
	intervalRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 4 },
	intervalInput: { flex: 1 },
	intervalResult: { flex: 1, paddingTop: 6, alignItems: 'flex-end' },
	intervalResultLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 0.5, marginBottom: 4 },
	intervalResultValue: { fontSize: 18, fontWeight: '800' },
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
