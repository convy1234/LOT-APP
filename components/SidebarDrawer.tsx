import React, { useEffect, useMemo, useState } from 'react';
import {
  View, Text, Modal, TouchableOpacity, TextInput, FlatList, Linking, ActivityIndicator, ScrollView
} from 'react-native';
import { fetchSidebarSummary, searchSermons, type SermonListItem } from '../lib/api';
import QuickPickRow from './QuickPickRow';

type Props = {
  visible: boolean;
  onClose: () => void;
  onPlaySlug: (slug: string) => void | Promise<void>;
};

export default function SidebarDrawer({ visible, onClose, onPlaySlug }: Props) {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<Awaited<ReturnType<typeof fetchSidebarSummary>> | null>(null);
  const [q, setQ] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<SermonListItem[]>([]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const s = await fetchSidebarSummary();
        if (active) setSummary(s);
      } finally {
        if (active) setLoading(false);
      }
    }
    if (visible) load();
    return () => { active = false; };
  }, [visible]);

  const doSearch = async () => {
    if (!q.trim()) {
      setSearchResults([]);
      return;
    }
    setSearchLoading(true);
    try {
      const r = await searchSermons(q.trim());
      // adapt to SermonListItem for list row
      const mapped: SermonListItem[] = (r.results ?? []).map(it => ({
        slug: it.slug,
        title: it.title,
        speaker: it.speaker,
        date_display: new Date((it as any).date ?? '').toLocaleDateString() || '',
        duration_hm: it.duration_s ? toHm(it.duration_s) : '',
        tags: [],
        cover: it.cover,
        absolute_url: `https://stream.layersoftruth.org/${it.slug}/`
      }));
      setSearchResults(mapped);
    } finally {
      setSearchLoading(false);
    }
  };

  const quickPicks = useMemo(() => summary?.random_items ?? [], [summary]);

  return (
    <Modal visible={visible} animationType="fade" transparent>
      {/* backdrop */}
      <TouchableOpacity activeOpacity={1} onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' }} />

      {/* left panel */}
      <View style={{
        position: 'absolute', left: 0, top: 0, bottom: 0, width: 340,
        backgroundColor: '#0b1222', borderRightWidth: 1, borderColor: 'rgba(255,255,255,0.08)'
      }}>
        <ScrollView contentContainerStyle={{ padding: 12, paddingBottom: 28 }}>
          {/* Header row */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Text style={{ color: '#e6edf3', fontSize: 20, fontWeight: '800', flex: 1 }}>Streams</Text>
            <TouchableOpacity onPress={onClose}
              style={{ backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 }}>
              <Text style={{ color: '#fff', fontWeight: '800' }}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Search */}
          <View style={{
            flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#111827',
            borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', paddingHorizontal: 10, paddingVertical: 6
          }}>
            <Text style={{ color: '#6b7280' }}>🔎</Text>
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Search title, speaker, tags…"
              placeholderTextColor="#9ca3af"
              style={{ color: '#fff', flex: 1, paddingVertical: 6 }}
              returnKeyType="search"
              onSubmitEditing={doSearch}
            />
            {q.length > 0 && (
              <TouchableOpacity onPress={() => { setQ(''); setSearchResults([]); }}>
                <Text style={{ color: '#9ca3af', fontWeight: '800' }}>✕</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={doSearch} style={{ backgroundColor: '#1d4ed8', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10 }}>
              <Text style={{ color: '#fff', fontWeight: '800' }}>Search</Text>
            </TouchableOpacity>
          </View>

          {/* Quick Picks */}
          <View style={{
            marginTop: 12, padding: 12, borderRadius: 14,
            backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)'
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Text style={{ color: '#e6edf3', fontWeight: '800', flex: 1 }}>Quick Picks</Text>
              <TouchableOpacity style={{ backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 }}>
                <Text style={{ color: '#fff' }}>⇄</Text>
              </TouchableOpacity>
            </View>

            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <FlatList
                data={searchResults.length ? searchResults : quickPicks}
                keyExtractor={(it) => it.slug}
                renderItem={({ item }) => (
                  <QuickPickRow item={item} onPlay={onPlaySlug} onQueue={() => {}} />
                )}
                scrollEnabled={false}
              />
            )}
          </View>

          {/* Popular Tags */}
          {!!summary?.top_tags?.length && (
            <View style={{
              marginTop: 12, padding: 12, borderRadius: 14,
              backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)'
            }}>
              <Text style={{ color: '#e6edf3', fontWeight: '800', marginBottom: 10 }}>Popular Tags</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {summary.top_tags.map(t => (
                  <View key={t.name} style={{
                    backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: 10, paddingVertical: 6,
                    borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)'
                  }}>
                    <Text style={{ color: '#cbd5e1' }}>#{t.name}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Store card */}
          <View style={{
            marginTop: 12, padding: 12, borderRadius: 14,
            backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)'
          }}>
            <Text style={{ color: '#e6edf3', fontWeight: '800' }}>Layers of Truth Store</Text>
            <Text style={{ color: '#94a3b8', marginTop: 4 }}>Faith-forward merch & resources. Ship to your door.</Text>
            <TouchableOpacity
              onPress={() => Linking.openURL('https://store.layersoftruth.org')}
              style={{ alignSelf: 'flex-start', marginTop: 10, backgroundColor: 'rgba(255,255,255,0.12)', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' }}
            >
              <Text style={{ color: '#e6edf3', fontWeight: '800' }}>Open</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

function toHm(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}
