import { StatusBar } from 'expo-status-bar';
import { useFonts as useBlinkerFonts, Blinker_600SemiBold, Blinker_700Bold, Blinker_800ExtraBold } from '@expo-google-fonts/blinker';
import { useFonts as useInterFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppNavigator } from './src/navigation/AppNavigator';
import { AppProvider } from './src/store/AppContext';

export default function App() {
  const [blinkerLoaded] = useBlinkerFonts({ Blinker_600SemiBold, Blinker_700Bold, Blinker_800ExtraBold });
  const [interLoaded] = useInterFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return undefined;

    let viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    const createdViewport = !viewport;
    const previousViewport = viewport?.content;
    const previousTouchAction = document.documentElement.style.touchAction;
    const preventGestureZoom = (event: Event) => event.preventDefault();

    if (!viewport) {
      viewport = document.createElement('meta');
      viewport.name = 'viewport';
      document.head.appendChild(viewport);
    }

    viewport.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
    document.documentElement.style.touchAction = 'pan-x pan-y';
    document.addEventListener('gesturestart', preventGestureZoom, { passive: false });
    document.addEventListener('gesturechange', preventGestureZoom, { passive: false });

    return () => {
      document.removeEventListener('gesturestart', preventGestureZoom);
      document.removeEventListener('gesturechange', preventGestureZoom);
      document.documentElement.style.touchAction = previousTouchAction;

      if (createdViewport) viewport?.remove();
      else if (viewport && previousViewport) viewport.content = previousViewport;
    };
  }, []);

  if (!blinkerLoaded || !interLoaded) return null;

  return (
    <View style={styles.canvas}>
      <View style={styles.appFrame}>
        <SafeAreaProvider>
          <AppProvider>
            <StatusBar style="dark" />
            <AppNavigator />
          </AppProvider>
        </SafeAreaProvider>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#E8EEED' : '#FFFFFF',
    alignItems: 'center',
  },
  appFrame: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 430 : undefined,
    backgroundColor: '#FFFFFF',
    ...(Platform.OS === 'web'
      ? {
          shadowColor: '#032426',
          shadowOpacity: 0.15,
          shadowRadius: 28,
        }
      : {}),
  },
});
