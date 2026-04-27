import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../../services/api/auth/auth.service';

interface HireItem {
  freelancer: string;
  project: string;
  avatar: string;
  status: 'Active' | 'On Hold' | 'Completed';
  statusTone: 'green' | 'amber' | 'slate';
  statusIcon: string;
  rate: string;
  spent: string;
  milestone: string;
  progress: number;
}

type HireTab = 'active' | 'past';

@Component({
  selector: 'app-client-hires',
  templateUrl: './client-hires.page.html',
  styleUrls: ['./client-hires.page.scss'],
  standalone: false,
})
export class ClientHiresPage {
  activeTab: HireTab = 'active';

  readonly activeHires: HireItem[] = [
    {
      freelancer: 'Alex Johnson',
      project: 'SaaS Dashboard Development',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&h=150&auto=format&fit=crop',
      status: 'Active',
      statusTone: 'green',
      statusIcon: 'checkmark-outline',
      rate: '$75/hr',
      spent: '$1,240.00',
      milestone: 'Milestone 3 of 4',
      progress: 75,
    },
    {
      freelancer: 'Maria Garcia',
      project: 'Brand Identity & Guidelines',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&h=150&auto=format&fit=crop',
      status: 'On Hold',
      statusTone: 'amber',
      statusIcon: 'pause-outline',
      rate: '$50/hr',
      spent: '$450.00',
      milestone: 'Milestone 1 of 3',
      progress: 30,
    },
  ];

  readonly pastHires: HireItem[] = [
    {
      freelancer: 'Nina Patel',
      project: 'Landing Page Copy Refresh',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=150&h=150&auto=format&fit=crop',
      status: 'Completed',
      statusTone: 'slate',
      statusIcon: 'checkmark-done-outline',
      rate: '$42/hr',
      spent: '$630.00',
      milestone: 'Delivered in full',
      progress: 100,
    },
  ];

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
  ) {}

  get visibleHires(): HireItem[] {
    return this.activeTab === 'active' ? this.activeHires : this.pastHires;
  }

  setTab(tab: HireTab): void {
    this.activeTab = tab;
  }

  viewProfile(): void {
    void this.router.navigateByUrl('/users');
  }

  messageFreelancer(): void {
    void this.router.navigateByUrl('/inbox');
  }

  hireMore(): void {
    void this.router.navigateByUrl('/job-marketplace');
  }

  openDashboard(): void {
    void this.router.navigateByUrl('/home');
  }

  openOffers(): void {
    void this.router.navigateByUrl('/job-marketplace');
  }

  openMessages(): void {
    void this.router.navigateByUrl('/inbox');
  }

  openProfile(): void {
    void this.router.navigateByUrl('/client/profile');
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigateByUrl('/login');
  }

  trackByHire(_: number, hire: HireItem): string {
    return `${hire.freelancer}-${hire.project}`;
  }
}
