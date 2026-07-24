import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Field, PageHeader, Screen, Text } from '../components/ui';
import { useApp } from '../store/AppContext';
import { colors, fonts, radii, spacing } from '../theme';
import type { RootStackParamList } from '../types';
import { formatNicaraguaPhone, isValidEmail, isValidNicaraguaPhone } from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'PersonalInfo'>;

export function PersonalInfoScreen({ navigation }: Props) {
  const { profile, updateProfile } = useApp();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [saved, setSaved] = useState(false);
  const [attemptedSave, setAttemptedSave] = useState(false);
  const nameError = name.trim().length < 3 ? 'Ingresá tu nombre completo.' : undefined;
  const emailError = !isValidEmail(email) ? 'Ingresá un correo electrónico válido.' : undefined;
  const phoneError = !isValidNicaraguaPhone(phone) ? 'El teléfono debe tener 8 dígitos.' : undefined;
  const canSave = !nameError && !emailError && !phoneError;

  const save = () => {
    setAttemptedSave(true);
    if (!canSave) return;
    updateProfile({ name: name.trim(), email: email.trim(), phone });
    setSaved(true);
  };

  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'N';

  return (
    <Screen header={<PageHeader title="Información personal" onBack={() => navigation.goBack()} />}>
      <View style={styles.avatar}><Text style={styles.initials}>{initials}</Text></View>
      <Text style={styles.heading}>Tus datos de contacto</Text>
      <Text style={styles.intro}>Los usamos para identificar la cuenta y coordinar las entregas. Cada dirección puede tener otra persona receptora.</Text>
      <View style={styles.form}>
        <Field error={attemptedSave ? nameError : undefined} label="Nombre completo" value={name} onChangeText={(value) => { setName(value); setSaved(false); }} />
        <Field error={attemptedSave ? emailError : undefined} keyboardType="email-address" label="Correo electrónico" value={email} onChangeText={(value) => { setEmail(value); setSaved(false); }} />
        <Field error={attemptedSave ? phoneError : undefined} keyboardType="phone-pad" label="Teléfono" maxLength={9} value={phone} onChangeText={(value) => { setPhone(formatNicaraguaPhone(value)); setSaved(false); }} />
      </View>
      {saved ? <View style={styles.saved}><Ionicons name="checkmark-circle" size={20} color={colors.success} /><Text style={styles.savedText}>Cambios guardados en el prototipo</Text></View> : null}
      <Button label="Guardar cambios" onPress={save} />
      <View style={styles.verification}><Ionicons name="shield-checkmark-outline" size={22} color={colors.tealDark} /><View style={styles.verificationCopy}><Text style={styles.verificationTitle}>Identidad pendiente</Text><Text style={styles.verificationBody}>La verificación real de teléfono, correo e identidad se definirá para el MVP.</Text></View></View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 78, height: 78, borderRadius: 39, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  initials: { color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 24 },
  heading: { color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 29, textAlign: 'center', marginTop: spacing.lg },
  intro: { color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: spacing.sm },
  form: { gap: spacing.lg, marginVertical: spacing.xl },
  saved: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, marginBottom: spacing.md },
  savedText: { color: colors.success, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  verification: { flexDirection: 'row', gap: spacing.md, borderRadius: radii.md, backgroundColor: colors.mint, padding: spacing.lg, marginTop: spacing.xl },
  verificationCopy: { flex: 1 },
  verificationTitle: { color: colors.ink, fontFamily: fonts.bodyBold },
  verificationBody: { color: colors.muted, fontSize: 11, lineHeight: 17, marginTop: 3 },
});
