import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { AdminDashboardPageRoutingModule } from './dashboard-routing.module';
import { AdminDashboardPage } from './dashboard.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    AdminDashboardPageRoutingModule,
  ],
  declarations: [AdminDashboardPage],
})
export class AdminDashboardPageModule {}
