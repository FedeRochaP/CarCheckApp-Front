import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { Card } from '@/components/card';
import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import { SERVICE_ICONS, SERVICE_LABELS } from '@/constants/services';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useStore } from '@/store';
import { formatDate, formatKm } from '@/utils';

interface InfoRowProps {
  icon: string;
  label: string;
  value: string;
  valueColor?: string;
}

function InfoRow({ icon, label, value, valueColor }: InfoRowProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  return (
    <View style={styles.infoRow}>
      <MaterialCommunityIcons name={icon as any} size={18} color={colors.muted} style={styles.infoIcon} />
      <ThemedText style={[styles.infoLabel, { color: colors.muted }]}>{label}</ThemedText>
      <ThemedText style={[styles.infoValue, valueColor ? { color: valueColor } : {}]}>{value}</ThemedText>
    </View>
  );
}

export default function ServiceDetailScreen() {
  const { id, carId } = useLocalSearchParams<{ id: string; carId: string }>();
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const record = useStore((s) => s.serviceRecords.find((r) => r.id === id));
  const deleteServiceRecord = useStore((s) => s.deleteServiceRecord);

  if (!record) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Service no encontrado" onBack={() => router.back()} />
      </SafeAreaView>
    );
  }

  const handleDelete = () => {
    Alert.alert(
      'Eliminar service',
      '¿Seguro que querés eliminar este registro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            deleteServiceRecord(record.id);
            router.back();
          },
        },
      ],
    );
  };

  const rightElement = (
    <MaterialCommunityIcons
      name="trash-can-outline"
      size={22}
      color={colors.danger}
      onPress={handleDelete}
    />
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={SERVICE_LABELS[record.type]}
        onBack={() => router.back()}
        rightElement={rightElement}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.typeHeader, { backgroundColor: colors.tint + '18' }]}>
          <MaterialCommunityIcons
            name={(SERVICE_ICONS[record.type] ?? 'wrench') as any}
            size={40}
            color={colors.tint}
          />
          <ThemedText style={[styles.typeLabel, { color: colors.tint }]}>
            {SERVICE_LABELS[record.type]}
          </ThemedText>
        </View>

        <Card style={styles.detailCard}>
          <InfoRow icon="calendar" label="Fecha" value={formatDate(record.date)} />
          <View style={[styles.divider, { borderColor: colors.border }]} />
          <InfoRow icon="counter" label="Kilometraje" value={formatKm(record.mileage)} />
          {record.nextServiceMileage && (
            <>
              <View style={[styles.divider, { borderColor: colors.border }]} />
              <InfoRow
                icon="flag-checkered"
                label="Próximo service"
                value={formatKm(record.nextServiceMileage)}
                valueColor={colors.success}
              />
            </>
          )}
          {record.cost !== undefined && (
            <>
              <View style={[styles.divider, { borderColor: colors.border }]} />
              <InfoRow
                icon="cash"
                label="Costo"
                value={`$${record.cost.toLocaleString('es-AR')}`}
              />
            </>
          )}
        </Card>

        {record.notes && (
          <>
            <ThemedText style={[styles.sectionTitle, { color: colors.muted }]}>NOTAS</ThemedText>
            <Card>
              <ThemedText style={styles.notes}>{record.notes}</ThemedText>
            </Card>
          </>
        )}

        {record.productAttributes && record.productAttributes.length > 0 && (
          <>
            <ThemedText style={[styles.sectionTitle, { color: colors.muted }]}>CARACTERÍSTICAS DEL PRODUCTO</ThemedText>
            <Card style={styles.detailCard}>
              {record.productAttributes.map((attr, index) => (
                <View key={index}>
                  {index > 0 && <View style={[styles.divider, { borderColor: colors.border }]} />}
                  <InfoRow icon="tag-outline" label={attr.label} value={attr.value} />
                </View>
              ))}
            </Card>
          </>
        )}

        <AppButton
          label="Eliminar service"
          variant="danger"
          icon="trash-can-outline"
          onPress={handleDelete}
          style={{ marginTop: 24 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  typeHeader: { alignItems: 'center', gap: 8, paddingVertical: 24, borderRadius: 14, marginVertical: 16 },
  typeLabel: { fontSize: 18, fontWeight: '700' },
  detailCard: { marginBottom: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  infoIcon: { marginRight: 10 },
  infoLabel: { flex: 1, fontSize: 14 },
  infoValue: { fontSize: 14, fontWeight: '600' },
  divider: { borderTopWidth: StyleSheet.hairlineWidth },
  sectionTitle: { fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginBottom: 8 },
  notes: { fontSize: 14, lineHeight: 20 },
});
