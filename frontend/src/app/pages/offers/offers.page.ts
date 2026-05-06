import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../services/api/auth/auth.service';
import { OfferItem, OffersService } from '../../services/api/offers/offers.service';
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
  offers: OfferItem[] = [];
  role = this.authService.getStoredUserRole();
  activeView: 'offers' | 'proposals' = this.role === 'client' ? 'proposals' : 'offers';
  creatingOffer = false;
  offerForm = {
    title: '',
    description: '',
    budget: 500,
    deadline: '',
    delivery_days: 14,
    category: 'General',
    tags: '',
  };

  constructor(
    private readonly proposalsService: ProposalsService,
    private readonly offersService: OffersService,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loadProposals();
    this.loadOffers();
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

  loadOffers(): void {
    const request$ = this.role === 'client' ? this.offersService.getMyOffers() : this.offersService.getOffers();

    request$.subscribe({
      next: (response) => {
        this.offers = response.offers || [];
      },
      error: (error) => {
        console.error('Failed to load offers:', error);
        if (this.activeView === 'offers') {
          this.error = 'Unable to load offers right now.';
          this.loading = false;
        }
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

  respondToOffer(offer: OfferItem): void {
    void this.router.navigate(['/new-proposal'], {
      queryParams: {
        offerId: offer.id,
        title: offer.title,
        budget: offer.budget,
      },
    });
  }

  setView(view: 'offers' | 'proposals'): void {
    this.activeView = view;
  }

  toggleOfferForm(): void {
    this.creatingOffer = !this.creatingOffer;
  }

  submitOffer(): void {
    const title = this.offerForm.title.trim();
    const description = this.offerForm.description.trim();
    const budget = Number(this.offerForm.budget || 0);
    if (!title || !description || budget <= 0) {
      void this.presentToast('Title, description, and budget are required.', 'danger');
      return;
    }

    this.offersService.createOffer({
      title,
      description,
      budget,
      deadline: this.offerForm.deadline || null,
      delivery_days: Number(this.offerForm.delivery_days || 0),
      category: this.offerForm.category.trim() || 'General',
      tags: this.offerForm.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    }).subscribe({
      next: async () => {
        this.creatingOffer = false;
        this.offerForm = {
          title: '',
          description: '',
          budget: 500,
          deadline: '',
          delivery_days: 14,
          category: 'General',
          tags: '',
        };
        this.loadOffers();
        await this.presentToast('Offer published.');
      },
      error: async (error) => {
        console.error('Failed to create offer:', error);
        await this.presentToast(error?.error?.error || 'Unable to publish offer.', 'danger');
      },
    });
  }

  deletingProposalId: string | null = null;

  deleteProposal(proposal: ProposalItem): void {
    if (this.deletingProposalId) {
      return;
    }

    this.deletingProposalId = proposal.id;
    this.proposalsService.deleteProposal(proposal.id).subscribe({
      next: async () => {
        this.deletingProposalId = null;
        this.proposals = this.proposals.filter((p) => p.id !== proposal.id);
        await this.presentToast('Proposal deleted.');
      },
      error: async () => {
        this.deletingProposalId = null;
        await this.presentToast('Failed to delete proposal.', 'danger');
      },
    });
  }

  closeOffer(offer: OfferItem): void {
    this.offersService.closeOffer(offer.id).subscribe({
      next: async () => {
        this.offers = this.offers.filter((item) => item.id !== offer.id);
        await this.presentToast('Offer closed.');
      },
      error: async () => {
        await this.presentToast('Unable to close offer.', 'danger');
      },
    });
  }

  get filteredOffers(): OfferItem[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.offers.filter((offer) => {
      return !query || [offer.title, offer.description, offer.category, ...(offer.tags || [])]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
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

  trackByOffer(_: number, offer: OfferItem): string {
    return offer.id;
  }

  private async presentToast(message: string, color: 'success' | 'danger' = 'success'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2400,
      position: 'top',
      color,
    });
    await toast.present();
  }
}
