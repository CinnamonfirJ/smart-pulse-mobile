export const Colors = {
  // Brand
  forest: '#2D4A22',
  forestLight: '#3D6B30',
  leaf: '#8BA88C',
  leafLight: '#B5CCAA',
  earth: '#8B5E3C',
  cream: '#F9FBF7',
  white: '#FFFFFF',

  // Neutrals
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',

  // Semantic
  card: '#FFFFFF',
  border: '#E8F0E3',

  // Status
  statusAvailable: '#D1FAE5',
  statusAvailableText: '#065F46',
  statusClaimed: '#FEF3C7',
  statusClaimedText: '#92400E',
  statusPickedUp: '#DBEAFE',
  statusPickedUpText: '#1E40AF',
  statusExpired: '#FEE2E2',
  statusExpiredText: '#991B1B',
  statusUrgent: '#FFF7ED',
  statusUrgentText: '#C2410C',
  statusUrgentBorder: '#FED7AA',

  // Pickup Request Status
  statusPending: '#FEF3C7',
  statusPendingText: '#92400E',
  statusScheduled: '#DBEAFE',
  statusScheduledText: '#1E40AF',
  statusCompleted: '#D1FAE5',
  statusCompletedText: '#065F46',
  statusCancelled: '#FEE2E2',
  statusCancelledText: '#991B1B',

  // Verified badge
  verifiedBg: '#ECFDF5',
  verifiedText: '#059669',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const Typography = {
  heading: {
    fontFamily: 'serif',
    fontWeight: 'bold' as const,
  },
  body: {
    fontFamily: 'System',
  },
};

// Helper: get status badge colors
export function getListingStatusColors(status: string) {
  switch (status) {
    case 'available':
      return { bg: Colors.statusAvailable, text: Colors.statusAvailableText };
    case 'claimed':
      return { bg: Colors.statusClaimed, text: Colors.statusClaimedText };
    case 'picked_up':
      return { bg: Colors.statusPickedUp, text: Colors.statusPickedUpText };
    case 'expired':
      return { bg: Colors.statusExpired, text: Colors.statusExpiredText };
    default:
      return { bg: Colors.gray100, text: Colors.gray600 };
  }
}

export function getPickupStatusColors(status: string) {
  switch (status) {
    case 'pending':
      return { bg: Colors.statusPending, text: Colors.statusPendingText };
    case 'scheduled':
      return { bg: Colors.statusScheduled, text: Colors.statusScheduledText };
    case 'completed':
      return { bg: Colors.statusCompleted, text: Colors.statusCompletedText };
    case 'cancelled':
      return { bg: Colors.statusCancelled, text: Colors.statusCancelledText };
    default:
      return { bg: Colors.gray100, text: Colors.gray600 };
  }
}
