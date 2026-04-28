import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { HireDetailPageRoutingModule } from './hire-detail-routing.module';
import { HireDetailPage } from './hire-detail.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    HireDetailPageRoutingModule,
  ],
  declarations: [HireDetailPage],
})
export class HireDetailPageModule {}

