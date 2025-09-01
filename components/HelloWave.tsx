import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

type Props = {
  onMenuPress?: () => void;
  onLivePress?: () => void;
  notifications?: number;
};

export default function Header({ onMenuPress, onLivePress, notifications = 0 }: Props) {
  return (
    <View style={{
      paddingHorizontal: 12, paddingTop: 14, paddingBottom: 10,
      backgroundColor: '#0b1222', flexDirection: 'row', alignItems: 'center', gap: 10
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
        <View style={{ width: 24, height: 24, borderLeftWidth: 2, borderBottomWidth: 2, borderColor: '#ffffff' }} />
        <Text style={{ color: '#fff', fontWeight: '800' }}>LAYERS OF</Text>
        <Text style={{ color: '#93c5fd', fontWeight: '800' }}>TRUTH</Text>
      </View>

      <TouchableOpacity
        onPress={onLivePress}
        style={{ backgroundColor: '#111827', borderWidth: 1, borderColor: 'rgba(255,255,255,.1)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 }}
      >
        <Text style={{ color: '#a78bfa', fontWeight: '700' }}>🔴 Live</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onMenuPress}
        style={{ backgroundColor: '#111827', borderWidth: 1, borderColor: 'rgba(255,255,255,.1)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, marginLeft: 6 }}
      >
        <Text style={{ color: '#fff', fontWeight: '700' }}>☰</Text>
      </TouchableOpacity>
    </View>
  );
}
