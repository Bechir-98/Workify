import { Component, OnInit } from '@angular/core';
import { MessagesService } from '../../../services/api/messages/messages.service';

// UI Model - Extended with display properties
export interface ConversationUI {
  id: string;
  name: string;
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
  standalone:false
})
export class InboxPage implements OnInit {
  searchQuery = '';
  activeFilter: 'all' | 'unread' | 'archived' = 'all';
  loading = true;
  error: string | null = null;

  filters: { label: string; value: 'all' | 'unread' | 'archived' }[] = [
    { label: 'All', value: 'all' },
    { label: 'Unread', value: 'unread' },
    { label: 'Archived', value: 'archived' },
  ];

  conversations: ConversationUI[] = [
    {
      id: '1',
      name: 'Alex Morgan',
      avatarSeed: 'Alex',
      lastMessage: 'Just sent the first draft of the logo project...',
      timestamp: '2m ago',
      unread: true,
    },
    {
      id: '2',
      name: 'Sarah Chen',
      avatarSeed: 'Sarah',
      lastMessage: 'The source code works perfectly! Thanks Sarah.',
      timestamp: '1h ago',
      unread: false,
    },
    {
      id: '3',
      name: 'FreelanceHub Admin',
      avatarIcon: 'shield-checkmark-outline',
      avatarBg: 'icon-blue',
      lastMessage: "Your service 'Logo Design' has been approved.",
      timestamp: '3h ago',
      unread: false,
    },
    {
      id: '4',
      name: 'Mark Wilson',
      avatarSeed: 'Wilson',
      lastMessage: 'Can we jump on a quick call to discuss the...',
      timestamp: 'Yesterday',
      unread: false,
    },
    {
      id: '5',
      name: 'Digital Store',
      avatarIcon: 'bag-handle-outline',
      avatarBg: 'icon-amber',
      lastMessage: 'New purchase: Python AI Starter Kit v2.1',
      timestamp: '2 days ago',
      unread: false,
    },
  ];

  constructor(private messagesService: MessagesService) {}

  ngOnInit() {
    this.loadConversations();
  }

  loadConversations() {
    this.loading = true;
    this.error = null;

    // TODO: Get userId from auth service/local storage
    const userId = localStorage.getItem('userId') || 'mock-user-id';

    this.messagesService.getConversations(userId).subscribe({
      next: (response) => {
        console.log('✅ Conversations loaded:', response);
        
        // Transform API response to UI format
        if (response.conversations && response.conversations.length > 0) {
          this.conversations = response.conversations.map((conv: any) => ({
            id: conv.id,
            name: conv.other_user?.first_name || conv.other_user?.email || 'Unknown',
            avatarSeed: conv.other_user?.first_name || 'User',
            avatarIcon: undefined,
            avatarBg: undefined,
            lastMessage: conv.last_message || 'No messages yet',
            timestamp: this.formatTimestamp(conv.last_message_timestamp),
            unread: conv.unread_count > 0,
            unreadCount: conv.unread_count,
          }));
        }
        
        this.loading = false;
      },
      error: (err) => {
        console.error('❌ Failed to load conversations:', err);
        this.error = 'Failed to load conversations';
        this.loading = false;
        // Keep mock data visible if API fails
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

  avatarUrl(seed: string): string {
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`;
  }

  retry() {
    this.loadConversations();
  }
}
