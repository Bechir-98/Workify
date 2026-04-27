import { Component, OnInit } from '@angular/core';
import { GigService } from '../../../services/api/gig/gig.service';

@Component({
  selector: 'app-earnings-history',
  templateUrl: './earnings-history.page.html',
  styleUrls: ['./earnings-history.page.scss'],
  standalone: false,
})
export class EarningsHistoryPage implements OnInit {
  gigs: any[] = [];
  loading = true;
  error = '';
  totalOrders = 0;
  estimatedEarnings = 0;

  constructor(private gigService: GigService) {}

  ngOnInit() {
    this.loadHistory();
  }

  loadHistory() {
    this.loading = true;
    this.gigService.getMyGigs(1, 50).subscribe({
      next: (response) => {
        this.gigs = response.gigs || [];
        this.totalOrders = this.gigs.reduce((sum, gig) => sum + Number(gig.orders || 0), 0);
        this.estimatedEarnings = this.gigs.reduce((sum, gig) => sum + (Number(gig.price || 0) * Number(gig.orders || 0)), 0);
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.error || 'Unable to load earnings history.';
        this.loading = false;
      },
    });
  }
}
