import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ActionSheetController, ToastController } from '@ionic/angular';
import { User } from '../../../models/user.model';
import { AuthService } from '../../../services/api/auth/auth.service';
import { ReviewsService, ReviewItem, ReviewSummary } from '../../../services/api/reviews/reviews.service';
import { UsersService } from '../../../services/api/users/users.service';
import { resolveAssetUrl } from '../../../utils/media-url.util';

interface PortfolioItem {
  title?: string;
  description?: string;
  link?: string;
  image?: string;
}

@Component({
  selector: 'app-freelancer-profile',
  templateUrl: './freelancer-profile.page.html',
  styleUrls: ['./freelancer-profile.page.scss'],
  standalone: false,
})
export class FreelancerProfilePage implements OnInit {
  loading = true;
  error: string | null = null;
  user: User | null = null;
  selectedProject: PortfolioItem | null = null;
  reviewSummary: ReviewSummary | null = null;
  recentReviews: ReviewItem[] = [];
  protected readonly resolveAssetUrl = resolveAssetUrl;

  constructor(
    private readonly usersService: UsersService,
    private readonly reviewsService: ReviewsService,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly location: Location,
    private readonly toastController: ToastController,
    private readonly actionSheetController: ActionSheetController,
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(event?: CustomEvent): void {
    this.loading = true;
    this.error = null;

    this.usersService.getCurrentUser().subscribe({
      next: (response) => {
        this.user = response.user;
        if (response.user.id) {
          this.loadReviews(response.user.id);
        }
        this.loading = false;
        this.completeRefresh(event);
      },
      error: (error) => {
        console.error('Failed to load profile:', error);
        this.loading = false;
        this.error = 'Unable to load your freelancer profile right now.';
        this.completeRefresh(event);
      },
    });
  }

  private loadReviews(userId: string): void {
    this.reviewsService.getReviewsForUser(userId).subscribe({
      next: (response) => {
        this.reviewSummary = response.summary;
        this.recentReviews = (response.reviews || []).slice(0, 3);
      },
      error: (error) => {
        console.error('Failed to load freelancer reviews:', error);
      },
    });
  }

  get fullName(): string {
    const firstName = this.user?.first_name?.trim() || '';
    const lastName = this.user?.last_name?.trim() || '';
    const combined = `${firstName} ${lastName}`.trim();
    return combined || this.user?.email?.split('@')[0] || 'Freelancer';
  }

  get professionalTitle(): string {
    return this.user?.profile?.title?.trim() || 'Freelancer';
  }

  get bio(): string {
    return this.user?.profile?.bio?.trim() || 'Complete your bio in profile setup to show clients how you work and what results you deliver.';
  }

  get locationLabel(): string {
    const location = this.user?.profile?.location;
    if (!location) {
      return 'Location not added';
    }

    if (typeof location === 'string') {
      return location;
    }

    return location.name || location.label || location.country || 'Location not added';
  }

  get availabilityLabel(): string {
    const value = this.user?.profile?.availability;
    switch (value) {
      case 'available_now':
        return 'Available Now';
      case 'part_time':
        return 'Part-time';
      case 'full_time':
        return 'Full-time';
      default:
        return 'Open to work';
    }
  }

  get availabilityMeta(): string {
    const value = this.user?.profile?.availability;
    switch (value) {
      case 'available_now':
        return 'Response: 2h';
      case 'part_time':
        return 'Up to 20 hrs / week';
      case 'full_time':
        return '40+ hrs / week';
      default:
        return 'Add availability details';
    }
  }

  get availabilityClass(): string {
    const value = this.user?.profile?.availability;
    if (value === 'part_time') {
      return 'status-card--amber';
    }
    if (value === 'full_time') {
      return 'status-card--blue';
    }
    return 'status-card--green';
  }

  get hourlyRateLabel(): string {
    const rate = this.user?.profile?.hourly_rate;
    if (!rate) {
      return 'Set rate';
    }

    return `${this.currencySymbol}${rate}/hr`;
  }

  get currencySymbol(): string {
    switch (this.user?.profile?.currency) {
      case 'EUR':
        return 'EUR ';
      case 'GBP':
        return 'GBP ';
      case 'TND':
        return 'TND ';
      case 'USD':
      default:
        return '$';
    }
  }

  get completionScore(): number {
    const checks = [
      !!this.user?.profile?.avatar,
      !!this.user?.first_name || !!this.user?.last_name,
      !!this.user?.profile?.title,
      !!this.user?.profile?.bio,
      (this.user?.profile?.skills || []).length > 0,
      !!this.user?.profile?.category,
      (this.user?.profile?.portfolio || []).length > 0,
      !!this.user?.profile?.hourly_rate,
      !!this.user?.profile?.availability,
      !!this.user?.profile?.cv_url,
    ];

    const complete = checks.filter(Boolean).length;
    return Math.round((complete / checks.length) * 100);
  }

  get skills(): string[] {
    return (this.user?.profile?.skills || []).slice(0, 8);
  }

  get portfolioItems(): PortfolioItem[] {
    return (this.user?.profile?.portfolio || []).slice(0, 4);
  }

  get hasPortfolio(): boolean {
    return this.portfolioItems.length > 0;
  }

  get hasCv(): boolean {
    return !!this.user?.profile?.cv_url;
  }

  get categoryLabel(): string {
    return this.user?.profile?.category || 'General';
  }

  get initials(): string {
    const parts = this.fullName.split(' ').filter(Boolean);
    return parts.slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'F';
  }

  get verificationStatusLabel(): string {
    switch (this.user?.status) {
      case 'active':
        return 'Verified';
      case 'blocked':
        return 'Verification Rejected';
      case 'pending':
      default:
        return 'Pending Verification';
    }
  }

  get verificationStatusCopy(): string {
    switch (this.user?.status) {
      case 'active':
        return 'Your freelancer account is approved and visible to clients.';
      case 'blocked':
        return 'Your account needs admin attention before it can be shown publicly.';
      case 'pending':
      default:
        return 'Your account was submitted automatically and is waiting for admin review.';
    }
  }

  get verificationStatusClass(): string {
    switch (this.user?.status) {
      case 'active':
        return 'verification-banner--active';
      case 'blocked':
        return 'verification-banner--blocked';
      case 'pending':
      default:
        return 'verification-banner--pending';
    }
  }

  get reviewCountLabel(): string {
    const count = this.reviewSummary?.count || 0;
    return `${count} review${count === 1 ? '' : 's'}`;
  }

  get reviewAverageLabel(): string {
    return (this.reviewSummary?.average_rating || 0).toFixed(1);
  }

  reviewAuthor(review: ReviewItem): string {
    return [review.reviewer?.first_name, review.reviewer?.last_name].filter(Boolean).join(' ') || review.reviewer?.email || 'Client';
  }

  reviewDate(review: ReviewItem): string {
    return review.created_at ? new Date(review.created_at).toLocaleDateString() : 'Recently';
  }

  async goBack(): Promise<void> {
    if (window.history.length > 1) {
      this.location.back();
      return;
    }

    await this.router.navigate(['/home']);
  }

  async shareProfile(): Promise<void> {
    const shareData = {
      title: `${this.fullName} on Workify`,
      text: `${this.professionalTitle} - ${this.locationLabel}`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      await navigator.clipboard.writeText(shareData.url);
      await this.presentToast('Profile link copied to clipboard.');
    } catch (error) {
      console.error('Share failed:', error);
      await this.presentToast('Unable to share the profile right now.');
    }
  }

  async openMoreActions(): Promise<void> {
    const actionSheet = await this.actionSheetController.create({
      header: 'Profile actions',
      buttons: [
        {
          text: 'Edit profile',
          icon: 'create-outline',
          handler: () => this.editProfile(),
        },
        {
          text: 'Copy profile link',
          icon: 'link-outline',
          handler: () => {
            void this.shareProfile();
          },
        },
        {
          text: 'Refresh',
          icon: 'refresh-outline',
          handler: () => this.loadProfile(),
        },
        {
          text: 'Log out',
          icon: 'log-out-outline',
          role: 'destructive',
          handler: () => {
            void this.logout();
          },
        },
        {
          text: 'Cancel',
          role: 'cancel',
        },
      ],
    });

    await actionSheet.present();
  }

  editProfile(): void {
    this.router.navigate(['/profile-setup']);
  }

  openInbox(): void {
    this.router.navigate(['/inbox']);
  }

  async logout(): Promise<void> {
    this.authService.logout();
    await this.router.navigateByUrl('/login');
  }

  openCv(): void {
    const cvUrl = this.resolveAssetUrl(this.user?.profile?.cv_url);
    if (!cvUrl) {
      this.editProfile();
      return;
    }

    window.open(cvUrl, '_blank', 'noopener');
  }

  openProjectDetails(item: PortfolioItem): void {
    this.selectedProject = item;
  }

  closeProjectDetails(): void {
    this.selectedProject = null;
  }

  openProjectLink(item?: PortfolioItem | null): void {
    if (!item?.link) {
      return;
    }

    window.open(item.link, '_blank', 'noopener');
  }

  trackBySkill(_: number, skill: string): string {
    return skill;
  }

  trackByPortfolio(index: number): number {
    return index;
  }

  private async presentToast(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      position: 'top',
    });
    await toast.present();
  }

  private completeRefresh(event?: CustomEvent): void {
    const refresher = event?.target as { complete?: () => void } | null;
    refresher?.complete?.();
  }
}
