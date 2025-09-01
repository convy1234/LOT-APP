import React, { useMemo, useRef, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchSermons, searchSermons, fetchSermonDetail } from '../lib/api';
import { usePlayer } from '../store/player';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';
import SermonCard from '../components/SermonCard';
import SidebarDrawer from '../components/SidebarDrawer';
import DetailsOverlay from '../components/DetailsOverlay';
import QueueModal from '../components/QueueModal';
import { useQueue } from '../store/queue';
import { checkLiveRadioCoStation } from '../lib/live';

const RADIOCO_STATION_ID = 's1702795f8';
const STREAM_BASE = `https://streaming.radio.co/${RADIOCO_STATION_ID}`;
const LIVE_TITLE = 'Layers of Truth — Live Service';
const LIVE_ARTWORK = 'https://images.radio.co/station_logos/s1702795f8.20250815083415.jpg';

export default function Home() {
  const qc = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const isSearching = query.trim().length > 0;
  const [loadingBySlug, setLoadingBySlug] = useState<Record<string, boolean>>({});
  const queue = useQueue();
  const [queueOpen, setQueueOpen] = useState(false);

  // Infinite scroll sermons
  const sermonsQ = useInfiniteQuery({
    queryKey: ['sermons'],
    queryFn: ({ pageParam = 1 }) => fetchSermons(pageParam),
    getNextPageParam: (lastPage) =>
      lastPage?.has_next ? (lastPage.page ?? 1) + 1 : undefined,
    staleTime: 30_000,
  });

  // Search
  const searchQ = useQuery({
    queryKey: ['search', query],
    queryFn: () => searchSermons(query),
    enabled: isSearching,
    staleTime: 30_000,
  });

  const player = usePlayer();

  // 🔴 Live status – poll every 45s
  const liveQ = useQuery({
    queryKey: ['live-status', RADIOCO_STATION_ID],
    queryFn: () => checkLiveRadioCoStation(RADIOCO_STATION_ID),
    refetchInterval: 45_000,
    staleTime: 20_000,
  });

  const isLiveNow = !!liveQ.data?.online;
  const liveUrl = liveQ.data?.url ?? `${STREAM_BASE}/listen`;

  async function playLive() {
    if (!isLiveNow) {
      Alert.alert('Live', 'The live station is currently offline.');
      return;
    }
    try {
      await player.playUrl({
        url: liveUrl,
        title: LIVE_TITLE,
        slug: 'live',
        artist: 'Layers of Truth',
        artwork: LIVE_ARTWORK,
        isLive: true,
      });
    } catch {
      Alert.alert('Live', 'Unable to join the live stream right now.');
    }
  }

  // Build list
  const listData = useMemo(() => {
    if (isSearching) {
      return (searchQ.data?.results ?? []).map((r: any) => ({
        slug: r.slug,
        title: r.title,
        speaker: r.speaker,
        date_display: new Date(r.date ?? '').toLocaleDateString() || '',
        duration_hm: r.duration_s ? toHm(r.duration_s) : '',
        tags: [],
        cover: r.cover,
        absolute_url: `https://stream.layersoftruth.org/${r.slug}/`,
      }));
    }
    return sermonsQ.data?.pages?.flatMap((p: any) => p.items) ?? [];
  }, [isSearching, searchQ.data, sermonsQ.data]);

  const hasNext = !isSearching && sermonsQ.hasNextPage;

  // Prefetch sermon details
  const viewabilityConfig = { itemVisiblePercentThreshold: 60 };
  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    for (const v of viewableItems) {
      const slug = v?.item?.slug;
      if (!slug) continue;
      const key = ['sermon-detail', slug];
      if (!qc.getQueryData(key)) {
        qc.prefetchQuery({
          queryKey: key,
          queryFn: () => fetchSermonDetail(slug),
          staleTime: 5 * 60_000,
        });
      }
    }
  }).current;

  // Play by slug
  async function playBySlug(slug: string) {
    try {
      setLoadingBySlug((prev) => ({ ...prev, [slug]: true }));
      const key = ['sermon-detail', slug];
      const d =
        (qc.getQueryData<any>(key) as any) ??
        (await qc.fetchQuery({
          queryKey: key,
          queryFn: () => fetchSermonDetail(slug),
          staleTime: 5 * 60_000,
        }));

      await player.playUrl({
        url: d.audio,
        title: d.title,
        slug: d.slug,
        artist: d.speaker,
        artwork: d.cover,
        isLive: false,
      });
    } catch {
      Alert.alert('Playback', 'Unable to start playback.');
    } finally {
      setLoadingBySlug((prev) => ({ ...prev, [slug]: false }));
    }
  }

  function openDetails(slug: string) {
    setSelectedSlug(slug);
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header
        onMenuPress={() => setDrawerOpen(true)}
        onLivePress={playLive}
        onQueuePress={() => setQueueOpen(true)}
        queueCount={queue.count()}
        live={isLiveNow}
      />

      <SearchBar
        initial=""
        onSearch={(q) => {
          setQuery(q);
          if (!q) qc.invalidateQueries({ queryKey: ['sermons'] });
        }}
      />

      <Text style={styles.sectionTitle}>
        {isSearching ? 'Search Results' : 'All Sermons'}
      </Text>

      {(!isSearching && sermonsQ.isLoading) || (isSearching && searchQ.isLoading) ? (
        <ActivityIndicator style={{ }} color="#fff" />
      ) : (
        <FlatList
          data={listData}
          keyExtractor={(item) => item.slug}
          renderItem={({ item }) => (
            <SermonCard
              item={item}
              onPlay={playBySlug}
              loading={!!loadingBySlug[item.slug]}
              onQueue={() => {
                queue.add({
                  slug: item.slug,
                  title: item.title,
                  artist: item.speaker,
                  artwork: item.cover,
                });
              }}
              onDetails={() => openDetails(item.slug)}
            />
          )}
          onEndReachedThreshold={0.4}
          onEndReached={() => {
            if (!isSearching && hasNext && !sermonsQ.isFetchingNextPage) {
              sermonsQ.fetchNextPage();
            }
          }}
          ListFooterComponent={
            !isSearching && sermonsQ.isFetchingNextPage ? (
              <ActivityIndicator style={{ marginVertical: 16 }} color="#fff" />
            ) : null
          }
          contentContainerStyle={{ paddingBottom: 100 }}
          initialNumToRender={10}
          windowSize={7}
          removeClippedSubviews
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
        />
      )}

      <DetailsOverlay
        visible={!!selectedSlug}
        slug={selectedSlug}
        onClose={() => setSelectedSlug(null)}
        onPlayNow={async (d) => {
          setLoadingBySlug((prev) => ({ ...prev, [d.slug]: true }));
          await player
            .playUrl({
              url: d.audio,
              title: d.title,
              slug: d.slug,
              artist: d.speaker,
              artwork: d.cover,
              isLive: false,
            })
            .catch(() => {});
          setLoadingBySlug((prev) => ({ ...prev, [d.slug]: false }));
          setSelectedSlug(null);
        }}
        onQueue={(d) => Alert.alert('Queue', `${d.title} added (mock).`)}
      />

      <QueueModal visible={queueOpen} onClose={() => setQueueOpen(false)} />

      <SidebarDrawer
        visible={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onPlaySlug={openDetails}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1222',
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    paddingHorizontal: 16,
    marginTop: 8,
  },
});

function toHm(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${m}:${String(s).padStart(2, '0')}`;
}
