import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Skeleton } from '../../components/common/Skeleton';
import { Colors } from '../../styles/theme';

export const ListingSkeleton = () => {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Skeleton width="60%" height={24} borderRadius={8} />
        <Skeleton width="25%" height={20} borderRadius={12} />
      </View>
      <Skeleton width="40%" height={16} borderRadius={4} style={{ marginBottom: 16 }} />
      
      <View style={styles.infoRow}>
        <Skeleton width={14} height={14} borderRadius={7} />
        <Skeleton width="70%" height={14} borderRadius={4} style={{ marginLeft: 8 }} />
      </View>
      <View style={styles.infoRow}>
        <Skeleton width={14} height={14} borderRadius={7} />
        <Skeleton width="50%" height={14} borderRadius={4} style={{ marginLeft: 8 }} />
      </View>

      <Skeleton width="100%" height={48} borderRadius={12} style={{ marginTop: 16 }} />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.gray100,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
});
