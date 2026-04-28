import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EarningsData, FreelancerGig, HomeGig, Proposal } from '../../models/home.model';
import { HomeService } from '../../services/api/home/home.service';
import { AuthService } from '../../services/api/auth/auth.service';
import { ToastController } from '@ionic/angular';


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

  constructor(
    private router: Router,
    private homeService: HomeService,
    private authService: AuthService,
    private toastController: ToastController,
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
        this.gigs = response.gigs || [];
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
    // Could filter gigs based on search
  }

  onGigClick(gig: HomeGig) {
    this.router.navigate(['/gig-detail', gig.id]);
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
