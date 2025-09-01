import React, { useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, TouchableOpacity, Image, ActivityIndicator, LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePlayer } from '../store/player';
import NowPlayingModal from './NowPlayingModal'; // 👈 add this

function fmt(sec?: number) {
  if (!sec || sec < 0 || Number.isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function MiniPlayer() {
  const { current, live, isLoading, isPlaying, pause, resume, position, duration, seekTo } = usePlayer();

  const [sheetOpen, setSheetOpen] = useState(false);     // 👈 modal state
  const [drag, setDrag] = useState<number | null>(null);
  const prog = drag ?? position ?? 0;
  const dur  = Math.max(duration ?? 0, 1);
  const pct  = useMemo(() => Math.max(0, Math.min(100, (prog / dur) * 100)), [prog, dur]);

  if (!current) return null;

  const onToggle = () => {
    if (isLoading) return;
    isPlaying ? pause() : resume();
  };

  return (
    <>
      {/* Tap anywhere on the card to open the Now Playing modal */}
      <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 12, paddingHorizontal: 12 }}>
        <Pressable
          onPress={() => setSheetOpen(true)}
          style={{
            backgroundColor: '#0f172a',
            borderRadius: 16,
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.06)',
            padding: 10,
            shadowColor: '#000',
            shadowOpacity: 0.3,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 6 },
            elevation: 8,
          }}
        >
          {/* Row: cover, title/time, play/pause */}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image
              source={{ uri: current.artwork ?? 'https://via.placeholder.com/80x80?text=LOT' }}
              style={{ width: 40, height: 40, borderRadius: 8, backgroundColor: '#0b1222' }}
            />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text numberOfLines={1} style={{ color: '#e6edf3', fontWeight: '800' }}>
                {live ? '🔴 ' : ''}{current.title}
              </Text>
              <Text style={{ color: '#9ca3af', marginTop: 2 }}>
                {live ? 'Live' : `${fmt(prog)} / ${fmt(duration)}`}
              </Text>
            </View>

            {/* Play/Pause — stop event bubbling so only this button acts */}
            <TouchableOpacity
              disabled={isLoading}
              onPress={(e) => { e.stopPropagation(); onToggle(); }}
              style={{
                width: 42, height: 42, borderRadius: 21,
                backgroundColor: '#2563eb',
                alignItems: 'center', justifyContent: 'center',
                opacity: isLoading ? 0.7 : 1,
              }}
            >
              {isLoading ? (
                <ActivityIndicator color="#ffffff" />
              ) : isPlaying ? (
                <Ionicons name="pause" size={20} color="#ffffff" />
              ) : (
                <Ionicons name="play" size={20} color="#ffffff" />
              )}
            </TouchableOpacity>
          </View>

          {/* Thin seekable bar */}
          {!live && (
            <SeekBar
              height={6}
              value={prog}
              duration={dur}
              onStart={(v) => setDrag(v)}
              onChange={(v) => setDrag(v)}
              onEnd={(v) => { setDrag(null); seekTo(v); }}
            />
          )}
        </Pressable>
      </View>

      {/* Fullscreen Now Playing modal */}
      <NowPlayingModal
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
      />
    </>
  );
}

/* --- SeekBar (unchanged, numeric-only) --- */
function SeekBar({
  height = 6,
  value,
  duration,
  onStart,
  onChange,
  onEnd,
}: {
  height?: number;
  value: number;
  duration: number;
  onStart: (val: number) => void;
  onChange: (val: number) => void;
  onEnd: (val: number) => void;
}) {
  const [width, setWidth] = useState(0);
  const isDragging = useRef(false);
  const raf = useRef<number | null>(null);

  const pct = duration > 0 ? Math.max(0, Math.min(1, value / duration)) : 0;
  const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
  const xToSeconds = (x: number) => {
    if (width <= 0 || duration <= 0) return 0;
    const ratio = clamp(x / width, 0, 1);
    return ratio * duration;
  };

  const handleLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const startX = (x: number) => { isDragging.current = true; onStart(xToSeconds(x)); };
  const moveX  = (x: number) => {
    if (!isDragging.current) return;
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = null;
      onChange(xToSeconds(x));
    });
  };
  const endX   = (x: number) => { isDragging.current = false; if (raf.current) cancelAnimationFrame(raf.current); raf.current = null; onEnd(xToSeconds(x)); };

  return (
    <View
      onLayout={handleLayout}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={(e) => startX(e.nativeEvent.locationX)}
      onResponderMove={(e) => moveX(e.nativeEvent.locationX)}
      onResponderRelease={(e) => endX(e.nativeEvent.locationX)}
      onResponderTerminate={(e) => endX(e.nativeEvent.locationX)}
      style={{ marginTop: 10, height, borderRadius: height, backgroundColor: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}
    >
      <View style={{ height: '100%', width: `${pct * 100}%`, backgroundColor: '#2563eb' }} />
    </View>
  );
}
