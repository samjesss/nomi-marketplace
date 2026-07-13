import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Field, PageHeader, Screen, Text } from '../components/ui';
import { useApp } from '../store/AppContext';
import { colors, fonts, radii, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentMethods'>;

export function PaymentMethodsScreen({ route, navigation }: Props) {
  const { paymentMethods, selectedPaymentMethodId, addPaymentMethod, selectPaymentMethod } = useApp();
  const [addOpen, setAddOpen] = useState(false);
  const [number, setNumber] = useState('');
  const [name, setName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const selectMode = route.params?.selectMode ?? false;
  const canSave = number.replace(/\s/g, '').length >= 12 && Boolean(name.trim() && expiry.trim() && cvv.trim());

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
            <Pressable key={method.id} onPress={() => choose(method.id)} style={[styles.method, selected && styles.methodSelected]}>
              <View style={styles.brand}><Text style={styles.brandText}>{method.brand === 'Visa' ? 'VISA' : 'MC'}</Text></View>
              <View style={styles.methodCopy}><Text style={styles.methodTitle}>{method.brand} •••• {method.lastFour}</Text><Text style={styles.methodExpiry}>Vence {method.expiry}</Text></View>
              <View style={[styles.radio, selected && styles.radioSelected]}>{selected ? <View style={styles.radioDot} /> : null}</View>
            </Pressable>
          );
        })}
      </View>
      <Button label="Añadir tarjeta" secondary icon="add" onPress={() => setAddOpen(true)} />

      <Modal animationType="slide" onRequestClose={() => setAddOpen(false)} presentationStyle="pageSheet" visible={addOpen}>
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}><Pressable onPress={() => setAddOpen(false)} style={styles.close}><Ionicons name="close" size={22} color={colors.ink} /></Pressable><Text style={styles.modalTitle}>Nueva tarjeta</Text><View style={styles.spacer} /></View>
          <View style={styles.form}>
            <Field autoFocus keyboardType="phone-pad" label="Número de tarjeta" maxLength={19} placeholder="0000 0000 0000 0000" value={number} onChangeText={setNumber} />
            <Field label="Nombre en la tarjeta" placeholder="MARÍA LÓPEZ" value={name} onChangeText={setName} />
            <View style={styles.inlineFields}><View style={styles.inlineField}><Field label="Vencimiento" maxLength={5} placeholder="MM/AA" value={expiry} onChangeText={setExpiry} /></View><View style={styles.inlineField}><Field keyboardType="phone-pad" label="CVV" maxLength={4} placeholder="•••" secureTextEntry value={cvv} onChangeText={setCvv} /></View></View>
            <Button disabled={!canSave} label="Guardar tarjeta simulada" onPress={() => {
              if (!canSave) return;
              const cleanNumber = number.replace(/\s/g, '');
              addPaymentMethod({ id: `pm-${Date.now()}`, brand: cleanNumber.startsWith('5') ? 'Mastercard' : 'Visa', lastFour: cleanNumber.slice(-4), expiry });
              setAddOpen(false);
              if (selectMode) navigation.goBack();
            }} />
          </View>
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
  modalHeader: { minHeight: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.line },
  close: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  spacer: { width: 42 },
  modalTitle: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 21 },
  form: { padding: spacing.xl, gap: spacing.lg },
  inlineFields: { flexDirection: 'row', gap: spacing.md },
  inlineField: { flex: 1 },
});
