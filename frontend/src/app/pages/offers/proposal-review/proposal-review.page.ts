import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../../services/api/auth/auth.service';
import { ProposalItem, ProposalsService } from '../../../services/api/proposals/proposals.service';
import { ReviewsService } from '../../../services/api/reviews/reviews.service';

@Component({
  selector: 'app-proposal-review',
  templateUrl: './proposal-review.page.html',
  styleUrls: ['./proposal-review.page.scss'],
  standalone: false,
})
export class ProposalReviewPage implements OnInit {
  loading = true;
  submitting = false;
  error: string | null = null;
  proposal: ProposalItem | null = null;
  role = this.authService.getStoredUserRole();

  form = this.fb.group({
    rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    title: ['', [Validators.required, Validators.minLength(3)]],
    comment: ['', [Validators.required, Validators.minLength(10)]],
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly proposalsService: ProposalsService,
    private readonly reviewsService: ReviewsService,
    private readonly authService: AuthService,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    const proposalId = this.route.snapshot.paramMap.get('id');
    if (!proposalId) {
      this.loading = false;
      this.error = 'Missing proposal id.';
      return;
    }

    this.proposalsService.getProposal(proposalId).subscribe({
      next: (response) => {
        this.proposal = response.proposal;
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load proposal for review:', error);
        this.error = 'Unable to load proposal.';
        this.loading = false;
      },
    });
  }

  get revieweeLabel(): string {
    if (!this.proposal) {
      return 'User';
    }

    if (this.role === 'freelancer') {
      return [this.proposal.client?.first_name, this.proposal.client?.last_name].filter(Boolean).join(' ') || this.proposal.client?.email || 'Client';
    }

    return [this.proposal.freelancer?.first_name, this.proposal.freelancer?.last_name].filter(Boolean).join(' ') || this.proposal.freelancer?.email || 'Freelancer';
  }

  goBack(): void {
    void this.router.navigate(['/proposal', this.proposal?.id || '']);
  }

  submit(): void {
    if (!this.proposal || this.form.invalid || this.submitting) {
      this.form.markAllAsTouched();
      return;
    }

    const revieweeId = this.role === 'freelancer' ? this.proposal.client?.id : this.proposal.freelancer?.id;
    if (!revieweeId) {
      void this.presentToast('Missing review target.', 'danger');
      return;
    }

    this.submitting = true;
    this.reviewsService.createReview({
      reviewee_id: revieweeId,
      proposal_id: this.proposal.id,
      rating: Number(this.form.value.rating || 5),
      title: this.form.value.title || '',
      comment: this.form.value.comment || '',
      is_public: true,
    }).subscribe({
      next: async () => {
        this.submitting = false;
        await this.presentToast('Review submitted.');
        void this.router.navigateByUrl('/profile');
      },
      error: async (error) => {
        console.error('Failed to submit review:', error);
        this.submitting = false;
        await this.presentToast(error?.error?.error || 'Unable to submit review.', 'danger');
      },
    });
  }

  goToOffers(): void {
    void this.router.navigateByUrl('/view-offers');
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigateByUrl('/login');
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

