// components/DetailsOverlay.tsx
import React, { useEffect, useState } from 'react';
import {
  View, Text, Modal, TouchableOpacity, Image, ActivityIndicator,
  Share, Linking, Alert, ScrollView
} from 'react-native';

type Detail = {
  slug: string;
  title: string;
  speaker?: string;
  cover?: string;
  audio: string;
  duration_s?: number;
  duration_hm?: string;
  date_display?: string;
  description?: string;
  absolute_url?: string;
  tags?: string[];
};

type Props = {
  visible: boolean;
  slug: string | null;
  onClose: () => void;
  onPlayNow: (d: Detail) => Promise<void>;
  onQueue?: (d: Detail) => void; // optional
};

export default function DetailsOverlay({ visible, slug, onClose, onPlayNow, onQueue }: Props) {
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<Detail | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!slug) return;
      setLoading(true);
      try {
        const resp = await fetch(`https://stream.layersoftruth.org/api/sermons/${slug}.json`);
        const d = await resp.json();
        if (active) setDetail(d);
      } catch (e) {
        Alert.alert('Error', 'Failed to load details');
      } finally {
        if (active) setLoading(false);
      }
    }
    if (visible) load();
    return () => { active = false; };
  }, [slug, visible]);

  const copyLink = async () => {
    if (!detail) return;
    const url = detail.absolute_url ?? `https://stream.layersoftruth.org/${detail.slug}/`;
    try {
      await Share.share({ message: url, url });
    } catch {
      Alert.alert('Copy link', 'Failed to share the link.');
    }
  };

  const download = async () => {
    // Expo Go: implementing a proper downloader requires expo-file-system.
    // For now, just open audio URL in browser so user can save.
    if (!detail) return;
    Linking.openURL(detail.audio);
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      {/* dim background */}
      <TouchableOpacity activeOpacity={1} onPress={onClose}
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' }} />

      {/* sheet */}
      <View style={{
        position: 'absolute', right: 0, top: 0, bottom: 0,
        width: '92%', backgroundColor: '#151a2c',
        borderTopLeftRadius: 18, borderBottomLeftRadius: 18,
        borderLeftWidth: 1, borderColor: 'rgba(255,255,255,0.08)'
      }}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          {/* Title row */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Text numberOfLines={2} style={{ flex: 1, color: '#e6edf3', fontSize: 18, fontWeight: '800' }}>
              {detail?.title ?? 'Loading…'}
            </Text>
            <TouchableOpacity onPress={onClose}
              style={{ marginLeft: 10, backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 }}>
              <Text style={{ color: '#fff', fontWeight: '800' }}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Cover + meta */}
          {loading ? (
            <ActivityIndicator color="#fff" style={{ marginTop: 16 }} />
          ) : detail ? (
            <>
              <Image
                source={{ uri: detail.cover ?? 'https://via.placeholder.com/300x300?text=Layers+of+Truth' }}
                style={{ width: 140, height: 140, borderRadius: 14, backgroundColor: '#0b1222' }}
                resizeMode="cover"
              />

              <Text style={{ color: '#cbd5e1', marginTop: 10 }}>
                {detail.speaker ?? '—'} • {detail.date_display ?? ''} • {detail.duration_hm ?? ''}
              </Text>

              {/* Tags */}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                {(detail.tags ?? []).map(tag => (
                  <View key={tag} style={{
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999,
                    borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)'
                  }}>
                    <Text style={{ color: '#e5e7eb', fontSize: 12 }}>#{tag}</Text>
                  </View>
                ))}
              </View>

              {/* Buttons row 1 */}
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                <TouchableOpacity
                  onPress={() => onPlayNow(detail)}
                  style={{ backgroundColor: '#7c3aed', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10 }}
                >
                  <Text style={{ color: '#fff', fontWeight: '800' }}>▶ Play now</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => (onQueue ? onQueue(detail) : Alert.alert('Queue', 'Queue feature coming soon 🙂'))}
                  style={{ backgroundColor: 'rgba(255,255,255,0.12)', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' }}
                >
                  <Text style={{ color: '#e6edf3', fontWeight: '800' }}>＋ Add to queue</Text>
                </TouchableOpacity>
              </View>

              {/* Buttons row 2 */}
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                <TouchableOpacity
                  onPress={download}
                  style={{ backgroundColor: 'rgba(255,255,255,0.12)', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' }}
                >
                  <Text style={{ color: '#e6edf3', fontWeight: '800' }}>⬇ Download</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={copyLink}
                  style={{ backgroundColor: 'rgba(255,255,255,0.12)', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' }}
                >
                  <Text style={{ color: '#e6edf3', fontWeight: '800' }}>🔗 Copy link</Text>
                </TouchableOpacity>
              </View>

              {/* Open page */}
              <TouchableOpacity
                onPress={() => Linking.openURL(detail.absolute_url ?? `https://stream.layersoftruth.org/${detail.slug}/`)}
                style={{ marginTop: 10, backgroundColor: 'rgba(255,255,255,0.12)', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)', alignSelf: 'flex-start' }}
              >
                <Text style={{ color: '#e6edf3', fontWeight: '800' }}>🗁 Open page</Text>
              </TouchableOpacity>

              {/* Description */}
              {!!detail.description && (
                <Text style={{ color: '#e5e7eb', marginTop: 14, lineHeight: 20 }}>
                  {detail.description}
                </Text>
              )}
            </>
          ) : null}
        </ScrollView>
      </View>
    </Modal>
  );
}
