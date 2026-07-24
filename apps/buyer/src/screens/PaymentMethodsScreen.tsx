import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Field, PageHeader, Screen, Text } from '../components/ui';
import { useApp } from '../store/AppContext';
import { useReducedMotionPreference } from '../motion';
import { colors, fonts, radii, spacing } from '../theme';
import type { RootStackParamList } from '../types';
import { digitsOnly, formatCardNumber, formatExpiry, isValidCardNumber, isValidCvv, isValidFutureExpiry } from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentMethods'>;

export function PaymentMethodsScreen({ route, navigation }: Props) {
  const reducedMotion = useReducedMotionPreference();
  const { paymentMethods, selectedPaymentMethodId, addPaymentMethod, selectPaymentMethod } = useApp();
  const [addOpen, setAddOpen] = useState(false);
  const [number, setNumber] = useState('');
  const [name, setName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [attemptedSave, setAttemptedSave] = useState(false);
  const selectMode = route.params?.selectMode ?? false;
  const cardDigits = digitsOnly(number);
  const numberError = cardDigits.length !== 16 ? 'El número debe tener 16 dígitos.' : !isValidCardNumber(number) ? 'Revisá el número de la tarjeta.' : undefined;
  const nameError = name.trim().length < 3 ? 'Ingresá el nombre que aparece en la tarjeta.' : undefined;
  const expiryError = !isValidFutureExpiry(expiry) ? 'Ingresá una fecha vigente en formato MM/AA.' : undefined;
  const cvvError = !isValidCvv(cvv) ? 'El CVV debe tener 3 o 4 dígitos.' : undefined;
  const canSave = !numberError && !nameError && !expiryError && !cvvError;

  const choose = (methodId: string) => {
    selectPaymentMethod(methodId);
    if (selectMode) navigation.goBack();
  };

  return (
    <Screen header={<PageHeader title="Métodos de pago" onBack={() => navigation.goBack()} />}>
      <View style={styles.securityNote}>
        <Ionicons name="lock-closed-outline" size={22} color={colors.success} />
        <View style={styles.securityCopy}><Text style={styles.securityTitle}>Información protegida</Text><Text style={styles.securityBody}>Los datos mostrados son simulados; el prototipo no guarda ni procesa tarjetas reales.</Text></View>
      </View>
      <View style={styles.methods}>
        {paymentMethods.map((method) => {
          const selected = selectedPaymentMethodId === method.id;
          return (
            <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected }} key={method.id} onPress={() => choose(method.id)} style={[styles.method, selected && styles.methodSelected]}>
              <View style={styles.brand}><Text style={styles.brandText}>{method.brand === 'Visa' ? 'VISA' : 'MC'}</Text></View>
              <View style={styles.methodCopy}><Text style={styles.methodTitle}>{method.brand} •••• {method.lastFour}</Text><Text style={styles.methodExpiry}>Vence {method.expiry}</Text></View>
              <View style={[styles.radio, selected && styles.radioSelected]}>{selected ? <View style={styles.radioDot} /> : null}</View>
            </Pressable>
          );
        })}
      </View>
      <Button label="Añadir tarjeta" secondary icon="add" onPress={() => { setAttemptedSave(false); setAddOpen(true); }} />

      <Modal animationType={reducedMotion ? 'none' : 'slide'} onRequestClose={() => setAddOpen(false)} presentationStyle="pageSheet" visible={addOpen}>
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}><Pressable accessibilityLabel="Cerrar" accessibilityRole="button" onPress={() => setAddOpen(false)} style={styles.close}><Ionicons name="close" size={22} color={colors.ink} /></Pressable><Text style={styles.modalTitle}>Nueva tarjeta</Text><View style={styles.spacer} /></View>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalBody}>
          <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
            <Field autoFocus error={attemptedSave ? numberError : undefined} hint="Validación local; el prototipo no procesa el número." keyboardType="phone-pad" label="Número de tarjeta" maxLength={19} placeholder="0000 0000 0000 0000" value={number} onChangeText={(value) => setNumber(formatCardNumber(value))} />
            <Field error={attemptedSave ? nameError : undefined} label="Nombre en la tarjeta" placeholder="MARÍA LÓPEZ" value={name} onChangeText={setName} />
            <View style={styles.inlineFields}><View style={styles.inlineField}><Field error={attemptedSave ? expiryError : undefined} keyboardType="phone-pad" label="Vencimiento" maxLength={5} placeholder="MM/AA" value={expiry} onChangeText={(value) => setExpiry(formatExpiry(value))} /></View><View style={styles.inlineField}><Field error={attemptedSave ? cvvError : undefined} keyboardType="phone-pad" label="CVV" maxLength={4} placeholder="•••" secureTextEntry value={cvv} onChangeText={(value) => setCvv(digitsOnly(value).slice(0, 4))} /></View></View>
            <Button label="Guardar tarjeta simulada" onPress={() => {
              setAttemptedSave(true);
              if (!canSave) return;
              addPaymentMethod({ id: `pm-${Date.now()}`, brand: cardDigits.startsWith('5') ? 'Mastercard' : 'Visa', lastFour: cardDigits.slice(-4), expiry });
              setNumber('');
              setName('');
              setExpiry('');
              setCvv('');
              setAddOpen(false);
              if (selectMode) navigation.goBack();
            }} />
          </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  securityNote: { flexDirection: 'row', gap: spacing.md, borderRadius: radii.md, backgroundColor: '#EDF8F3', padding: spacing.lg, marginBottom: spacing.xl },
  securityCopy: { flex: 1 },
  securityTitle: { color: colors.success, fontFamily: fonts.bodyBold },
  securityBody: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 3 },
  methods: { gap: spacing.md, marginBottom: spacing.lg },
  method: { minHeight: 78, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderColor: colors.line, borderRadius: radii.lg, padding: spacing.lg },
  methodSelected: { borderColor: colors.teal, backgroundColor: '#F4FBF9' },
  brand: { width: 52, height: 34, borderRadius: 8, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  brandText: { color: colors.white, fontFamily: fonts.displayHeavy, fontSize: 14, fontStyle: 'italic' },
  methodCopy: { flex: 1 },
  methodTitle: { color: colors.text, fontFamily: fonts.bodyBold },
  methodExpiry: { color: colors.muted, fontSize: 12, marginTop: 3 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: colors.teal },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.teal },
  modalSafe: { flex: 1, backgroundColor: colors.white },
  modalBody: { flex: 1 },
  modalHeader: { minHeight: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.line },
  close: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  spacer: { width: 42 },
  modalTitle: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 21 },
  form: { padding: spacing.xl, gap: spacing.lg },
  inlineFields: { flexDirection: 'row', gap: spacing.md },
  inlineField: { flex: 1 },
});
