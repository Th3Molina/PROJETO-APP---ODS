import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Dashboard from './src/screens/Dashboard';
import LoginScreen from './src/screens/LoginScreen';
import { hasSupabaseConfig, supabase } from './src/lib/supabase';
import { colors } from './src/theme';

function MissingConfig() {
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.configContainer}>
        <Text style={styles.logo}>💧 AquaReport</Text>
        <Text style={styles.configTitle}>Falta configurar o Supabase</Text>
        <Text style={styles.configText}>Crie um arquivo .env na raiz do projeto usando o .env.example e cole a URL e a anon key do seu projeto Supabase.</Text>
        <View style={styles.codeBox}>
          <Text style={styles.code}>EXPO_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co</Text>
          <Text style={styles.code}>EXPO_PUBLIC_SUPABASE_ANON_KEY=SUA_CHAVE_ANON_PUBLIC</Text>
        </View>
        <Text style={styles.configText}>Depois rode: npx expo start --clear</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    if (!hasSupabaseConfig || !supabase) {
      setBooting(false);
      return undefined;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setBooting(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  if (!hasSupabaseConfig) {
    return (
      <>
        <StatusBar style="light" />
        <MissingConfig />
      </>
    );
  }

  if (booting) {
    return (
      <View style={styles.loading}>
        <StatusBar style="light" />
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.loadingText}>Inicializando AquaReport...</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      {session ? <Dashboard session={session} /> : <LoginScreen />}
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  loading: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: colors.muted,
    fontWeight: '700',
  },
  configContainer: {
    flexGrow: 1,
    padding: 22,
    justifyContent: 'center',
    gap: 16,
  },
  logo: {
    color: colors.primary,
    fontWeight: '900',
    fontSize: 28,
  },
  configTitle: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 30,
  },
  configText: {
    color: colors.muted,
    lineHeight: 22,
    fontSize: 15,
  },
  codeBox: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 14,
    gap: 8,
  },
  code: {
    color: colors.primary,
    fontFamily: 'monospace',
    fontSize: 12,
  },
});
