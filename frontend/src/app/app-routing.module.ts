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
    path: 'password-reset',
    canActivate: [NoAuthGuard],
    loadChildren: () => import('./pages/auth/password-reset/password-reset.module').then(m => m.PasswordResetPageModule)
  },
  {
    path: 'password-reset/confirm',
    canActivate: [NoAuthGuard],
    loadChildren: () => import('./pages/auth/password-reset-confirm/password-reset-confirm.module').then(m => m.PasswordResetConfirmPageModule)
  },

  {
    path: 'profile-setup',
    canActivate: [AuthGuard],
    data: { roles: ['freelancer'] },
    loadChildren: () => import('./pages/profile-setup/profile-setup.module').then( m => m.ProfileSetupPageModule)
  },

  {
    path: 'inbox',
    loadChildren: () => import('./pages/message/inbox/inbox.module').then( m => m.InboxPageModule)}
    ,
  {
    path: 'job-marketplace',
    loadChildren: () =>
      import('./pages/job-marketplace/job-marketplace.module').then(m => m.JobMarketplacePageModule)
  },
  {
    path: 'gig-detail/:id',
    loadChildren: () =>
      import('./pages/gigs/gig-detail/gig-detail.module').then(m => m.GigDetailPageModule)
  },
  {
    path: 'create-gig',
    canActivate: [AuthGuard],
    data: { roles: ['freelancer'] },
    loadChildren: () =>
      import('./pages/gigs/create-gig/create-gig.module').then(m => m.CreateGigPageModule)
  },
  {
    path: 'my-gigs',
    canActivate: [AuthGuard],
    data: { roles: ['freelancer'] },
    loadChildren: () =>
      import('./pages/gigs/my-gigs/my-gigs.module').then(m => m.MyGigsPageModule)
  },
  {
    path: 'earnings-history',
    canActivate: [AuthGuard],
    data: { roles: ['freelancer'] },
    loadChildren: () =>
      import('./pages/gigs/earnings-history/earnings-history.module').then(m => m.EarningsHistoryPageModule)
  },
  {
    path: 'store',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/store/storefront/storefront.module').then(m => m.StorefrontPageModule)
  },
  {
    path: 'purchases',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/store/purchases/purchases.module').then(m => m.PurchasesPageModule)
  },
  {
    path: 'submit-product',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/store/submit-product/submit-product.module').then(m => m.SubmitProductPageModule)
  },
  {
    path: 'my-products',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/store/my-products/my-products.module').then(m => m.MyProductsPageModule)
  },
  {
    path: 'hires',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/hires/hires.module').then(m => m.HiresPageModule)
  },
  {
    path: 'hire/:id',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/hires/hire-detail/hire-detail.module').then(m => m.HireDetailPageModule)
  },
  {
    path: 'withdrawals',
    canActivate: [AuthGuard],
    data: { roles: ['freelancer'] },
    loadChildren: () =>
      import('./pages/payouts/withdrawals/withdrawals.module').then(m => m.WithdrawalsPageModule)
  },
  {
    path: 'view-offers',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/offers/offers.module').then(m => m.OffersPageModule)
  },
  {
    path: 'new-proposal',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/offers/proposal-create/proposal-create.module').then(m => m.ProposalCreatePageModule)
  },
  {
    path: 'proposal/:id/review',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/offers/proposal-review/proposal-review.module').then(m => m.ProposalReviewPageModule)
  },
  {
    path: 'proposal/:id',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/offers/proposal-detail/proposal-detail.module').then(m => m.ProposalDetailPageModule)
  },

  {
        path: 'chat/:id',
        loadChildren: () =>
          import('./pages/message/chat/chat.module').then(m => m.ChatPageModule)
      },
  {
    path: 'home',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/home/home.module').then(m => m.HomePageModule)
  },
  {
    path: 'profile',
    canActivate: [AuthGuard],
    data: { roles: ['freelancer'] },
    loadChildren: () =>
      import('./pages/profile/freelancer-profile/freelancer-profile.module').then(m => m.FreelancerProfilePageModule)
  },
  {
    path: 'client/profile',
    canActivate: [AuthGuard],
    data: { roles: ['client'] },
    loadChildren: () =>
      import('./pages/profile/client-profile/client-edit-profile/client-edit-profile.module').then(m => m.ClientEditProfilePageModule)
  },
  {
    path: 'client/profile/reviews',
    canActivate: [AuthGuard],
    data: { roles: ['client'] },
    loadChildren: () =>
      import('./pages/profile/client-profile/client-reviews/client-reviews.module').then(m => m.ClientReviewsPageModule)
  },
  {
    path: 'client/hires',
    canActivate: [AuthGuard],
    data: { roles: ['client'] },
    loadChildren: () =>
      import('./pages/profile/client-profile/client-hires/client-hires.module').then(m => m.ClientHiresPageModule)
  },
  {
    path: 'users',
    canActivate: [AuthGuard],
    data: { roles: ['admin'] },
    loadChildren: () =>
      import('./pages/users/users.module').then(m => m.UsersPageModule)
  },
  {
    path: 'directory',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/directory/directory.module').then(m => m.DirectoryPageModule)
  },
  {
    path: 'admin',
    canActivate: [AuthGuard],
    data: { roles: ['admin'] },
    loadChildren: () =>
      import('./pages/admin/dashboard/dashboard.module').then(m => m.AdminDashboardPageModule)
  },
  {
    path: 'admin/products-review',
    canActivate: [AuthGuard],
    data: { roles: ['admin'] },
    loadChildren: () =>
      import('./pages/admin/products-review/products-review.module').then(m => m.AdminProductsReviewPageModule)
  },
  {
    path: 'admin/gigs-review',
    canActivate: [AuthGuard],
    data: { roles: ['admin'] },
    loadChildren: () =>
      import('./pages/admin/gigs-review/gigs-review.module').then(m => m.AdminGigsReviewPageModule)
  },
  {
    path: 'admin/freelancer-verifications',
    canActivate: [AuthGuard],
    data: { roles: ['admin'] },
    loadChildren: () =>
      import('./pages/admin/freelancer-verifications/freelancer-verifications.module').then(m => m.FreelancerVerificationsPageModule)
  },
  {
    path: 'admin/reports',
    canActivate: [AuthGuard],
    data: { roles: ['admin'] },
    loadChildren: () =>
      import('./pages/admin/reports/reports.module').then(m => m.AdminReportsPageModule)
  },
  {
    path: 'admin/withdrawals',
    canActivate: [AuthGuard],
    data: { roles: ['admin'] },
    loadChildren: () =>
      import('./pages/admin/withdrawals/withdrawals.module').then(m => m.AdminWithdrawalsPageModule)
  },
  {
    path: 'admin/users-manage',
    canActivate: [AuthGuard],
    data: { roles: ['admin'] },
    loadChildren: () =>
      import('./pages/admin/users-manage/users-manage.module').then(m => m.AdminUsersManagePageModule)
  },
  {
    path: 'admin/reference-data',
    canActivate: [AuthGuard],
    data: { roles: ['admin'] },
    loadChildren: () =>
      import('./pages/admin/reference-data/reference-data.module').then(m => m.ReferenceDataPageModule)
  },
  {
    path: '',
    redirectTo: 'job-marketplace',
    pathMatch: 'full'
  }
,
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
