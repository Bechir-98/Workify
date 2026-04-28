import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Conversation, Message } from '../../../models/message.model';
import { AuthService } from '../auth/auth.service';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class MessagesService {
  private url = `${environment.apiUrl}/messages`;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) {}

  /**
   * Get all conversations for a user
   */
  getConversations(userId: string, filter: 'all' | 'unread' | 'archived' = 'all'): Observable<{ conversations: Conversation[] }> {
    const headers = this.authService.getAuthHeaders();
    return this.http.get<{ conversations: Conversation[] }>(
      `${this.url}/conversations/${userId}?filter=${encodeURIComponent(filter)}`,
      { headers }
    );
  }

  /**
   * Get all messages in a conversation
   * Messages will be automatically marked as read
   */
  getMessages(conversationId: string, userId: string): Observable<{ messages: Message[] }> {
    const headers = this.authService.getAuthHeaders();
    return this.http.get<{ messages: Message[] }>(
      `${this.url}/conversations/${conversationId}/messages/${userId}`,
      { headers }
    );
  }

  /**
   * Start or get existing conversation between two users
   */
  startConversation(userId1: string, userId2: string): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.get(
      `${this.url}/start/${userId1}/${userId2}`,
      { headers }
    );
  }

  archiveConversation(conversationId: string, userId: string): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.post(
      `${this.url}/conversations/${conversationId}/archive/${userId}`,
      {},
      { headers }
    );
  }

  unarchiveConversation(conversationId: string, userId: string): Observable<any> {
    const headers = this.authService.getAuthHeaders();
    return this.http.post(
      `${this.url}/conversations/${conversationId}/unarchive/${userId}`,
      {},
      { headers }
    );
  }
}
