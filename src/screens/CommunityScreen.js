import React from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import ReportCard from '../components/ReportCard';
import SectionTitle from '../components/SectionTitle';
import { colors } from '../theme';

export default function CommunityScreen({ reports, refreshing, onRefresh }) {
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      showsVerticalScrollIndicator={false}
    >
      <SectionTitle title="Denúncias públicas" subtitle="Dados consumidos da API do Supabase em tempo real para demonstrar comunicação com banco e servidor." />
      {reports.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>🌎</Text>
          <Text style={styles.emptyTitle}>Ainda não há denúncias</Text>
          <Text style={styles.emptyText}>Crie a primeira denúncia com foto e GPS para aparecer aqui.</Text>
        </View>
      ) : null}
      {reports.map((report) => <ReportCard key={report.id} report={report} />)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 110,
  },
  emptyCard: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyIcon: {
    fontSize: 44,
  },
  emptyTitle: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 18,
  },
  emptyText: {
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
