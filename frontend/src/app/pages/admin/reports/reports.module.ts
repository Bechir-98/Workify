import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

import { AdminReportsPageRoutingModule } from './reports-routing.module';
import { AdminReportsPage } from './reports.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    AdminReportsPageRoutingModule,
  ],
  declarations: [AdminReportsPage],
})
export class AdminReportsPageModule {}

