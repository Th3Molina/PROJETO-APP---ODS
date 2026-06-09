import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import AppButton from './AppButton';
import { categoryInfo, formatDate, statusInfo } from '../utils/format';
import { colors } from '../theme';

export default function ReportCard({ report, isMine, onResolve }) {
  const category = categoryInfo(report.category);
  const status = statusInfo(report.status);

  return (
    <View style={styles.card}>
      {report.image_url ? <Image source={{ uri: report.image_url }} style={styles.image} /> : null}
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.badge}>{category.icon} {category.label}</Text>
          <Text style={styles.status}>{status.icon} {status.label}</Text>
        </View>
        <Text style={styles.title}>{report.title}</Text>
        {report.description ? <Text style={styles.description}>{report.description}</Text> : null}
        <View style={styles.metaRow}>
          <Text style={styles.meta}>💧 Gravidade {report.severity}/5</Text>
          <Text style={styles.meta}>🕒 {formatDate(report.created_at)}</Text>
        </View>
        {report.resolved_at ? <Text style={styles.resolved}>Resolvido em {formatDate(report.resolved_at)}</Text> : null}
        {isMine && report.status !== 'resolvido' ? (
          <AppButton title="Marcar como resolvido" variant="outline" onPress={() => onResolve?.(report)} style={styles.resolveButton} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: 14,
  },
  image: {
    width: '100%',
    height: 170,
    backgroundColor: colors.bg2,
  },
  content: {
    padding: 14,
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  badge: {
    color: colors.bg,
    backgroundColor: colors.primary,
    overflow: 'hidden',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontWeight: '900',
    fontSize: 12,
  },
  status: {
    color: colors.text,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontWeight: '800',
    fontSize: 12,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  description: {
    color: colors.muted,
    lineHeight: 19,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  meta: {
    color: colors.muted,
    fontSize: 12,
  },
  resolved: {
    color: colors.success,
    fontWeight: '800',
    fontSize: 12,
  },
  resolveButton: {
    marginTop: 6,
  },
});
