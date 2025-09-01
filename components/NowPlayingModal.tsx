// components/NowPlayingModal.tsx
import React, { useMemo, useRef, useState } from 'react';
import { Modal, View, Text, Image, Pressable, ActivityIndicator, LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePlayer } from '../store/player';

function fmt(sec?: number) {
  if (!sec || sec < 0 || Number.isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function NowPlayingModal({ visible, onClose }: { visible: boolean; onClose: () => void; }) {
  const { current, isLoading, isPlaying, pause, resume, position, duration, seekTo, live } = usePlayer();

  const [drag, setDrag] = useState<number | null>(null);
  const prog = drag ?? position ?? 0;
  const dur  = Math.max(duration ?? 0, 1);
  const pct  = useMemo(() => Math.max(0, Math.min(100, (prog / dur) * 100)), [prog, dur]);

  if (!current) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' }} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'center', padding: 16 }}>
        <View style={{
          backgroundColor: '#0b1222',
          borderRadius: 18,
          borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
          padding: 16,
        }}>
          {/* Header */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <Pressable onPress={onClose} style={{ padding: 6, marginRight: 8 }}>
              <Ionicons name="chevron-down" size={22} color="#e6edf3" />
            </Pressable>
            <Text style={{ color: '#e6edf3', fontWeight: '800', fontSize: 16 }}>Now Playing</Text>
          </View>

          {/* Artwork circle */}
          <View style={{ alignItems: 'center', marginTop: 6, marginBottom: 16 }}>
            <Image
              source={{ uri: current.artwork ?? 'https://via.placeholder.com/400x400?text=LOT' }}
              style={{ width: 200, height: 200, borderRadius: 200, backgroundColor: '#101826' }}
            />
          </View>

          {/* Title & “station” */}
          <Text style={{ color: '#e6edf3', fontWeight: '800', fontSize: 18, textAlign: 'center' }} numberOfLines={2}>
            {current.title}
          </Text>
          <Text style={{ color: '#9ca3af', marginTop: 6, textAlign: 'center' }}>
            {live ? 'Live' : '24/7 Word & Worship'}
          </Text>

          {/* Seek bar + time */}
          {!live && (
            <>
              <FullSeekBar
                value={prog}
                duration={dur}
                onStart={(v) => setDrag(v)}
                onChange={(v) => setDrag(v)}
                onEnd={(v) => { setDrag(null); seekTo(v); }}
              />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                <Text style={{ color: '#9ca3af' }}>{fmt(prog)}</Text>
                <Text style={{ color: '#9ca3af' }}>{fmt(duration)}</Text>
              </View>
            </>
          )}

          {/* Controls row */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
            <Pressable style={{ padding: 8 }}>
              <Ionicons name="play-skip-back" size={24} color="#e6edf3" />
            </Pressable>

            <Pressable
              onPress={() => (isPlaying ? pause() : resume())}
              style={{
                width: 64, height: 64, borderRadius: 32,
                backgroundColor: '#2563eb',
                alignItems: 'center', justifyContent: 'center'
              }}
            >
              {isLoading ? (
                <ActivityIndicator color="#073b1a" />
              ) : isPlaying ? (
                <Ionicons name="pause" size={28} color="#e6edf3" />
              ) : (
                <Ionicons name="play" size={28} color="#e6edf3" />
              )}
            </Pressable>

            <Pressable style={{ padding: 8 }}>
              <Ionicons name="play-skip-forward" size={24} color="#e6edf3" />
            </Pressable>
          </View>

          {/* footer state */}
          <Text style={{ color: '#9ca3af', textAlign: 'center', marginTop: 12 }}>
            {isPlaying ? 'Playing' : isLoading ? 'Buffering…' : 'Paused'}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

/* Full-width seek bar for the modal */
function FullSeekBar({
  value,
  duration,
  onStart,
  onChange,
  onEnd,
}: {
  value: number;
  duration: number;
  onStart: (val: number) => void;
  onChange: (val: number) => void;
  onEnd: (val: number) => void;
}) {
  const [width, setWidth] = useState(0);
  const pct = duration > 0 ? Math.max(0, Math.min(1, value / duration)) : 0;

  const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
  const xToSeconds = (x: number) => {
    if (width <= 0 || duration <= 0) return 0;
    return clamp(x / width, 0, 1) * duration;
  };

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  return (
    <View
      onLayout={onLayout}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={(e) => onStart(xToSeconds(e.nativeEvent.locationX))}
      onResponderMove={(e) => onChange(xToSeconds(e.nativeEvent.locationX))}
      onResponderRelease={(e) => onEnd(xToSeconds(e.nativeEvent.locationX))}
      onResponderTerminate={(e) => onEnd(xToSeconds(e.nativeEvent.locationX))}
      style={{ marginTop: 16, height: 10, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.10)', overflow: 'hidden' }}
    >
      <View style={{ height: '100%', width: `${pct * 100}%`, backgroundColor: '#2563eb' }} />
    </View>
  );
}
