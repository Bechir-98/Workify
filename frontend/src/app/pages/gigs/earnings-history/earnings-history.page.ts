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
  thisMonthEarnings = 0;
  averagePerOrder = 0;
  earningsProgress = 0;
  currentPeriod = 'This Month';
  monthlyGoal = 5000;

  constructor(private gigService: GigService) {}

  ngOnInit() {
    this.loadHistory();
  }

  loadHistory() {
    this.loading = true;
    this.gigService.getMyGigs(1, 50).subscribe({
      next: (response) => {
        this.gigs = response.gigs || [];
        this.calculateMetrics();
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.error || 'Unable to load earnings history.';
        this.loading = false;
      },
    });
  }

  calculateMetrics() {
    this.totalOrders = this.gigs.reduce((sum, gig) => sum + Number(gig.orders || 0), 0);
    this.estimatedEarnings = this.gigs.reduce((sum, gig) => sum + (Number(gig.price || 0) * Number(gig.orders || 0)), 0);
    this.averagePerOrder = this.totalOrders > 0 ? this.estimatedEarnings / this.totalOrders : 0;
    this.thisMonthEarnings = this.estimatedEarnings * 0.3;
    this.earningsProgress = Math.min(100, Math.round((this.thisMonthEarnings / this.monthlyGoal) * 100));
  }

  getGigPercentage(gig: any): number {
    if (this.estimatedEarnings === 0) return 0;
    const gigEarnings = Number(gig.price || 0) * Number(gig.orders || 0);
    return Math.round((gigEarnings / this.estimatedEarnings) * 100);
  }

  togglePeriod() {
    if (this.currentPeriod === 'This Month') {
      this.currentPeriod = 'Last 3 Months';
      this.thisMonthEarnings = this.estimatedEarnings * 0.7;
    } else if (this.currentPeriod === 'Last 3 Months') {
      this.currentPeriod = 'This Year';
      this.thisMonthEarnings = this.estimatedEarnings;
    } else {
      this.currentPeriod = 'This Month';
      this.thisMonthEarnings = this.estimatedEarnings * 0.3;
    }
    this.earningsProgress = Math.min(100, Math.round((this.thisMonthEarnings / this.monthlyGoal) * 100));
  }
}
