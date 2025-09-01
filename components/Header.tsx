// components/Header.tsx
import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  onMenuPress?: () => void;
  onLivePress?: () => void;
  onQueuePress?: () => void;
  queueCount?: number;
  live?: boolean;                // 👈 NEW
};

export default function Header({ onMenuPress, onLivePress, onQueuePress, queueCount = 0, live = false }: Props) {
  const liveBg   = live ? '#0b2e1a' : '#111827';
  const liveText = live ? '#22c55e' : '#a78bfa';       // green when live, purple when offline
  const dot      = live ? '🟢' : '🔴';                  // dot style (you can also use Ionicons)

  return (
    <View style={{
      paddingHorizontal: 12, paddingTop: 24, paddingBottom: 10,
      backgroundColor: '#0b1222', flexDirection: 'row', alignItems: 'center', gap: 10
    }}>
      {/* Brand */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
        <Image source={require('../assets/lot-logo.png')} style={{ width: 100, height: 40, resizeMode: 'contain' }} />
      </View>

      {/* Live pill */}
      <TouchableOpacity
        onPress={onLivePress}
        disabled={!live}                               // disable tap when offline (optional)
        style={{
          flexDirection: 'row', alignItems: 'center', gap: 6,
          backgroundColor: liveBg,
          borderWidth: 1, borderColor: 'rgba(255,255,255,.1)',
          borderRadius: 999, paddingHorizontal: 10,
          opacity: live ? 1 : 0.8,
        }}
      >
        <Text style={{ color: liveText, fontWeight: '800' }}>{dot}</Text>
        <Text style={{ color: liveText, fontWeight: '700' }}>{live ? 'Live' : 'Offline'}</Text>
      </TouchableOpacity>

      {/* Queue button with badge */}
      <TouchableOpacity
        onPress={onQueuePress}
        style={{
          backgroundColor: '#111827', borderWidth: 1, borderColor: 'rgba(255,255,255,.1)',
          borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, marginLeft: 6,
          flexDirection: 'row', alignItems: 'center', gap: 8
        }}
      >
        <Ionicons name="musical-notes" size={18} color="#ffffff" />
        <View style={{ minWidth: 20, paddingHorizontal: 6, paddingVertical: 2, backgroundColor: '#2563eb', borderRadius: 999 }}>
          <Text style={{ color: '#fff', fontWeight: '800', textAlign: 'center' }}>{queueCount}</Text>
        </View>
      </TouchableOpacity>

      {/* Menu */}
      <TouchableOpacity
        onPress={onMenuPress}
        style={{
          backgroundColor: '#111827', borderWidth: 1, borderColor: 'rgba(255,255,255,.1)',
          borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, marginLeft: 6
        }}
      >
        <Text style={{ color: '#fff', fontWeight: '700' }}>☰</Text>
      </TouchableOpacity>
    </View>
  );
}
