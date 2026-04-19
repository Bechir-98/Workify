import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/api/auth/auth.service';
import { AdminVerificationService } from '../../../services/api/admin/admin-verification.service';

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
      label: 'Sales',
      value: '$4.2k',
      delta: '+8% this week',
      icon: 'cart-outline',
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
      subtitle: '12 active service reviews',
      icon: 'briefcase-outline',
      accent: 'indigo',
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
  ) {}

  ngOnInit(): void {
    this.adminVerificationService.getSummary().subscribe({
      next: (summary) => {
        this.pendingCount = summary.pending || 0;
        this.queues = this.queues.map((queue) => queue.title === 'Freelancer Verification'
          ? {
            ...queue,
            subtitle: `${this.pendingCount} profiles awaiting approval`,
          }
          : queue);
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
