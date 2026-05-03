import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../../services/api/auth/auth.service';
import { ProposalsService } from '../../../services/api/proposals/proposals.service';

@Component({
  selector: 'app-proposal-create',
  templateUrl: './proposal-create.page.html',
  styleUrls: ['./proposal-create.page.scss'],
  standalone: false,
})
export class ProposalCreatePage implements OnInit {
  loading = false;
  submitting = false;
  error: string | null = null;
  role = this.authService.getStoredUserRole();
  offerId: string | null = null;
  offerTitle: string | null = null;

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    description: ['', [Validators.required, Validators.minLength(20)]],
    budget: [0, [Validators.required, Validators.min(1)]],
    targetEmail: ['', [Validators.email]],
    gigId: [''],
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly proposalsService: ProposalsService,
    private readonly authService: AuthService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.offerId = this.route.snapshot.queryParamMap.get('offerId');
    this.offerTitle = this.route.snapshot.queryParamMap.get('title');
    const budget = Number(this.route.snapshot.queryParamMap.get('budget') || 0);

    if (this.offerId) {
      this.form.patchValue({
        title: this.offerTitle ? `Proposal for ${this.offerTitle}` : '',
        budget: Number.isFinite(budget) ? budget : 0,
      });
      this.form.get('targetEmail')?.clearValidators();
      this.form.get('targetEmail')?.updateValueAndValidity();
    } else {
      this.form.get('targetEmail')?.setValidators([Validators.required, Validators.email]);
      this.form.get('targetEmail')?.updateValueAndValidity();
    }
  }

  goBack(): void {
    void this.router.navigateByUrl('/view-offers');
  }

  goToStore(): void {
    void this.router.navigateByUrl('/store');
  }

  submit(): void {
    if (this.form.invalid || this.submitting) {
      this.form.markAllAsTouched();
      return;
    }

    const values = this.form.getRawValue();
    this.submitting = true;
    this.error = null;

    const payload = this.offerId
      ? {
        title: values.title || '',
        description: values.description || '',
        budget: Number(values.budget || 0),
        offer_id: this.offerId,
        gig_id: values.gigId || undefined,
      }
      : this.role === 'freelancer'
      ? {
        title: values.title || '',
        description: values.description || '',
        budget: Number(values.budget || 0),
        client_email: values.targetEmail || '',
        gig_id: values.gigId || undefined,
      }
      : {
        title: values.title || '',
        description: values.description || '',
        budget: Number(values.budget || 0),
        freelancer_email: values.targetEmail || '',
        gig_id: values.gigId || undefined,
      };

    this.proposalsService.createProposal(payload).subscribe({
      next: async () => {
        this.submitting = false;
        await this.presentToast('Proposal created.');
        void this.router.navigateByUrl('/view-offers');
      },
      error: async (error) => {
        console.error('Failed to create proposal:', error);
        this.submitting = false;
        this.error = error?.error?.error || 'Unable to create proposal.';
        await this.presentToast(this.error || 'Unable to create proposal.', 'danger');
      },
    });
  }

  async logout(): Promise<void> {
    this.authService.logout();
    await this.router.navigateByUrl('/login');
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
