import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button, Field, NomiMark, Text } from '../components/ui';
import { useApp } from '../store/AppContext';
import { colors, fonts, radii, spacing } from '../theme';
import type { RootStackParamList } from '../types';

const useNativeDriver = Platform.OS !== 'web';

const slides = [
  {
    icon: 'storefront-outline' as const,
    eyebrow: 'Compra local',
    title: 'Todo Managua, más cerca de vos',
    body: 'Descubrí productos de negocios locales y encontrá justo lo que necesitás.',
  },
  {
    icon: 'shield-checkmark-outline' as const,
    eyebrow: 'Pago protegido',
    title: 'Tu dinero está seguro',
    body: 'El pago se protege hasta que recibís y confirmás cada pedido.',
  },
  {
    icon: 'navigate-circle-outline' as const,
    eyebrow: 'Entrega rastreable',
    title: 'Seguí cada pedido por separado',
    body: 'Si comprás a varios vendedores, verás el recorrido y estado de cada entrega.',
  },
];

export function OnboardingScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Onboarding'>) {
  const [index, setIndex] = useState(0);
  const { completeOnboarding } = useApp();
  const slide = slides[index]!;
  const transition = useRef(new Animated.Value(1)).current;
  const translate = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: -9, duration: 1500, useNativeDriver }),
      Animated.timing(float, { toValue: 0, duration: 1500, useNativeDriver }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [float]);

  const finish = () => {
    completeOnboarding();
    navigation.replace('Main');
  };

  const advance = () => {
    if (index === slides.length - 1) {
      finish();
      return;
    }
    Animated.parallel([
      Animated.timing(transition, { toValue: 0, duration: 150, useNativeDriver }),
      Animated.timing(translate, { toValue: -14, duration: 150, useNativeDriver }),
    ]).start(() => {
      setIndex((current) => current + 1);
      translate.setValue(16);
      Animated.parallel([
        Animated.timing(transition, { toValue: 1, duration: 260, useNativeDriver }),
        Animated.spring(translate, { toValue: 0, friction: 8, useNativeDriver }),
      ]).start();
    });
  };

  return (
    <LinearGradient colors={[colors.inkDeep, colors.ink, '#075C5D']} style={styles.onboarding}>
      <SafeAreaView style={styles.onboardingSafe}>
        <View style={styles.onboardingTop}>
          <NomiMark light />
          <Pressable accessibilityRole="button" onPress={finish}><Text style={styles.skip}>Omitir</Text></Pressable>
        </View>
        <Animated.View style={[styles.artWrap, { opacity: transition, transform: [{ translateX: translate }] }]}>
          <View style={styles.orbLarge} />
          <View style={styles.orbSmall} />
          <Animated.View style={[styles.artIcon, { transform: [{ translateY: float }] }]}>
            <Ionicons name={slide.icon} size={74} color={colors.ink} />
          </Animated.View>
        </Animated.View>
        <Animated.View style={[styles.copyWrap, { opacity: transition, transform: [{ translateX: translate }] }]}>
          <Text style={styles.eyebrow}>{slide.eyebrow}</Text>
          <Text style={styles.onboardingTitle}>{slide.title}</Text>
          <Text style={styles.onboardingBody}>{slide.body}</Text>
        </Animated.View>
        <View style={styles.dots}>
          {slides.map((item, dotIndex) => <View key={item.eyebrow} style={[styles.dot, dotIndex === index && styles.dotActive]} />)}
        </View>
        <Button label={index === slides.length - 1 ? 'Comenzar a explorar' : 'Siguiente'} onPress={advance} />
      </SafeAreaView>
    </LinearGradient>
  );
}

