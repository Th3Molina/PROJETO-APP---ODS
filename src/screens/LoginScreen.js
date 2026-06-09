import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import AppButton from '../components/AppButton';
import Input from '../components/Input';
import { supabase } from '../lib/supabase';
import { colors, shadow } from '../theme';

export default function LoginScreen() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleAuth() {
    if (!email.trim() || password.length < 6) {
      Alert.alert('Atenção', 'Informe um e-mail válido e senha com pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const response =
        mode === 'login'
          ? await supabase.auth.signInWithPassword({ email: normalizedEmail, password })
          : await supabase.auth.signUp({ email: normalizedEmail, password });

      if (response.error) throw response.error;

      if (mode === 'signup') {
        Alert.alert('Cadastro criado', 'Se a confirmação de e-mail estiver ligada no Supabase, confirme o e-mail antes de entrar.');
        setMode('login');
      }
    } catch (error) {
      Alert.alert('Erro no acesso', error.message || 'Não foi possível autenticar.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Text style={styles.logo}>💧 AquaReport</Text>
          <Text style={styles.title}>Denuncie problemas hídricos com foto e localização</Text>
          <Text style={styles.subtitle}>Vazamentos, rios poluídos, bueiros entupidos e esgoto a céu aberto em um mapa colaborativo.</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.modeRow}>
            <AppButton title="Entrar" variant={mode === 'login' ? 'primary' : 'outline'} onPress={() => setMode('login')} style={styles.modeButton} />
            <AppButton title="Cadastrar" variant={mode === 'signup' ? 'primary' : 'outline'} onPress={() => setMode('signup')} style={styles.modeButton} />
          </View>

          <Input label="E-mail" value={email} onChangeText={setEmail} placeholder="seuemail@exemplo.com" keyboardType="email-address" autoCapitalize="none" />
          <Input label="Senha" value={password} onChangeText={setPassword} placeholder="mínimo 6 caracteres" secureTextEntry autoCapitalize="none" />

          <AppButton title={mode === 'login' ? 'Acessar aplicativo' : 'Criar conta'} onPress={handleAuth} loading={loading} />
          <Text style={styles.help}>Dica para apresentação: no painel do Supabase, desligue a confirmação de e-mail em Auth → Providers → Email para testar cadastro rápido.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: {
    flexGrow: 1,
    padding: 22,
    justifyContent: 'center',
    gap: 22,
  },
  hero: {
    gap: 10,
  },
  logo: {
    color: colors.primary,
    fontWeight: '900',
    fontSize: 28,
  },
  title: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 32,
    lineHeight: 38,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 23,
  },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 26,
    padding: 18,
    gap: 14,
    ...shadow,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modeButton: {
    flex: 1,
  },
  help: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
  },
});
