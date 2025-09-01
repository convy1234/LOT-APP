// store/player.ts
import { create } from 'zustand';
import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';
import type { AVPlaybackStatus } from 'expo-av';
import { InteractionManager } from 'react-native';
import { checkLiveRadioCoStation, mapLiveToTrack } from '../lib/live';

type PlayerState = {
  isLoading: boolean;
  isPlaying: boolean;
  isBusyTap: boolean;         // prevents double-tap stalls
  live: boolean;
  current?: {
    slug: string;
    title: string;
    artist?: string;
    artwork?: string;
    url: string;
  };
  // progress
  position: number;           // seconds
  duration: number;           // seconds

  init: () => Promise<void>;
  playUrl: (opts: { url: string; title: string; slug: string; artist?: string; artwork?: string; isLive?: boolean }) => Promise<void>;
  playLive: () => Promise<void>;   // 👈 NEW
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  stop: () => Promise<void>;
  seekTo: (seconds: number) => Promise<void>;
};

let sound: Audio.Sound | null = null;
let lastTick = 0;

export const usePlayer = create<PlayerState>((set, get) => ({
  isLoading: false,
  isPlaying: false,
  isBusyTap: false,
  live: false,
  current: undefined,
  position: 0,
  duration: 0,

  init: async () => {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      staysActiveInBackground: true,
      interruptionModeIOS: InterruptionModeIOS.MixWithOthers,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
      playThroughEarpieceAndroid: false,
    });
  },

  playUrl: async ({ url, title, slug, artist, artwork, isLive }) => {
    if (get().isBusyTap) return;
    set({ isBusyTap: true, isLoading: true });

    try {
      if (sound) {
        await sound.unloadAsync();
        sound = null;
      }

      await new Promise<void>(resolve => {
        InteractionManager.runAfterInteractions(() => resolve());
      });

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: url },
        { shouldPlay: true },
        (status: AVPlaybackStatus) => {
          if (!status.isLoaded) return;
          const now = Date.now();
          if (now - lastTick < 1000) return;
          lastTick = now;

          const duration = (status.durationMillis ?? 0) / 1000;
          const position = (status.positionMillis ?? 0) / 1000;

          const { isPlaying, position: p0, duration: d0 } = get();
          const changed: Partial<PlayerState> = {};
          if (status.isPlaying !== isPlaying) changed.isPlaying = !!status.isPlaying;
          if (Math.abs(position - p0) >= 0.5) changed.position = position;
          if (Math.abs(duration - d0) >= 0.5) changed.duration = duration;
          if (Object.keys(changed).length) set(changed as any);
        }
      );

      sound = newSound;

      set({
        current: { slug, title, artist, artwork, url },
        live: !!isLive,
        isLoading: false,
        isPlaying: true,
        isBusyTap: false,
        position: 0,
        duration: 0,
      });
    } catch (e) {
      set({ isLoading: false, isPlaying: false, live: false, isBusyTap: false });
      throw e;
    }
  },

  // 👇 NEW
  playLive: async () => {
    set({ isLoading: true });
    try {
      const stationId = 's1702795f8'; // your Radio.co station ID
      const status = await checkLiveRadioCoStation(stationId);

      if (status.online) {
        const track = mapLiveToTrack(status.details);
        const streamUrl = status.url ?? track.url;
        await get().playUrl({
          url: streamUrl,
          title: track.title,
          slug: 'live',
          artist: track.artist,
          artwork: track.artwork,
          isLive: true,
        });
      } else {
        set({ isLoading: false, live: false });
        alert('Station is offline.');
      }
    } catch (e) {
      console.error('playLive error', e);
      set({ isLoading: false, live: false });
      alert('Could not start live stream.');
    }
  },

  pause: async () => {
    if (sound) {
      await sound.pauseAsync();
      set({ isPlaying: false });
    }
  },

  resume: async () => {
    if (sound) {
      await sound.playAsync();
      set({ isPlaying: true });
    }
  },

  stop: async () => {
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      sound = null;
    }
    set({ isPlaying: false, isLoading: false, live: false, current: undefined, position: 0, duration: 0 });
  },

  seekTo: async (seconds: number) => {
    if (sound) {
      await sound.setPositionAsync(seconds * 1000);
      set({ position: seconds });
    }
  },
}));
