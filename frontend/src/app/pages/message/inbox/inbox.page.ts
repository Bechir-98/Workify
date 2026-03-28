import { Component, OnInit } from '@angular/core';

export interface Conversation {
  id: string;
  name: string;
  avatarSeed?: string;
  avatarIcon?: string;
  avatarBg?: string;
  lastMessage: string;
  timestamp: string;
  unread: boolean;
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

  filters: { label: string; value: 'all' | 'unread' | 'archived' }[] = [
    { label: 'All', value: 'all' },
    { label: 'Unread', value: 'unread' },
    { label: 'Archived', value: 'archived' },
  ];

  conversations: Conversation[] = [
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

  constructor() {}

  ngOnInit() {}

  get filteredConversations(): Conversation[] {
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
}
