import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PasswordResetConfirmPage } from './password-reset-confirm.page';

const routes: Routes = [
  {
    path: '',
    component: PasswordResetConfirmPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PasswordResetConfirmPageRoutingModule {}

