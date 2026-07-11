import { StatusBar } from 'expo-status-bar';
import { useFonts as useBlinkerFonts, Blinker_600SemiBold, Blinker_700Bold, Blinker_800ExtraBold } from '@expo-google-fonts/blinker';
import { useFonts as useInterFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppNavigator } from './src/navigation/AppNavigator';
import { AppProvider } from './src/store/AppContext';

export default function App() {
  const [blinkerLoaded] = useBlinkerFonts({ Blinker_600SemiBold, Blinker_700Bold, Blinker_800ExtraBold });
  const [interLoaded] = useInterFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });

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
