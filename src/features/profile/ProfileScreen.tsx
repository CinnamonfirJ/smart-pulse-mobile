import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../services/supabase';
import { useAuthStore } from '../../store';
import { Colors } from '../../styles/theme';
import {
  User,
  Building2,
  MapPin,
  Shield,
  LogOut,
  Pencil,
  X,
  Check,
  Leaf,
} from 'lucide-react-native';

export function ProfileScreen() {
  const { profile, setProfile } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Editable copies
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [orgName, setOrgName] = useState(profile?.org_name ?? '');
  const [location, setLocation] = useState(profile?.location ?? '');

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => supabase.auth.signOut() },
    ]);
  };

  const startEditing = () => {
    // Reset to current profile values each time editing starts
    setFullName(profile?.full_name ?? '');
    setOrgName(profile?.org_name ?? '');
    setLocation(profile?.location ?? '');
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
  };

  const saveProfile = async () => {
    if (!profile) return;
    if (!fullName.trim()) {
      Alert.alert('Validation', 'Full name cannot be empty.');
      return;
    }
    setSaving(true);
    const updates = {
      full_name: fullName.trim(),
      org_name: orgName.trim(),
      location: location.trim(),
    };
    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', profile.id);
    setSaving(false);

    if (error) {
      Alert.alert('Error', error.message);
      return;
    }

    setProfile({ ...profile, ...updates });
    setEditing(false);
  };

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <ActivityIndicator color={Colors.forest} />
        </View>
      </SafeAreaView>
    );
  }

  const isNgo = profile.role === 'ngo';
  const roleLabel = isNgo ? 'NGO Partner' : 'Food Donor';
  const RoleIcon = isNgo ? Building2 : Leaf;
  const initials = (profile.full_name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <Text style={styles.topBarTitle}>Profile</Text>
          {!editing ? (
            <TouchableOpacity style={styles.editButton} onPress={startEditing}>
              <Pencil color={Colors.forest} size={16} />
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.editButton} onPress={cancelEditing}>
              <X color={Colors.gray500} size={16} />
              <Text style={[styles.editButtonText, { color: Colors.gray500 }]}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Avatar + hero */}
          <View style={styles.hero}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>

            {/* Role badge */}
            <View style={[styles.roleBadge, isNgo ? styles.roleBadgeNgo : styles.roleBadgeDonor]}>
              <RoleIcon
                color={isNgo ? Colors.statusScheduledText : Colors.statusAvailableText}
                size={13}
              />
              <Text style={[styles.roleBadgeText, isNgo ? styles.roleBadgeTextNgo : styles.roleBadgeTextDonor]}>
                {roleLabel}
              </Text>
            </View>

            {/* Verified badge */}
            {profile.verified && (
              <View style={styles.verifiedBadge}>
                <Shield color={Colors.verifiedText} size={13} />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            )}
          </View>

          {/* Info card */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Personal Information</Text>

            {/* Full Name */}
            <View style={styles.fieldRow}>
              <User color={Colors.leaf} size={16} />
              <View style={styles.fieldContent}>
                <Text style={styles.fieldLabel}>Full Name</Text>
                {editing ? (
                  <TextInput
                    style={styles.fieldInput}
                    value={fullName}
                    onChangeText={setFullName}
                    autoCapitalize="words"
                    placeholder="Your full name"
                    placeholderTextColor={Colors.gray400}
                  />
                ) : (
                  <Text style={styles.fieldValue}>{profile.full_name || '—'}</Text>
                )}
              </View>
            </View>

            {/* Organisation */}
            <View style={styles.fieldRow}>
              <Building2 color={Colors.leaf} size={16} />
              <View style={styles.fieldContent}>
                <Text style={styles.fieldLabel}>Organisation</Text>
                {editing ? (
                  <TextInput
                    style={styles.fieldInput}
                    value={orgName}
                    onChangeText={setOrgName}
                    autoCapitalize="words"
                    placeholder="Organisation name"
                    placeholderTextColor={Colors.gray400}
                  />
                ) : (
                  <Text style={styles.fieldValue}>{profile.org_name || '—'}</Text>
                )}
              </View>
            </View>

            {/* Location */}
            <View style={[styles.fieldRow, styles.fieldRowLast]}>
              <MapPin color={Colors.leaf} size={16} />
              <View style={styles.fieldContent}>
                <Text style={styles.fieldLabel}>Location</Text>
                {editing ? (
                  <TextInput
                    style={styles.fieldInput}
                    value={location}
                    onChangeText={setLocation}
                    placeholder="City, Country"
                    placeholderTextColor={Colors.gray400}
                  />
                ) : (
                  <Text style={styles.fieldValue}>{profile.location || '—'}</Text>
                )}
              </View>
            </View>
          </View>

          {/* Account card */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Account</Text>
            <View style={[styles.fieldRow, styles.fieldRowLast]}>
              <Shield color={Colors.leaf} size={16} />
              <View style={styles.fieldContent}>
                <Text style={styles.fieldLabel}>Verification Status</Text>
                <Text style={[styles.fieldValue, { color: profile.verified ? Colors.verifiedText : Colors.earth }]}>
                  {profile.verified ? 'Verified ✓' : 'Pending Verification'}
                </Text>
              </View>
            </View>
          </View>

          {/* Save button */}
          {editing && (
            <TouchableOpacity
              style={[styles.saveButton, saving && styles.saveButtonDisabled]}
              onPress={saveProfile}
              disabled={saving}
              activeOpacity={0.85}
            >
              {saving ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <>
                  <Check color={Colors.white} size={18} />
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {/* Sign Out */}
          <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut} activeOpacity={0.8}>
            <LogOut color={Colors.earth} size={18} />
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.cream,
  },
  flex1: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  topBarTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.forest,
    fontFamily: 'serif',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  editButtonText: {
    color: Colors.forest,
    fontWeight: '600',
    fontSize: 14,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 48,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 12,
  },
  avatarCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.forest,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 4,
  },
  avatarText: {
    color: Colors.white,
    fontSize: 32,
    fontWeight: '800',
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  roleBadgeDonor: {
    backgroundColor: Colors.statusAvailable,
  },
  roleBadgeNgo: {
    backgroundColor: Colors.statusScheduled,
  },
  roleBadgeText: {
    fontWeight: '700',
    fontSize: 13,
  },
  roleBadgeTextDonor: {
    color: Colors.statusAvailableText,
  },
  roleBadgeTextNgo: {
    color: Colors.statusScheduledText,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.verifiedBg,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  verifiedText: {
    color: Colors.verifiedText,
    fontWeight: '700',
    fontSize: 13,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.leaf,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
    gap: 14,
  },
  fieldRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 16,
  },
  fieldContent: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.gray400,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  fieldValue: {
    fontSize: 16,
    color: Colors.forest,
    fontWeight: '500',
  },
  fieldInput: {
    fontSize: 16,
    color: Colors.forest,
    fontWeight: '500',
    borderBottomWidth: 1.5,
    borderBottomColor: Colors.forest,
    paddingBottom: 4,
    paddingHorizontal: 0,
  },
  saveButton: {
    backgroundColor: Colors.forest,
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 16,
    shadowColor: Colors.forest,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 16,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.statusExpired,
    backgroundColor: Colors.statusExpired,
    marginBottom: 8,
  },
  signOutText: {
    color: Colors.earth,
    fontWeight: '700',
    fontSize: 15,
  },
});
