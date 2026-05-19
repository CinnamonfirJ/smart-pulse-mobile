import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../services/supabase';
import { Colors } from '../../styles/theme';
import { Eye, EyeOff, Leaf, Building2 } from 'lucide-react-native';

export function AuthScreen({ route }: any) {
  const params = route?.params || {};
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [orgName, setOrgName] = useState('');
  const [location, setLocation] = useState('');
  const [role, setRole] = useState<'donor' | 'ngo'>(params.role || 'donor');
  const [loading, setLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(params.mode === 'signup' ? false : true);
  const [showPassword, setShowPassword] = useState(false);

  async function signInWithEmail() {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) Alert.alert('Sign In Failed', error.message);
    setLoading(false);
  }

  async function signUpWithEmail() {
    if (!email || !password || !fullName) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }
    setLoading(true);
    const { data: { user }, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      Alert.alert('Sign Up Failed', error.message);
      setLoading(false);
      return;
    }

    if (user) {
      // Create the profile row immediately
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: user.id,
        role,
        full_name: fullName,
        org_name: orgName,
        location,
        verified: false,
      });
      if (profileError) {
        console.error('Profile creation error:', profileError);
      }
    } else {
      Alert.alert(
        'Verify your email',
        'Please check your inbox and confirm your email to sign in.',
      );
    }
    setLoading(false);
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex1}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoRow}>
              <Leaf color={Colors.forest} size={32} strokeWidth={2} />
              <Text style={styles.logo}>SmartPulse</Text>
            </View>
            <Text style={styles.tagline}>Precision Care, Human Connection.</Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            <Text style={styles.title}>{isLogin ? 'Welcome back' : 'Create Account'}</Text>
            <Text style={styles.subtitle}>
              {isLogin ? 'Sign in to continue' : 'Join the SmartPulse network'}
            </Text>

            {/* Sign-up only fields */}
            {!isLogin && (
              <>
                {/* Role Picker */}
                <Text style={styles.fieldLabel}>I am a</Text>
                <View style={styles.roleRow}>
                  <TouchableOpacity
                    style={[styles.roleButton, role === 'donor' && styles.roleButtonActive]}
                    onPress={() => setRole('donor')}
                  >
                    <Leaf color={role === 'donor' ? Colors.white : Colors.leaf} size={18} />
                    <Text style={[styles.roleButtonText, role === 'donor' && styles.roleButtonTextActive]}>
                      Food Donor
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.roleButton, role === 'ngo' && styles.roleButtonActive]}
                    onPress={() => setRole('ngo')}
                  >
                    <Building2 color={role === 'ngo' ? Colors.white : Colors.leaf} size={18} />
                    <Text style={[styles.roleButtonText, role === 'ngo' && styles.roleButtonTextActive]}>
                      NGO Partner
                    </Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.fieldLabel}>Full Name *</Text>
                <TextInput
                  style={styles.input}
                  onChangeText={setFullName}
                  value={fullName}
                  placeholder="Jane Smith"
                  autoCapitalize="words"
                  placeholderTextColor={Colors.gray400}
                />

                <Text style={styles.fieldLabel}>Organisation Name</Text>
                <TextInput
                  style={styles.input}
                  onChangeText={setOrgName}
                  value={orgName}
                  placeholder="e.g. Lagos Food Bank"
                  autoCapitalize="words"
                  placeholderTextColor={Colors.gray400}
                />

                <Text style={styles.fieldLabel}>Location</Text>
                <TextInput
                  style={styles.input}
                  onChangeText={setLocation}
                  value={location}
                  placeholder="e.g. Lagos, Nigeria"
                  placeholderTextColor={Colors.gray400}
                />
              </>
            )}

            <Text style={styles.fieldLabel}>Email *</Text>
            <TextInput
              style={styles.input}
              onChangeText={setEmail}
              value={email}
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              placeholderTextColor={Colors.gray400}
            />

            <Text style={styles.fieldLabel}>Password *</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                onChangeText={setPassword}
                value={password}
                secureTextEntry={!showPassword}
                placeholder="Minimum 6 characters"
                autoCapitalize="none"
                placeholderTextColor={Colors.gray400}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                {showPassword ? (
                  <EyeOff color={Colors.leaf} size={20} />
                ) : (
                  <Eye color={Colors.leaf} size={20} />
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={isLogin ? signInWithEmail : signUpWithEmail}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <Text style={styles.buttonText}>{isLogin ? 'Sign In' : 'Create Account'}</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.switchButton}
              onPress={() => setIsLogin(!isLogin)}
              disabled={loading}
            >
              <Text style={styles.switchText}>
                {isLogin
                  ? "Don't have an account? "
                  : 'Already have an account? '}
                <Text style={styles.switchTextBold}>{isLogin ? 'Sign Up' : 'Sign In'}</Text>
              </Text>
            </TouchableOpacity>
          </View>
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
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  logo: {
    fontSize: 34,
    fontWeight: '800',
    color: Colors.forest,
    fontFamily: 'serif',
    letterSpacing: -0.5,
  },
  tagline: {
    color: Colors.leaf,
    fontSize: 15,
    textAlign: 'center',
  },
  card: {
    backgroundColor: Colors.white,
    padding: 24,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.forest,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.leaf,
    marginBottom: 24,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.gray600,
    marginBottom: 6,
    marginTop: 4,
  },
  roleRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  roleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.cream,
  },
  roleButtonActive: {
    backgroundColor: Colors.forest,
    borderColor: Colors.forest,
  },
  roleButtonText: {
    color: Colors.leaf,
    fontWeight: '600',
    fontSize: 14,
  },
  roleButtonTextActive: {
    color: Colors.white,
  },
  input: {
    backgroundColor: Colors.cream,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
    color: Colors.forest,
    borderWidth: 1.5,
    borderColor: Colors.gray200,
    fontSize: 15,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cream,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: Colors.gray200,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: Colors.forest,
    fontSize: 15,
  },
  eyeIcon: {
    paddingHorizontal: 16,
  },
  button: {
    backgroundColor: Colors.forest,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: Colors.forest,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.3,
  },
  switchButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  switchText: {
    color: Colors.leaf,
    fontSize: 14,
  },
  switchTextBold: {
    color: Colors.forest,
    fontWeight: '700',
  },
});
