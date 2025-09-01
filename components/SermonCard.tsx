import React from 'react';
import { View, Text, TouchableOpacity, Image, Linking, Alert, ActivityIndicator } from 'react-native';
import type { SermonListItem } from '../lib/api';

type Props = {
  item: SermonListItem;
  onPlay: (slug: string) => Promise<void>;
  onQueue?: (slug: string) => void;
  onDetails?: (slug: string) => void;
  loading?: boolean;                     // 👈 NEW
};

export default function SermonCard({ item, onPlay, onQueue, onDetails, loading }: Props) {
  const openDetails = () => {
    if (onDetails) return onDetails(item.slug);
    if (item.absolute_url) return Linking.openURL(item.absolute_url);
    Alert.alert('Details', 'No details URL available');
  };

  const addToQueue = () => {
    if (onQueue) return onQueue(item.slug);
    Alert.alert('Queue', 'Queue feature coming soon 🙂');
  };

  return (
    <View style={{
      marginHorizontal: 12, marginVertical: 10, borderRadius: 16,
      backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
      overflow: 'hidden'
    }}>
      {/* Cover */}
      <View style={{ position: 'relative', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
        <Image
          source={{ uri: item.cover ?? 'https://via.placeholder.com/600x400?text=Layers+of+Truth' }}
          style={{ width: '100%', height: 210, backgroundColor: '#0b1222' }}
          resizeMode="cover"
        />
        {/* Duration */}
        <View style={{
          position: 'absolute', left: 12, bottom: 12,
          backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10
        }}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>{item.duration_hm}</Text>
        </View>
        {/* Top-right actions */}
        <View style={{ position: 'absolute', right: 12, top: 12, flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity
            onPress={addToQueue}
            style={{ backgroundColor: '#1d4ed8', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12 }}
          >
            <Text style={{ color: '#fff', fontWeight: '800' }}>＋</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={openDetails}
            style={{ backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12 }}
          >
            <Text style={{ color: '#fff', fontWeight: '800' }}>☰</Text>
          </TouchableOpacity>
        </View>
        {/* Floating Details */}
        <TouchableOpacity
          onPress={openDetails}
          style={{
            position: 'absolute', right: 12, bottom: 12,
            backgroundColor: 'rgba(11,18,34,0.95)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.24)',
            borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6
          }}
        >
          <Text style={{ color: '#fff', fontWeight: '700' }}>⌁ Details</Text>
        </TouchableOpacity>
      </View>

      {/* Meta */}
      <View style={{ padding: 14 }}>
        <Text numberOfLines={1} style={{ color: '#e6edf3', fontSize: 16, fontWeight: '800' }}>
          {item.title}
        </Text>
        <Text style={{ color: '#94a3b8', marginTop: 4 }}>
          {item.speaker ?? '—'} • {item.date_display}
        </Text>

        {/* Tags */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {(item.tags ?? []).slice(0, 6).map(tag => (
            <View key={tag} style={{
              backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: 10, paddingVertical: 6,
              borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)'
            }}>
              <Text style={{ color: '#cbd5e1', fontSize: 12 }}>#{tag}</Text>
            </View>
          ))}
        </View>

        {/* Buttons */}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <TouchableOpacity
            disabled={loading}                               // 👈 disable while loading
            onPress={() => onPlay(item.slug)}
            style={{
              backgroundColor: loading ? 'rgba(37,99,235,0.5)' : '#2563eb',
              paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10,
              flexDirection: 'row', alignItems: 'center', gap: 8
            }}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={{ color: '#fff', fontWeight: '800' }}>▶ Play</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={addToQueue}
            style={{ backgroundColor: 'rgba(255,255,255,0.12)', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' }}
          >
            <Text style={{ color: '#e6edf3', fontWeight: '800' }}>＋ Queue</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={openDetails}
            style={{ backgroundColor: 'rgba(255,255,255,0.12)', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' }}
          >
            <Text style={{ color: '#e6edf3', fontWeight: '800' }}>Details</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
