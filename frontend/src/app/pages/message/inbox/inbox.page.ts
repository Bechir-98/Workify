import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ConversationUI } from '../../../models/message-ui.model';
import { MessagesService } from '../../../services/api/messages/messages.service';
import { MessagesSocketService } from '../../../services/realtime/messages-socket.service';
import { buildAvatarUrl, resolveAssetUrl } from '../../../utils/media-url.util';

@Component({
  selector: 'app-inbox',
  templateUrl: './inbox.page.html',
  styleUrls: ['./inbox.page.scss'],
  standalone: false
})
export class InboxPage implements OnInit, OnDestroy {
  searchQuery = '';
  activeFilter: 'all' | 'unread' | 'archived' = 'all';
  loading = true;
  error: string | null = null;
  protected readonly buildAvatarUrl = buildAvatarUrl;
  private readonly currentUserId = localStorage.getItem('userId') || '';
  private readonly token = localStorage.getItem('token') || '';
  private readonly onConversationUpdated = () => {
    this.loadConversations(false);
  };
  private readonly onNewMessage = () => {
    this.loadConversations(false);
  };
  private readonly onMessageRead = () => {
    this.loadConversations(false);
  };

  filters: { label: string; value: 'all' | 'unread' | 'archived' }[] = [
    { label: 'All', value: 'all' },
    { label: 'Unread', value: 'unread' },
    { label: 'Archived', value: 'archived' },
  ];

  conversations: ConversationUI[] = [];

  constructor(
    private messagesService: MessagesService,
    private router: Router,
    private messagesSocketService: MessagesSocketService,
    private toastController: ToastController,
  ) {}

  ngOnInit() {
    if (this.token) {
      this.messagesSocketService.connect(this.token);
      this.messagesSocketService.onConversationUpdated(this.onConversationUpdated);
      this.messagesSocketService.onMessage(this.onNewMessage);
      this.messagesSocketService.onRead(this.onMessageRead);
    }
    this.loadConversations();
  }

  ngOnDestroy() {
    this.messagesSocketService.offConversationUpdated(this.onConversationUpdated);
    this.messagesSocketService.offMessage(this.onNewMessage);
    this.messagesSocketService.offRead(this.onMessageRead);
  }

  loadConversations(preserveFilter = true) {
    this.loading = true;
    this.error = null;

    if (!this.currentUserId) {
      this.error = 'Missing authenticated user. Please log in again.';
      this.loading = false;
      return;
    }

    const filter = preserveFilter ? this.activeFilter : this.activeFilter;

    this.messagesService.getConversations(this.currentUserId, filter).subscribe({
      next: (response) => {
        this.conversations = (response.conversations || [])
          .map((conv) => this.mapConversation(conv))
          .filter((conversation): conversation is ConversationUI => conversation !== null);
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load conversations:', err);
        this.error = 'Failed to load conversations';
        this.loading = false;
      },
    });
  }

  private mapConversation(conv: {
    id: string;
    other_user?: { id?: string; first_name?: string; email?: string; avatar?: string; is_online?: boolean };
    last_message?: string;
    last_message_timestamp?: string;
    unread_count: number;
    archived?: boolean;
  }): ConversationUI | null {
    const recipientId = conv.other_user?.id;
    const name = conv.other_user?.first_name || conv.other_user?.email;

    if (!recipientId || !name) {
      return null;
    }

    return {
      id: conv.id,
      recipientId,
      name,
      avatarUrl: resolveAssetUrl(conv.other_user?.avatar || null),
      avatarSeed: name,
      isOnline: conv.other_user?.is_online,
      lastMessage: conv.last_message || '',
      timestamp: this.formatTimestamp(conv.last_message_timestamp || null),
      unread: conv.unread_count > 0,
      unreadCount: conv.unread_count,
      archived: !!conv.archived,
    };
  }

  private formatTimestamp(isoString: string | null): string {
    if (!isoString) {
      return '';
    }

    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 2) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
  }

  get filteredConversations(): ConversationUI[] {
    let list = this.conversations;
    if (this.activeFilter === 'unread') {
      list = list.filter((c) => c.unread);
    }
    if (this.activeFilter === 'archived') {
      list = list.filter((c) => c.archived);
    }
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.lastMessage.toLowerCase().includes(q)
      );
    }
    return list;
  }

  setFilter(value: 'all' | 'unread' | 'archived') {
    this.activeFilter = value;
    this.loadConversations();
  }

  retry() {
    this.loadConversations();
  }

  toggleArchive(event: Event, conversation: ConversationUI): void {
    event.stopPropagation();

    const action$ = conversation.archived
      ? this.messagesService.unarchiveConversation(conversation.id, this.currentUserId)
      : this.messagesService.archiveConversation(conversation.id, this.currentUserId);

    action$.subscribe({
      next: async () => {
        await this.presentToast(conversation.archived ? 'Conversation unarchived' : 'Conversation archived', 'success');
        this.loadConversations(false);
      },
      error: async () => {
        await this.presentToast('Unable to update conversation state.', 'danger');
      },
    });
  }

  openConversation(conversation: ConversationUI): void {
    this.router.navigate(['/chat', conversation.id], {
      queryParams: {
        recipientId: conversation.recipientId,
        name: conversation.name,
        avatar: conversation.avatarUrl,
        isOnline: conversation.isOnline,
      },
    });
  }

  async presentToast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastController.create({
      message,
      duration: 1800,
      position: 'bottom',
      color,
    });
    await toast.present();
  }

  onHelp(): void {
    window.open('mailto:help@workify.local?subject=' + encodeURIComponent('Workify support'), '_self');
  }
}
