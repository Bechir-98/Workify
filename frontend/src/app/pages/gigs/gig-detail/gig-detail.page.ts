import { Component, Injector, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { AlertController, ToastController } from '@ionic/angular';
import { GigService } from '../../../services/api/gig/gig.service';
import { AuthService } from '../../../services/api/auth/auth.service';
import { ReportsService } from '../../../services/api/reports/reports.service';
import { MessagesService } from '../../../services/api/messages/messages.service';

@Component({
  selector: 'app-gig-detail',
  templateUrl: './gig-detail.page.html',
  styleUrls: ['./gig-detail.page.scss'],
  standalone: false,
})
export class GigDetailPage implements OnInit {
  gig: any = null;
  editableGig: any = null;
  isOwner = false;
  isEditing = false;
  loading = true;
  saving = false;
  error = '';

  categories: string[] = ['Design', 'Writing', 'Development', 'Marketing', 'AI', 'Video', 'Music', 'Photography', 'Translation', 'Consulting'];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private gigService: GigService,
    private toastController: ToastController,
    private alertController: AlertController,
    private authService: AuthService,
    private reportsService: ReportsService,
    private messagesService: MessagesService,
  ) {}

  ngOnInit() {
    const gigId = this.route.snapshot.paramMap.get('id');
    if (!gigId) {
      this.loading = false;
      this.error = 'Gig not found.';
      return;
    }

    this.loadGig(gigId);
  }

  loadGig(gigId: string): void {
    this.loading = true;
    this.gigService.getGigById(gigId).subscribe({
      next: (response) => {
        this.gig = response.gig;
        this.editableGig = {
          title: this.gig.title || '',
          description: this.gig.description || '',
          category: this.gig.category || 'Development',
          price: this.gig.price ?? 0,
          location: this.gig.location || 'Remote',
          delivery: this.gig.delivery || '3 days',
          image: this.gig.image || '',
          detailed_description: this.gig.detailed_description || '',
        };

        const currentUserId = localStorage.getItem('userId');
        this.isOwner = !!currentUserId && String(this.gig?.freelancer?.id || '') === String(currentUserId);
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.error || 'Unable to load gig details.';
        this.loading = false;
      },
    });
  }

  async saveChanges() {
    if (!this.gig?.id) {
      return;
    }

    this.saving = true;
    const payload = {
      ...this.editableGig,
      price: Number(this.editableGig.price),
    };

    this.gigService.updateGig(this.gig.id, payload).subscribe({
      next: async (response) => {
        this.saving = false;
        this.gig = response.gig;
        this.isEditing = false; // Close edit mode on save
        await this.presentToast('Gig updated successfully.', 'success');
      },
      error: async (err) => {
        this.saving = false;
        await this.presentToast(err.error?.error || 'Failed to update gig.', 'danger');
      },
    });
  }

  toggleEditMode() {
    this.isEditing = !this.isEditing;
    if (this.isEditing) {
      // Refresh form data
      this.editableGig = { ...this.editableGig };
    }
  }

  async deleteGig() {
    if (!this.gig?.id) {
      return;
    }

    const alert = await this.alertController.create({
      header: 'Delete Gig',
      message: 'Are you sure you want to delete this gig? This action cannot be undone.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          cssClass: 'alert-button-danger',
          handler: () => {
            this.saving = true;
            this.gigService.deleteGig(this.gig.id).subscribe({
              next: async () => {
                this.saving = false;
                await this.presentToast('Gig deleted successfully.', 'success');
                this.router.navigate(['/my-gigs']);
              },
              error: async (err) => {
                this.saving = false;
                await this.presentToast(err.error?.error || 'Failed to delete gig.', 'danger');
              },
            });
          },
        },
      ],
    });

    await alert.present();
  }

  goBack() {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate(['/home']);
    }
  }

  contactFreelancer(): void {
    const freelancerId = this.gig?.freelancer?.id;
    if (!freelancerId) {
      void this.presentToast('Freelancer contact is not available.', 'warning');
      return;
    }

    const currentUserId = localStorage.getItem('userId') || '';
    this.messagesService.startConversation(currentUserId, freelancerId).subscribe({
      next: (response) => {
        const otherUser = response.other_user || {};
        void this.router.navigate(['/chat', response.conversation_id], {
          queryParams: {
            recipientId: otherUser.id || freelancerId,
            name: `${otherUser.first_name || ''} ${otherUser.last_name || ''}`.trim() || otherUser.email || 'Freelancer',
            avatar: otherUser.avatar || '',
            isOnline: otherUser.is_online ?? false,
          },
        }).then(() => {
          // Close the current window/tab after redirecting to chat
          window.close();
        }).catch(() => {
          // Fallback: if window.close() fails (most browsers block it), just go back
          this.goBack();
        });
      },
      error: async () => {
        await this.presentToast('Unable to start conversation.', 'danger');
      },
    });
  }

  get canReport(): boolean {
    return this.authService.isLoggedIn() && !!this.gig?.id && !this.isOwner;
  }

  async reportGig(): Promise<void> {
    if (!this.gig?.id) {
      return;
    }

    const alert = await this.alertController.create({
      header: 'Report gig',
      message: 'Tell us what is wrong with this gig. Admin will review it.',
      inputs: [
        {
          name: 'reason',
          type: 'text',
          placeholder: 'Reason (required)',
        },
        {
          name: 'details',
          type: 'textarea',
          placeholder: 'Details (optional)',
        },
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Submit',
          handler: (data) => {
            const reason = (data?.reason || '').trim();
            const details = (data?.details || '').trim();
            if (!reason) {
              void this.presentToast('Reason is required.', 'warning');
              return false;
            }

            this.reportsService.createGigReport({
              gigId: this.gig.id,
              reason,
              details,
            }).subscribe({
              next: async () => {
                await this.presentToast('Report submitted.', 'success');
              },
              error: async (err) => {
                await this.presentToast(err?.error?.error || 'Unable to submit report.', 'danger');
              },
            });

            return true;
          },
        },
      ],
    });

    await alert.present();
  }

  async presentToast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastController.create({
      message,
      duration: 2200,
      position: 'bottom',
      color,
    });
    await toast.present();
  }
}
