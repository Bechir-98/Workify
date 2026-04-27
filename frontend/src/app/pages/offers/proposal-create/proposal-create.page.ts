import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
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

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    description: ['', [Validators.required, Validators.minLength(20)]],
    budget: [0, [Validators.required, Validators.min(1)]],
    targetEmail: ['', [Validators.required, Validators.email]],
    gigId: [''],
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly proposalsService: ProposalsService,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {}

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

    const payload = this.role === 'freelancer'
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
