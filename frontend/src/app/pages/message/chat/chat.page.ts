import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { ActionSheetController, IonContent } from '@ionic/angular';
import { Contact } from '../../../models/message-ui.model';
import { Message } from '../../../models/message.model';
import { MessagesService } from '../../../services/api/messages/messages.service';
import { MessagesSocketService, RealtimeMessage } from '../../../services/realtime/messages-socket.service';
import { AuthService } from '../../../services/api/auth/auth.service';
import { environment } from '../../../../environments/environment';
import { buildAvatarUrl, resolveAssetUrl } from '../../../utils/media-url.util';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.page.html',
  styleUrls: ['./chat.page.scss'],
  standalone: false,
})
export class ChatPage implements OnInit, OnDestroy {
  @ViewChild('messageList') messageList!: IonContent;

  newMessage = '';
  pendingAttachmentUrl: string | null = null;
  pendingAttachmentName = '';
  loading = true;
  error: string | null = null;
  messages: Message[] = [];
  conversationId: string | null = null;
  recipientId: string | null = null;
  currentUserId = localStorage.getItem('userId') || '';
  contact: Contact | null = null;
  protected readonly buildAvatarUrl = buildAvatarUrl;

  private scrollTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private readonly token = localStorage.getItem('token') || '';
  private readonly uploadUrl = `${environment.apiUrl.replace(/\/api$/, '')}/api/upload/photo`;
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
      attachment_url: message.attachment_url || null,
      status: message.status,
      timestamp: message.timestamp,
    };

    if (pendingIndex >= 0) {
      this.messages[pendingIndex] = normalizedMessage;
      this.messages = [...this.messages];
    } else if (!this.messages.some((item) => item.id === message.id)) {
      this.messages = [...this.messages, normalizedMessage];
    }

    this.scheduleScrollToBottom();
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
    private authService: AuthService,
    private http: HttpClient,
    private actionSheetController: ActionSheetController,
  ) {}

  ngOnInit() {
    this.conversationId = this.route.snapshot.paramMap.get('id');
    this.recipientId = this.route.snapshot.queryParamMap.get('recipientId');
    const contactName = this.route.snapshot.queryParamMap.get('name');
    const avatarPath = this.route.snapshot.queryParamMap.get('avatar');
    const isOnlineParam = this.route.snapshot.queryParamMap.get('isOnline');

    if (!this.currentUserId) {
      this.loading = false;
      this.error = 'You need to sign in again to open messages.';
      return;
    }

    if (!this.conversationId || !this.recipientId || !contactName) {
      this.loading = false;
      this.error = 'This conversation is missing required details.';
      return;
    }

    this.contact = {
      id: this.recipientId,
      name: contactName,
      avatarUrl: resolveAssetUrl(avatarPath),
      avatarSeed: contactName,
      isOnline: isOnlineParam === null ? undefined : isOnlineParam === 'true',
    };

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
    if (this.scrollTimeoutId) {
      clearTimeout(this.scrollTimeoutId);
      this.scrollTimeoutId = null;
    }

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
        this.scheduleScrollToBottom(0);
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load messages';
        this.loading = false;
      },
    });
  }

  send() {
    const text = this.newMessage.trim();
    if (!this.conversationId || !this.recipientId || !this.currentUserId) {
      return;
    }

    if (!text && !this.pendingAttachmentUrl) {
      return;
    }

    const clientMessageId = `temp-${Date.now()}`;
    const optimisticMessage: Message = {
      id: clientMessageId,
      sender_id: this.currentUserId,
      text,
      attachment_url: this.pendingAttachmentUrl,
      status: 'sent',
      timestamp: new Date().toISOString(),
    };

    this.messages = [...this.messages, optimisticMessage];
    this.newMessage = '';
    const attachmentUrl = this.pendingAttachmentUrl;
    this.pendingAttachmentUrl = null;
    this.pendingAttachmentName = '';
    this.scheduleScrollToBottom();
    this.messagesSocketService.sendMessage(this.recipientId, text, clientMessageId, attachmentUrl);
  }

  onEnter(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  retry() {
    this.loadMessages();
  }

  triggerAttachmentPicker(fileInput: HTMLInputElement) {
    fileInput.click();
  }

  async openChatActions(): Promise<void> {
    const sheet = await this.actionSheetController.create({
      header: this.contactName || 'Conversation',
      buttons: [
        {
          text: 'Report conversation',
          icon: 'flag-outline',
          handler: () => {
            // TODO: wire report API
          },
        },
        {
          text: 'Clear messages',
          icon: 'trash-outline',
          handler: () => {
            // TODO: confirm and clear local view
          },
        },
        {
          text: 'Cancel',
          icon: 'close-outline',
          role: 'cancel',
        },
      ],
    });
    await sheet.present();
  }

  onAttachmentSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    this.http.post<{ url: string }>(
      this.uploadUrl,
      formData,
      { headers: this.authService.getAuthHeaders() }
    ).subscribe({
      next: (response) => {
        this.pendingAttachmentUrl = response.url;
        this.pendingAttachmentName = file.name;
      },
      error: () => {
        this.error = 'Failed to upload attachment.';
      },
    });
  }

  removeAttachment() {
    this.pendingAttachmentUrl = null;
    this.pendingAttachmentName = '';
  }

  get contactName(): string {
    return this.contact?.name || '';
  }

  get isContactOnline(): boolean {
    return !!this.contact?.isOnline;
  }

  get hasContactPresence(): boolean {
    return typeof this.contact?.isOnline === 'boolean';
  }

  private scheduleScrollToBottom(duration = 220) {
    if (this.scrollTimeoutId) {
      clearTimeout(this.scrollTimeoutId);
    }

    this.scrollTimeoutId = setTimeout(async () => {
      this.scrollTimeoutId = null;

      if (!this.messageList) {
        return;
      }

      try {
        await this.messageList.scrollToBottom(duration);
      } catch {}
    }, 30);
  }
}
