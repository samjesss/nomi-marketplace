import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button, Field, NomiMark, PageHeader, Screen, Text } from '../components/ui';
import { motion, useReducedMotionPreference } from '../motion';
import { useApp } from '../store/AppContext';
import { colors, fonts, spacing } from '../theme';
import type { RootStackParamList } from '../types';
import { formatNicaraguaPhone, isValidEmail, isValidNicaraguaPhone } from '../utils/validation';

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
  const reducedMotion = useReducedMotionPreference();
  const [index, setIndex] = useState(0);
  const { completeOnboarding } = useApp();
  const slide = slides[index]!;
  const transition = useRef(new Animated.Value(1)).current;
  const translate = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      float.setValue(0);
      return undefined;
    }
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: -9, duration: motion.duration.ambientCycle, useNativeDriver }),
      Animated.timing(float, { toValue: 0, duration: motion.duration.ambientCycle, useNativeDriver }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [float, reducedMotion]);

  const finish = () => {
    completeOnboarding();
    navigation.replace('Main');
  };

  const advance = () => {
    if (index === slides.length - 1) {
      finish();
      return;
    }
    if (reducedMotion) {
      setIndex((current) => current + 1);
      return;
    }
    Animated.parallel([
      Animated.timing(transition, { toValue: 0, duration: motion.duration.fast, useNativeDriver }),
      Animated.timing(translate, { toValue: -14, duration: motion.duration.fast, useNativeDriver }),
    ]).start(() => {
      setIndex((current) => current + 1);
      translate.setValue(16);
      Animated.parallel([
        Animated.timing(transition, { toValue: 1, duration: motion.duration.standard, useNativeDriver }),
        Animated.spring(translate, { toValue: 0, ...motion.spring.settle, useNativeDriver }),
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
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const { signIn } = useApp();
  const nameError = mode === 'register' && name.trim().length < 3 ? 'Ingresá tu nombre completo.' : undefined;
  const emailError = !isValidEmail(email) ? 'Ingresá un correo electrónico válido.' : undefined;
  const phoneError = mode === 'register' && !isValidNicaraguaPhone(phone) ? 'El teléfono debe tener 8 dígitos.' : undefined;
  const passwordError = password.length < 8 ? 'La contraseña debe tener al menos 8 caracteres.' : undefined;
  const confirmationError = mode === 'register' && passwordConfirmation !== password ? 'Las contraseñas no coinciden.' : undefined;
  const formValid = !emailError && !passwordError && (mode === 'login' || (!nameError && !phoneError && !confirmationError && termsAccepted));
  const submit = () => {
    setAttemptedSubmit(true);
    if (!formValid) return;
    signIn();
    navigation.goBack();
  };
  const continueWithGoogle = () => {
    signIn();
    navigation.goBack();
  };

  return (
    <Screen header={<PageHeader title={mode === 'login' ? 'Ingresar' : 'Crear cuenta'} onBack={() => navigation.goBack()} />} style={styles.authContent}>
        <NomiMark />
        <View style={styles.authHeading}>
          <Text style={styles.authTitle}>{mode === 'login' ? 'Qué gusto verte' : 'Creá tu cuenta'}</Text>
          <Text style={styles.authBody}>{mode === 'login' ? 'Ingresá para continuar con tus compras.' : 'Tus datos también ayudarán a coordinar cada entrega.'}</Text>
        </View>
        <View style={styles.form}>
          {mode === 'register' ? <Field error={attemptedSubmit ? nameError : undefined} label="Nombre completo" onChangeText={setName} placeholder="Como aparece en tu identificación" value={name} /> : null}
          <Field error={attemptedSubmit ? emailError : undefined} label="Correo electrónico" onChangeText={setEmail} placeholder="nombre@correo.com" keyboardType="email-address" value={email} />
          {mode === 'register' ? <Field error={attemptedSubmit ? phoneError : undefined} label="Teléfono" maxLength={9} onChangeText={(value) => setPhone(formatNicaraguaPhone(value))} placeholder="8888 8888" keyboardType="phone-pad" value={phone} /> : null}
          <Field error={attemptedSubmit ? passwordError : undefined} label="Contraseña" onChangeText={setPassword} placeholder="Mínimo 8 caracteres" secureTextEntry value={password} />
          {mode === 'register' ? <Field error={attemptedSubmit ? confirmationError : undefined} label="Confirmar contraseña" onChangeText={setPasswordConfirmation} secureTextEntry value={passwordConfirmation} /> : null}
          {mode === 'login' ? <Pressable accessibilityRole="button" onPress={() => setResetSent(true)}><Text style={styles.forgot}>{resetSent ? 'Te enviaremos instrucciones por correo' : '¿Olvidaste tu contraseña?'}</Text></Pressable> : (
            <View><Pressable accessibilityRole="checkbox" accessibilityState={{ checked: termsAccepted }} onPress={() => setTermsAccepted((value) => !value)} style={styles.termsRow}><Ionicons name={termsAccepted ? 'checkbox' : 'square-outline'} size={22} color={colors.teal} /><Text style={styles.terms}>Acepto los <Text style={styles.link}>Términos y condiciones</Text> y la política de privacidad.</Text></Pressable>{attemptedSubmit && !termsAccepted ? <Text accessibilityLiveRegion="polite" style={styles.termsError}>Debés aceptar los términos para continuar.</Text> : null}</View>
          )}
        </View>
        <Button label={mode === 'login' ? 'Iniciar sesión' : 'Registrarme'} onPress={submit} />
        <View style={styles.separator}><View style={styles.separatorLine} /><Text style={styles.separatorText}>o continuá con</Text><View style={styles.separatorLine} /></View>
        <Button label="Google" icon="logo-google" secondary onPress={continueWithGoogle} />
        <Pressable accessibilityRole="button" onPress={() => { setMode(mode === 'login' ? 'register' : 'login'); setResetSent(false); setAttemptedSubmit(false); }}>
          <Text style={styles.switchMode}>{mode === 'login' ? '¿No tenés cuenta? Registrate' : '¿Ya tenés cuenta? Iniciá sesión'}</Text>
        </Pressable>
    </Screen>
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
  authContent: { padding: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.xl },
  authHeading: { gap: spacing.sm, marginTop: spacing.lg },
  authTitle: { color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 38, letterSpacing: -0.4 },
  authBody: { color: colors.muted, fontSize: 16, lineHeight: 23 },
  form: { gap: spacing.lg },
  forgot: { color: colors.tealDark, fontFamily: fonts.bodySemiBold, textAlign: 'right' },
  termsRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  terms: { flex: 1, color: colors.muted, lineHeight: 20 },
  termsError: { color: colors.danger, fontSize: 11, marginTop: spacing.sm, marginLeft: 30 },
  link: { color: colors.tealDark, fontFamily: fonts.bodySemiBold },
  separator: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  separatorLine: { height: 1, flex: 1, backgroundColor: colors.line },
  separatorText: { color: colors.muted, fontSize: 13 },
  switchMode: { color: colors.tealDark, textAlign: 'center', fontFamily: fonts.bodyBold },
});
