import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../../../services/api/auth/auth.service';
import { UsersService } from '../../../../services/api/users/users.service';
import { ReviewsService, ReviewItem, ReviewSummary } from '../../../../services/api/reviews/reviews.service';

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

  ratingSummary = {
    score: 0,
    count: 0,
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

  reviews: ClientReview[] = [];

  constructor(
    private readonly usersService: UsersService,
    private readonly reviewsService: ReviewsService,
    private readonly authService: AuthService,
    private readonly location: Location,
    private readonly router: Router,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.usersService.getCurrentUser().subscribe({
      next: (response) => {
        const profile = response.user.profile || {};
        this.companyName = profile.company_name || profile.title || response.user.email?.split('@')[0] || 'Client';
        this.loadReviews(response.user.id || '');
      },
      error: (error) => {
        console.error('Failed to load client review header:', error);
        this.loading = false;
      },
    });
  }

  private loadReviews(userId: string): void {
    if (!userId) {
      this.loading = false;
      return;
    }

    this.reviewsService.getReviewsForUser(userId).subscribe({
      next: (response) => {
        const summary = response.summary || ({} as ReviewSummary);
        this.ratingSummary = {
          score: Number(summary.average_rating || 0),
          count: Number(summary.count || 0),
          bars: [
            { rating: 5, percent: this.percent(summary.five_star, summary.count) },
            { rating: 4, percent: this.percent(summary.four_star, summary.count) },
            { rating: 3, percent: this.percent(summary.three_star, summary.count) },
            { rating: 2, percent: this.percent(summary.two_star, summary.count) },
            { rating: 1, percent: this.percent(summary.one_star, summary.count) },
          ],
          metrics: [
            { icon: 'chatbubble-ellipses-outline', label: 'Comm.', value: this.averageFromSummary(summary), tone: 'blue' },
            { icon: 'wallet-outline', label: 'Payment', value: this.averageFromSummary(summary), tone: 'green' },
            { icon: 'briefcase-outline', label: 'Prof.', value: this.averageFromSummary(summary), tone: 'sky' },
          ],
        };

        this.reviews = (response.reviews || []).map((review) => this.mapReview(review));
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load reviews:', error);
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
    const subject = encodeURIComponent('Workify reviews feedback');
    window.open(`mailto:help@workify.local?subject=${subject}`, '_self');
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigateByUrl('/login');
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

  private percent(value: number | undefined, total: number | undefined): number {
    if (!total) {
      return 0;
    }

    return Math.round(((value || 0) / total) * 100);
  }

  private averageFromSummary(summary: ReviewSummary): string {
    const total = summary.count || 0;
    if (!total) {
      return '0.0';
    }

    const score = (
      ((summary.five_star || 0) * 5) +
      ((summary.four_star || 0) * 4) +
      ((summary.three_star || 0) * 3) +
      ((summary.two_star || 0) * 2) +
      ((summary.one_star || 0) * 1)
    ) / total;
    return score.toFixed(1);
  }

  private mapReview(review: ReviewItem): ClientReview {
    const author = [review.reviewer?.first_name, review.reviewer?.last_name].filter(Boolean).join(' ') || review.reviewer?.email || 'Freelancer';
    const project = review.title || 'Project review';

    return {
      author,
      project,
      timeAgo: review.created_at ? this.formatRelativeDate(review.created_at) : 'Recently',
      rating: review.rating,
      quote: review.comment || 'No comment provided.',
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(author)}`,
    };
  }

  private formatRelativeDate(iso: string): string {
    const date = new Date(iso);
    const diffMs = Date.now() - date.getTime();
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffDays <= 0) {
      const diffHours = Math.floor(diffMs / 3600000);
      if (diffHours <= 0) return 'Just now';
      return `${diffHours}h ago`;
    }
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  }
}
