import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HomeService, Gig, FreelancerGig, FreelancerStats } from '../../services/api/home/home.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  userRole: 'freelancer' | 'client' = 'freelancer';
  userName: string = 'Alex';
  searchQuery: string = '';
  activeCategory: string = 'All';

  // Categories for client view
  categories: string[] = ['All', 'Design', 'Writing', 'AI Models', 'DevOps'];

  // Dashboard data
  freelancerStats: FreelancerStats | null = null;
  recentGigs: FreelancerGig[] = [];
  availableGigs: Gig[] = [];

  loading = true;
  error: string | null = null;

  constructor(private router: Router, private homeService: HomeService, private authService: AuthService) {}

  ngOnInit() {
    this.initializeUserRole();
    this.loadHomeData();
    this.loadCurrentUser();
  }

  loadCurrentUser() {
    this.authService.getCurrentUser().subscribe({
      next: (response: any) => {
        const person = response.user;
        const firstName = person?.first_name || (person?.email ? person.email.split('@')[0] : 'User');
        this.userName = firstName;
      },
      error: (err: any) => {
        console.warn('Failed to load current user:', err);
      },
    });
  }

  initializeUserRole() {
    const userRole = localStorage.getItem('userRole');
    const userEmail = localStorage.getItem('userEmail');
    const userName = localStorage.getItem('userName');

    if (userName) {
      this.userName = userName.split(' ')[0]; // Get first name
    }

    if (userRole === 'freelancer' || userRole === 'client') {
      this.userRole = userRole;
    } else {
      // Default fallback
      this.userRole = 'freelancer';
    }
  }

  loadHomeData() {
    this.loading = true;
    this.error = null;

    if (this.userRole === 'freelancer') {
      this.homeService.getFreelancerDashboard().subscribe({
        next: (response: any) => {
          this.freelancerStats = response.stats;
          this.recentGigs = response.recentGigs || [];
          this.loading = false;
        },
        error: (err: any) => {
          console.error('Failed to load freelancer dashboard:', err);
          this.error = 'Unable to load dashboard data. Please try again later.';
          this.loading = false;
        },
      });
    } else {
      this.homeService.getClientDashboard().subscribe({
        next: (response: any) => {
          this.availableGigs = response.availableGigs || [];
          this.loading = false;
        },
        error: (err: any) => {
          console.error('Failed to load client dashboard:', err);
          this.error = 'Unable to load available gigs. Please try again later.';
          this.loading = false;
        },
      });
    }
  }

  // Client methods
  setActiveCategory(category: string) {
    this.activeCategory = category;
    // Could filter gigs here based on category
  }

  onSearchChange(event: any) {
    this.searchQuery = event?.detail?.value || '';
    // Could filter gigs based on search
  }

  viewGigDetails(gig: Gig) {
    this.router.navigate(['/gig-detail', gig.id]);
  }
}
