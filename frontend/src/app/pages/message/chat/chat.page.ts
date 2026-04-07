import { AfterViewChecked, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { environment } from '../../../../environments/environment';
import { Message, MessagesService } from '../../../services/api/messages/messages.service';
import { MessagesSocketService, RealtimeMessage } from '../../../services/realtime/messages-socket.service';

export interface Contact {
  id: string;
  name: string;
  avatarUrl?: string;
  avatarSeed?: string;
  avatarIcon?: string;
  avatarBg?: string;
  role: string;
  isOnline: boolean;
}

@Component({
  selector: 'app-chat',
  templateUrl: './chat.page.html',
  styleUrls: ['./chat.page.scss'],
  standalone: false,
})
export class ChatPage implements OnInit, AfterViewChecked {
  private readonly uploadsBaseUrl = environment.apiUrl.replace(/\/api$/, '');
  @ViewChild('messageList') messageList!: IonContent;
  @ViewChild('messagesEnd') messagesEnd!: ElementRef<HTMLDivElement>;

  newMessage = '';
  loading = true;
  error: string | null = null;
  messages: Message[] = [];
  conversationId: string | null = null;
  recipientId: string | null = null;
  currentUserId = localStorage.getItem('userId') || '';
  contact: Contact = {
    id: '',
    name: 'Conversation',
    avatarSeed: 'Conversation',
    role: 'Freelancer',
    isOnline: false,
  };

  private shouldScroll = false;
  private readonly token = localStorage.getItem('token') || '';
  private readonly onRealtimeMessage = (message: RealtimeMessage) => {
    if (message.conversation_id !== this.conversationId) {
      return;
    }

    const pendingIndex = this.messages.findIndex(
      (item) => item.id === message.client_message_id && item.sender_id === message.sender_id
    );

    const normalizedMessage: Message = {
      id: message.id,
      sender_id: message.sender_id,
      text: message.text,
      status: message.status,
      timestamp: message.timestamp,
    };

    if (pendingIndex >= 0) {
      this.messages[pendingIndex] = normalizedMessage;
      this.messages = [...this.messages];
    } else if (!this.messages.some((item) => item.id === message.id)) {
      this.messages = [...this.messages, normalizedMessage];
    }

    this.shouldScroll = true;
    this.error = null;
  };

  private readonly onReadReceipt = (payload: { conversation_id: string; reader_id: string }) => {
    if (payload.conversation_id !== this.conversationId || payload.reader_id === this.currentUserId) {
      return;
    }

    this.messages = this.messages.map((message) =>
      message.sender_id === this.currentUserId ? { ...message, status: 'read' } : message
    );
  };

  private readonly onSocketError = (payload: { error?: string }) => {
    this.error = payload.error || 'Realtime messaging failed';
  };

  constructor(
    private route: ActivatedRoute,
    private messagesService: MessagesService,
    private messagesSocketService: MessagesSocketService,
  ) {}

  ngOnInit() {
    this.conversationId = this.route.snapshot.paramMap.get('id');
    this.recipientId = this.route.snapshot.queryParamMap.get('recipientId');

    const contactName = this.route.snapshot.queryParamMap.get('name') || 'Conversation';
    this.contact = {
      id: this.recipientId || '',
      name: contactName,
      avatarUrl: this.resolveAssetUrl(this.route.snapshot.queryParamMap.get('avatar')),
      avatarSeed: contactName,
      role: 'Freelancer',
      isOnline: false,
    };

    if (!this.currentUserId) {
      this.loading = false;
      this.error = 'You need to sign in again to open messages.';
      return;
    }

    if (!this.conversationId || !this.recipientId) {
      this.loading = false;
      this.error = 'This conversation is missing required details.';
      return;
    }

    if (this.token) {
      this.messagesSocketService.connect(this.token);
      this.messagesSocketService.onMessage(this.onRealtimeMessage);
      this.messagesSocketService.onRead(this.onReadReceipt);
      this.messagesSocketService.onError(this.onSocketError);
      this.messagesSocketService.joinConversation(this.conversationId);
    }

    this.loadMessages();
  }

  ngOnDestroy() {
    this.messagesSocketService.offMessage(this.onRealtimeMessage);
    this.messagesSocketService.offRead(this.onReadReceipt);
    this.messagesSocketService.offError(this.onSocketError);
    this.messagesSocketService.disconnect();
  }

  loadMessages() {
    if (!this.conversationId || !this.currentUserId) {
      this.error = 'Invalid conversation';
      this.loading = false;
      return;
    }

    this.loading = true;
    this.error = null;

    this.messagesService.getMessages(this.conversationId, this.currentUserId).subscribe({
      next: (response) => {
        this.messages = response.messages || [];
        if (this.conversationId && this.token) {
          this.messagesSocketService.markRead(this.conversationId);
        }
        this.shouldScroll = true;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load messages';
        this.loading = false;
      },
    });
  }

  ngAfterViewChecked() {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  send() {
    const text = this.newMessage.trim();
    if (!text || !this.conversationId || !this.recipientId || !this.currentUserId) {
      return;
    }

    const clientMessageId = `temp-${Date.now()}`;
    const optimisticMessage: Message = {
      id: clientMessageId,
      sender_id: this.currentUserId,
      text,
      status: 'sent',
      timestamp: new Date().toISOString(),
    };

    this.messages = [...this.messages, optimisticMessage];
    this.newMessage = '';
    this.shouldScroll = true;
    this.messagesSocketService.sendMessage(this.recipientId, text, clientMessageId);
  }

  onEnter(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  avatarUrl(seed?: string) {
    if (!seed) {
      return '';
    }

    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`;
  }

  resolveAssetUrl(path?: string | null): string {
    if (!path) {
      return '';
    }

    if (/^https?:\/\//i.test(path)) {
      return path;
    }

    if (path.startsWith('/')) {
      return `${this.uploadsBaseUrl}${path}`;
    }

    return `${this.uploadsBaseUrl}/${path}`;
  }

  retry() {
    this.loadMessages();
  }

  private scrollToBottom() {
    try {
      requestAnimationFrame(() => {
        this.messagesEnd?.nativeElement.scrollIntoView({
          behavior: 'smooth',
          block: 'end',
        });
      });
    } catch {}
  }
}
