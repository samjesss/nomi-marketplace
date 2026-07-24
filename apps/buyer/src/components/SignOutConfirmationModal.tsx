import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { useReducedMotionPreference } from '../motion';
import { colors, fonts, radii, spacing } from '../theme';
import { Text } from './ui';

type SignOutConfirmationModalProps = {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function SignOutConfirmationModal({ onCancel, onConfirm, visible }: SignOutConfirmationModalProps) {
  const reducedMotion = useReducedMotionPreference();
  return (
    <Modal animationType={reducedMotion ? 'none' : 'fade'} onRequestClose={onCancel} statusBarTranslucent transparent visible={visible}>
      <View style={styles.root}>
        <Pressable accessible={false} onPress={onCancel} style={styles.backdrop} />
        <View accessibilityViewIsModal style={styles.sheet}>
          <View style={styles.icon}><Ionicons name="log-out-outline" size={27} color={colors.danger} /></View>
          <Text style={styles.eyebrow}>TU CUENTA</Text>
          <Text style={styles.title}>¿Querés cerrar sesión?</Text>
          <Text style={styles.body}>Tendrás que ingresar nuevamente para ver tus pedidos y datos personales.</Text>
          <View style={styles.savedNote}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.tealDark} />
            <Text style={styles.savedText}>Tu carrito y tus favoritos seguirán disponibles mientras esta sesión del prototipo permanezca abierta.</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={onCancel} style={({ pressed }) => [styles.keepButton, pressed && styles.pressed]}>
            <Text style={styles.keepButtonText}>Seguir en NOMI</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={onConfirm} style={({ pressed }) => [styles.confirmButton, pressed && styles.pressed]}>
            <Text style={styles.confirmButtonText}>Sí, cerrar sesión</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(8,18,19,0.36)' },
  backdrop: { ...StyleSheet.absoluteFillObject },
  sheet: { width: '100%', maxWidth: 430, alignSelf: 'center', backgroundColor: colors.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: 34 },
  icon: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF1F1', marginBottom: spacing.lg },
  eyebrow: { color: colors.danger, fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.2 },
  title: { color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 31, lineHeight: 34, marginTop: 4 },
  body: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: spacing.sm },
  savedNote: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, backgroundColor: colors.mint, borderRadius: radii.md, padding: spacing.md, marginVertical: spacing.xl },
  savedText: { flex: 1, color: colors.ink, fontSize: 12, lineHeight: 18 },
  keepButton: { minHeight: 50, borderRadius: radii.pill, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  keepButtonText: { color: colors.white, fontFamily: fonts.bodyBold },
  confirmButton: { minHeight: 46, alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm },
  confirmButtonText: { color: colors.danger, fontFamily: fonts.bodyBold },
  pressed: { opacity: 0.76, transform: [{ scale: 0.99 }] },
});
