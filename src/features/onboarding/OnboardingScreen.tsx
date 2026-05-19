import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../../styles/theme';
import { 
  ChevronRight, 
  Leaf, 
  Building2, 
  Heart, 
  Zap, 
  ShieldCheck, 
  ArrowRight,
  Utensils,
  MapPin,
  Clock
} from 'lucide-react-native';
import Animated, { 
  FadeInDown, 
  FadeInRight, 
  useAnimatedStyle,
  useSharedValue,
  withSpring
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

type Role = 'donor' | 'ngo';

interface OnboardingStep {
  title: string;
  description: string;
  icon: any;
  options?: string[];
}

const DONOR_STEPS: OnboardingStep[] = [
  {
    title: "What's your food source?",
    description: "Knowing your source helps us match you with the right partners.",
    icon: Utensils,
    options: ["Restaurant / Cafe", "Household", "Grocery Store", "Event Planner", "Other"]
  },
  {
    title: "Estimated Donation Frequency?",
    description: "This helps NGOs plan their logistics better.",
    icon: Clock,
    options: ["Daily", "Weekly", "Occasional", "One-time"]
  },
  {
    title: "Where are you located?",
    description: "We use this to show you nearby NGOs in need.",
    icon: MapPin,
    options: ["Lagos Mainland", "Lagos Island", "Ikeja Area", "Surulere", "Outside Lagos"]
  }
];

const NGO_STEPS: OnboardingStep[] = [
  {
    title: "Who do you support?",
    description: "Help us understand your community's needs.",
    icon: Heart,
    options: ["Children's Homes", "Elderly Care", "Homeless Shelters", "Low Income Families", "Displaced Persons"]
  },
  {
    title: "Pickup Capacity?",
    description: "What's your typical rescue volume per week?",
    icon: Zap,
    options: ["< 20kg", "20 - 100kg", "100kg - 500kg", "500kg+"]
  },
  {
    title: "Storage Facilities?",
    description: "Some food requires specific storage conditions.",
    icon: ShieldCheck,
    options: ["Refrigeration", "Cold Room", "Dry Storage Only", "Immediate Distribution"]
  }
];

export function OnboardingScreen() {
  const navigation = useNavigation<any>();
  const [step, setStep] = useState(0); 
  const [role, setRole] = useState<Role | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  
  const progress = useSharedValue(0.25);
  const steps = role === 'donor' ? DONOR_STEPS : NGO_STEPS;

  const handleRoleSelect = (selectedRole: Role) => {
    setRole(selectedRole);
    setStep(1);
    progress.value = withSpring(0.5);
  };

  const handleOptionSelect = (option: string) => {
    const newAnswers = [...answers, option];
    setAnswers(newAnswers);
    
    if (step < 3) {
      setStep(step + 1);
      progress.value = withSpring((step + 2) * 0.25);
    } else {
      navigation.navigate('Login', { role, mode: 'signup' });
    }
  };

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  if (step === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <View style={styles.topRow}>
            <Leaf color={Colors.forest} size={32} strokeWidth={2.5} />
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.skipText}>Sign In</Text>
            </TouchableOpacity>
          </View>

          <Animated.View entering={FadeInDown.delay(200).duration(800)} style={styles.header}>
            <Text style={styles.title}>Welcome to SmartPulse</Text>
            <Text style={styles.subtitle}>Let's start by defining your role in our community.</Text>
          </Animated.View>

          <View style={styles.roleContainer}>
            <Animated.View entering={FadeInRight.delay(400)}>
              <TouchableOpacity 
                style={styles.roleCard}
                onPress={() => handleRoleSelect('donor')}
                activeOpacity={0.9}
              >
                <View style={[styles.roleIcon, { backgroundColor: Colors.statusAvailable }]}>
                  <Leaf color={Colors.statusAvailableText} size={32} />
                </View>
                <View style={styles.roleText}>
                  <Text style={styles.roleTitle}>I want to Donate Food</Text>
                  <Text style={styles.roleDesc}>Restaurants, grocery stores, and individuals reducing waste.</Text>
                </View>
                <ChevronRight color={Colors.gray300} size={24} />
              </TouchableOpacity>
            </Animated.View>

            <Animated.View entering={FadeInRight.delay(600)}>
              <TouchableOpacity 
                style={styles.roleCard}
                onPress={() => handleRoleSelect('ngo')}
                activeOpacity={0.9}
              >
                <View style={[styles.roleIcon, { backgroundColor: Colors.statusScheduled }]}>
                  <Building2 color={Colors.statusScheduledText} size={32} />
                </View>
                <View style={styles.roleText}>
                  <Text style={styles.roleTitle}>I am an NGO Partner</Text>
                  <Text style={styles.roleDesc}>Charities and organizations feeding those in need.</Text>
                </View>
                <ChevronRight color={Colors.gray300} size={24} />
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const currentStep = steps[step - 1];
  const Icon = currentStep.icon;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.progressBarBg}>
        <Animated.View style={[styles.progressBarFill, progressStyle]} />
      </View>

      <View style={styles.content}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => {
            if (step === 1) {
              setStep(0);
              setRole(null);
              progress.value = withSpring(0.25);
            } else {
              setStep(step - 1);
              setAnswers(answers.slice(0, -1));
              progress.value = withSpring(step * 0.25);
            }
          }}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Animated.View key={`step-${step}`} entering={FadeInRight.duration(400)} style={styles.questionContainer}>
          <View style={styles.iconCircle}>
            <Icon color={Colors.forest} size={32} />
          </View>
          <Text style={styles.stepTitle}>{currentStep.title}</Text>
          <Text style={styles.stepDesc}>{currentStep.description}</Text>

          <View style={styles.optionsContainer}>
            {currentStep.options?.map((option, index) => (
              <Animated.View 
                key={option} 
                entering={FadeInDown.delay(index * 100)}
              >
                <TouchableOpacity 
                  style={styles.optionButton}
                  onPress={() => handleOptionSelect(option)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.optionText}>{option}</Text>
                  <ArrowRight color={Colors.leaf} size={18} />
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.cream,
  },
  content: {
    flex: 1,
    padding: 24,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
  },
  skipText: {
    color: Colors.forest,
    fontWeight: '700',
    fontSize: 15,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.forest,
    fontFamily: 'serif',
    marginTop: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: Colors.leaf,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  roleContainer: {
    gap: 16,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  roleIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  roleText: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.forest,
    marginBottom: 4,
  },
  roleDesc: {
    fontSize: 13,
    color: Colors.gray500,
    lineHeight: 18,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: Colors.gray100,
    width: '100%',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.forest,
  },
  backButton: {
    marginBottom: 32,
  },
  backText: {
    color: Colors.leaf,
    fontWeight: '600',
    fontSize: 16,
  },
  questionContainer: {
    flex: 1,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stepTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.forest,
    fontFamily: 'serif',
    marginBottom: 12,
  },
  stepDesc: {
    fontSize: 16,
    color: Colors.leaf,
    lineHeight: 24,
    marginBottom: 40,
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.forest,
  },
});
