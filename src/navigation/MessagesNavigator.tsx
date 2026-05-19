import React, { useState } from 'react';
import { ConversationListScreen } from '../features/chat/ConversationListScreen';
import { ChatScreen } from '../features/chat/ChatScreen';

/**
 * MessagesNavigator
 * Manages the two-level chat UI without React Navigation stack overhead:
 *  - Level 0: ConversationListScreen
 *  - Level 1: ChatScreen (individual thread)
 *
 * This avoids the need to add a nested stack to the bottom tabs.
 */
export function MessagesNavigator() {
  const [activeConversation, setActiveConversation] = useState<{
    id: string;
    name: string;
  } | null>(null);

  if (activeConversation) {
    return (
      <ChatScreen
        conversationId={activeConversation.id}
        otherPartyName={activeConversation.name}
        onBack={() => setActiveConversation(null)}
      />
    );
  }

  return (
    <ConversationListScreen
      onOpenConversation={(id, name) => setActiveConversation({ id, name })}
    />
  );
}
