import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminWithdrawalsPage } from './withdrawals.page';

const routes: Routes = [
  {
    path: '',
    component: AdminWithdrawalsPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AdminWithdrawalsPageRoutingModule {}

