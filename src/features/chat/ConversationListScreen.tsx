import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../services/supabase';
import { useAuthStore } from '../../store';
import { Colors } from '../../styles/theme';
import { MessageCircle, ChevronRight } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

interface Conversation {
  id: string;
  participant_1: string;
  participant_2: string;
  last_message: string | null;
  last_message_at: string | null;
  otherPartyName?: string;
  unread?: number;
}

interface ConversationListScreenProps {
  onOpenConversation: (conversationId: string, otherPartyName: string) => void;
}

export function ConversationListScreen({ onOpenConversation }: ConversationListScreenProps) {
  const { profile } = useAuthStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchConversations = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .or(`participant_1.eq.${profile.id},participant_2.eq.${profile.id}`)
      .order('last_message_at', { ascending: false });

    if (error) {
      console.error('Fetch conversations error:', error);
      setLoading(false);
      return;
    }

    if (!data) {
      setLoading(false);
      return;
    }

    // Fetch names for other participants
    const enriched = await Promise.all(
      (data as Conversation[]).map(async (conv) => {
        const otherId =
          conv.participant_1 === profile.id ? conv.participant_2 : conv.participant_1;
        const { data: other } = await supabase
          .from('profiles')
          .select('full_name, org_name')
          .eq('id', otherId)
          .single();
        return {
          ...conv,
          otherPartyName: other?.org_name || other?.full_name || 'Unknown',
        };
      })
    );

    setConversations(enriched);
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const formatTime = (iso: string | null) => {
    if (!iso) return '';
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffH = diffMs / (1000 * 60 * 60);
    if (diffH < 1) return `${Math.round(diffMs / 60000)}m ago`;
    if (diffH < 24) return `${Math.round(diffH)}h ago`;
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  };

  const renderConversation = ({ item, index }: { item: Conversation; index: number }) => {
    const initials = (item.otherPartyName || 'U')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    return (
      <Animated.View entering={FadeInDown.delay(index * 60).duration(350)}>
        <TouchableOpacity
          style={styles.conversationItem}
          activeOpacity={0.7}
          onPress={() => onOpenConversation(item.id, item.otherPartyName || 'Chat')}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.convContent}>
            <View style={styles.convHeader}>
              <Text style={styles.convName} numberOfLines={1}>{item.otherPartyName}</Text>
              <Text style={styles.convTime}>{formatTime(item.last_message_at)}</Text>
            </View>
            <Text style={styles.convLastMsg} numberOfLines={1}>
              {item.last_message || 'No messages yet'}
            </Text>
          </View>
          <ChevronRight color={Colors.gray300} size={18} />
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
        <Text style={styles.headerSubtitle}>
          {conversations.length} conversation{conversations.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {loading && conversations.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator color={Colors.forest} />
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id}
          renderItem={renderConversation}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={fetchConversations}
              tintColor={Colors.forest}
              colors={[Colors.forest]}
            />
          }
          contentContainerStyle={conversations.length === 0 ? styles.emptyContainer : styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyInner}>
              <MessageCircle color={Colors.leafLight} size={56} strokeWidth={1.5} />
              <Text style={styles.emptyTitle}>No conversations yet</Text>
              <Text style={styles.emptyText}>
                {profile?.role === 'ngo'
                  ? 'Request a pickup from a listing to start a conversation.'
                  : 'Conversations will appear here when NGOs reach out.'}
              </Text>
            </View>
          }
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
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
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
  listContent: {
    paddingBottom: 20,
  },
  conversationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
    gap: 14,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 18,
  },
  convContent: {
    flex: 1,
  },
  convHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  convName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.forest,
    flex: 1,
    marginRight: 8,
  },
  convTime: {
    fontSize: 12,
    color: Colors.gray400,
  },
  convLastMsg: {
    fontSize: 13,
    color: Colors.gray500,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  emptyInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    marginTop: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.forest,
    marginTop: 20,
    marginBottom: 8,
  },
  emptyText: {
    color: Colors.leaf,
    textAlign: 'center',
    lineHeight: 22,
    fontSize: 14,
  },
});
