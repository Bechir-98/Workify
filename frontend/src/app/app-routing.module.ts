import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { NoAuthGuard } from './guards/no-auth.guard';

const routes: Routes = [
  {
    path: 'login',
    canActivate: [NoAuthGuard],
    loadChildren: () =>
      import('./pages/auth/login/login.module').then(m => m.LoginPageModule)
  },

  {
    path: 'register',
    canActivate: [NoAuthGuard],
    loadChildren: () => import('./pages/auth/register/register.module').then( m => m.RegisterPageModule)
  },

  {
    path: 'profile-setup',
    canActivate: [AuthGuard],
    loadChildren: () => import('./profile-setup/profile-setup.module').then( m => m.ProfileSetupPageModule)
  },

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: '**',
    redirectTo: 'login'
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      preloadingStrategy: PreloadAllModules
    })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
