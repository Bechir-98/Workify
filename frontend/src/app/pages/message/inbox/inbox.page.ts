import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ConversationUI } from '../../../models/message-ui.model';
import { MessagesService } from '../../../services/api/messages/messages.service';
import { buildAvatarUrl, resolveAssetUrl } from '../../../utils/media-url.util';

@Component({
  selector: 'app-inbox',
  templateUrl: './inbox.page.html',
  styleUrls: ['./inbox.page.scss'],
  standalone: false
})
export class InboxPage implements OnInit {
  searchQuery = '';
  activeFilter: 'all' | 'unread' | 'archived' = 'all';
  loading = true;
  error: string | null = null;
  protected readonly buildAvatarUrl = buildAvatarUrl;

  filters: { label: string; value: 'all' | 'unread' | 'archived' }[] = [
    { label: 'All', value: 'all' },
    { label: 'Unread', value: 'unread' },
    { label: 'Archived', value: 'archived' },
  ];

  conversations: ConversationUI[] = [];

  constructor(
    private messagesService: MessagesService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.loadConversations();
  }

  loadConversations() {
    this.loading = true;
    this.error = null;

    const userId = localStorage.getItem('userId');
    if (!userId) {
      this.error = 'Missing authenticated user. Please log in again.';
      this.loading = false;
      return;
    }

    this.messagesService.getConversations(userId).subscribe({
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
  }

  retry() {
    this.loadConversations();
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
}
