import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import MapView, { Circle, Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import SectionTitle from '../components/SectionTitle';
import { categoryInfo, statusColor } from '../utils/format';
import { colors, shadow } from '../theme';

const DEFAULT_REGION = {
  latitude: -23.55052,
  longitude: -46.633308,
  latitudeDelta: 0.06,
  longitudeDelta: 0.06,
};

export default function MapScreen({ reports }) {
  const [region, setRegion] = useState(DEFAULT_REGION);
  const [myLocation, setMyLocation] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function loadLocation() {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') return;
      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      if (!mounted) return;
      const coords = {
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      };
      setMyLocation(coords);
      setRegion({ ...coords, latitudeDelta: 0.045, longitudeDelta: 0.045 });
    }
    loadLocation();
    return () => {
      mounted = false;
    };
  }, []);

  const validReports = useMemo(() => reports.filter((item) => Number(item.latitude) && Number(item.longitude)), [reports]);

  const categoryStats = useMemo(() => {
    const totals = {};
    validReports.forEach((report) => {
      const key = report.category || 'outro';
      totals[key] = totals[key] || { total: 0, pending: 0, severity: 0 };
      totals[key].total += 1;
      totals[key].severity += Number(report.severity || 1);
      if (report.status !== 'resolvido') totals[key].pending += 1;
    });
    return Object.entries(totals)
      .map(([category, value]) => ({ category, ...value }))
      .sort((a, b) => b.pending - a.pending || b.severity - a.severity)
      .slice(0, 4);
  }, [validReports]);

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <SectionTitle title="Mapa da comunidade" subtitle="As denúncias aparecem como pontos. Os círculos representam intensidade aproximada para simular um heatmap de áreas críticas." />

      <View style={styles.mapCard}>
        <MapView style={styles.map} region={region} onRegionChangeComplete={setRegion} showsUserLocation>
          {myLocation ? <Marker coordinate={myLocation} title="Minha localização" description="Você está aqui" /> : null}

          {validReports.map((report) => {
            const coordinate = { latitude: Number(report.latitude), longitude: Number(report.longitude) };
            const category = categoryInfo(report.category);
            const markerColor = statusColor(report.status, colors);
            return (
              <React.Fragment key={report.id}>
                <Circle
                  center={coordinate}
                  radius={140 + Number(report.severity || 1) * 85}
                  strokeColor="rgba(34,211,197,0.25)"
                  fillColor="rgba(34,211,197,0.13)"
                />
                <Marker
                  coordinate={coordinate}
                  title={`${category.icon} ${report.title}`}
                  description={`${category.label} • gravidade ${report.severity}/5`}
                  pinColor={markerColor}
                />
              </React.Fragment>
            );
          })}
        </MapView>
      </View>

      <View style={styles.statsCard}>
        <Text style={styles.statsTitle}>Áreas críticas por tipo</Text>
        {categoryStats.length === 0 ? <Text style={styles.empty}>Nenhuma denúncia registrada ainda.</Text> : null}
        {categoryStats.map((item) => {
          const category = categoryInfo(item.category);
          return (
            <View key={item.category} style={styles.statRow}>
              <Text style={styles.statLabel}>{category.icon} {category.label}</Text>
              <Text style={styles.statValue}>{item.pending} pendente(s) • {item.total} total</Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 110,
    gap: 16,
  },
  mapCard: {
    height: 430,
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    ...shadow,
  },
  map: {
    flex: 1,
  },
  statsCard: {
    borderRadius: 24,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
  },
  statsTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 10,
  },
  statLabel: {
    color: colors.text,
    fontWeight: '800',
    flex: 1,
  },
  statValue: {
    color: colors.muted,
    fontWeight: '700',
  },
  empty: {
    color: colors.muted,
  },
});
