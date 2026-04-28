import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/api/auth/auth.service';
import { HireItem, HiresService } from '../../services/api/hires/hires.service';

type HireTab = 'active' | 'past';

@Component({
  selector: 'app-hires',
  templateUrl: './hires.page.html',
  styleUrls: ['./hires.page.scss'],
  standalone: false,
})
export class HiresPage implements OnInit {
  loading = true;
  error: string | null = null;
  activeTab: HireTab = 'active';
  hires: HireItem[] = [];

  constructor(
    private readonly hiresService: HiresService,
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = null;
    const role = this.authService.getStoredUserRole();
    const scope = role === 'client' ? 'client' : 'freelancer';

    this.hiresService.getMyHires(scope).subscribe({
      next: (response) => {
        this.hires = response.hires || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load hires:', error);
        this.error = 'Unable to load hires right now.';
        this.loading = false;
      },
    });
  }

  setTab(tab: HireTab): void {
    this.activeTab = tab;
  }

  get visibleHires(): HireItem[] {
    if (this.activeTab === 'active') {
      return this.hires.filter((h) => h.status === 'active');
    }
    return this.hires.filter((h) => h.status !== 'active');
  }

  openHire(hire: HireItem): void {
    void this.router.navigate(['/hire', hire.id]);
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigateByUrl('/login');
  }

  trackByHire(_: number, hire: HireItem): string {
    return hire.id;
  }
}

