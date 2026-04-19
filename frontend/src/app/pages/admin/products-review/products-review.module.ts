import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { AdminProductsReviewPageRoutingModule } from './products-review-routing.module';
import { AdminProductsReviewPage } from './products-review.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    AdminProductsReviewPageRoutingModule,
  ],
  declarations: [AdminProductsReviewPage],
})
export class AdminProductsReviewPageModule {}
