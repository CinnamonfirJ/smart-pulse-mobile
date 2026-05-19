import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { supabase } from '../../services/supabase';
import { useAuthStore } from '../../store';
import { FoodListing, PickupRequest } from '../../types';
import { MapPin, Calendar, Zap, Plus } from 'lucide-react-native';
import { Colors, getListingStatusColors } from '../../styles/theme';
import { ListingSkeleton } from './ListingSkeleton';
import { NewListingModal } from './NewListingModal';
import Animated, { FadeInUp } from 'react-native-reanimated';

export function ListingsScreen() {
  const { profile } = useAuthStore();
  const [listings, setListings] = useState<FoodListing[]>([]);
  const [loading, setLoading] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [requestingId, setRequestingId] = useState<string | null>(null);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('food_listings')
      .select('*')
      .order('created_at', { ascending: false });

    if (profile?.role === 'donor') {
      query = query.eq('donor_id', profile.id);
    } else {
      query = query.eq('status', 'available');
    }

    const { data, error } = await query;
    if (error) console.error('Fetch listings error:', error);
    if (data) setListings(data as FoodListing[]);
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const handleRequestPickup = async (listing: FoodListing) => {
    if (!profile || profile.role !== 'ngo') return;
    setRequestingId(listing.id);

    // Check if already requested
    const { data: existing } = await supabase
      .from('pickup_requests')
      .select('id, status')
      .eq('listing_id', listing.id)
      .eq('ngo_id', profile.id)
      .neq('status', 'cancelled')
      .maybeSingle();

    if (existing) {
      setRequestingId(null);
      Alert.alert('Already Requested', 'You have already sent a pickup request for this listing.');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const pickupRequest: Omit<PickupRequest, 'id'> = {
      listing_id: listing.id,
      ngo_id: profile.id,
      donor_id: listing.donor_id,
      pickup_date: today,
      pickup_time: '12:00',
      status: 'pending',
      message: `Pickup request from ${profile.org_name || profile.full_name}`,
    };

    const { error } = await supabase.from('pickup_requests').insert(pickupRequest);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      // Update listing status to 'claimed'
      await supabase
        .from('food_listings')
        .update({ status: 'claimed' })
        .eq('id', listing.id);

      setListings((prev) =>
        prev.map((l) => (l.id === listing.id ? { ...l, status: 'claimed' } : l))
      );
      Alert.alert('Request Sent!', 'Your pickup request has been submitted to the donor.');
    }
    setRequestingId(null);
  };

  const handleListingCreated = (listing: FoodListing) => {
    setListings((prev) => [listing, ...prev]);
  };

  const renderItem = ({ item, index }: { item: FoodListing; index: number }) => {
    const statusColors = getListingStatusColors(item.status);
    const isRequesting = requestingId === item.id;

    return (
      <Animated.View
        entering={FadeInUp.delay(Math.min(index * 60, 300)).duration(400)}
        style={[styles.card, item.urgent && styles.urgentCard]}
      >
        {item.urgent && (
          <View style={styles.urgentBanner}>
            <Zap color={Colors.statusUrgentText} size={12} />
            <Text style={styles.urgentBannerText}>URGENT</Text>
          </View>
        )}

        <View style={styles.cardHeader}>
          <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColors.bg }]}>
            <Text style={[styles.statusText, { color: statusColors.text }]}>
              {item.status.replace('_', ' ').toUpperCase()}
            </Text>
          </View>
        </View>

        <Text style={styles.itemMeta}>
          {item.quantity} {item.unit} • {item.category}
        </Text>

        <View style={styles.infoRow}>
          <MapPin color={Colors.leaf} size={14} />
          <Text style={styles.infoText} numberOfLines={1}>{item.location}</Text>
        </View>
        <View style={styles.infoRow}>
          <Calendar color={Colors.leaf} size={14} />
          <Text style={styles.infoText}>
            Expires: {new Date(item.expiry_date).toLocaleDateString('en-GB', {
              day: 'numeric', month: 'short', year: 'numeric',
            })}
          </Text>
        </View>

        {item.notes ? (
          <Text style={styles.notes} numberOfLines={2}>{item.notes}</Text>
        ) : null}

        {profile?.role === 'ngo' && item.status === 'available' && (
          <TouchableOpacity
            style={[styles.requestButton, isRequesting && styles.requestButtonDisabled]}
            activeOpacity={0.75}
            onPress={() => handleRequestPickup(item)}
            disabled={isRequesting}
          >
            <Text style={styles.requestButtonText}>
              {isRequesting ? 'Sending...' : 'Request Pickup'}
            </Text>
          </TouchableOpacity>
        )}

        {profile?.role === 'ngo' && item.status !== 'available' && (
          <View style={[styles.claimedBadge, { backgroundColor: statusColors.bg }]}>
            <Text style={[styles.claimedText, { color: statusColors.text }]}>
              {item.status === 'claimed' ? 'Already Claimed' : item.status.replace('_', ' ')}
            </Text>
          </View>
        )}
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            {profile?.role === 'donor' ? 'My Listings' : 'Available Food'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {profile?.role === 'donor'
              ? `${listings.length} listing${listings.length !== 1 ? 's' : ''} posted`
              : `${listings.length} item${listings.length !== 1 ? 's' : ''} available`}
          </Text>
        </View>
        {profile?.role === 'donor' && (
          <TouchableOpacity
            style={styles.newButton}
            onPress={() => setShowNewModal(true)}
            activeOpacity={0.8}
          >
            <Plus color={Colors.white} size={18} />
            <Text style={styles.newButtonText}>New</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.listContainer}>
        {loading && listings.length === 0 ? (
          <View>
            <ListingSkeleton />
            <ListingSkeleton />
            <ListingSkeleton />
          </View>
        ) : (
          <FlashList
            data={listings}
            renderItem={renderItem}
            estimatedItemSize={200} as any
            keyExtractor={(item) => item.id}
            refreshControl={
              <RefreshControl
                refreshing={loading}
                onRefresh={fetchListings}
                tintColor={Colors.forest}
                colors={[Colors.forest]}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyEmoji}>🍽️</Text>
                <Text style={styles.emptyTitle}>No listings yet</Text>
                <Text style={styles.emptyText}>
                  {profile?.role === 'donor'
                    ? 'Tap "+ New" to post your first food listing.'
                    : 'Check back soon for available food near you.'}
                </Text>
              </View>
            }
          />
        )}
      </View>

      {profile?.role === 'donor' && (
        <NewListingModal
          visible={showNewModal}
          donorId={profile.id}
          onClose={() => setShowNewModal(false)}
          onCreated={handleListingCreated}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.cream,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.forest,
    fontFamily: 'serif',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    color: Colors.leaf,
    marginTop: 2,
  },
  newButton: {
    backgroundColor: Colors.forest,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: Colors.forest,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  newButtonText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: Colors.white,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 14,
  },
  urgentCard: {
    borderColor: Colors.statusUrgentBorder,
    borderWidth: 1.5,
  },
  urgentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  urgentBannerText: {
    color: Colors.statusUrgentText,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
    gap: 8,
  },
  itemName: {
    color: Colors.forest,
    fontWeight: '700',
    fontSize: 17,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  itemMeta: {
    color: Colors.leaf,
    marginBottom: 12,
    fontSize: 13,
    fontWeight: '500',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 6,
  },
  infoText: {
    color: Colors.gray500,
    fontSize: 13,
    flex: 1,
  },
  notes: {
    color: Colors.gray500,
    fontSize: 12,
    marginTop: 8,
    fontStyle: 'italic',
  },
  requestButton: {
    backgroundColor: Colors.forest,
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 14,
    alignItems: 'center',
    shadowColor: Colors.forest,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  requestButtonDisabled: {
    opacity: 0.6,
  },
  requestButtonText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  claimedBadge: {
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: 14,
    alignItems: 'center',
  },
  claimedText: {
    fontWeight: '700',
    fontSize: 13,
    textTransform: 'capitalize',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
    paddingHorizontal: 24,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.forest,
    marginBottom: 8,
  },
  emptyText: {
    color: Colors.leaf,
    textAlign: 'center',
    lineHeight: 22,
    fontSize: 14,
  },
});
