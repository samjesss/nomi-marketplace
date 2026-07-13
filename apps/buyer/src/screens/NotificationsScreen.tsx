import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, View } from 'react-native';

import { EmptyState, PageHeader, Screen, Text } from '../components/ui';
import { useApp } from '../store/AppContext';
import { colors, fonts, radii, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

const toneColors = {
  teal: { background: colors.mint, foreground: colors.tealDark },
  success: { background: '#E8F5EF', foreground: colors.success },
  warning: { background: '#FFF3DD', foreground: '#A96D0D' },
} as const;

export function NotificationsScreen({ navigation }: Props) {
  const { notifications, unreadNotificationCount, markNotificationRead, markAllNotificationsRead } = useApp();

  return (
    <Screen header={<PageHeader
        action={unreadNotificationCount ? 'Leer todas' : undefined}
        onAction={unreadNotificationCount ? markAllNotificationsRead : undefined}
        onBack={() => navigation.goBack()}
        title="Notificaciones"
      />}>
      {!notifications.length ? (
        <EmptyState icon="notifications-outline" title="Todo al día" body="Aquí te avisaremos sobre pagos, pedidos y entregas." />
      ) : (
        <View style={styles.list}>
          {notifications.map((notification) => {
            const tone = toneColors[notification.tone];
            return (
              <Pressable
                accessibilityRole="button"
                key={notification.id}
                onPress={() => {
                  markNotificationRead(notification.id);
                  if (notification.orderId) navigation.navigate('OrderTracking', { orderId: notification.orderId });
                }}
                style={({ pressed }) => [styles.notification, !notification.read && styles.notificationUnread, pressed && styles.pressed]}
              >
                <View style={[styles.icon, { backgroundColor: tone.background }]}>
                  <Ionicons name={notification.icon as keyof typeof Ionicons.glyphMap} size={22} color={tone.foreground} />
                </View>
                <View style={styles.copy}>
                  <View style={styles.titleRow}><Text style={styles.title}>{notification.title}</Text>{!notification.read ? <View style={styles.unreadDot} /> : null}</View>
                  <Text style={styles.body}>{notification.body}</Text>
                  <Text style={styles.time}>{notification.time}</Text>
                </View>
                {notification.orderId ? <Ionicons name="chevron-forward" size={18} color={colors.muted} /> : null}
              </Pressable>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  notification: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderColor: colors.line, borderRadius: radii.lg, padding: spacing.lg, backgroundColor: colors.white },
  notificationUnread: { backgroundColor: '#F8FCFB', borderColor: '#CDE7E2' },
  icon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flex: 1, color: colors.text, fontFamily: fonts.bodyBold, fontSize: 14 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.coral },
  body: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  time: { color: colors.tealDark, fontFamily: fonts.bodySemiBold, fontSize: 10, marginTop: spacing.sm },
  pressed: { opacity: 0.72, transform: [{ scale: 0.99 }] },
});
