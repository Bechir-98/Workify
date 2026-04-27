import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/api/auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    if (this.authService.isLoggedIn()) {
      const allowedRoles = route.data['roles'] as string[] | undefined;
      if (allowedRoles && allowedRoles.length) {
        const currentRole = this.authService.getStoredUserRole();
        if (!allowedRoles.includes(currentRole)) {
          this.router.navigateByUrl(this.authService.getProfileRoute(currentRole));
          return false;
        }
      }
      return true;
    }
    this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }
}
