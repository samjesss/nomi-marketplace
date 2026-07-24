import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Field, PageHeader, Screen, Text } from '../components/ui';
import { useApp } from '../store/AppContext';
import { useReducedMotionPreference } from '../motion';
import { colors, fonts, radii, spacing } from '../theme';
import type { AddressZone, DeliveryAddress, RootStackParamList } from '../types';
import { formatNicaraguaPhone, isValidNicaraguaPhone } from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'Addresses'>;

const emptyAddress = (): DeliveryAddress => ({
  id: `address-${Date.now()}`,
  label: '',
  department: 'Managua',
  municipality: 'Managua',
  neighborhood: '',
  addressLine: '',
  reference: '',
  recipient: 'María López',
  phone: '',
  zone: 'central',
});

const zoneOptions: { id: AddressZone; label: string; hint: string }[] = [
  { id: 'central', label: 'Managua central', hint: 'Cobertura principal' },
  { id: 'outer', label: 'Managua periférica', hint: 'Tarifa por mayor recorrido' },
  { id: 'extended', label: 'Cobertura extendida', hint: 'Sujeta a disponibilidad' },
];

export function AddressesScreen({ route, navigation }: Props) {
  const reducedMotion = useReducedMotionPreference();
  const { addresses, selectedAddress, selectAddress, saveAddress, removeAddress } = useApp();
  const [draft, setDraft] = useState<DeliveryAddress | null>(null);
  const [attemptedSave, setAttemptedSave] = useState(false);
  const selectMode = route.params?.selectMode ?? false;
  const labelError = !draft?.label.trim() ? 'Asigná un nombre como Casa o Trabajo.' : undefined;
  const neighborhoodError = !draft?.neighborhood.trim() ? 'Ingresá el barrio o residencial.' : undefined;
  const addressError = (draft?.addressLine.trim().length ?? 0) < 10 ? 'Agregá indicaciones más específicas.' : undefined;
  const referenceError = !draft?.reference.trim() ? 'Agregá una referencia visual.' : undefined;
  const recipientError = !draft?.recipient.trim() ? 'Ingresá quién recibirá el pedido.' : undefined;
  const phoneError = !isValidNicaraguaPhone(draft?.phone ?? '') ? 'El teléfono debe tener 8 dígitos.' : undefined;
  const canSave = Boolean(draft && !labelError && !neighborhoodError && !addressError && !referenceError && !recipientError && !phoneError);

  const chooseAddress = (addressId: string) => {
    selectAddress(addressId);
    if (selectMode) navigation.goBack();
  };

  const updateDraft = <K extends keyof DeliveryAddress>(key: K, value: DeliveryAddress[K]) => {
    setDraft((current) => current ? { ...current, [key]: value } : current);
  };

  const openDraft = (address: DeliveryAddress) => {
    setAttemptedSave(false);
    setDraft(address);
  };

  return (
    <Screen header={<PageHeader title={selectMode ? 'Elegí dónde recibir' : 'Mis direcciones'} onBack={() => navigation.goBack()} />}>
      <Text style={styles.intro}>La dirección seleccionada se usa para estimar cada entrega por separado.</Text>
      <View style={styles.addressList}>
        {addresses.map((address) => {
          const selected = selectedAddress.id === address.id;
          return (
            <Pressable
              accessibilityRole="button"
              key={address.id}
              onPress={() => chooseAddress(address.id)}
              style={({ pressed }) => [styles.addressCard, selected && styles.addressCardSelected, pressed && styles.pressed]}
            >
              <View style={[styles.addressIcon, selected && styles.addressIconSelected]}>
                <Ionicons name={address.label.toLowerCase().includes('trabajo') ? 'business-outline' : 'home-outline'} size={22} color={selected ? colors.white : colors.tealDark} />
              </View>
              <View style={styles.addressCopy}>
                <View style={styles.addressTitleRow}>
                  <Text style={styles.addressTitle}>{address.label}</Text>
                  {selected ? <View style={styles.selectedPill}><Text style={styles.selectedPillText}>Seleccionada</Text></View> : null}
                </View>
                <Text style={styles.addressLine}>{address.neighborhood} · {address.municipality}</Text>
                <Text style={styles.addressLine}>{address.addressLine}</Text>
                <Text style={styles.addressMeta}>{address.recipient} · {address.phone}</Text>
              </View>
              <Pressable
                accessibilityLabel={`Editar dirección ${address.label}`}
                accessibilityRole="button"
                hitSlop={8}
                onPress={(event) => {
                  event.stopPropagation();
                  openDraft({ ...address });
                }}
                style={styles.editButton}
              >
                <Ionicons name="pencil-outline" size={18} color={colors.ink} />
              </Pressable>
            </Pressable>
          );
        })}
      </View>
      <Button label="Añadir otra dirección" secondary icon="add" onPress={() => openDraft(emptyAddress())} />
      <View style={styles.coverageNote}>
        <Ionicons name="map-outline" size={22} color={colors.tealDark} />
        <Text style={styles.coverageText}>El prototipo inicia en Managua. La cobertura definitiva se confirmará antes del lanzamiento.</Text>
      </View>

      <Modal animationType={reducedMotion ? 'none' : 'slide'} onRequestClose={() => setDraft(null)} presentationStyle="pageSheet" visible={Boolean(draft)}>
        <SafeAreaView style={styles.modalSafe}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalSafe}>
            <View style={styles.modalHeader}>
              <Pressable accessibilityLabel="Cerrar" accessibilityRole="button" onPress={() => setDraft(null)} style={styles.modalIcon}><Ionicons name="close" size={22} color={colors.ink} /></Pressable>
              <Text style={styles.modalTitle}>{addresses.some((item) => item.id === draft?.id) ? 'Editar dirección' : 'Nueva dirección'}</Text>
              <View style={styles.modalIconSpacer} />
            </View>
            <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
              <Field error={attemptedSave ? labelError : undefined} label="Nombre de la dirección" placeholder="Casa, trabajo…" value={draft?.label} onChangeText={(value) => updateDraft('label', value)} />
              <Field error={attemptedSave ? neighborhoodError : undefined} label="Barrio o residencial" placeholder="Los Robles" value={draft?.neighborhood} onChangeText={(value) => updateDraft('neighborhood', value)} />
              <Field error={attemptedSave ? addressError : undefined} hint="La verificación con mapas se integrará en el MVP." label="Dirección" placeholder="Indicaciones desde un punto conocido" value={draft?.addressLine} onChangeText={(value) => updateDraft('addressLine', value)} multiline />
              <Field error={attemptedSave ? referenceError : undefined} label="Referencia visual" placeholder="Color de portón, edificio o local" value={draft?.reference} onChangeText={(value) => updateDraft('reference', value)} />
              <Field error={attemptedSave ? recipientError : undefined} label="Persona que recibe" value={draft?.recipient} onChangeText={(value) => updateDraft('recipient', value)} />
              <Field error={attemptedSave ? phoneError : undefined} label="Teléfono" maxLength={9} placeholder="8888 8888" keyboardType="phone-pad" value={draft?.phone} onChangeText={(value) => updateDraft('phone', formatNicaraguaPhone(value))} />
              <View style={styles.zoneSection}>
                <Text style={styles.zoneTitle}>Zona de entrega</Text>
                {zoneOptions.map((zone) => (
                  <Pressable accessibilityRole="radio" accessibilityState={{ checked: draft?.zone === zone.id }} key={zone.id} onPress={() => updateDraft('zone', zone.id)} style={[styles.zoneOption, draft?.zone === zone.id && styles.zoneOptionSelected]}>
                    <View style={[styles.radio, draft?.zone === zone.id && styles.radioSelected]}>{draft?.zone === zone.id ? <View style={styles.radioDot} /> : null}</View>
                    <View style={styles.zoneCopy}><Text style={styles.zoneLabel}>{zone.label}</Text><Text style={styles.zoneHint}>{zone.hint}</Text></View>
                  </Pressable>
                ))}
              </View>
              <Button label="Guardar y usar esta dirección" onPress={() => {
                setAttemptedSave(true);
                if (!draft || !canSave) return;
                saveAddress(draft);
                setDraft(null);
                if (selectMode) navigation.goBack();
              }} />
              {draft && addresses.some((item) => item.id === draft.id) && addresses.length > 1 ? (
                <Pressable accessibilityRole="button" onPress={() => { removeAddress(draft.id); setDraft(null); }} style={styles.deleteButton}>
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                  <Text style={styles.deleteText}>Eliminar dirección</Text>
                </Pressable>
              ) : null}
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { color: colors.muted, fontSize: 14, lineHeight: 21, marginBottom: spacing.xl },
  addressList: { gap: spacing.md, marginBottom: spacing.lg },
  addressCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, borderWidth: 1, borderColor: colors.line, borderRadius: radii.lg, padding: spacing.lg, backgroundColor: colors.white },
  addressCardSelected: { borderColor: colors.teal, backgroundColor: '#F4FBF9' },
  addressIcon: { width: 44, height: 44, borderRadius: 15, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  addressIconSelected: { backgroundColor: colors.teal },
  addressCopy: { flex: 1, gap: 4 },
  addressTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  addressTitle: { color: colors.ink, fontFamily: fonts.bodyBold, fontSize: 15 },
  selectedPill: { borderRadius: radii.pill, backgroundColor: colors.mint, paddingHorizontal: 8, paddingVertical: 4 },
  selectedPillText: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 9 },
  addressLine: { color: colors.text, fontSize: 12, lineHeight: 17 },
  addressMeta: { color: colors.muted, fontSize: 11, marginTop: 3 },
  editButton: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.76, transform: [{ scale: 0.99 }] },
  coverageNote: { flexDirection: 'row', gap: spacing.md, backgroundColor: colors.mint, borderRadius: radii.md, padding: spacing.lg, marginTop: spacing.xl },
  coverageText: { flex: 1, color: colors.ink, fontSize: 12, lineHeight: 18 },
  modalSafe: { flex: 1, backgroundColor: colors.white },
  modalHeader: { minHeight: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.line },
  modalIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  modalIconSpacer: { width: 42 },
  modalTitle: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 21 },
  form: { padding: spacing.xl, paddingBottom: 70, gap: spacing.lg },
  zoneSection: { gap: spacing.sm },
  zoneTitle: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 14 },
  zoneOption: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, padding: spacing.md },
  zoneOptionSelected: { borderColor: colors.teal, backgroundColor: '#F4FBF9' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: colors.teal },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.teal },
  zoneCopy: { flex: 1 },
  zoneLabel: { color: colors.text, fontFamily: fonts.bodySemiBold },
  zoneHint: { color: colors.muted, fontSize: 11, marginTop: 2 },
  deleteButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  deleteText: { color: colors.danger, fontFamily: fonts.bodyBold },
});
