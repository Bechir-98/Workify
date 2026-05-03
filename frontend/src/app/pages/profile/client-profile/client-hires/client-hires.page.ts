import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../../services/api/auth/auth.service';
import { ProposalItem, ProposalsService } from '../../../../services/api/proposals/proposals.service';

type HireTab = 'active' | 'past';

@Component({
  selector: 'app-client-hires',
  templateUrl: './client-hires.page.html',
  styleUrls: ['./client-hires.page.scss'],
  standalone: false,
})
export class ClientHiresPage implements OnInit {
  activeTab: HireTab = 'active';
  loading = true;
  error: string | null = null;
  proposals: ProposalItem[] = [];

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly proposalsService: ProposalsService,
  ) {}

  ngOnInit(): void {
    // The structured hires experience lives at /hires (used by both client & freelancer).
    void this.router.navigateByUrl('/hires');
  }

  loadHires(): void {
    this.loading = true;
    this.error = null;

    this.proposalsService.getMyProposals('client').subscribe({
      next: (response) => {
        this.proposals = response.proposals || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load client hires:', error);
        this.error = 'Unable to load hires right now.';
        this.loading = false;
      },
    });
  }

  get visibleHires(): ProposalItem[] {
    const accepted = this.proposals.filter((p) => p.status === 'accepted');
    const past = this.proposals.filter((p) => p.status === 'rejected' || p.status === 'withdrawn');
    return this.activeTab === 'active' ? accepted : past;
  }

  setTab(tab: HireTab): void {
    this.activeTab = tab;
  }

  viewProfile(): void {
    void this.router.navigateByUrl('/directory');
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
    void this.router.navigateByUrl('/view-offers');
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

  trackByHire(_: number, hire: ProposalItem): string {
    return hire.id;
  }
}