export function AuthScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'Auth'>) {
  const [mode, setMode] = useState<'login' | 'register'>(route.params?.mode ?? 'login');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const { signIn } = useApp();
  const submit = () => {
    signIn();
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.authSafe}>
      <ScrollView contentContainerStyle={styles.authContent} keyboardShouldPersistTaps="handled">
        <Pressable accessibilityRole="button" onPress={() => navigation.goBack()} style={styles.backRow}><View style={styles.back}><Ionicons name="arrow-back" size={22} color={colors.ink} /></View><Text style={styles.backLabel}>Volver</Text></Pressable>
        <NomiMark />
        <View style={styles.authHeading}>
          <Text style={styles.authTitle}>{mode === 'login' ? 'Qué gusto verte' : 'Creá tu cuenta'}</Text>
          <Text style={styles.authBody}>{mode === 'login' ? 'Ingresá para continuar con tus compras.' : 'Tus datos también ayudarán a coordinar cada entrega.'}</Text>
        </View>
        <View style={styles.form}>
          {mode === 'register' ? <Field label="Nombre completo" placeholder="Como aparece en tu identificación" /> : null}
          <Field label="Correo electrónico" placeholder="nombre@correo.com" keyboardType="email-address" />
          {mode === 'register' ? <Field label="Teléfono" placeholder="8888 8888" keyboardType="phone-pad" /> : null}
          <Field label="Contraseña" placeholder="Mínimo 8 caracteres" secureTextEntry />
          {mode === 'register' ? <Field label="Confirmar contraseña" secureTextEntry /> : null}
          {mode === 'login' ? <Pressable accessibilityRole="button" onPress={() => setResetSent(true)}><Text style={styles.forgot}>{resetSent ? 'Te enviaremos instrucciones por correo' : '¿Olvidaste tu contraseña?'}</Text></Pressable> : (
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: termsAccepted }} onPress={() => setTermsAccepted((value) => !value)} style={styles.termsRow}><Ionicons name={termsAccepted ? 'checkbox' : 'square-outline'} size={22} color={colors.teal} /><Text style={styles.terms}>Acepto los <Text style={styles.link}>Términos y condiciones</Text> y la política de privacidad.</Text></Pressable>
          )}
        </View>
        <Button disabled={mode === 'register' && !termsAccepted} label={mode === 'login' ? 'Iniciar sesión' : 'Registrarme'} onPress={submit} />
        <View style={styles.separator}><View style={styles.separatorLine} /><Text style={styles.separatorText}>o continuá con</Text><View style={styles.separatorLine} /></View>
        <Button label="Google" icon="logo-google" secondary onPress={submit} />
        <Pressable accessibilityRole="button" onPress={() => { setMode(mode === 'login' ? 'register' : 'login'); setResetSent(false); }}>
          <Text style={styles.switchMode}>{mode === 'login' ? '¿No tenés cuenta? Registrate' : '¿Ya tenés cuenta? Iniciá sesión'}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  onboarding: { flex: 1 },
  onboardingSafe: { flex: 1, paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  onboardingTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  skip: { color: colors.white, fontFamily: fonts.bodySemiBold, opacity: 0.86, padding: spacing.sm },
  artWrap: { flex: 1, minHeight: 280, alignItems: 'center', justifyContent: 'center' },
  artIcon: { width: 170, height: 170, borderRadius: 85, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  orbLarge: { position: 'absolute', width: 235, height: 235, borderRadius: 118, backgroundColor: colors.teal, opacity: 0.55, right: 12, top: 44 },
  orbSmall: { position: 'absolute', width: 70, height: 70, borderRadius: 35, backgroundColor: colors.sand, left: 30, bottom: 35 },
  copyWrap: { gap: spacing.md, marginBottom: spacing.xl },
  eyebrow: { color: '#8FE0D5', textTransform: 'uppercase', letterSpacing: 1.4, fontFamily: fonts.bodyBold, fontSize: 12 },
  onboardingTitle: { color: colors.white, fontFamily: fonts.displayHeavy, fontSize: 39, lineHeight: 42, letterSpacing: -0.5 },
  onboardingBody: { color: '#D9E9E7', fontSize: 17, lineHeight: 25 },
  dots: { flexDirection: 'row', gap: 7, marginBottom: spacing.xl },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#628687' },
  dotActive: { width: 26, backgroundColor: colors.white },
  authSafe: { flex: 1, backgroundColor: colors.white },
  authContent: { padding: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.xl },
  back: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, alignSelf: 'flex-start' },
  backLabel: { color: colors.ink, fontFamily: fonts.bodySemiBold, fontSize: 13 },
  authHeading: { gap: spacing.sm, marginTop: spacing.lg },
  authTitle: { color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 38, letterSpacing: -0.4 },
  authBody: { color: colors.muted, fontSize: 16, lineHeight: 23 },
  form: { gap: spacing.lg },
  forgot: { color: colors.tealDark, fontFamily: fonts.bodySemiBold, textAlign: 'right' },
  termsRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  terms: { flex: 1, color: colors.muted, lineHeight: 20 },
  link: { color: colors.tealDark, fontFamily: fonts.bodySemiBold },
  separator: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  separatorLine: { height: 1, flex: 1, backgroundColor: colors.line },
  separatorText: { color: colors.muted, fontSize: 13 },
  switchMode: { color: colors.tealDark, textAlign: 'center', fontFamily: fonts.bodyBold },
});
