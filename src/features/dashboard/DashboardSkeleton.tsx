import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Skeleton } from '../../components/common/Skeleton';
import { Colors } from '../../styles/theme';

export const DashboardSkeleton = () => {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Skeleton width="55%" height={34} borderRadius={8} />
        <Skeleton width="40%" height={18} borderRadius={8} style={{ marginTop: 8 }} />
      </View>

      {/* Stats row: 3 cards */}
      <View style={styles.statsRow}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={styles.statCard}>
            <Skeleton width={36} height={36} borderRadius={10} />
            <Skeleton width="50%" height={28} borderRadius={8} style={{ marginTop: 10 }} />
            <Skeleton width="70%" height={12} borderRadius={4} style={{ marginTop: 6 }} />
          </View>
        ))}
      </View>

      {/* Section title */}
      <Skeleton width="35%" height={22} borderRadius={8} style={{ marginBottom: 14 }} />

      {/* Action cards */}
      {[0, 1].map((i) => (
        <View key={i} style={styles.actionCard}>
          <View style={styles.actionLeft}>
            <Skeleton width={46} height={46} borderRadius={23} />
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Skeleton width="55%" height={18} borderRadius={4} />
              <Skeleton width="75%" height={13} borderRadius={4} style={{ marginTop: 6 }} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    height: 120,
    borderRadius: 16,
    padding: 14,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionCard: {
    height: 80,
    borderRadius: 16,
    padding: 18,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.gray100,
    marginBottom: 12,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
