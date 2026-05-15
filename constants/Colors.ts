export const Colors = {
  // Backgrounds
  bg: '#0B0F19', // Midnight Navy
  bgCard: '#161B26', // Surface
  bgElevated: '#1E2536',
  bgSheet: '#1A2130',

  // Brand / Accent
  accent: '#FFB800', // Vibrant Amber/Gold
  accentDark: '#CC9300',
  accentLight: '#FFCC4D',

  // Text
  textPrimary: '#F8FAFC', // High contrast text
  textSecondary: '#94A3B8',
  textMuted: '#64748B',

  // Status
  success: '#2ECC71',
  error: '#E74C3C',
  warning: '#FFB800',

  // Stars
  starFilled: '#FFB800',
  starEmpty: '#334155',

  // Borders & dividers
  border: '#1E293B',
  divider: '#334155',

  // Gradients (used as array pairs)
  gradientHero: ['#0B0F19', '#161B26'],
  gradientCard: ['transparent', 'rgba(11, 15, 25, 0.95)'],
  gradientAccent: ['#FFB800', '#CC9300'],
  gradientTab: ['#161B26', '#0B0F19'],
} as const;
