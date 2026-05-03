import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/api/auth/auth.service';
import { AdminVerificationService } from '../../../services/api/admin/admin-verification.service';
import { AdminSummaryService } from '../../../services/api/admin/admin-summary.service';
import { AdminReportsService } from '../../../services/api/admin/admin-reports.service';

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
    {
      title: 'Withdrawal Requests',
      subtitle: 'Review payout requests from freelancers',
      icon: 'wallet-outline',
      accent: 'amber',
      route: '/admin/withdrawals',
    },
    {
      title: 'Categories & Tags',
      subtitle: 'Manage shared marketplace taxonomy',
      icon: 'pricetags-outline',
      accent: 'indigo',
      route: '/admin/reference-data',
    },
  ];

  recentReport: RecentReport | null = null;

  pendingCount = 0;

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly adminVerificationService: AdminVerificationService,
    private readonly adminSummaryService: AdminSummaryService,
    private readonly adminReportsService: AdminReportsService,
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
            value: summary.gigs.pending.toString(),
            delta: `${summary.gigs.active} active`,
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
              subtitle: `${summary.gigs.pending} gigs pending review`,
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

    this.adminReportsService.list('open', 1).subscribe({
      next: (response) => {
        const report = (response.reports || [])[0];
        if (!report) {
          this.recentReport = null;
          return;
        }

        const created = report.created_at ? new Date(report.created_at) : null;
        this.recentReport = {
          title: report.reason || 'Report',
          timeAgo: created ? created.toLocaleString() : 'Unknown time',
          summary: report.details || `${report.target_type} ${report.target_id}`,
        };
      },
      error: (error) => {
        console.error('Failed to load admin reports:', error);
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

  goToReports(): void {
    this.router.navigateByUrl('/admin/reports');
  }

  goToUsers(): void {
    this.router.navigateByUrl('/admin/users-manage');
  }

  goHome(): void {
    // Stay in the admin workspace (this footer item is the "Stats" tab).
    this.router.navigateByUrl('/admin');
  }

  logout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/login');
  }
}
