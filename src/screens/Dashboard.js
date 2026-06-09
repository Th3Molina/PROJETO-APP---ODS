import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { supabase } from '../lib/supabase';
import CommunityScreen from './CommunityScreen';
import MapScreen from './MapScreen';
import ProfileScreen from './ProfileScreen';
import ReportFormScreen from './ReportFormScreen';
import { colors, shadow } from '../theme';

const TABS = [
  { key: 'new', label: 'Denunciar', icon: '📸' },
  { key: 'community', label: 'Feed', icon: '🌎' },
  { key: 'map', label: 'Mapa', icon: '🗺️' },
  { key: 'profile', label: 'Perfil', icon: '🏆' },
];

export default function Dashboard({ session }) {
  const [active, setActive] = useState('new');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const user = session.user;

  const openReports = useMemo(() => reports.filter((item) => item.status !== 'resolvido').length, [reports]);
  const resolvedReports = useMemo(() => reports.filter((item) => item.status === 'resolvido').length, [reports]);

  const loadReports = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setRefreshing(true);
    try {
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setReports(data || []);
    } catch (error) {
      Alert.alert('Erro na API', error.message || 'Não foi possível buscar denúncias no Supabase.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
    const channel = supabase
      .channel('public:reports')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, () => loadReports({ silent: true }))
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadReports]);

  function renderScreen() {
    if (loading) {
      return <View style={styles.loading}><ActivityIndicator color={colors.primary} size="large" /><Text style={styles.loadingText}>Carregando API do Supabase...</Text></View>;
    }
    if (active === 'community') return <CommunityScreen reports={reports} refreshing={refreshing} onRefresh={() => loadReports({ silent: true })} />;
    if (active === 'map') return <MapScreen reports={reports} />;
    if (active === 'profile') return <ProfileScreen user={user} reports={reports} onUpdated={() => loadReports({ silent: true })} />;
    return <ReportFormScreen user={user} onCreated={() => { loadReports({ silent: true }); setActive('map'); }} />;
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.appName}>💧 AquaReport</Text>
          <Text style={styles.appSubtitle}>API • Câmera • GPS • Mapa • Supabase</Text>
        </View>
        <View style={styles.counter}>
          <Text style={styles.counterNumber}>{openReports}</Text>
          <Text style={styles.counterLabel}>abertas</Text>
        </View>
      </View>

      <View style={styles.statusBar}>
        <Text style={styles.statusText}>✅ {resolvedReports} resolvidas</Text>
        <Text style={styles.statusText}>📍 {reports.length} registros</Text>
      </View>

      <View style={styles.content}>{renderScreen()}</View>

      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const selected = tab.key === active;
          return (
            <Pressable key={tab.key} onPress={() => setActive(tab.key)} style={[styles.tabItem, selected && styles.tabItemActive]}>
              <Text style={styles.tabIcon}>{tab.icon}</Text>
              <Text style={[styles.tabLabel, selected && styles.tabLabelActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingTop: 58,
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  appName: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 23,
  },
  appSubtitle: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 3,
  },
  counter: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  counterNumber: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: '900',
  },
  counterLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  statusBar: {
    marginHorizontal: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statusText: {
    color: colors.muted,
    fontWeight: '800',
    fontSize: 12,
  },
  content: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: colors.muted,
    fontWeight: '700',
  },
  tabBar: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 18,
    backgroundColor: 'rgba(11,52,66,0.96)',
    borderRadius: 26,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    padding: 8,
    gap: 6,
    ...shadow,
  },
  tabItem: {
    flex: 1,
    minHeight: 58,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabItemActive: {
    backgroundColor: colors.primary,
  },
  tabIcon: {
    fontSize: 18,
  },
  tabLabel: {
    color: colors.muted,
    fontWeight: '800',
    fontSize: 11,
  },
  tabLabelActive: {
    color: colors.bg,
  },
});
