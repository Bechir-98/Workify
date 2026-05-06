import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../../services/api/auth/auth.service';
import { ProposalItem, ProposalsService } from '../../../services/api/proposals/proposals.service';

@Component({
  selector: 'app-proposal-detail',
  templateUrl: './proposal-detail.page.html',
  styleUrls: ['./proposal-detail.page.scss'],
  standalone: false,
})
export class ProposalDetailPage implements OnInit {
  loading = true;
  error: string | null = null;
  proposal: ProposalItem | null = null;
  role = this.authService.getStoredUserRole();
  processing = false;
  deleting = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly proposalsService: ProposalsService,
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

    this.loadProposal(proposalId);
  }

  loadProposal(proposalId: string): void {
    this.loading = true;
    this.error = null;

    this.proposalsService.getProposal(proposalId).subscribe({
      next: (response) => {
        this.proposal = response.proposal;
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load proposal:', error);
        this.error = 'Unable to load proposal details.';
        this.loading = false;
      },
    });
  }

  updateStatus(status: 'pending' | 'accepted' | 'rejected' | 'withdrawn'): void {
    if (!this.proposal || this.processing) {
      return;
    }

    this.processing = true;
    this.proposalsService.updateStatus(this.proposal.id, status).subscribe({
      next: async (response) => {
        this.proposal = response.proposal;
        this.processing = false;
        await this.presentToast(`Proposal ${status}.`);
      },
      error: async (error) => {
        console.error('Failed to update proposal:', error);
        this.processing = false;
        await this.presentToast('Unable to update proposal right now.', 'danger');
      },
    });
  }

  async goBack(): Promise<void> {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }

    await this.router.navigateByUrl('/view-offers');
  }

  goToOffers(): void {
    void this.router.navigateByUrl('/view-offers');
  }

  goToStore(): void {
    void this.router.navigateByUrl('/store');
  }

  deleteProposal(): void {
    if (!this.proposal || this.deleting) {
      return;
    }

    this.deleting = true;
    this.proposalsService.deleteProposal(this.proposal.id).subscribe({
      next: async () => {
        this.deleting = false;
        await this.presentToast('Proposal deleted.');
        await this.goBack();
      },
      error: async () => {
        this.deleting = false;
        await this.presentToast('Failed to delete proposal.', 'danger');
      },
    });
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigateByUrl('/login');
  }

  get partnerLabel(): string {
    if (!this.proposal) {
      return 'Unknown';
    }

    if (this.role === 'freelancer') {
      return [this.proposal.client?.first_name, this.proposal.client?.last_name].filter(Boolean).join(' ') || this.proposal.client?.email || 'Client';
    }

    return [this.proposal.freelancer?.first_name, this.proposal.freelancer?.last_name].filter(Boolean).join(' ') || this.proposal.freelancer?.email || 'Freelancer';
  }

  get statusTone(): string {
    return `status--${this.proposal?.status || 'pending'}`;
  }

  get canDecide(): boolean {
    return this.role === 'freelancer' && this.proposal?.status === 'pending';
  }

  get canWithdraw(): boolean {
    return this.role === 'client' && this.proposal?.status === 'pending';
  }

  get canReview(): boolean {
    return !!this.proposal && this.proposal.status === 'accepted';
  }

  goToReview(): void {
    if (!this.proposal) {
      return;
    }

    void this.router.navigate(['/proposal', this.proposal.id, 'review']);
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
