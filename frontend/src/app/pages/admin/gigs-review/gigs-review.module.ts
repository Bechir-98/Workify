import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';

import { AdminGigsReviewPage } from './gigs-review.page';

const routes: Routes = [
  {
    path: '',
    component: AdminGigsReviewPage,
  },
];

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    RouterModule.forChild(routes),
  ],
  declarations: [AdminGigsReviewPage],
})
export class AdminGigsReviewPageModule {}
