import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EarningsData, FreelancerGig, HomeGig, Proposal } from '../../models/home.model';
import { HomeService } from '../../services/api/home/home.service';
import { AuthService } from '../../services/api/auth/auth.service';
import { ToastController } from '@ionic/angular';
import { GigService } from '../../services/api/gig/gig.service';
import { MessagesService } from '../../services/api/messages/messages.service';


@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  userRole: 'freelancer' | 'client' = 'client';
  userName: string = 'Guest';
  searchQuery: string = '';
  activeCategory: string = 'All';

  // Categories for client view
  categories: string[] = ['All', 'Design', 'Writing', 'AI Models', 'DevOps'];

  // Client: Browse Gigs
  gigs: HomeGig[] = [];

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
  contactBusy = false;

  constructor(
    private router: Router,
    private homeService: HomeService,
    private authService: AuthService,
    private toastController: ToastController,
    private gigService: GigService,
    private messagesService: MessagesService,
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
      },
      error: (err) => {
        console.warn('Failed to load current user:', err);
      },
    });
  }

  initializeUserRole() {
    const userRole = localStorage.getItem('userRole');
    const userName = localStorage.getItem('userName');

    if (userName) {
      this.userName = userName.split(' ')[0]; // Get first name
    }

    if (userRole === 'freelancer' || userRole === 'client') {
      this.userRole = userRole;
    } else {
      this.userRole = 'client';
    }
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

  closeGigDetails(): void {
    this.isDetailModalOpen = false;
    this.selectedGig = null;
    this.contactBusy = false;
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
