import { registerRootComponent } from 'expo';
import App from './App'; // or './app/_layout' if you use Expo Router
import TrackPlayer from 'react-native-track-player';
import trackPlayerService from './services/trackPlayerService'; // adjust path if you placed it differently

// Register the TrackPlayer service
TrackPlayer.registerPlaybackService(() => trackPlayerService);

// Register your main App component
registerRootComponent(App);
