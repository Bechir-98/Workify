import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/api/auth/auth.service';
import { ProposalItem, ProposalsService } from '../../services/api/proposals/proposals.service';

@Component({
  selector: 'app-offers',
  templateUrl: './offers.page.html',
  styleUrls: ['./offers.page.scss'],
  standalone: false,
})
export class OffersPage implements OnInit {
  loading = true;
  error: string | null = null;
  searchQuery = '';
  activeFilter: 'all' | 'pending' | 'accepted' | 'rejected' | 'withdrawn' = 'all';
  proposals: ProposalItem[] = [];
  role = this.authService.getStoredUserRole();

  constructor(
    private readonly proposalsService: ProposalsService,
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.loadProposals();
  }

  loadProposals(): void {
    this.loading = true;
    this.error = null;

    this.proposalsService.getMyProposals(this.role).subscribe({
      next: (response) => {
        this.proposals = response.proposals || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load proposals:', error);
        this.error = 'Unable to load proposals right now.';
        this.loading = false;
      },
    });
  }

  onSearchChange(value: string): void {
    this.searchQuery = value || '';
  }

  setFilter(filter: 'all' | 'pending' | 'accepted' | 'rejected' | 'withdrawn'): void {
    this.activeFilter = filter;
  }

  get filteredProposals(): ProposalItem[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.proposals.filter((proposal) => {
      const statusMatch = this.activeFilter === 'all' || proposal.status === this.activeFilter;
      const searchMatch = !query || [proposal.title, proposal.description, proposal.client?.email, proposal.freelancer?.email, proposal.gig?.title]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
      return statusMatch && searchMatch;
    });
  }

  openProposal(proposal: ProposalItem): void {
    void this.router.navigate(['/proposal', proposal.id]);
  }

  createProposal(): void {
    void this.router.navigateByUrl('/new-proposal');
  }

  goToStore(): void {
    void this.router.navigateByUrl('/store');
  }

  goHome(): void {
    void this.router.navigateByUrl('/home');
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigateByUrl('/login');
  }

  trackByProposal(_: number, proposal: ProposalItem): string {
    return proposal.id;
  }
}
