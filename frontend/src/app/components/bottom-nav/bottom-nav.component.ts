import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/api/auth/auth.service';

@Component({
  selector: 'app-bottom-nav',
  templateUrl: './bottom-nav.component.html',
  styleUrls: ['./bottom-nav.component.scss'],
  standalone:false
})
export class BottomNavComponent {

  private readonly baseNavItems = [
    { label: 'Home', icon: 'grid-outline', route: '/home' },
    { label: 'Inbox', icon: 'chatbox-outline', route: '/inbox' },
  ];

  private readonly adminNavItems = [
    { label: 'Users', icon: 'people-outline', route: '/users' },
  ];

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
  ) {}

  get navItems() {
    const role = this.authService.getStoredUserRole();
    return role === 'admin'
      ? [...this.baseNavItems, ...this.adminNavItems]
      : this.baseNavItems;
  }

  get profileRoute(): string {
    return this.authService.getProfileRoute();
  }

  isActive(route: string): boolean {
    return this.router.url === route || this.router.url.startsWith(`${route}/`);
  }

  navigate(route: string) {
    this.router.navigateByUrl(route);
  }
}
