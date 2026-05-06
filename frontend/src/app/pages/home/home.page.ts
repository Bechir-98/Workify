import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EarningsData, FreelancerGig, HomeGig, Proposal } from '../../models/home.model';
import { HomeService } from '../../services/api/home/home.service';
import { AuthService } from '../../services/api/auth/auth.service';
import { ToastController } from '@ionic/angular';
import { GigService } from '../../services/api/gig/gig.service';
import { MessagesService } from '../../services/api/messages/messages.service';
import { ProposalsService } from '../../services/api/proposals/proposals.service';
import { OfferItem, OffersService } from '../../services/api/offers/offers.service';
import { ProposalItem } from '../../services/api/proposals/proposals.service';


@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  userRole: 'freelancer' | 'client' = 'freelancer';
  userName: string = 'Guest';
  searchQuery: string = '';
  activeCategory: string = 'All';
  clientHomeView: 'gigs' | 'offers' | 'proposals' = 'gigs';
  activeProposalFilter: string = 'all';

  // Categories for client view
  categories: string[] = ['All', 'Design', 'Writing', 'AI Models', 'DevOps'];

  // Client: Browse Gigs
  gigs: HomeGig[] = [];
  clientOffers: OfferItem[] = [];
  clientProposals: ProposalItem[] = [];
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

  // Freelancer: Dashboard Data
  earnings: EarningsData = {
    balance: 0,
    userName: '',
  };

  activeGigs: FreelancerGig[] = [];

  recentProposals: Proposal[] = [];

  loading = true;
  error: string | null = null;
  selectedGig: HomeGig | null = null;
  isDetailModalOpen = false;
  isHireModalOpen = false;
  contactBusy = false;
  hireBusy = false;
  hireForm = {
    title: '',
    description: '',
    budget: 0,
    deliveryDays: 0,
  };

  constructor(
    private router: Router,
    private homeService: HomeService,
    private authService: AuthService,
    private toastController: ToastController,
    private gigService: GigService,
    private messagesService: MessagesService,
    private proposalsService: ProposalsService,
    private offersService: OffersService,
  ) {}

  ngOnInit() {
    this.initializeUserRole();
    this.loadHomeData();
    this.loadCurrentUser();
  }

  loadCurrentUser() {
    if (!this.authService.isLoggedIn()) {
      this.userName = 'Guest';
      return;
    }

    this.homeService.getCurrentUser().subscribe({
      next: (response) => {
        const person = response.user;
        const firstName = person?.first_name || (person?.email ? person.email.split('@')[0] : 'User');
        this.userName = firstName;
        if (person?.role === 'freelancer' || person?.role === 'client') {
          this.userRole = person.role;
          localStorage.setItem('userRole', person.role);
          if (person.role === 'client') {
            this.loadClientWorkflows();
          }
        }
      },
      error: (err) => {
        console.warn('Failed to load current user:', err);
      },
    });
  }

  initializeUserRole() {
    const userRole = this.authService.getStoredUserRole();
    const userName = localStorage.getItem('userName');

    if (userName) {
      this.userName = userName.split(' ')[0]; // Get first name
    }

    this.userRole = userRole === 'client' ? 'client' : 'freelancer';
  }

  loadHomeData() {
    this.loading = true;
    this.error = null;

    this.homeService.getDashboardData().subscribe({
      next: (response) => {
        this.gigs = (response.gigs || []).map((gig) => this.normalizeGig(gig));
        this.earnings = response.earnings || { balance: 0, userName: '' };
        this.activeGigs = response.activeGigs || [];
        this.recentProposals = response.recentProposals || [];
        this.loading = false;
        if (this.userRole === 'client') {
          this.loadClientWorkflows();
          this.gigService.getCategories().subscribe({
            next: (catRes) => {
              if (catRes && catRes.categories && catRes.categories.length > 0) {
                this.categories = ['All', ...catRes.categories];
              }
            }
          });
        }
      },
      error: (err) => {
        console.error('Failed to load home dashboard data:', err);
        this.error = 'Unable to load home data. Please try again later.';
        this.loading = false;
      },
    });
  }

  // Client methods
  onCategorySelect(event: any) {
    const category = event?.detail?.value;
    if (category) {
      this.activeCategory = category;
    }
    // Could filter gigs here based on category
  }

  onSearchChange(query: string) {
    this.searchQuery = query;
  }

  setClientHomeView(view: unknown): void {
    if (view !== 'gigs' && view !== 'offers' && view !== 'proposals') {
      return;
    }

    this.clientHomeView = view;
    if (view !== 'gigs') {
      this.loadClientWorkflows();
    }
  }

  loadClientWorkflows(): void {
    this.offersService.getMyOffers().subscribe({
      next: (response) => {
        this.clientOffers = response.offers || [];
      },
      error: (error) => {
        console.error('Failed to load client offers:', error);
      },
    });

    this.proposalsService.getMyProposals('client').subscribe({
      next: (response) => {
        this.clientProposals = response.proposals || [];
      },
      error: (error) => {
        console.error('Failed to load client proposals:', error);
      },
    });
  }

  onGigClick(gig: HomeGig) {
    this.selectedGig = gig;
    this.isDetailModalOpen = true;

    this.gigService.getGigById(gig.id).subscribe({
      next: (response) => {
        this.selectedGig = this.normalizeGig(response.gig || gig);
      },
      error: () => {
        void this.presentToast('Showing limited gig details. Contact is unavailable until the gig loads.');
      },
    });
  }

  get filteredClientGigs(): HomeGig[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.gigs.filter((gig) => {
      const matchesCategory = this.activeCategory === 'All' || gig.category === this.activeCategory;
      const matchesQuery = !query || [
        gig.title,
        gig.description || '',
        gig.category,
        gig.freelancerName || gig.freelancer?.name || '',
        gig.location || '',
      ].some((value) => value.toLowerCase().includes(query));

      return matchesCategory && matchesQuery;
    });
  }

  get filteredClientOffers(): OfferItem[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.clientOffers.filter((offer) => {
      return !query || [offer.title, offer.description, offer.category, ...(offer.tags || [])]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }

  get filteredClientProposals(): ProposalItem[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.clientProposals.filter((proposal) => {
      const statusMatch = this.activeProposalFilter === 'all' || proposal.status === this.activeProposalFilter;
      const searchMatch = !query || [
        proposal.title,
        proposal.description || '',
        proposal.freelancer?.email || '',
        proposal.gig?.title || '',
        proposal.offer?.title || '',
      ].some((value) => String(value).toLowerCase().includes(query));

      return statusMatch && searchMatch;
    });
  }

  toggleOfferForm(): void {
    this.creatingOffer = !this.creatingOffer;
  }

  submitOffer(): void {
    const title = this.offerForm.title.trim();
    const description = this.offerForm.description.trim();
    const budget = Number(this.offerForm.budget || 0);
    if (!title || !description || budget <= 0) {
      void this.presentToast('Title, description, and budget are required.');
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
        this.loadClientWorkflows();
        await this.presentToast('Offer published.');
      },
      error: async (error) => {
        await this.presentToast(error?.error?.error || 'Unable to publish offer.');
      },
    });
  }

  closeOffer(offer: OfferItem): void {
    this.offersService.closeOffer(offer.id).subscribe({
      next: async () => {
        this.clientOffers = this.clientOffers.filter((item) => item.id !== offer.id);
        await this.presentToast('Offer closed.');
      },
      error: async () => {
        await this.presentToast('Unable to close offer.');
      },
    });
  }

  openProposal(proposal: ProposalItem): void {
    void this.router.navigate(['/proposal', proposal.id]);
  }

  trackByOffer(_: number, offer: OfferItem): string {
    return offer.id;
  }

  trackByGig(_: number, gig: HomeGig): string {
    return gig.id;
  }

  trackByClientProposal(_: number, proposal: ProposalItem): string {
    return proposal.id;
  }

  closeGigDetails(): void {
    this.isDetailModalOpen = false;
    this.selectedGig = null;
    this.contactBusy = false;
    this.closeHireForm();
  }

  async openContact(): Promise<void> {
    const gig = this.selectedGig;
    const freelancerId = gig?.freelancer?.id;
    if (!gig || !freelancerId || this.contactBusy) {
      return;
    }

    if (!this.authService.isLoggedIn()) {
      this.closeGigDetails();
      await this.router.navigate(['/login'], { queryParams: { returnUrl: '/home' } });
      return;
    }

    this.contactBusy = true;
    const currentUserId = localStorage.getItem('userId') || '';
    this.messagesService.startConversation(currentUserId, freelancerId).subscribe({
      next: (response) => {
        const otherUser = response.other_user || {};
        this.closeGigDetails();
        void this.router.navigate(['/chat', response.conversation_id], {
          queryParams: {
            recipientId: otherUser.id || freelancerId,
            name: `${otherUser.first_name || ''} ${otherUser.last_name || ''}`.trim() || otherUser.email || gig.freelancerName || 'Freelancer',
            avatar: otherUser.avatar || gig.freelancer?.avatar || '',
            isOnline: otherUser.is_online ?? false,
          },
        }).then(() => {
          // Close the current window/tab after redirecting to chat
          window.close();
        }).catch(() => {
          // Fallback: if window.close() fails, just stay on chat page
        });
      },
      error: async () => {
        this.contactBusy = false;
        await this.presentToast('Unable to start a conversation right now.');
      },
    });
  }

  get canContactSelectedGig(): boolean {
    return this.userRole === 'client' && !!this.selectedGig?.freelancer?.id && this.authService.isLoggedIn();
  }

  openHireForm(): void {
    const gig = this.selectedGig;
    if (!gig) {
      return;
    }

    this.hireForm = {
      title: `Hire for ${gig.title}`,
      description: `I would like to hire you for "${gig.title}". Please confirm scope, delivery timeline, and next steps.`,
      budget: Number(gig.price || 0),
      deliveryDays: Number(gig.deliveryDays || 3),
    };
    this.isHireModalOpen = true;
  }

  closeHireForm(): void {
    this.isHireModalOpen = false;
    this.hireBusy = false;
  }

  sendHireOffer(): void {
    const gig = this.selectedGig;
    const freelancerId = gig?.freelancer?.id;
    const title = this.hireForm.title.trim();
    const description = this.hireForm.description.trim();
    const budget = Number(this.hireForm.budget || 0);

    if (!gig || !freelancerId || this.hireBusy) {
      return;
    }

    if (!title || !description || budget <= 0) {
      void this.presentToast('Title, details, and budget are required.');
      return;
    }

    this.hireBusy = true;
    this.proposalsService.createProposal({
      title,
      description: `${description}\n\nRequested delivery: ${this.hireForm.deliveryDays || gig.deliveryDays || 3} days`,
      budget,
      freelancer_id: freelancerId,
      gig_id: gig.id,
    }).subscribe({
      next: async (response) => {
        this.hireBusy = false;
        this.closeHireForm();
        this.closeGigDetails();
        await this.presentToast('Hire offer sent.');
        if (response.proposal?.id) {
          void this.router.navigate(['/proposal', response.proposal.id]);
        }
      },
      error: async (error) => {
        this.hireBusy = false;
        await this.presentToast(error?.error?.error || 'Unable to send hire offer.');
      },
    });
  }

  private normalizeGig(gig: any): HomeGig {
    const freelancer = gig.freelancer || {};
    const delivery = gig.delivery || (gig.deliveryDays ? `${gig.deliveryDays} days` : '3 days');
    const deliveryDays = Number(String(delivery).split(' ')[0]) || Number(gig.deliveryDays || 3);

    return {
      ...gig,
      id: gig.id || gig._id || '',
      title: gig.title || '',
      description: gig.description || '',
      freelancerName: freelancer.name || gig.freelancerName || gig.freelancer_name || 'Freelancer',
      freelancerSeed: gig.freelancerSeed || freelancer.name || gig.freelancerName || 'Freelancer',
      freelancer: {
        id: freelancer.id || gig.freelancer_id || '',
        name: freelancer.name || gig.freelancerName || gig.freelancer_name || 'Freelancer',
        avatar: freelancer.avatar || gig.freelancer_avatar || '',
      },
      image: gig.image || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
      rating: Number(gig.rating ?? 0),
      delivery,
      deliveryDays,
      price: Number(gig.price ?? 0),
      category: gig.category || 'General',
      location: gig.location || 'Remote',
      tags: Array.isArray(gig.tags) ? gig.tags : [],
      views: Number(gig.views ?? 0),
      orders: Number(gig.orders ?? 0),
      created_at: gig.created_at || '',
    };
  }

  // Freelancer methods
  onWithdraw() {
    this.router.navigate(['/withdrawals']);
  }

  onViewEarningsHistory() {
    this.router.navigate(['/earnings-history']);
  }

  onCreateNewGig() {
    this.router.navigate(['/create-gig']);
  }

  onBrowseOffers() {
    this.router.navigate(['/view-offers']);
  }

  onOpenStore() {
    this.router.navigate(['/store']);
  }

  onViewAllGigs() {
    this.router.navigate(['/my-gigs']);
  }

  onGigClick_Freelancer(gig: FreelancerGig) {
    this.router.navigate(['/gig-detail', gig.id]);
  }

  onProposalClick(proposal: Proposal) {
    this.router.navigate(['/proposal', proposal.id]);
  }

  async onHelp(): Promise<void> {
    await this.presentToast('Support: help@workify.local');
  }

  private async presentToast(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2400,
      position: 'top',
    });
    await toast.present();
  }
}
