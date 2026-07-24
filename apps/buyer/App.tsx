import { StatusBar } from 'expo-status-bar';
import { useFonts as useBlinkerFonts, Blinker_600SemiBold, Blinker_700Bold, Blinker_800ExtraBold } from '@expo-google-fonts/blinker';
import { useFonts as useInterFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { useEffect, useMemo } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { GestureHandlerRootView, GestureDetector, Gesture } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, runOnJS } from 'react-native-reanimated';

import { AppNavigator } from './src/navigation/AppNavigator';
import { motion } from './src/motion';
import { AppProvider, useApp } from './src/store/AppContext';
import { colors, fonts } from './src/theme';

export default function App() {
  const [blinkerLoaded] = useBlinkerFonts({ Blinker_600SemiBold, Blinker_700Bold, Blinker_800ExtraBold });
  const [interLoaded] = useInterFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return undefined;

    let viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    const createdViewport = !viewport;
    const previousViewport = viewport?.content;
    if (!viewport) {
      viewport = document.createElement('meta');
      viewport.name = 'viewport';
      document.head.appendChild(viewport);
    }

    viewport.content = 'width=device-width, initial-scale=1, viewport-fit=cover';

    return () => {
      if (createdViewport) viewport?.remove();
      else if (viewport && previousViewport !== undefined) viewport.content = previousViewport;
    };
  }, []);

  if (!blinkerLoaded || !interLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.canvas}>
        <View style={styles.appFrame}>
          <SafeAreaProvider>
            <AppProvider>
              <AppContent />
            </AppProvider>
          </SafeAreaProvider>
        </View>
      </View>
    </GestureHandlerRootView>
  );
}

function AppContent() {
  const { mockPush } = useApp();
  return (
    <View style={styles.appContent}>
      <StatusBar style="dark" />
      <AppNavigator />
      {mockPush ? <SimulatedPushNotification notification={mockPush} /> : null}
    </View>
  );
}

function SimulatedPushNotification({ notification }: { notification: { title: string; body: string } }) {
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(-150);
  const { dismissMockPush } = useApp();

  const startY = insets.top + 10;

  useEffect(() => {
    translateY.value = withTiming(startY, { duration: motion.duration.emphasized });
    return () => {
      translateY.value = withTiming(-150, { duration: motion.duration.standard });
    };
  }, [startY]);

  const gesture = useMemo(() => Gesture.Pan()
      .onUpdate((event) => {
        translateY.value = Math.min(startY, startY + event.translationY);
      })
      .onEnd((event) => {
        const draggedUp = translateY.value < startY - 25;
        const swipedUpFast = event.velocityY < -200;
        if (draggedUp || swipedUpFast) {
          translateY.value = withTiming(-150, { duration: motion.duration.fast }, (finished) => {
            if (finished) {
              runOnJS(dismissMockPush)();
            }
          });
        } else {
          translateY.value = withTiming(startY, { duration: motion.duration.fast });
        }
      }), [dismissMockPush, startY, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        accessibilityActions={[{ name: 'dismiss', label: 'Cerrar notificación' }]}
        accessibilityHint="Se cierra automáticamente o al deslizar hacia arriba"
        accessibilityLabel={`${notification.title}. ${notification.body}`}
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        accessible
        onAccessibilityAction={({ nativeEvent }) => {
          if (nativeEvent.actionName === 'dismiss') dismissMockPush();
        }}
        style={[styles.notificationBox, animatedStyle]}
      >
        <View style={styles.notificationIcon}>
          <Ionicons name="notifications" size={20} color="#FFFFFF" />
        </View>
        <View style={styles.notificationText}>
          <Text style={styles.notificationTitle}>{notification.title}</Text>
          <Text style={styles.notificationBody}>{notification.body}</Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  appContent: {
    flex: 1,
  },
  canvas: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? colors.line : colors.white,
    alignItems: 'center',
  },
  appFrame: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 430 : undefined,
    backgroundColor: colors.white,
    ...(Platform.OS === 'web'
      ? {
          shadowColor: colors.inkDeep,
          shadowOpacity: 0.15,
          shadowRadius: 28,
        }
      : {}),
  },
  notificationBox: {
    position: 'absolute',
    left: 16,
    right: 16,
    top: 0,
    backgroundColor: colors.ink,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: colors.inkDeep,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
    zIndex: 9999,
  },
  notificationIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationText: {
    flex: 1,
    gap: 2,
  },
  notificationTitle: {
    color: colors.white,
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
  },
  notificationBody: {
    color: colors.mint,
    fontFamily: fonts.body,
    fontSize: 12,
  },
});
