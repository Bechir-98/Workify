import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';

import { EarningsHistoryPage } from './earnings-history.page';

const routes: Routes = [
  {
    path: '',
    component: EarningsHistoryPage,
  },
];

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    RouterModule.forChild(routes),
  ],
  declarations: [EarningsHistoryPage],
})
export class EarningsHistoryPageModule {}
