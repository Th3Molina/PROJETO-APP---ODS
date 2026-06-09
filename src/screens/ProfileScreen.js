import React, { useMemo } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import AppButton from '../components/AppButton';
import ReportCard from '../components/ReportCard';
import SectionTitle from '../components/SectionTitle';
import { supabase } from '../lib/supabase';
import { colors, shadow } from '../theme';

export default function ProfileScreen({ user, reports, onUpdated }) {
  const myReports = useMemo(() => reports.filter((report) => report.user_id === user.id), [reports, user.id]);
  const resolved = myReports.filter((report) => report.status === 'resolvido').length;
  const pending = myReports.filter((report) => report.status !== 'resolvido').length;
  const points = myReports.length * 10 + resolved * 25;

  async function signOut() {
    await supabase.auth.signOut();
  }

  async function resolveReport(report) {
    try {
      const { error } = await supabase
        .from('reports')
        .update({ status: 'resolvido', resolved_at: new Date().toISOString() })
        .eq('id', report.id)
        .eq('user_id', user.id);
      if (error) throw error;
      onUpdated?.();
      Alert.alert('Boa!', 'Denúncia marcada como resolvida. Você ganhou pontos na comunidade.');
    } catch (error) {
      Alert.alert('Erro', error.message || 'Não foi possível atualizar a denúncia.');
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <SectionTitle title="Perfil e gamificação" subtitle="Acompanhe seu histórico, denúncias resolvidas e pontuação de participação." />

      <View style={styles.profileCard}>
        <Text style={styles.avatar}>🏆</Text>
        <Text style={styles.email}>{user.email}</Text>
        <Text style={styles.rank}>Guardião da Água</Text>
        <View style={styles.pointsBox}>
          <Text style={styles.points}>{points}</Text>
          <Text style={styles.pointsLabel}>pontos</Text>
        </View>
      </View>

      <View style={styles.grid}>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{myReports.length}</Text>
          <Text style={styles.metricLabel}>denúncias</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{pending}</Text>
          <Text style={styles.metricLabel}>pendentes</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{resolved}</Text>
          <Text style={styles.metricLabel}>resolvidas</Text>
        </View>
      </View>

      <View style={styles.rulesCard}>
        <Text style={styles.rulesTitle}>Como pontuar</Text>
        <Text style={styles.rule}>+10 pontos por denúncia enviada</Text>
        <Text style={styles.rule}>+25 pontos por denúncia resolvida</Text>
        <Text style={styles.rule}>Histórico de resolução fica salvo no banco</Text>
      </View>

      <View style={styles.historyHeader}>
        <Text style={styles.historyTitle}>Meu histórico</Text>
      </View>

      {myReports.length === 0 ? <Text style={styles.empty}>Você ainda não registrou denúncias.</Text> : null}
      {myReports.map((report) => (
        <ReportCard key={report.id} report={report} isMine onResolve={resolveReport} />
      ))}

      <AppButton title="Sair da conta" variant="danger" onPress={signOut} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 110,
    gap: 16,
  },
  profileCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 26,
    padding: 18,
    alignItems: 'center',
    gap: 8,
    ...shadow,
  },
  avatar: {
    fontSize: 52,
  },
  email: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 16,
    textAlign: 'center',
  },
  rank: {
    color: colors.muted,
    fontWeight: '700',
  },
  pointsBox: {
    marginTop: 8,
    backgroundColor: 'rgba(34,211,197,0.14)',
    borderRadius: 20,
    paddingHorizontal: 22,
    paddingVertical: 12,
    alignItems: 'center',
  },
  points: {
    color: colors.primary,
    fontSize: 34,
    fontWeight: '900',
  },
  pointsLabel: {
    color: colors.muted,
    fontWeight: '800',
  },
  grid: {
    flexDirection: 'row',
    gap: 10,
  },
  metric: {
    flex: 1,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    alignItems: 'center',
  },
  metricValue: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
  },
  metricLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  rulesCard: {
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 8,
  },
  rulesTitle: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 17,
  },
  rule: {
    color: colors.muted,
    lineHeight: 20,
  },
  historyHeader: {
    marginTop: 4,
  },
  historyTitle: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 20,
  },
  empty: {
    color: colors.muted,
    textAlign: 'center',
  },
});
