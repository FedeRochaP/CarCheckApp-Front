import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { FormField } from '@/components/form-field';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/store/auth';
import { AuthResponse } from '@/types';
import { api } from '@/utils/api';

export default function LoginScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const setAuth = useAuthStore((s) => s.setAuth);
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      showToast('Completá todos los campos', 'error');
      return;
    }

    setLoading(true);
    try {
      const data = await api.post<AuthResponse>('/auth/login', { email, password });
      setAuth(data.token, { id: data.id, email: data.email, name: data.name });
      router.replace('/(tabs)');
    } catch (e: any) {
      showToast(e.message ?? 'No se pudo iniciar sesión', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <ThemedText style={styles.title}>Bienvenido</ThemedText>
          <ThemedText style={[styles.subtitle, { color: colors.muted }]}>
            Iniciá sesión para continuar
          </ThemedText>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <FormField
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            placeholder="tu@email.com"
          />
          <FormField
            label="Contraseña"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••"
          />

          <AppButton
            label={loading ? 'Ingresando...' : 'Iniciar sesión'}
            onPress={handleLogin}
            disabled={loading}
            style={styles.button}
          />
        </View>

        <AppButton
          label="¿No tenés cuenta? Registrate"
          variant="ghost"
          onPress={() => router.push('/register')}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 15,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 4,
  },
  button: {
    marginTop: 8,
  },
});
