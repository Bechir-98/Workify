import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { MessagesService } from '../../../services/api/messages/messages.service';

export interface ConversationUI {
  id: string;
  recipientId: string;
  name: string;
  avatarUrl?: string;
  avatarSeed?: string;
  avatarIcon?: string;
  avatarBg?: string;
  lastMessage: string;
  timestamp: string;
  unread: boolean;
  unreadCount?: number;
}

@Component({
  selector: 'app-inbox',
  templateUrl: './inbox.page.html',
  styleUrls: ['./inbox.page.scss'],
  standalone: false
})
export class InboxPage implements OnInit {
  private readonly uploadsBaseUrl = environment.apiUrl.replace(/\/api$/, '');

  searchQuery = '';
  activeFilter: 'all' | 'unread' | 'archived' = 'all';
  loading = true;
  error: string | null = null;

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
        this.conversations = (response.conversations || []).map((conv) => ({
          id: conv.id,
          recipientId: conv.other_user?.id || '',
          name: conv.other_user?.first_name || conv.other_user?.email || 'Unknown',
          avatarUrl: this.resolveAssetUrl(conv.other_user?.avatar || null),
          avatarSeed: conv.other_user?.first_name || conv.other_user?.email || 'User',
          avatarIcon: undefined,
          avatarBg: undefined,
          lastMessage: conv.last_message || 'No messages yet',
          timestamp: this.formatTimestamp(conv.last_message_timestamp || null),
          unread: conv.unread_count > 0,
          unreadCount: conv.unread_count,
        }));
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load conversations:', err);
        this.error = 'Failed to load conversations';
        this.loading = false;
      },
    });
  }

  private formatTimestamp(isoString: string | null): string {
    if (!isoString) return 'Just now';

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

  avatarUrl(seed?: string): string {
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
    this.loadConversations();
  }

  openConversation(conversation: ConversationUI): void {
    this.router.navigate(['/chat', conversation.id], {
      queryParams: {
        recipientId: conversation.recipientId,
        name: conversation.name,
        avatar: conversation.avatarUrl,
      },
    });
  }
}
