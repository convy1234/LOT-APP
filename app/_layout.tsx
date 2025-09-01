// app/_layout.tsx
import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import MiniPlayer from '../components/MiniPlayer';
import { usePlayer } from '../store/player';



const queryClient = new QueryClient();

export default function RootLayout() {
  const init = usePlayer(s => s.init);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }} />
      <MiniPlayer />
    </QueryClientProvider>
  );
}
