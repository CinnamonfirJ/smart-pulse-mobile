import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store';
import { supabase } from '../../services/supabase';
import { 
  Package, 
  Clock, 
  Truck, 
  CheckCircle, 
  TrendingUp, 
  ShieldAlert, 
  Info,
  Users,
  ArrowRight
} from 'lucide-react-native';
import { Colors } from '../../styles/theme';
import { DashboardSkeleton } from './DashboardSkeleton';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

interface Stats {
  primary: number;
  secondary: number;
  tertiary: number;
}

const SAFETY_TIPS = [
  {
    title: "Storage Temps",
    desc: "Keep cooked food above 60°C or below 5°C.",
    icon: ShieldAlert,
    color: '#FEE2E2',
    iconColor: '#EF4444'
  },
  {
    title: "Allergen Alert",
    desc: "Clearly label common allergens like nuts or dairy.",
    icon: Info,
    color: '#FEF3C7',
    iconColor: '#F59E0B'
  },
  {
    title: "Quick Pickup",
    desc: "Schedule pickups within 2 hours of posting.",
    icon: Clock,
    color: '#DBEAFE',
    iconColor: '#3B82F6'
  }
];

export function DashboardScreen() {
  const { profile } = useAuthStore();
  const navigation = useNavigation<any>();
  const [stats, setStats] = useState<Stats>({ primary: 0, secondary: 0, tertiary: 0 });
  const [loading, setLoading] = useState(false);

  const fetchStats = useCallback(async () => {
    if (!profile) return;
    setLoading(true);

    if (profile.role === 'donor') {
      const [{ count: active }, { count: pending }, { count: completed }] = await Promise.all([
        supabase.from('food_listings').select('*', { count: 'exact', head: true }).eq('donor_id', profile.id).eq('status', 'available'),
        supabase.from('pickup_requests').select('*', { count: 'exact', head: true }).eq('donor_id', profile.id).eq('status', 'pending'),
        supabase.from('pickup_requests').select('*', { count: 'exact', head: true }).eq('donor_id', profile.id).eq('status', 'completed'),
      ]);
      setStats({ primary: active ?? 0, secondary: pending ?? 0, tertiary: completed ?? 0 });
    } else {
      const [{ count: pending }, { count: scheduled }, { count: completed }] = await Promise.all([
        supabase.from('pickup_requests').select('*', { count: 'exact', head: true }).eq('ngo_id', profile.id).eq('status', 'pending'),
        supabase.from('pickup_requests').select('*', { count: 'exact', head: true }).eq('ngo_id', profile.id).eq('status', 'scheduled'),
        supabase.from('pickup_requests').select('*', { count: 'exact', head: true }).eq('ngo_id', profile.id).eq('status', 'completed'),
      ]);
      setStats({ primary: pending ?? 0, secondary: scheduled ?? 0, tertiary: completed ?? 0 });
    }
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const isFirstLoad = loading && stats.primary === 0 && stats.secondary === 0 && stats.tertiary === 0;

  const statCards = profile?.role === 'donor' 
    ? [
        { icon: Package, value: stats.primary, label: 'Active\nListings', primary: true },
        { icon: Clock, value: stats.secondary, label: 'Pending\nPickups', primary: false },
        { icon: CheckCircle, value: stats.tertiary, label: 'Completed\nPickups', primary: false },
      ]
    : [
        { icon: Clock, value: stats.primary, label: 'Pending\nRequests', primary: true },
        { icon: Truck, value: stats.secondary, label: 'Scheduled\nPickups', primary: false },
        { icon: CheckCircle, value: stats.tertiary, label: 'Meals\nRescued', primary: false },
      ];

  const firstName = profile?.full_name?.split(' ')[0] || 'there';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchStats} tintColor={Colors.forest} colors={[Colors.forest]} />}
      >
        {isFirstLoad ? (
          <DashboardSkeleton />
        ) : (
          <Animated.View entering={FadeInDown.duration(500)}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.welcomeText}>Hello, {firstName}! 👋</Text>
              <Text style={styles.subtitle}>Here's your impact at a glance.</Text>
            </View>

            {/* Stat Cards */}
            <View style={styles.statsRow}>
              {statCards.map((card, i) => (
                <Animated.View key={card.label} entering={FadeInRight.delay(i * 120).duration(450)} style={[styles.statCard, card.primary ? styles.primaryCard : styles.secondaryCard]}>
                  <View style={[styles.iconWrapper, card.primary ? styles.iconWrapperLight : styles.iconWrapperDark]}>
                    <card.icon color={card.primary ? Colors.white : Colors.forest} size={20} />
                  </View>
                  <Text style={card.primary ? styles.statNumberPrimary : styles.statNumberSecondary}>{card.value}</Text>
                  <Text style={card.primary ? styles.statLabelPrimary : styles.statLabelSecondary}>{card.label}</Text>
                </Animated.View>
              ))}
            </View>

            {/* Quick Actions */}
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.actionsContainer}>
              <TouchableOpacity 
                style={styles.actionCard} 
                activeOpacity={0.7}
                onPress={() => navigation.navigate('Listings')}
              >
                <View style={styles.actionIconCircle}>
                  <Truck color={Colors.forest} size={22} />
                </View>
                <View style={styles.actionContent}>
                  <Text style={styles.actionTitle}>{profile?.role === 'donor' ? 'Manage Listings' : 'Find Food'}</Text>
                  <Text style={styles.actionSubtitle}>{profile?.role === 'donor' ? 'View & update your donations' : 'Browse available listings'}</Text>
                </View>
                <ArrowRight color={Colors.gray300} size={20} />
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.actionCard} 
                activeOpacity={0.7}
                onPress={() => navigation.navigate('Messages')}
              >
                <View style={styles.actionIconCircle}>
                  <Users color={Colors.forest} size={22} />
                </View>
                <View style={styles.actionContent}>
                  <Text style={styles.actionTitle}>Chat Partners</Text>
                  <Text style={styles.actionSubtitle}>Connect with local partners</Text>
                </View>
                <ArrowRight color={Colors.gray300} size={20} />
              </TouchableOpacity>
            </View>

            {/* Safety Tips Horizontal Scroll */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Safety & Tips</Text>
              <TouchableOpacity><Text style={styles.seeAllText}>See all</Text></TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tipsContainer}>
              {SAFETY_TIPS.map((tip, i) => (
                <View key={tip.title} style={[styles.tipCard, { backgroundColor: tip.color }]}>
                  <tip.icon color={tip.iconColor} size={24} />
                  <Text style={styles.tipTitle}>{tip.title}</Text>
                  <Text style={styles.tipDesc}>{tip.desc}</Text>
                </View>
              ))}
            </ScrollView>

            {/* Community Impact Section */}
            <View style={styles.impactCard}>
              <View style={styles.impactLeft}>
                <TrendingUp color={Colors.white} size={24} />
                <View>
                  <Text style={styles.impactTitle}>Community Milestone</Text>
                  <Text style={styles.impactSubtitle}>1,240 meals rescued this month!</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.impactButton}>
                <Text style={styles.impactButtonText}>View Stats</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.cream },
  scrollContent: { padding: 20, paddingBottom: 40 },
  header: { marginBottom: 24 },
  welcomeText: { fontSize: 30, fontWeight: '800', color: Colors.forest, fontFamily: 'serif', letterSpacing: -0.5 },
  subtitle: { color: Colors.leaf, fontSize: 15, marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statCard: { flex: 1, borderRadius: 20, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 3 },
  primaryCard: { backgroundColor: Colors.forest },
  secondaryCard: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border },
  iconWrapper: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  iconWrapperLight: { backgroundColor: 'rgba(255,255,255,0.15)' },
  iconWrapperDark: { backgroundColor: Colors.cream },
  statNumberPrimary: { color: Colors.white, fontSize: 26, fontWeight: '800' },
  statNumberSecondary: { color: Colors.forest, fontSize: 26, fontWeight: '800' },
  statLabelPrimary: { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '600', marginTop: 2 },
  statLabelSecondary: { color: Colors.leaf, fontSize: 11, fontWeight: '600', marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: Colors.forest, marginBottom: 14 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 14 },
  seeAllText: { color: Colors.leaf, fontSize: 13, fontWeight: '600' },
  actionsContainer: { gap: 12 },
  actionCard: { backgroundColor: Colors.white, padding: 16, borderRadius: 20, borderWidth: 1, borderColor: Colors.border, flexDirection: 'row', alignItems: 'center', gap: 14 },
  actionIconCircle: { backgroundColor: Colors.cream, padding: 10, borderRadius: 14 },
  actionContent: { flex: 1 },
  actionTitle: { color: Colors.forest, fontWeight: '700', fontSize: 15 },
  actionSubtitle: { color: Colors.leaf, fontSize: 12, marginTop: 2 },
  tipsContainer: { gap: 12, paddingRight: 20 },
  tipCard: { width: width * 0.4, padding: 16, borderRadius: 24, gap: 8 },
  tipTitle: { fontSize: 14, fontWeight: '700', color: Colors.forest },
  tipDesc: { fontSize: 12, color: Colors.gray600, lineHeight: 16 },
  impactCard: { backgroundColor: Colors.forest, borderRadius: 24, padding: 20, marginTop: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  impactLeft: { flexDirection: 'row', alignItems: 'center', gap: 16, flex: 1 },
  impactTitle: { color: Colors.white, fontWeight: '700', fontSize: 15 },
  impactSubtitle: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 },
  impactButton: { backgroundColor: Colors.white, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 },
  impactButtonText: { color: Colors.forest, fontSize: 12, fontWeight: '700' },
});
