import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

export interface Gig {
  id: string;
  title: string;
  freelancerName: string;
  freelancerSeed: string;
  image: string;
  rating: number;
  deliveryDays: number;
  price: number;
  category: string;
}

export interface FreelancerGig {
  id: string;
  title: string;
  image: string;
  status: 'Approved' | 'Pending Review' | 'Inactive';
  orders: number;
  price: number;
}

export interface EarningsData {
  balance: number;
  userName: string;
}

export interface Proposal {
  id: string;
  title: string;
  clientName: string;
  price: number;
  sentDaysAgo: number;
  status: 'Waiting' | 'Accepted' | 'Rejected';
}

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

  // Client: Browse Gigs
  gigs: Gig[] = [
    {
      id: '1',
      title: 'Modern UI Design for Mobile Apps with Figma',
      freelancerName: 'Alex Rivera',
      freelancerSeed: 'Alex',
      image: 'https://images.unsplash.com/photo-1551288049-bbda38a5f970?auto=format&fit=crop&q=80&w=800',
      rating: 4.9,
      deliveryDays: 3,
      price: 45,
      category: 'Design',
    },
    {
      id: '2',
      title: 'Fullstack Flask & React Web Application Development',
      freelancerName: 'Sarah Connor',
      freelancerSeed: 'Sarah',
      image: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&q=80&w=800',
      rating: 5.0,
      deliveryDays: 7,
      price: 120,
      category: 'Writing',
    },
  ];

  // Freelancer: Dashboard Data
  earnings: EarningsData = {
    balance: 2450.00,
    userName: 'Alex',
  };

  activeGigs: FreelancerGig[] = [
    {
      id: '1',
      title: 'Modern SaaS UI Kit Design',
      image: 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=100&h=100',
      status: 'Approved',
      orders: 12,
      price: 450,
    },
    {
      id: '2',
      title: 'Fullstack Web App with Ionic',
      image: 'https://images.unsplash.com/photo-1618477247222-acbdb0e159b3?auto=format&fit=crop&w=100&h=100',
      status: 'Pending Review',
      orders: 0,
      price: 1200,
    },
  ];

  recentProposals: Proposal[] = [
    {
      id: '1',
      title: 'E-commerce App for Startups',
      clientName: 'TechSolutions Inc.',
      price: 2800,
      sentDaysAgo: 2,
      status: 'Waiting',
    },
  ];

  constructor(private router: Router) {}

  ngOnInit() {
    this.initializeUserRole();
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

  onGigClick(gig: Gig) {
    this.router.navigate(['/gig-detail', gig.id]);
  }

  // Freelancer methods
  onWithdraw() {
    console.log('Withdraw earnings');
    // TODO: Implement withdrawal flow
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

  onViewAllGigs() {
    this.router.navigate(['/my-gigs']);
  }

  onGigClick_Freelancer(gig: FreelancerGig) {
    this.router.navigate(['/gig-edit', gig.id]);
  }

  onProposalClick(proposal: Proposal) {
    this.router.navigate(['/proposal', proposal.id]);
  }
}
