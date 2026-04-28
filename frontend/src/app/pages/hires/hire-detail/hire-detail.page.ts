import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../../services/api/auth/auth.service';
import { HireItem, HireMilestone, HiresService } from '../../../services/api/hires/hires.service';

@Component({
  selector: 'app-hire-detail',
  templateUrl: './hire-detail.page.html',
  styleUrls: ['./hire-detail.page.scss'],
  standalone: false,
})
export class HireDetailPage implements OnInit {
  loading = true;
  error: string | null = null;
  hire: HireItem | null = null;

  newMilestoneTitle = '';
  newMilestoneAmount: number | null = null;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly hiresService: HiresService,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  get role(): 'client' | 'freelancer' | 'admin' {
    return this.authService.getStoredUserRole();
  }

  load(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error = 'Hire not found.';
      this.loading = false;
      return;
    }

    this.loading = true;
    this.error = null;

    const scope = this.role === 'client' ? 'client' : 'freelancer';
    this.hiresService.getMyHires(scope).subscribe({
      next: (response) => {
        this.hire = (response.hires || []).find((h) => h.id === id) || null;
        if (!this.hire) {
          this.error = 'Hire not found or not accessible.';
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load hire:', error);
        this.error = 'Unable to load hire right now.';
        this.loading = false;
      },
    });
  }

  goBack(): void {
    void this.router.navigateByUrl('/hires');
  }

  canCreateMilestone(): boolean {
    return this.role === 'client' && !!this.hire && this.hire.status === 'active';
  }

  addMilestone(): void {
    if (!this.hire) return;
    const title = this.newMilestoneTitle.trim();
    const amount = this.newMilestoneAmount;
    if (!title || !amount || amount <= 0) return;

    this.hiresService.createMilestone(this.hire.id, { title, amount }).subscribe({
      next: async (res) => {
        this.hire = res?.hire || this.hire;
        this.newMilestoneTitle = '';
        this.newMilestoneAmount = null;
        await this.presentToast('Milestone created.');
      },
      error: async (err) => {
        await this.presentToast(err?.error?.error || 'Unable to create milestone.', 'danger');
      },
    });
  }

  actionLabel(m: HireMilestone): string {
    if (this.role === 'freelancer' && (m.status === 'pending' || m.status === 'approved')) return 'Submit';
    if (this.role === 'client' && m.status === 'submitted') return 'Approve';
    if (this.role === 'client' && m.status === 'approved') return 'Pay';
    return '';
  }

  nextStatus(m: HireMilestone): HireMilestone['status'] | null {
    if (this.role === 'freelancer' && (m.status === 'pending' || m.status === 'approved')) return 'submitted';
    if (this.role === 'client' && m.status === 'submitted') return 'approved';
    if (this.role === 'client' && m.status === 'approved') return 'paid';
    return null;
  }

  act(m: HireMilestone): void {
    const status = this.nextStatus(m);
    if (!status) return;
    this.hiresService.updateMilestoneStatus(m.id, status).subscribe({
      next: async (res) => {
        this.hire = res?.hire || this.hire;
        await this.presentToast('Updated.');
      },
      error: async (err) => {
        await this.presentToast(err?.error?.error || 'Unable to update milestone.', 'danger');
      },
    });
  }

  private async presentToast(message: string, color: 'success' | 'danger' = 'success'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2200,
      position: 'top',
      color,
    });
    await toast.present();
  }
}

