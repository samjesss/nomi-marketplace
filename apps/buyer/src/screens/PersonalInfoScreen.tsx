import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Field, PageHeader, Screen, Text } from '../components/ui';
import { colors, fonts, radii, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'PersonalInfo'>;

export function PersonalInfoScreen({ navigation }: Props) {
  const [name, setName] = useState('María López');
  const [email, setEmail] = useState('maria@correo.com');
  const [phone, setPhone] = useState('8888 1234');
  const [saved, setSaved] = useState(false);

  return (
    <Screen header={<PageHeader title="Información personal" onBack={() => navigation.goBack()} />}>
      <View style={styles.avatar}><Text style={styles.initials}>ML</Text></View>
      <Text style={styles.heading}>Tus datos de contacto</Text>
      <Text style={styles.intro}>Los usamos para identificar la cuenta y coordinar las entregas. Cada dirección puede tener otra persona receptora.</Text>
      <View style={styles.form}>
        <Field label="Nombre completo" value={name} onChangeText={(value) => { setName(value); setSaved(false); }} />
        <Field keyboardType="email-address" label="Correo electrónico" value={email} onChangeText={(value) => { setEmail(value); setSaved(false); }} />
        <Field keyboardType="phone-pad" label="Teléfono" value={phone} onChangeText={(value) => { setPhone(value); setSaved(false); }} />
      </View>
      {saved ? <View style={styles.saved}><Ionicons name="checkmark-circle" size={20} color={colors.success} /><Text style={styles.savedText}>Cambios guardados en el prototipo</Text></View> : null}
      <Button disabled={!name.trim() || !email.trim() || !phone.trim()} label="Guardar cambios" onPress={() => setSaved(true)} />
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
