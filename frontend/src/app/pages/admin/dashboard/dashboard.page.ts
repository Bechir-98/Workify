import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/api/auth/auth.service';
import { AdminVerificationService } from '../../../services/api/admin/admin-verification.service';
import { AdminSummaryService } from '../../../services/api/admin/admin-summary.service';

interface AdminStatCard {
  label: string;
  value: string;
  delta: string;
  icon: string;
  accent: 'blue' | 'indigo';
}

interface VerificationQueue {
  title: string;
  subtitle: string;
  icon: string;
  accent: 'blue' | 'amber' | 'indigo';
  route?: string;
}

interface RecentReport {
  title: string;
  timeAgo: string;
  summary: string;
}

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false,
})
export class AdminDashboardPage implements OnInit {
  stats: AdminStatCard[] = [
    {
      label: 'Users',
      value: '1,284',
      delta: '+12% this week',
      icon: 'people-outline',
      accent: 'blue',
    },
    {
      label: 'Gigs',
      value: '0',
      delta: 'Live published services',
      icon: 'briefcase-outline',
      accent: 'indigo',
    },
    {
      label: 'Products',
      value: '0',
      delta: 'Awaiting moderation',
      icon: 'cube-outline',
      accent: 'indigo',
    },
  ];

  queues: VerificationQueue[] = [
    {
      title: 'Freelancer Verification',
      subtitle: 'Loading pending accounts...',
      icon: 'person-add-outline',
      accent: 'blue',
      route: '/admin/freelancer-verifications',
    },
    {
      title: 'Digital Product Review',
      subtitle: '6 products pending check',
      icon: 'cube-outline',
      accent: 'amber',
      route: '/admin/products-review',
    },
    {
      title: 'Gig Approvals',
      subtitle: 'Loading gig moderation queue...',
      icon: 'briefcase-outline',
      accent: 'indigo',
      route: '/admin/gigs-review',
    },
  ];

  readonly recentReport: RecentReport = {
    title: 'Inappropriate Gig Content',
    timeAgo: '10m ago',
    summary: 'Reported by Sarah J. for violating Section 4.2',
  };

  pendingCount = 0;

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly adminVerificationService: AdminVerificationService,
    private readonly adminSummaryService: AdminSummaryService,
  ) {}

  ngOnInit(): void {
    this.adminSummaryService.getSummary().subscribe({
      next: (summary) => {
        this.stats = [
          {
            label: 'Users',
            value: summary.users.total.toString(),
            delta: `${summary.users.pending} pending`,
            icon: 'people-outline',
            accent: 'blue',
          },
          {
            label: 'Gigs',
            value: summary.gigs.active.toString(),
            delta: `${summary.gigs.deleted} removed`,
            icon: 'briefcase-outline',
            accent: 'indigo',
          },
          {
            label: 'Products',
            value: summary.products.pending.toString(),
            delta: 'Awaiting moderation',
            icon: 'cube-outline',
            accent: 'indigo',
          },
          {
            label: 'Verifications',
            value: summary.verifications.pending.toString(),
            delta: 'Freelancers in review',
            icon: 'shield-checkmark-outline',
            accent: 'blue',
          },
        ];

        this.queues = this.queues.map((queue) => {
          if (queue.title === 'Freelancer Verification') {
            return {
              ...queue,
              subtitle: `${summary.verifications.pending} profiles awaiting approval`,
            };
          }

          if (queue.title === 'Digital Product Review') {
            return {
              ...queue,
              subtitle: `${summary.products.pending} products pending check`,
            };
          }

          if (queue.title === 'Gig Approvals') {
            return {
              ...queue,
              subtitle: `${summary.gigs.active} active gigs in the marketplace`,
            };
          }

          return queue;
        });
      },
      error: (error) => {
        console.error('Failed to load admin summary:', error);
      },
    });

    this.adminVerificationService.getSummary().subscribe({
      next: (summary) => {
        this.pendingCount = summary.pending || 0;
      },
      error: (error) => {
        console.error('Failed to load admin verification summary:', error);
      },
    });
  }

  openQueue(queue: VerificationQueue): void {
    if (!queue.route) {
      return;
    }

    this.router.navigateByUrl(queue.route);
  }

  goToProductsReview(): void {
    this.router.navigateByUrl('/admin/products-review');
  }

  goHome(): void {
    this.router.navigateByUrl('/home');
  }

  logout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/login');
  }
}
