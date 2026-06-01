import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { FormField } from '@/components/form-field';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/store/auth';
import { api } from '@/utils/api';

export default function ProfileScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const router = useRouter();
  const { showToast } = useToast();

  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const updateUser = useAuthStore((s) => s.updateUser);

  const [name, setName] = useState(user?.name ?? '');
  const [nameLoading, setNameLoading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const initials = (user?.name ?? '?')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const handleSaveName = async () => {
    if (!name.trim()) {
      showToast('El nombre no puede estar vacío', 'error');
      return;
    }
    setNameLoading(true);
    try {
      const updated = await api.put<{ name: string; email: string }>('/auth/profile', { name: name.trim() });
      updateUser({ name: updated.name });
      showToast('Nombre actualizado', 'success');
    } catch (e: any) {
      showToast(e.message ?? 'No se pudo actualizar el perfil', 'error');
    } finally {
      setNameLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast('Completá todos los campos de contraseña', 'error');
      return;
    }
    if (newPassword.length < 6) {
      showToast('La nueva contraseña debe tener al menos 6 caracteres', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Las contraseñas no coinciden', 'error');
      return;
    }
    setPasswordLoading(true);
    try {
      await api.put('/auth/password', {
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Contraseña actualizada correctamente', 'success');
    } catch (e: any) {
      showToast(e.message ?? 'No se pudo cambiar la contraseña', 'error');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Cerrar sesión', '¿Seguro que querés salir?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Salir',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.post('/auth/logout', {});
          } catch {
            // Si falla el logout en el server, limpiamos local igual
          }
          clearAuth();
          router.replace('/login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

          {/* Avatar */}
          <View style={styles.avatarRow}>
            <View style={[styles.avatar, { backgroundColor: colors.tint }]}>
              <ThemedText style={styles.avatarText}>{initials}</ThemedText>
            </View>
            <View>
              <ThemedText style={styles.userName}>{user?.name}</ThemedText>
              <ThemedText style={[styles.userEmail, { color: colors.muted }]}>{user?.email}</ThemedText>
            </View>
          </View>

          {/* Edit name */}
          <View style={[styles.section, { borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="account-edit-outline" size={18} color={colors.tint} />
              <ThemedText style={styles.sectionTitle}>Datos personales</ThemedText>
            </View>
            <FormField
              label="Nombre"
              value={name}
              onChangeText={setName}
              placeholder="Tu nombre"
            />
            <FormField
              label="Email"
              value={user?.email ?? ''}
              onChangeText={() => {}}
              placeholder=""
              editable={false}
            />
            <AppButton
              label="Guardar cambios"
              icon="content-save"
              onPress={handleSaveName}
              loading={nameLoading}
            />
          </View>

          {/* Change password */}
          <View style={[styles.section, { borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="lock-outline" size={18} color={colors.tint} />
              <ThemedText style={styles.sectionTitle}>Cambiar contraseña</ThemedText>
            </View>
            <FormField
              label="Contraseña actual"
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder="••••••••"
              secureTextEntry
            />
            <FormField
              label="Nueva contraseña"
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Mínimo 6 caracteres"
              secureTextEntry
            />
            <FormField
              label="Confirmar nueva contraseña"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Repetí la nueva contraseña"
              secureTextEntry
            />
            <AppButton
              label="Cambiar contraseña"
              icon="lock-reset"
              onPress={handleChangePassword}
              loading={passwordLoading}
            />
          </View>

          {/* Logout */}
          <AppButton
            label="Cerrar sesión"
            icon="logout"
            variant="danger"
            onPress={handleLogout}
            style={styles.logoutBtn}
          />

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingTop: 24, gap: 20, paddingBottom: 110 },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 8 },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 24, fontWeight: '800', color: '#fff' },
  userName: { fontSize: 18, fontWeight: '700' },
  userEmail: { fontSize: 13, marginTop: 2 },
  section: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 4,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '700' },
  logoutBtn: { marginTop: 4 },
});
