import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { BeltModal } from '@/components/belt-modal';
import { Card } from '@/components/card';
import { FormField } from '@/components/form-field';
import { InsuranceModal } from '@/components/insurance-modal';
import { NewServiceForm } from '@/components/new-service-form';
import { RtoModal } from '@/components/rto-modal';
import { ScreenHeader } from '@/components/screen-header';
import { ServiceStatusCard } from '@/components/service-status-card';
import { ThemedText } from '@/components/themed-text';
import { ALL_SERVICE_TYPES, SERVICE_LABELS } from '@/constants/services';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useStore } from '@/store';
import { BeltRecord, MileageEntry } from '@/types';
import { addMonthsToIso, addYearsToIso, daysUntil, formatDate, formatKm, generateId, kmUntilNextService, latestRecordsByType } from '@/utils';

export default function CarDetailScreen() {
const { id } = useLocalSearchParams<{ id: string }>();
const router = useRouter();
const scheme = useColorScheme() ?? 'light';
const colors = Colors[scheme];

const car = useStore((s) => s.cars.find((c) => c.id === id));
const allServiceRecords = useStore((s) => s.serviceRecords);
const allMileageEntries = useStore((s) => s.mileageEntries);
const updateCurrentMileage = useStore((s) => s.updateCurrentMileage);
const addMileageEntry = useStore((s) => s.addMileageEntry);
const updateMileageEntry = useStore((s) => s.updateMileageEntry);
const deleteMileageEntry = useStore((s) => s.deleteMileageEntry);
const deleteCar = useStore((s) => s.deleteCar);

const serviceRecords = allServiceRecords.filter((r) => r.carId === id);
const mileageEntries = allMileageEntries.filter((e) => e.carId === id);

const [mileageModalVisible, setMileageModalVisible] = useState(false);
const [serviceModalVisible, setServiceModalVisible] = useState(false);
const [serviceModalType, setServiceModalType] = useState<import('@/types').ServiceType>('oil_change');
const [serviceTypeLocked, setServiceTypeLocked] = useState(false);
const [insuranceModalVisible, setInsuranceModalVisible] = useState(false);
const [rtoModalVisible, setRtoModalVisible] = useState(false);
const [beltModalVisible, setBeltModalVisible] = useState(false);
const [activeTab, setActiveTab] = useState<'services' | 'insurance' | 'rto' | 'belts'>('services');
const [editingEntry, setEditingEntry] = useState<MileageEntry | null>(null);
const [newMileage, setNewMileage] = useState('');
const [mileageError, setMileageError] = useState('');

if (!car) {
return (
<SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
<ScreenHeader title="Auto no encontrado" onBack={() => router.back()} />
</SafeAreaView>
);
}

const latestRecords = latestRecordsByType(serviceRecords);

const latestMileageEntry = mileageEntries.length > 0
? mileageEntries.reduce((max, e) => e.mileage > max.mileage ? e : max, mileageEntries[0])
: null;

const openNewMileage = () => {
setEditingEntry(null);
setNewMileage('');
setMileageError('');
setMileageModalVisible(true);
};

const openEditMileage = (entry: MileageEntry) => {
setEditingEntry(entry);
setNewMileage(String(entry.mileage));
setMileageError('');
setMileageModalVisible(true);
};

const closeModal = () => {
setMileageModalVisible(false);
setEditingEntry(null);
setNewMileage('');
setMileageError('');
};

const handleLogMileage = () => {
const km = parseInt(newMileage, 10);
if (isNaN(km) || km < 0) {
setMileageError('Ingresa un valor valido');
return;
}
if (editingEntry) {
updateMileageEntry(editingEntry.id, km);
const updatedEntries = mileageEntries.map((e) =>
e.id === editingEntry.id ? { ...e, mileage: km } : e,
);
const latest = updatedEntries.reduce((max, e) =>
e.mileage > max.mileage ? e : max, updatedEntries[0]);
updateCurrentMileage(car.id, latest.mileage);
} else {
if (km < car.currentMileage) {
setMileageError('El nuevo km no puede ser menor al actual');
return;
}
const entry: MileageEntry = {
id: generateId(),
carId: car.id,
date: new Date().toISOString(),
mileage: km,
};
addMileageEntry(entry);
updateCurrentMileage(car.id, km);
}
closeModal();
};

const handleDeleteMileageEntry = (entry: MileageEntry) => {
Alert.alert(
'Eliminar entrada',
`Eliminar el registro de ${formatKm(entry.mileage)}?`,
[
{ text: 'Cancelar', style: 'cancel' },
{
text: 'Eliminar',
style: 'destructive',
onPress: () => {
deleteMileageEntry(entry.id);
const remaining = mileageEntries.filter((e) => e.id !== entry.id);
if (remaining.length > 0) {
const latest = remaining.reduce((max, e) =>
e.mileage > max.mileage ? e : max, remaining[0]);
updateCurrentMileage(car.id, latest.mileage);
}
},
},
],
);
};

const handleDelete = () => {
Alert.alert(
'Eliminar auto',
`Seguro que queres eliminar "${car.name}"? Se borraran todos sus services y entradas de km.`,
[
{ text: 'Cancelar', style: 'cancel' },
{
text: 'Eliminar',
style: 'destructive',
onPress: () => {
deleteCar(car.id);
router.back();
},
},
],
);
};

const rightElement = (
<TouchableOpacity onPress={handleDelete}>
<MaterialCommunityIcons name="trash-can-outline" size={22} color={colors.danger} />
</TouchableOpacity>
);

return (
<>
<SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
<ScreenHeader title={car.name} onBack={() => router.back()} rightElement={rightElement} />
<ScrollView contentContainerStyle={styles.content}>
<Card style={styles.summaryCard}>
<View style={[styles.iconBox, { backgroundColor: colors.tint + '22' }]}>
<MaterialCommunityIcons name="car" size={36} color={colors.tint} />
</View>
<View style={styles.summaryInfo}>
<ThemedText style={styles.carTitle}>
{car.brand} {car.model} - {car.year}
</ThemedText>
{car.plate && (
<ThemedText style={[styles.plate, { color: colors.muted }]}>{car.plate}</ThemedText>
)}
<ThemedText style={[styles.km, { color: colors.tint }]}>
{formatKm(car.currentMileage)}
</ThemedText>
</View>
</Card>

<AppButton
label="Registrar km"
icon="counter"
onPress={openNewMileage}
style={styles.kmBtn}
/>

<View style={[styles.tabBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
{([
{ key: 'services', label: 'Services', icon: 'wrench' },
{ key: 'insurance', label: 'Seguro', icon: 'shield-car' },
{ key: 'rto', label: 'RTO', icon: 'clipboard-check-outline' },
{ key: 'belts', label: 'Correas', icon: 'link-variant' },
] as const).map((tab) => {
const active = activeTab === tab.key;
return (
<TouchableOpacity
key={tab.key}
style={[styles.tabItem, active && { borderBottomColor: colors.tint, borderBottomWidth: 2 }]}
onPress={() => setActiveTab(tab.key)}
activeOpacity={0.7}
>
<MaterialCommunityIcons
name={tab.icon as any}
size={15}
color={active ? colors.tint : colors.muted}
/>
<ThemedText style={[styles.tabLabel, { color: active ? colors.tint : colors.muted }]}>
{tab.label}
</ThemedText>
</TouchableOpacity>
);
})}
</View>

{activeTab === 'services' && (
<>
<ScrollView
style={styles.serviceList}
nestedScrollEnabled
showsVerticalScrollIndicator={false}
>
{ALL_SERVICE_TYPES.filter((t) => t !== 'other').map((type) => {
const record = latestRecords[type];
const remaining = record ? kmUntilNextService(record, car.currentMileage) : null;
return (
<ServiceStatusCard
key={type}
type={type}
lastDate={record?.date}
lastMileage={record?.mileage}
remainingKm={remaining}
onPress={() => {
setServiceModalType(type);
setServiceTypeLocked(true);
setServiceModalVisible(true);
}}
/>
);
})}
</ScrollView>
<AppButton
label="Agregar service personalizado"
icon="plus"
variant="ghost"
size="sm"
onPress={() => {
setServiceModalType('other');
setServiceTypeLocked(false);
setServiceModalVisible(true);
}}
style={styles.otherBtn}
/>

{mileageEntries.length > 0 && (
<>
<ThemedText style={[styles.sectionTitle, { color: colors.muted }]}>
HISTORIAL DE KM
</ThemedText>
{mileageEntries.slice(0, 10).map((entry) => {
const isLatest = latestMileageEntry?.id === entry.id;
return isLatest ? (
<TouchableOpacity
key={entry.id}
onPress={() => openEditMileage(entry)}
onLongPress={() => handleDeleteMileageEntry(entry)}
activeOpacity={0.75}
>
<Card style={styles.historyRow}>
<MaterialCommunityIcons name="counter" size={18} color={colors.muted} />
<ThemedText style={styles.historyDate}>{formatDate(entry.date)}</ThemedText>
<ThemedText style={[styles.historyKm, { color: colors.tint }]}>
{formatKm(entry.mileage)}
</ThemedText>
<MaterialCommunityIcons name="pencil-outline" size={15} color={colors.muted} />
</Card>
</TouchableOpacity>
) : (
<Card key={entry.id} style={styles.historyRow}>
<MaterialCommunityIcons name="counter" size={18} color={colors.muted} />
<ThemedText style={styles.historyDate}>{formatDate(entry.date)}</ThemedText>
<ThemedText style={[styles.historyKm, { color: colors.tint }]}>
{formatKm(entry.mileage)}
</ThemedText>
</Card>
);
})}
</>
)}

{serviceRecords.length > 0 && (
<>
<ThemedText style={[styles.sectionTitle, { color: colors.muted }]}>
HISTORIAL DE SERVICES
</ThemedText>
{serviceRecords.map((record) => (
<TouchableOpacity
key={record.id}
onPress={() =>
router.push({ pathname: '/service/[id]', params: { id: record.id, carId: car.id } })
}
activeOpacity={0.8}
>
<Card style={styles.historyRow}>
<MaterialCommunityIcons name="wrench" size={18} color={colors.muted} />
<View style={styles.historyInfo}>
<ThemedText style={styles.historyLabel}>
{SERVICE_LABELS[record.type]}
</ThemedText>
<ThemedText style={[styles.historyDate, { color: colors.muted }]}>
{formatDate(record.date)} - {formatKm(record.mileage)}
</ThemedText>
</View>
<MaterialCommunityIcons name="chevron-right" size={18} color={colors.muted} />
</Card>
</TouchableOpacity>
))}
</>
)}
</>
)}

{activeTab === 'insurance' && (
<InsuranceSection
carId={car.id}
colors={colors}
onAdd={() => setInsuranceModalVisible(true)}
/>
)}

{activeTab === 'rto' && (
<RtoSection
carId={car.id}
colors={colors}
onAdd={() => setRtoModalVisible(true)}
/>
)}

{activeTab === 'belts' && (
<BeltSection
carId={car.id}
currentMileage={car.currentMileage}
colors={colors}
onAdd={() => setBeltModalVisible(true)}
/>
)}
</ScrollView>

<Modal
visible={serviceModalVisible}
transparent
animationType="slide"
onRequestClose={() => setServiceModalVisible(false)}
>
<View style={styles.modalOverlay}>
<View style={[styles.serviceModalBox, { backgroundColor: colors.card }]}>
<View style={styles.serviceModalHandle} />
<ThemedText style={styles.serviceModalTitle}>Nuevo service</ThemedText>
<NewServiceForm
carId={car.id}
currentMileage={car.currentMileage}
initialType={serviceModalType}
typeLocked={serviceTypeLocked}
onDone={() => setServiceModalVisible(false)}
/>
</View>
</View>
</Modal>

<Modal
visible={mileageModalVisible}
transparent
animationType="slide"
onRequestClose={() => setMileageModalVisible(false)}
>
<View style={styles.modalOverlay}>
<View style={[styles.modalBox, { backgroundColor: colors.card }]}>
<ThemedText style={styles.modalTitle}>
{editingEntry ? 'Editar kilometraje' : 'Registrar kilometraje'}
</ThemedText>
<ThemedText style={[styles.modalCurrent, { color: colors.muted }]}>
{editingEntry
? `Valor actual: ${formatKm(editingEntry.mileage)}`
: `Actual: ${formatKm(car.currentMileage)}`}
</ThemedText>
<FormField
label="Kilometraje"
placeholder={editingEntry ? String(editingEntry.mileage) : String(car.currentMileage)}
value={newMileage}
onChangeText={(v) => { setNewMileage(v); setMileageError(''); }}
keyboardType="number-pad"
error={mileageError}
autoFocus
/>
<View style={styles.modalActions}>
<AppButton label="Guardar" icon="check" onPress={handleLogMileage} style={{ flex: 1 }} />
<AppButton
label="Cancelar"
variant="ghost"
onPress={closeModal}
style={{ flex: 1 }}
/>
</View>
</View>
</View>
</Modal>
</SafeAreaView>

<InsuranceModal
carId={car.id}
visible={insuranceModalVisible}
onClose={() => setInsuranceModalVisible(false)}
/>
<RtoModal
carId={car.id}
carYear={car.year}
visible={rtoModalVisible}
onClose={() => setRtoModalVisible(false)}
/>
<BeltModal
carId={car.id}
currentMileage={car.currentMileage}
visible={beltModalVisible}
onClose={() => setBeltModalVisible(false)}
/>
</>
);
}

type ColorsScheme = typeof Colors['light'];

function InsuranceSection({
carId,
colors,
onAdd,
}: {
carId: string;
colors: ColorsScheme;
onAdd: () => void;
}) {
const allInsurance = useStore((s) => s.insuranceRecords);
const records = allInsurance.filter((r) => r.carId === carId);
const deleteInsuranceRecord = useStore((s) => s.deleteInsuranceRecord);
const latest = records[0] ?? null;

const expiry = latest
? latest.frequency === 'monthly'
? addMonthsToIso(latest.startDate, 1)
: addYearsToIso(latest.startDate, 1)
: null;
const days = expiry ? daysUntil(expiry) : null;
const expired = days !== null && days < 0;
const urgent = days !== null && days >= 0 && days <= 15;

return (
<Card style={[styles.sectionCard, { borderColor: colors.border }]}>
<View style={styles.sectionHeader}>
<MaterialCommunityIcons name="shield-car" size={18} color={colors.tint} />
<ThemedText style={[styles.sectionTitle, { marginBottom: 0 }]}>Seguro</ThemedText>
</View>
{latest ? (
<>
{latest.provider ? (
<ThemedText style={styles.recordPrimary}>{latest.provider}</ThemedText>
) : null}
<ThemedText style={[styles.recordSub, { color: colors.muted }]}>
{latest.frequency === 'monthly' ? 'Mensual' : 'Anual'} - Desde {formatDate(latest.startDate)}
</ThemedText>
{expiry ? (
<ThemedText
style={[
styles.recordExpiry,
{ color: expired ? colors.danger : urgent ? (colors.warning ?? '#f59e0b') : colors.success },
]}
>
{expired
? `Vencido hace ${Math.abs(days!)} dias`
: days === 0
? 'Vence hoy'
: `Vence en ${days} dias`}
</ThemedText>
) : null}
<TouchableOpacity onPress={() => deleteInsuranceRecord(latest.id)} style={styles.deleteLink}>
<ThemedText style={[styles.deleteLinkText, { color: colors.muted }]}>Eliminar registro</ThemedText>
</TouchableOpacity>
</>
) : (
<ThemedText style={[styles.emptyText, { color: colors.muted }]}>Sin seguro registrado</ThemedText>
)}
<AppButton label="Registrar seguro" icon="plus" variant="secondary" onPress={onAdd} style={styles.sectionBtn} />
</Card>
);
}

function RtoSection({
carId,
colors,
onAdd,
}: {
carId: string;
colors: ColorsScheme;
onAdd: () => void;
}) {
const allRto = useStore((s) => s.rtoRecords);
const records = allRto.filter((r) => r.carId === carId);
const deleteRtoRecord = useStore((s) => s.deleteRtoRecord);
const latest = records[0] ?? null;

const expiry = latest ? addYearsToIso(latest.date, latest.validYears) : null;
const days = expiry ? daysUntil(expiry) : null;
const expired = days !== null && days < 0;
const urgent = days !== null && days >= 0 && days <= 30;

const repairDays = latest?.repairDeadline ? daysUntil(latest.repairDeadline) : null;
const repairExpired = repairDays !== null && repairDays < 0;

return (
<Card style={[styles.sectionCard, { borderColor: colors.border }]}>
<View style={styles.sectionHeader}>
<MaterialCommunityIcons name="clipboard-check-outline" size={18} color={colors.tint} />
<ThemedText style={[styles.sectionTitle, { marginBottom: 0 }]}>RTO / Verificacion</ThemedText>
</View>
{latest ? (
<>
<ThemedText style={styles.recordPrimary}>
{latest.result === 'approved' ? 'Aprobada' : 'Condicional'} - {formatDate(latest.date)}
</ThemedText>
<ThemedText style={[styles.recordSub, { color: colors.muted }]}>
Vigencia: {latest.validYears} ano{latest.validYears > 1 ? 's' : ''}
</ThemedText>
{expiry ? (
<ThemedText
style={[
styles.recordExpiry,
{ color: expired ? colors.danger : urgent ? (colors.warning ?? '#f59e0b') : colors.success },
]}
>
{expired
? `Vencida hace ${Math.abs(days!)} dias`
: days === 0
? 'Vence hoy'
: `Vence en ${days} dias`}
</ThemedText>
) : null}
{latest.result === 'conditional' && latest.repairDeadline ? (
<ThemedText
style={[
styles.recordExpiry,
{ color: repairExpired ? colors.danger : (colors.warning ?? '#f59e0b') },
]}
>
{repairExpired
? `Plazo de reparacion vencido hace ${Math.abs(repairDays!)} dias`
: `Reparar antes del ${formatDate(latest.repairDeadline)} (${repairDays} dias)`}
</ThemedText>
) : null}
{latest.notes ? (
<ThemedText style={[styles.recordSub, { color: colors.muted }]}>{latest.notes}</ThemedText>
) : null}
<TouchableOpacity onPress={() => deleteRtoRecord(latest.id)} style={styles.deleteLink}>
<ThemedText style={[styles.deleteLinkText, { color: colors.muted }]}>Eliminar registro</ThemedText>
</TouchableOpacity>
</>
) : (
<ThemedText style={[styles.emptyText, { color: colors.muted }]}>Sin RTO registrada</ThemedText>
)}
<AppButton label="Registrar RTO" icon="plus" variant="secondary" onPress={onAdd} style={styles.sectionBtn} />
</Card>
);
}

function BeltSection({
carId,
currentMileage,
colors,
onAdd,
}: {
carId: string;
currentMileage: number;
colors: ColorsScheme;
onAdd: () => void;
}) {
const allBelt = useStore((s) => s.beltRecords);
const deleteBeltRecord = useStore((s) => s.deleteBeltRecord);
const records = allBelt.filter((r) => r.carId === carId);
const latest = records[0] as BeltRecord | undefined;

const isBelt = latest?.drivetrainType === 'belt';
const timingRemaining = latest?.nextKmTiming != null ? latest.nextKmTiming - currentMileage : null;
const accessoryRemaining = latest?.nextKmAccessory != null ? latest.nextKmAccessory - currentMileage : null;
const timingDateDays = latest?.nextDateTiming ? daysUntil(latest.nextDateTiming) : null;
const accessoryDateDays = latest?.nextDateAccessory ? daysUntil(latest.nextDateAccessory) : null;

const statusColor = (km: number | null, days: number | null): string => {
if ((km !== null && km <= 0) || (days !== null && days <= 0)) return colors.danger;
if ((km !== null && km <= 5000) || (days !== null && days <= 30)) return colors.warning ?? '#f59e0b';
return colors.success;
};

return (
<Card style={[styles.sectionCard, { borderColor: colors.border }]}>
<View style={styles.sectionHeader}>
<MaterialCommunityIcons name="link-variant" size={18} color={colors.tint} />
<ThemedText style={[styles.sectionTitle, { marginBottom: 0 }]}>Correa / Cadena</ThemedText>
</View>

{latest ? (
<>
<View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
<View style={{ backgroundColor: colors.tint + '20', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
<ThemedText style={{ fontSize: 12, fontWeight: '700', color: colors.tint }}>
{latest.drivetrainType === 'belt' ? 'Correa' : 'Cadena'}
</ThemedText>
</View>
<ThemedText style={[styles.recordSub, { color: colors.muted }]}>
{formatDate(latest.date)} - {formatKm(latest.mileage)}
</ThemedText>
</View>

{isBelt && latest.timingBeltReplaced && (
<View style={{ marginBottom: 6 }}>
<ThemedText style={[styles.recordPrimary, { fontSize: 13 }]}>Correa de distribucion</ThemedText>
{timingRemaining !== null && (
<ThemedText style={[styles.recordExpiry, { color: statusColor(timingRemaining, timingDateDays) }]}>
{timingRemaining <= 0
? `Vencida hace ${Math.abs(timingRemaining).toLocaleString('es-AR')} km`
: `${timingRemaining.toLocaleString('es-AR')} km restantes`}
{timingDateDays !== null && timingDateDays > 0 && ` - ${timingDateDays} dias`}
{timingDateDays !== null && timingDateDays <= 0 && ' - plazo vencido'}
</ThemedText>
)}
</View>
)}

{isBelt && latest.accessoryBeltReplaced && (
<View style={{ marginBottom: 6 }}>
<ThemedText style={[styles.recordPrimary, { fontSize: 13 }]}>Correa de accesorios</ThemedText>
{accessoryRemaining !== null && (
<ThemedText style={[styles.recordExpiry, { color: statusColor(accessoryRemaining, accessoryDateDays) }]}>
{accessoryRemaining <= 0
? `Vencida hace ${Math.abs(accessoryRemaining).toLocaleString('es-AR')} km`
: `${accessoryRemaining.toLocaleString('es-AR')} km restantes`}
{accessoryDateDays !== null && accessoryDateDays > 0 && ` - ${accessoryDateDays} dias`}
{accessoryDateDays !== null && accessoryDateDays <= 0 && ' - plazo vencido'}
</ThemedText>
)}
</View>
)}

{latest.notes ? (
<ThemedText style={[styles.recordSub, { color: colors.muted, marginTop: 2 }]}>{latest.notes}</ThemedText>
) : null}

<TouchableOpacity onPress={() => deleteBeltRecord(latest.id)} style={styles.deleteLink}>
<ThemedText style={[styles.deleteLinkText, { color: colors.muted }]}>Eliminar registro</ThemedText>
</TouchableOpacity>
</>
) : (
<ThemedText style={[styles.emptyText, { color: colors.muted }]}>
Sin correa/cadena registrada
</ThemedText>
)}

<AppButton label="Registrar service" icon="plus" variant="secondary" onPress={onAdd} style={styles.sectionBtn} />
</Card>
);
}

const styles = StyleSheet.create({
safe: { flex: 1 },
content: { paddingHorizontal: 20, paddingBottom: 40 },
summaryCard: { flexDirection: 'row', alignItems: 'center', gap: 14, marginVertical: 16 },
iconBox: { width: 60, height: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
summaryInfo: { flex: 1 },
carTitle: { fontSize: 17, fontWeight: '700' },
plate: { fontSize: 13, marginTop: 2 },
km: { fontSize: 20, fontWeight: '800', marginTop: 4 },
kmBtn: { marginBottom: 12 },
tabBar: {
flexDirection: 'row',
borderRadius: 12,
borderWidth: 1,
overflow: 'hidden',
marginBottom: 16,
},
tabItem: {
flex: 1,
flexDirection: 'row',
alignItems: 'center',
justifyContent: 'center',
gap: 4,
paddingVertical: 10,
borderBottomWidth: 2,
borderBottomColor: 'transparent',
},
tabLabel: { fontSize: 11, fontWeight: '600' },
serviceList: { maxHeight: 340, marginBottom: 8 },
otherBtn: { alignSelf: 'flex-start', marginBottom: 8 },
sectionTitle: { fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginBottom: 10, marginTop: 4 },
historyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8, padding: 12 },
historyLabel: { fontSize: 14, fontWeight: '500' },
historyDate: { fontSize: 12 },
historyKm: { marginLeft: 'auto', fontSize: 14, fontWeight: '700' },
historyInfo: { flex: 1 },
modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
modalBox: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
modalCurrent: { fontSize: 13, marginBottom: 16 },
modalActions: { flexDirection: 'row', gap: 10 },
serviceModalBox: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 12, maxHeight: '90%' },
serviceModalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#ccc', alignSelf: 'center', marginBottom: 12 },
serviceModalTitle: { fontSize: 18, fontWeight: '700', paddingHorizontal: 20, marginBottom: 8 },
sectionCard: { padding: 16, marginBottom: 16, borderWidth: 1, borderRadius: 16 },
sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
recordPrimary: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
recordSub: { fontSize: 12, marginBottom: 2 },
recordExpiry: { fontSize: 13, fontWeight: '600', marginTop: 4 },
emptyText: { fontSize: 13, marginBottom: 8 },
sectionBtn: { marginTop: 12 },
deleteLink: { marginTop: 8 },
deleteLinkText: { fontSize: 12 },
});