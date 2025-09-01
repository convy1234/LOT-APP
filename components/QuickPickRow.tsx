import React from 'react';
import { View, Text, TouchableOpacity, Image, Linking } from 'react-native';
import type { SermonListItem } from '../lib/api';

type Props = {
  item: SermonListItem;
  onPlay: (slug: string) => void | Promise<void>;
  onQueue?: (slug: string) => void;
};

export default function QuickPickRow({ item, onPlay, onQueue }: Props) {
  return (
    <View style={{
      flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 8,
      borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.04)',
      borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', marginBottom: 8
    }}>
      <Image
        source={{ uri: item.cover ?? 'https://via.placeholder.com/80x80?text=LOT' }}
        style={{ width: 46, height: 46, borderRadius: 8, backgroundColor: '#0b1222' }}
      />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text numberOfLines={1} style={{ color: '#e6edf3', fontWeight: '700' }}>{item.title}</Text>
        <Text numberOfLines={1} style={{ color: '#9ca3af', marginTop: 2 }}>
          {item.speaker ?? '—'} • {item.duration_hm}
        </Text>
      </View>

      {/* Play */}
      <TouchableOpacity
        onPress={() => onPlay(item.slug)}
        style={{ backgroundColor: '#1d4ed8', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, marginLeft: 6 }}
      >
        <Text style={{ color: '#fff', fontWeight: '800' }}>▶</Text>
      </TouchableOpacity>

      {/* + (Queue) */}
      <TouchableOpacity
        onPress={() => onQueue?.(item.slug)}
        style={{ backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, marginLeft: 6 }}
      >
        <Text style={{ color: '#fff', fontWeight: '800' }}>＋</Text>
      </TouchableOpacity>

      {/* Open external */}
      <TouchableOpacity
        onPress={() => Linking.openURL(item.absolute_url ?? `https://stream.layersoftruth.org/${item.slug}/`)}
        style={{ backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, marginLeft: 6 }}
      >
        <Text style={{ color: '#fff', fontWeight: '800' }}>⤴</Text>
      </TouchableOpacity>
    </View>
  );
}
