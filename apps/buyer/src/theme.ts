import { Platform, type ViewStyle } from 'react-native';

export const colors = {
  ink: '#072F31',
  inkDeep: '#032426',
  teal: '#079392',
  tealDark: '#057675',
  mint: '#E8F4F1',
  sage: '#6F9C94',
  sand: '#D7AC83',
  coral: '#CB2D31',
  white: '#FFFFFF',
  surface: '#F6F7F8',
  line: '#E4E8E8',
  text: '#142121',
  muted: '#687777',
  success: '#17825F',
  warning: '#E8A637',
  danger: '#C84444',
} as const;

export const fonts = {
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
  display: 'Blinker_600SemiBold',
  displayBold: 'Blinker_700Bold',
  displayHeavy: 'Blinker_800ExtraBold',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radii = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
} as const;

export const shadow: ViewStyle = Platform.select<ViewStyle>({
  web: { boxShadow: '0 8px 18px rgba(3, 36, 38, 0.08)' },
  default: {
    shadowColor: '#032426',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 3,
  },
})!;

const moneyFormatter = new Intl.NumberFormat('es-NI', {
  style: 'currency',
  currency: 'NIO',
  maximumFractionDigits: 0,
});

export const formatMoney = (amount: number) => moneyFormatter.format(amount);
