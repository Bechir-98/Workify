import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GigService } from '../../../services/api/gig/gig.service';
import { ToastController } from '@ionic/angular';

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

  constructor(
    private gigService: GigService,
    private router: Router,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.loadMyGigs();
  }

  loadMyGigs() {
    this.loading = true;
    this.gigService.getMyGigs().subscribe({
      next: (response) => {
        this.gigs = response.gigs || [];
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.error || 'Unable to load your gigs.';
        this.loading = false;
      },
    });
  }

  openGig(gigId: string) {
    this.router.navigate(['/gig-detail', gigId]);
  }

  createGig() {
    this.router.navigate(['/create-gig']);
  }

  async copyMessage(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 1800,
      position: 'bottom',
    });
    await toast.present();
  }
}
