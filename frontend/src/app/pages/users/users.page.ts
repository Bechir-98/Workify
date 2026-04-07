import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { User } from '../../models/user.model';
import { MessagesService } from '../../services/api/messages/messages.service';
import { UsersService } from '../../services/api/users/users.service';

@Component({
  selector: 'app-users',
  templateUrl: './users.page.html',
  styleUrls: ['./users.page.scss'],
  standalone: false,
})
export class UsersPage implements OnInit {
  private readonly uploadsBaseUrl = environment.apiUrl.replace(/\/api$/, '');

  loading = true;
  error: string | null = null;
  searchQuery = '';
  roleFilter: 'all' | 'freelancer' | 'client' = 'all';
  chattingWithUserId: string | null = null;
  users: User[] = [];
  currentUserId = localStorage.getItem('userId') || '';

  constructor(
    private usersService: UsersService,
    private messagesService: MessagesService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(event?: CustomEvent): void {
    this.loading = true;
    this.error = null;

    this.usersService.getUsers().subscribe({
      next: (response) => {
        this.users = response.users || [];
        this.loading = false;
        this.completeRefresh(event);
      },
      error: () => {
        this.error = 'Unable to load user profiles right now.';
        this.loading = false;
        this.completeRefresh(event);
      },
    });
  }

  get filteredUsers(): User[] {
    const query = this.searchQuery.trim().toLowerCase();

    return this.users.filter((user) => {
      const fullName = this.getDisplayName(user).toLowerCase();
      const title = (user.profile?.title || '').toLowerCase();
      const bio = (user.profile?.bio || '').toLowerCase();
      const email = (user.email || '').toLowerCase();
      const skills = (user.profile?.skills || []).join(' ').toLowerCase();
      const category = (user.profile?.category || '').toLowerCase();
      const matchesRole = this.roleFilter === 'all' || user.role === this.roleFilter;
      const matchesQuery = !query || [
        fullName,
        title,
        bio,
        email,
        skills,
        category,
      ].some((value) => value.includes(query));

      return matchesRole && matchesQuery;
    });
  }

  getDisplayName(user: User): string {
    const name = `${user.first_name || ''} ${user.last_name || ''}`.trim();
    return name || user.email || 'Unknown user';
  }

  getHeadline(user: User): string {
    return user.profile?.title?.trim() || this.formatRole(user.role);
  }

  getLocation(user: User): string {
    const location = user.profile?.location;

    if (!location) {
      return 'Location not set';
    }

    if (typeof location === 'string') {
      return location;
    }

    return [location.city, location.country].filter(Boolean).join(', ') || 'Location not set';
  }

  getBudgetLabel(user: User): string {
    if (user.role === 'client') {
      const minBudget = user.profile?.min_budget;
      return minBudget ? `Budget from ${this.formatMoney(minBudget)}` : 'Budget not set';
    }

    const hourlyRate = user.profile?.hourly_rate;
    return hourlyRate ? `${this.formatMoney(hourlyRate)}/hr` : 'Rate not set';
  }

  getInitials(user: User): string {
    const source = this.getDisplayName(user).split(' ').filter(Boolean).slice(0, 2);
    return source.map((part) => part[0]?.toUpperCase() || '').join('') || 'U';
  }

  canChatWith(user: User): boolean {
    return !!user.id && !!this.currentUserId && user.id !== this.currentUserId;
  }

  startChat(user: User): void {
    if (!user.id || !this.currentUserId || this.chattingWithUserId) {
      return;
    }

    this.chattingWithUserId = user.id;
    this.error = null;

    this.messagesService.startConversation(this.currentUserId, user.id).subscribe({
      next: (response) => {
        const conversationId = response?.conversation_id;

        if (!conversationId) {
          this.error = 'Unable to open chat right now.';
          this.chattingWithUserId = null;
          return;
        }

        this.chattingWithUserId = null;
        this.router.navigate(['/chat', conversationId], {
          queryParams: {
            recipientId: user.id,
            name: this.getDisplayName(user),
            avatar: this.resolveAssetUrl(user.profile?.avatar || null),
          },
        });
      },
      error: () => {
        this.error = 'Unable to start a conversation right now.';
        this.chattingWithUserId = null;
      },
    });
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

  formatRole(role?: string): string {
    if (!role) {
      return 'Member';
    }

    return role.charAt(0).toUpperCase() + role.slice(1);
  }

  trackByUser(_: number, user: User): string {
    return user.id || user.email;
  }

  private formatMoney(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  }

  private completeRefresh(event?: CustomEvent): void {
    const refresher = event?.target as { complete?: () => void } | null;
    refresher?.complete?.();
  }
}
