import React, { useMemo, useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';
import AppButton from '../components/AppButton';
import Input from '../components/Input';
import SectionTitle from '../components/SectionTitle';
import { supabase } from '../lib/supabase';
import { notifyReportCreated } from '../lib/notifications';
import { uploadReportImage } from '../lib/upload';
import { CATEGORIES, categoryInfo } from '../utils/format';
import { colors, shadow } from '../theme';

export default function ReportFormScreen({ user, onCreated }) {
  const { width } = useWindowDimensions();
  const compact = width < 390;
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('vazamento');
  const [severity, setSeverity] = useState(3);
  const [photo, setPhoto] = useState(null);
  const [location, setLocation] = useState(null);
  const [pendingLocation, setPendingLocation] = useState(null);
  const [previewRegion, setPreviewRegion] = useState(null);
  const [locationPreviewVisible, setLocationPreviewVisible] = useState(false);
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const selectedCategory = useMemo(() => categoryInfo(category), [category]);

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permissão necessária', 'Autorize o uso da câmera para registrar a denúncia.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: false,
      quality: 0.65,
      mediaTypes: ['images'],
    });

    if (!result.canceled && result.assets?.length) {
      setPhoto(result.assets[0]);
      await captureLocation();
    }
  }

  async function captureLocation() {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('Localização necessária', 'Autorize a localização para plotar a denúncia no mapa.');
      return null;
    }

    setLocating(true);
    try {
      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const coords = {
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      };

      setPendingLocation(coords);
      setPreviewRegion({
        ...coords,
        latitudeDelta: 0.006,
        longitudeDelta: 0.006,
      });
      setLocationPreviewVisible(true);
      return coords;
    } catch (error) {
      Alert.alert('Erro no GPS', 'Não foi possível capturar sua localização. Tente novamente.');
      return null;
    } finally {
      setLocating(false);
    }
  }

  function updatePendingLocation(coords) {
    setPendingLocation(coords);
    setPreviewRegion((current) => ({
      ...(current || { latitudeDelta: 0.006, longitudeDelta: 0.006 }),
      latitude: coords.latitude,
      longitude: coords.longitude,
    }));
  }

  function confirmLocation() {
    if (!pendingLocation) {
      Alert.alert('Localização vazia', 'Capture o GPS antes de confirmar.');
      return;
    }

    setLocation(pendingLocation);
    setLocationPreviewVisible(false);
    Alert.alert('Local confirmado', 'A denúncia será enviada usando o ponto confirmado no mapa.');
  }

  async function submitReport() {
    if (!title.trim()) {
      Alert.alert('Título obrigatório', 'Informe um título curto para a denúncia.');
      return;
    }

    if (!photo?.uri) {
      Alert.alert('Foto obrigatória', 'Tire uma foto do problema para anexar à denúncia.');
      return;
    }

    if (!location) {
      Alert.alert('Confirme a localização', 'Toque em Capturar GPS e confirme o ponto no mapa antes de enviar.');
      return;
    }

    setSaving(true);
    try {
      const uploaded = await uploadReportImage(user.id, photo.uri);
      const { error } = await supabase.from('reports').insert({
        user_id: user.id,
        title: title.trim(),
        description: description.trim(),
        category,
        severity,
        latitude: location.latitude,
        longitude: location.longitude,
        image_url: uploaded.publicUrl,
        image_path: uploaded.path,
      });

      if (error) throw error;

      await notifyReportCreated(title.trim());
      setTitle('');
      setDescription('');
      setCategory('vazamento');
      setSeverity(3);
      setPhoto(null);
      setLocation(null);
      setPendingLocation(null);
      setPreviewRegion(null);
      Alert.alert('Denúncia enviada', 'A ocorrência foi salva no Supabase e marcada no mapa.');
      onCreated?.();
    } catch (error) {
      Alert.alert('Erro ao enviar', error.message || 'Não foi possível salvar a denúncia.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <SectionTitle title="Nova denúncia" subtitle="Fotografe o problema. O app registra a localização, exibe um preview no mapa e só envia após sua confirmação." />

        <View style={styles.photoCard}>
          {photo?.uri ? <Image source={{ uri: photo.uri }} style={styles.photo} /> : <View style={styles.photoPlaceholder}><Text style={styles.photoIcon}>📸</Text><Text style={styles.photoText}>Nenhuma foto ainda</Text></View>}
          <View style={styles.photoActions}>
            <AppButton title="Tirar foto" onPress={takePhoto} style={styles.actionButton} />
            <AppButton title={locating ? 'Capturando...' : 'Capturar GPS'} variant="outline" onPress={captureLocation} style={styles.actionButton} disabled={locating} />
          </View>
          {location ? <Text style={styles.locationText}>✅ Local confirmado: {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}</Text> : <Text style={styles.locationText}>Localização precisa ser confirmada no preview do mapa.</Text>}
        </View>

        <View style={styles.card}>
          <Input label="Título" value={title} onChangeText={setTitle} placeholder="Ex.: Vazamento na rua principal" />
          <Input label="Descrição" value={description} onChangeText={setDescription} placeholder="Detalhe o problema e ponto de referência" multiline />

          <View style={styles.block}>
            <Text style={styles.label}>Tipo de problema</Text>
            <View style={[styles.chips, compact && styles.chipsCompact]}>
              {CATEGORIES.map((item) => {
                const active = item.value === category;
                return (
                  <Pressable key={item.value} onPress={() => setCategory(item.value)} style={[styles.chip, active && styles.chipActive]}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{item.icon} {item.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.block}>
            <Text style={styles.label}>Gravidade: {severity}/5</Text>
            <View style={styles.severityRow}>
              {[1, 2, 3, 4, 5].map((level) => (
                <Pressable key={level} onPress={() => setSeverity(level)} style={[styles.drop, level <= severity && styles.dropActive]}>
                  <Text style={styles.dropText}>💧</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.previewBox}>
            <Text style={styles.previewTitle}>{selectedCategory.icon} {selectedCategory.label}</Text>
            <Text style={styles.previewText}>Status inicial: pendente • aparecerá no mapa público da comunidade após confirmar o local.</Text>
          </View>

          <AppButton title="Enviar denúncia" onPress={submitReport} loading={saving} />
        </View>
      </ScrollView>

      <Modal visible={locationPreviewVisible} animationType="slide" transparent onRequestClose={() => setLocationPreviewVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Confirmar localização</Text>
            <Text style={styles.modalSubtitle}>Confira se o ponto está correto. Você pode tocar no mapa ou arrastar o marcador para ajustar.</Text>

            <View style={styles.previewMapBox}>
              {previewRegion && pendingLocation ? (
                <MapView
                  style={styles.previewMap}
                  initialRegion={previewRegion}
                  region={previewRegion}
                  onRegionChangeComplete={setPreviewRegion}
                  onPress={(event) => updatePendingLocation(event.nativeEvent.coordinate)}
                  showsUserLocation
                >
                  <Marker
                    coordinate={pendingLocation}
                    draggable
                    title="Local da denúncia"
                    description="Arraste para ajustar o ponto"
                    onDragEnd={(event) => updatePendingLocation(event.nativeEvent.coordinate)}
                  />
                </MapView>
              ) : null}
            </View>

            {pendingLocation ? <Text style={styles.modalCoords}>📍 {pendingLocation.latitude.toFixed(6)}, {pendingLocation.longitude.toFixed(6)}</Text> : null}

            <View style={styles.modalActions}>
              <AppButton title="Cancelar" variant="outline" onPress={() => setLocationPreviewVisible(false)} style={styles.modalButton} />
              <AppButton title="Refazer GPS" variant="outline" onPress={captureLocation} style={styles.modalButton} />
            </View>
            <AppButton title="Confirmar este local" onPress={confirmLocation} />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 110,
    gap: 16,
  },
  photoCard: {
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 12,
    ...shadow,
  },
  photo: {
    width: '100%',
    height: 230,
    borderRadius: 18,
    backgroundColor: colors.bg2,
  },
  photoPlaceholder: {
    height: 210,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  photoIcon: {
    fontSize: 42,
  },
  photoText: {
    color: colors.muted,
    fontWeight: '700',
  },
  photoActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
  },
  locationText: {
    color: colors.muted,
    fontSize: 12,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 16,
    ...shadow,
  },
  block: {
    gap: 10,
  },
  label: {
    color: colors.muted,
    fontWeight: '800',
    fontSize: 13,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chipsCompact: {
    flexDirection: 'column',
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.text,
    fontWeight: '700',
  },
  chipTextActive: {
    color: colors.bg,
  },
  severityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  drop: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  dropActive: {
    backgroundColor: 'rgba(34,211,197,0.18)',
    borderColor: colors.primary,
  },
  dropText: {
    fontSize: 18,
  },
  previewBox: {
    borderRadius: 18,
    backgroundColor: 'rgba(34,211,197,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(34,211,197,0.25)',
    padding: 14,
    gap: 4,
  },
  previewTitle: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 16,
  },
  previewText: {
    color: colors.muted,
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.62)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
    maxHeight: '92%',
  },
  modalTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
  },
  modalSubtitle: {
    color: colors.muted,
    lineHeight: 19,
  },
  previewMapBox: {
    height: 360,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg2,
  },
  previewMap: {
    flex: 1,
  },
  modalCoords: {
    color: colors.muted,
    textAlign: 'center',
    fontWeight: '700',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  modalButton: {
    flex: 1,
  },
});
