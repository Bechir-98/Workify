import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { UsersService } from '../../../../services/api/users/users.service';

interface ClientReview {
  author: string;
  project: string;
  timeAgo: string;
  rating: number;
  quote: string;
  avatar: string;
}

type ReviewFilter = 'all' | 5 | 4 | 3;

@Component({
  selector: 'app-client-reviews',
  templateUrl: './client-reviews.page.html',
  styleUrls: ['./client-reviews.page.scss'],
  standalone: false,
})
export class ClientReviewsPage implements OnInit {
  loading = true;
  companyName = 'Client';
  activeFilter: ReviewFilter = 'all';

  readonly ratingSummary = {
    score: 4.8,
    count: 124,
    bars: [
      { rating: 5, percent: 85 },
      { rating: 4, percent: 12 },
      { rating: 3, percent: 2 },
      { rating: 2, percent: 1 },
      { rating: 1, percent: 0 },
    ],
    metrics: [
      { icon: 'chatbubble-ellipses-outline', label: 'Comm.', value: '4.9', tone: 'blue' },
      { icon: 'wallet-outline', label: 'Payment', value: '4.8', tone: 'green' },
      { icon: 'briefcase-outline', label: 'Prof.', value: '4.7', tone: 'sky' },
    ],
  };

  readonly reviews: ClientReview[] = [
    {
      author: 'Alex Riviera',
      project: 'E-commerce platform',
      timeAgo: '2 days ago',
      rating: 5,
      quote: 'Client provided clear documentation and responded instantly to all queries. Payment was processed faster than expected. Truly a professional experience!',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&h=100&auto=format&fit=crop',
    },
    {
      author: 'Jessica Wu',
      project: 'Mobile App Redesign',
      timeAgo: '1 week ago',
      rating: 5,
      quote: 'Fast payment and great feedback throughout the project. Very respectful of my time as a freelancer.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&h=100&auto=format&fit=crop',
    },
    {
      author: 'Marcus Thorne',
      project: 'Logo Design & Branding',
      timeAgo: '3 weeks ago',
      rating: 4,
      quote: 'Good project overall. Requirements shifted slightly mid-way but client was willing to adjust the budget accordingly. Solid communicator.',
      avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=100&h=100&auto=format&fit=crop',
    },
    {
      author: 'Elena Kostas',
      project: 'API Integration',
      timeAgo: '1 month ago',
      rating: 5,
      quote: 'Brilliant client. Very technical, which made the hand-off a breeze. Highly recommend for any engineering projects.',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=100&h=100&auto=format&fit=crop',
    },
  ];

  constructor(
    private readonly usersService: UsersService,
    private readonly location: Location,
    private readonly router: Router,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.usersService.getCurrentUser().subscribe({
      next: (response) => {
        const profile = response.user.profile || {};
        this.companyName = profile.company_name || profile.title || response.user.email?.split('@')[0] || 'Client';
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load client review header:', error);
        this.loading = false;
      },
    });
  }

  get filteredReviews(): ClientReview[] {
    if (this.activeFilter === 'all') {
      return this.reviews;
    }

    return this.reviews.filter((review) => review.rating === this.activeFilter);
  }

  setFilter(filter: ReviewFilter): void {
    this.activeFilter = filter;
  }

  async goBack(): Promise<void> {
    if (window.history.length > 1) {
      this.location.back();
      return;
    }

    await this.router.navigateByUrl('/client/profile');
  }

  async shareReviews(): Promise<void> {
    const shareData = {
      title: `${this.companyName} reviews`,
      text: `${this.companyName} is rated ${this.ratingSummary.score}/5 by freelancers on Workify.`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      await navigator.clipboard.writeText(shareData.url);
      await this.presentToast('Reviews link copied to clipboard.');
    } catch (error) {
      console.error('Review share failed:', error);
      await this.presentToast('Unable to share reviews right now.');
    }
  }

  submitFeedback(): void {
    void this.presentToast('Feedback submission flow is not wired yet.');
  }

  trackByReview(_: number, review: ClientReview): string {
    return `${review.author}-${review.project}`;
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
