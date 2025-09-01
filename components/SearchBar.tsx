import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';


type Props = {
  initial?: string;
  onSearch: (q: string) => void;
};

export default function SearchBar({ initial = '', onSearch }: Props) {
  const [q, setQ] = useState(initial);

  return (
    <View style={{
      marginHorizontal: 12, marginTop: 10, marginBottom: 8,
      backgroundColor: '#111827', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,.08)',
      flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6
    }}>
      <Text style={{ color: '#6b7280', marginRight: 8 }}>
        <Ionicons name="search" size={20} />
      </Text>
      <TextInput
        placeholder="Search..."
        placeholderTextColor="#9ca3af"
        value={q}
        onChangeText={setQ}
        onSubmitEditing={() => onSearch(q.trim())}
        style={{ flex: 1, color: '#fff', paddingVertical: 8 }}
        returnKeyType="search"
      />
      <TouchableOpacity
        onPress={() => onSearch(q.trim())}
        style={{ marginLeft: 8, backgroundColor: '#1d4ed8', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10 }}
      >
        <Text style={{ color: '#fff', fontWeight: '700' }}>Search</Text>
      </TouchableOpacity>
    </View>
  );
}
