export interface Contact {
  id: string;
  name: string;
  avatarUrl?: string;
  avatarSeed?: string;
  role?: string;
  isOnline?: boolean;
}

export interface ConversationUI {
  id: string;
  recipientId: string;
  name: string;
  avatarUrl?: string;
  avatarSeed?: string;
  isOnline?: boolean;
  lastMessage: string;
  timestamp: string;
  unread: boolean;
  unreadCount?: number;
  archived?: boolean;
}
