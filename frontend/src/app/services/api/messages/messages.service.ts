import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Message {
  id: string;
  sender_id: string;
  text: string;
  status: 'sent' | 'delivered' | 'read';
  timestamp: string;
}

export interface OtherUser {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  avatar?: string;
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

@Injectable({
  providedIn: 'root',
})
export class MessagesService {
  private url = 'http://127.0.0.1:5000/api/messages';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): Record<string, string> {
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  /**
   * Send a message from one user to another
   */
  sendMessage(recipientId: string, text: string): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.post(
      `${this.url}/send`,
      {
        recipient_id: recipientId,
        text,
      },
      { headers }
    );
  }

  /**
   * Get all conversations for a user
   */
  getConversations(userId: string): Observable<{ conversations: Conversation[] }> {
    const headers = this.getAuthHeaders();
    return this.http.get<{ conversations: Conversation[] }>(
      `${this.url}/conversations/${userId}`,
      { headers }
    );
  }

  /**
   * Get all messages in a conversation
   * Messages will be automatically marked as read
   */
  getMessages(conversationId: string, userId: string): Observable<{ messages: Message[] }> {
    const headers = this.getAuthHeaders();
    return this.http.get<{ messages: Message[] }>(
      `${this.url}/conversations/${conversationId}/messages/${userId}`,
      { headers }
    );
  }

  /**
   * Start or get existing conversation between two users
   */
  startConversation(userId1: string, userId2: string): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.get(
      `${this.url}/start/${userId1}/${userId2}`,
      { headers }
    );
  }
}
