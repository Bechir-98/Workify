import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { io, Socket } from 'socket.io-client';

export interface RealtimeMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  text: string;
  attachment_url?: string | null;
  status: 'sent' | 'delivered' | 'read';
  timestamp: string;
  client_message_id?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class MessagesSocketService {
  private socket: Socket | null = null;
  private readonly socketUrl = environment.apiUrl.replace(/\/api$/, '');

  connect(token: string): Socket {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(this.socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    return this.socket;
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }

  joinConversation(conversationId: string): void {
    this.socket?.emit('join_conversation', { conversation_id: conversationId });
  }

  sendMessage(recipientId: string, text: string, clientMessageId: string, attachmentUrl?: string | null): void {
    this.socket?.emit('send_message', {
      recipient_id: recipientId,
      text,
      client_message_id: clientMessageId,
      attachment_url: attachmentUrl || null,
    });
  }

  markRead(conversationId: string): void {
    this.socket?.emit('mark_read', { conversation_id: conversationId });
  }

  onMessage(handler: (message: RealtimeMessage) => void): void {
    this.socket?.on('message:new', handler);
  }

  offMessage(handler: (message: RealtimeMessage) => void): void {
    this.socket?.off('message:new', handler);
  }

  onRead(handler: (payload: { conversation_id: string; reader_id: string }) => void): void {
    this.socket?.on('message:read', handler);
  }

  offRead(handler: (payload: { conversation_id: string; reader_id: string }) => void): void {
    this.socket?.off('message:read', handler);
  }

  onError(handler: (payload: { error?: string }) => void): void {
    this.socket?.on('chat:error', handler);
  }

  offError(handler: (payload: { error?: string }) => void): void {
    this.socket?.off('chat:error', handler);
  }

  onConversationUpdated(
    handler: (payload: {
      conversation_id: string;
      last_message?: string;
      last_message_timestamp?: string;
      participants?: string[];
    }) => void
  ): void {
    this.socket?.on('conversation:updated', handler);
  }

  offConversationUpdated(
    handler: (payload: {
      conversation_id: string;
      last_message?: string;
      last_message_timestamp?: string;
      participants?: string[];
    }) => void
  ): void {
    this.socket?.off('conversation:updated', handler);
  }
}
