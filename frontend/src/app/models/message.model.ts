export interface Message {
  id: string;
  sender_id: string;
  text: string;
  attachment_url?: string | null;
  status: 'sent' | 'delivered' | 'read';
  timestamp: string;
}

export interface OtherUser {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  avatar?: string;
  is_online?: boolean;
}

export interface Conversation {
  id: string;
  type: 'private' | 'group';
  participants: string[];
  other_user?: OtherUser;
  last_message?: string;
  last_message_timestamp?: string;
  unread_count: number;
  created_at: string;
  updated_at: string;
}
