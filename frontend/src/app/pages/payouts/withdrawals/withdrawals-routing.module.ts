import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WithdrawalsPage } from './withdrawals.page';

const routes: Routes = [
  {
    path: '',
    component: WithdrawalsPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class WithdrawalsPageRoutingModule {}

