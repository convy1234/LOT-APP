// components/QueueModal.tsx
import React from 'react';
import { Modal, View, Text, Pressable, FlatList, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQueue } from '../store/queue';

export default function QueueModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { items, removeAt, clear, shuffle } = useQueue();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' }} />
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 16, borderTopRightRadius: 16, backgroundColor: '#0b1222', borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.08)' }}>
        {/* Header */}
        <View style={{ padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ color: '#e6edf3', fontWeight: '800', fontSize: 16 }}>Up Next</Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Pressable onPress={shuffle} style={{ padding: 8 }}>
              <Ionicons name="shuffle" size={20} color="#e6edf3" />
            </Pressable>
            <Pressable
              onPress={() => {
                if (items.length === 0) return;
                clear();
                Alert.alert('Queue', 'Queue cleared');
              }}
              style={{ padding: 8 }}
            >
              <Ionicons name="trash" size={20} color="#e6edf3" />
            </Pressable>
            <Pressable onPress={onClose} style={{ padding: 8 }}>
              <Ionicons name="close" size={22} color="#e6edf3" />
            </Pressable>
          </View>
        </View>

        {/* List */}
        <FlatList
          data={items}
          keyExtractor={(it, idx) => `${it.slug}-${idx}`}
          ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.06)' }} />}
          renderItem={({ item, index }) => (
            <View style={{ padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Image
                source={{ uri: item.artwork ?? 'https://via.placeholder.com/80x80?text=LOT' }}
                style={{ width: 42, height: 42, borderRadius: 8, backgroundColor: '#0b1222' }}
              />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={{ color: '#e6edf3', fontWeight: '700' }}>{item.title}</Text>
                {!!item.artist && <Text style={{ color: '#9ca3af', marginTop: 2 }}>{item.artist}</Text>}
              </View>
              <Pressable onPress={() => removeAt(index)} style={{ padding: 8 }}>
                <Ionicons name="remove-circle-outline" size={22} color="#e6edf3" />
              </Pressable>
            </View>
          )}
          ListEmptyComponent={
            <Text style={{ color: '#9ca3af', textAlign: 'center', padding: 18 }}>Queue is empty</Text>
          }
          style={{ maxHeight: 380 }}
        />
      </View>
    </Modal>
  );
}
