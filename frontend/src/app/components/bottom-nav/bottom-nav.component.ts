import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/api/auth/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  activeRoutes?: string[];
}

@Component({
  selector: 'app-bottom-nav',
  templateUrl: './bottom-nav.component.html',
  styleUrls: ['./bottom-nav.component.scss'],
  standalone:false
})
export class BottomNavComponent {

  private readonly baseNavItems: NavItem[] = [
    { label: 'Home', icon: 'grid-outline', route: '/home', activeRoutes: ['/home', '/job-marketplace', '/gig-detail'] },
    { label: 'Store', icon: 'bag-handle-outline', route: '/store', activeRoutes: ['/store', '/submit-product', '/my-products'] },
    { label: 'Inbox', icon: 'chatbox-outline', route: '/inbox', activeRoutes: ['/inbox', '/chat'] },
  ];

  private readonly freelancerNavItems: NavItem[] = [
    { label: 'My Gigs', icon: 'briefcase-outline', route: '/my-gigs', activeRoutes: ['/my-gigs', '/create-gig'] },
    { label: 'Earnings', icon: 'wallet-outline', route: '/earnings-history', activeRoutes: ['/earnings-history', '/withdrawals'] },
  ];

  private readonly clientNavItems: NavItem[] = [
    { label: 'Hires', icon: 'people-outline', route: '/client/hires', activeRoutes: ['/client/hires', '/hires', '/hire'] },
    { label: 'Purchases', icon: 'receipt-outline', route: '/purchases' },
  ];

  private readonly adminNavItems: NavItem[] = [
    { label: 'Users', icon: 'people-outline', route: '/users' },
  ];

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
  ) {}

  get navItems() {
    const role = this.authService.getStoredUserRole();
    if (role === 'admin') {
      return [
        { label: 'Admin', icon: 'speedometer-outline', route: '/admin' },
        ...this.adminNavItems,
        { label: 'Inbox', icon: 'chatbox-outline', route: '/inbox', activeRoutes: ['/inbox', '/chat'] },
      ];
    }

    return role === 'client'
      ? [...this.baseNavItems, ...this.clientNavItems]
      : [...this.baseNavItems, ...this.freelancerNavItems];
  }

  get profileRoute(): string {
    return this.authService.getProfileRoute();
  }

  isActive(item: NavItem): boolean {
    const url = this.router.url.split('?')[0];
    const routes = item.activeRoutes || [item.route];
    return routes.some((route) => url === route || url.startsWith(`${route}/`));
  }

  navigate(route: string) {
    this.router.navigateByUrl(route);
  }
}
