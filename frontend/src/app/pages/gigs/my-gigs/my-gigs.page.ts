import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GigService } from '../../../services/api/gig/gig.service';
import { ToastController, AlertController } from '@ionic/angular';

@Component({
  selector: 'app-my-gigs',
  templateUrl: './my-gigs.page.html',
  styleUrls: ['./my-gigs.page.scss'],
  standalone: false,
})
export class MyGigsPage implements OnInit {
  gigs: any[] = [];
  loading = true;
  error = '';
  searchQuery = '';

  constructor(
    private gigService: GigService,
    private router: Router,
    private toastController: ToastController,
    private alertCtrl: AlertController
  ) {}

  ngOnInit() {
    this.loadMyGigs();
  }

  get activeGigs(): number {
    return this.gigs.filter(g => g.status === 'active').length;
  }

  get pendingGigs(): number {
    return this.gigs.filter(g => g.status === 'pending').length;
  }

  get totalViews(): number {
    return this.gigs.reduce((sum, g) => sum + (Number(g.views) || 0), 0);
  }

  get filteredGigs(): any[] {
    const query = this.searchQuery.toLowerCase().trim();
    if (!query) return this.gigs;

    return this.gigs.filter(gig =>
      gig.title?.toLowerCase().includes(query) ||
      gig.description?.toLowerCase().includes(query) ||
      gig.status?.toLowerCase().includes(query) ||
      gig.category?.toLowerCase().includes(query)
    );
  }

  loadMyGigs(event?: any) {
    if (!event) this.loading = true;
    this.gigService.getMyGigs().subscribe({
      next: (response) => {
        this.gigs = response.gigs || [];
        this.loading = false;
        if (event) event.target.complete();
      },
      error: (err) => {
        this.error = err.error?.error || 'Unable to load your gigs.';
        this.loading = false;
        if (event) event.target.complete();
      },
    });
  }

  handleRefresh(event: any) {
    this.loadMyGigs(event);
  }

  openGig(gigId: string) {
    this.router.navigate(['/gig-detail', gigId]);
  }

  editGig(gigId: string, event: Event) {
    event.stopPropagation();
    this.router.navigate(['/edit-gig', gigId]);
  }

  async deleteGig(gigId: string, event: Event) {
    event.stopPropagation();

    const alert = await this.alertCtrl.create({
      header: 'Delete Gig',
      message: 'Are you sure you want to delete this gig? This action cannot be undone.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.gigService.deleteGig(gigId).subscribe({
              next: () => {
                this.gigs = this.gigs.filter(g => g.id !== gigId);
                this.presentToast('Gig deleted successfully.');
              },
              error: (err) => {
                this.presentToast(err.error?.error || 'Failed to delete gig.', 'danger');
              },
            });
          },
        },
      ],
    });

    await alert.present();
  }

  createGig() {
    this.router.navigate(['/create-gig']);
  }

  async presentToast(message: string, color: 'success' | 'danger' = 'success') {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'bottom',
      color,
    });
    await toast.present();
  }
}
