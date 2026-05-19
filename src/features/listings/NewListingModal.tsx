import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X, Zap, Calendar as CalendarIcon } from 'lucide-react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { supabase } from '../../services/supabase';
import { Colors } from '../../styles/theme';
import { FoodListing } from '../../types';

interface NewListingModalProps {
  visible: boolean;
  donorId: string;
  onClose: () => void;
  onCreated: (listing: FoodListing) => void;
}

const CATEGORIES = ['Cooked Meals', 'Produce', 'Bakery', 'Dairy', 'Beverages', 'Dry Goods', 'Canned Goods', 'Other'];
const UNITS = ['kg', 'lbs', 'portions', 'boxes', 'bags', 'items', 'litres'];

export function NewListingModal({ visible, donorId, onClose, onCreated }: NewListingModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('kg');
  const [expiryDate, setExpiryDate] = useState(new Date(Date.now() + 86400000 * 7)); // Default 7 days from now
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setName('');
    setCategory('');
    setQuantity('');
    setUnit('kg');
    setExpiryDate(new Date(Date.now() + 86400000 * 7));
    setLocation('');
    setNotes('');
    setUrgent(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setExpiryDate(selectedDate);
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) return Alert.alert('Validation', 'Food name is required.');
    if (!category) return Alert.alert('Validation', 'Please select a category.');
    if (!quantity || isNaN(Number(quantity)) || Number(quantity) <= 0)
      return Alert.alert('Validation', 'Enter a valid quantity.');
    if (!location.trim()) return Alert.alert('Validation', 'Location is required.');

    setLoading(true);

    const newListing = {
      donor_id: donorId,
      name: name.trim(),
      category,
      quantity: Number(quantity),
      unit,
      expiry_date: expiryDate.toISOString().split('T')[0],
      status: 'available' as const,
      urgent,
      location: location.trim(),
      notes: notes.trim() || null,
    };

    const { data, error } = await supabase
      .from('food_listings')
      .insert(newListing)
      .select()
      .single();

    setLoading(false);

    if (error) {
      Alert.alert('Error', error.message);
      return;
    }

    if (data) {
      onCreated(data as FoodListing);
      reset();
      onClose();
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleClose}>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          style={styles.flex1}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>New Food Listing</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <X color={Colors.gray500} size={22} />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Urgent Toggle */}
            <View style={[styles.urgentRow, urgent && styles.urgentRowActive]}>
              <View style={styles.urgentLeft}>
                <Zap color={urgent ? Colors.statusUrgentText : Colors.leaf} size={18} />
                <Text style={[styles.urgentLabel, urgent && styles.urgentLabelActive]}>Mark as Urgent</Text>
              </View>
              <Switch
                value={urgent}
                onValueChange={setUrgent}
                trackColor={{ false: Colors.gray200, true: Colors.statusUrgentBorder }}
                thumbColor={urgent ? Colors.statusUrgentText : Colors.white}
              />
            </View>

            {/* Food Name */}
            <Text style={styles.label}>Food Name *</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Cooked Rice, Fresh Tomatoes"
              placeholderTextColor={Colors.gray400}
              autoCapitalize="words"
            />

            {/* Category */}
            <Text style={styles.label}>Category *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, category === cat && styles.chipActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Quantity + Unit */}
            <Text style={styles.label}>Quantity & Unit *</Text>
            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.quantityInput]}
                value={quantity}
                onChangeText={setQuantity}
                placeholder="0"
                placeholderTextColor={Colors.gray400}
                keyboardType="numeric"
              />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.unitScroll}>
                {UNITS.map((u) => (
                  <TouchableOpacity
                    key={u}
                    style={[styles.unitChip, unit === u && styles.chipActive]}
                    onPress={() => setUnit(u)}
                  >
                    <Text style={[styles.chipText, unit === u && styles.chipTextActive]}>{u}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Expiry Date */}
            <Text style={styles.label}>Expiry Date *</Text>
            <TouchableOpacity 
              style={styles.dateSelector} 
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.7}
            >
              <CalendarIcon color={Colors.forest} size={20} />
              <Text style={styles.dateSelectorText}>
                {expiryDate.toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </Text>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={expiryDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                minimumDate={new Date()}
              />
            )}

            {/* Location */}
            <Text style={styles.label}>Pickup Location *</Text>
            <TextInput
              style={styles.input}
              value={location}
              onChangeText={setLocation}
              placeholder="e.g. 12 Market Street, Lagos"
              placeholderTextColor={Colors.gray400}
            />

            {/* Notes */}
            <Text style={styles.label}>Notes (optional)</Text>
            <TextInput
              style={[styles.input, styles.notesInput]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Allergen info, collection instructions..."
              placeholderTextColor={Colors.gray400}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            <TouchableOpacity
              style={[styles.submitButton, loading && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <Text style={styles.submitButtonText}>Post Listing</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
    backgroundColor: Colors.white,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.forest,
  },
  closeButton: {
    padding: 4,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 48,
  },
  urgentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginBottom: 20,
  },
  urgentRowActive: {
    backgroundColor: Colors.statusUrgent,
    borderColor: Colors.statusUrgentBorder,
  },
  urgentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  urgentLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.leaf,
  },
  urgentLabelActive: {
    color: Colors.statusUrgentText,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.gray600,
    marginBottom: 8,
    marginTop: 8,
  },
  input: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 4,
    color: Colors.forest,
    borderWidth: 1.5,
    borderColor: Colors.gray200,
    fontSize: 15,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: Colors.gray200,
  },
  dateSelectorText: {
    fontSize: 15,
    color: Colors.forest,
    fontWeight: '500',
  },
  notesInput: {
    height: 90,
    marginBottom: 24,
  },
  chipScroll: {
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.gray200,
    marginRight: 8,
    backgroundColor: Colors.white,
  },
  chipActive: {
    backgroundColor: Colors.forest,
    borderColor: Colors.forest,
  },
  chipText: {
    color: Colors.leaf,
    fontWeight: '600',
    fontSize: 13,
  },
  chipTextActive: {
    color: Colors.white,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  quantityInput: {
    width: 90,
    marginBottom: 0,
  },
  unitScroll: {
    flex: 1,
  },
  unitChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.gray200,
    marginRight: 8,
    backgroundColor: Colors.white,
  },
  submitButton: {
    backgroundColor: Colors.forest,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: Colors.forest,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.3,
  },
});
