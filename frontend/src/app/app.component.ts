import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  showBottomNav = true;

  constructor(private router: Router) {
    router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        // Admin screens use their own footer/navigation.
        const hiddenRoutes = ['/login', '/register', '/profile-setup', '/admin'];
        this.showBottomNav = !hiddenRoutes.some((r) => event.urlAfterRedirects.startsWith(r));
      }
    });
  }
}
