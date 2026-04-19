import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { ClientReviewsPageRoutingModule } from './client-reviews-routing.module';
import { ClientReviewsPage } from './client-reviews.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    ClientReviewsPageRoutingModule,
  ],
  declarations: [ClientReviewsPage],
})
export class ClientReviewsPageModule {}
