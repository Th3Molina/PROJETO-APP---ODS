import * as FileSystem from 'expo-file-system/legacy';
import { decode } from 'base64-arraybuffer';
import { supabase } from './supabase';

function extensionFromUri(uri) {
  const clean = uri.split('?')[0];
  const ext = clean.split('.').pop()?.toLowerCase();
  if (!ext || ext.length > 5) return 'jpg';
  if (ext === 'jpeg') return 'jpg';
  return ext;
}

function contentTypeFromExtension(ext) {
  if (ext === 'png') return 'image/png';
  if (ext === 'webp') return 'image/webp';
  return 'image/jpeg';
}

export async function uploadReportImage(userId, uri) {
  if (!supabase) {
    throw new Error('Supabase não configurado. Confira o arquivo .env.');
  }

  const ext = extensionFromUri(uri);
  const contentType = contentTypeFromExtension(ext);
  const path = `${userId}/${Date.now()}.${ext}`;

  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const { error } = await supabase.storage
    .from('reports')
    .upload(path, decode(base64), {
      contentType,
      cacheControl: '3600',
      upsert: false,
    });

  if (error) throw error;

  const { data } = supabase.storage.from('reports').getPublicUrl(path);
  return { path, publicUrl: data.publicUrl };
}
