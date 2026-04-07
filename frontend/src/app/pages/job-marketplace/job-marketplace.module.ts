import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { JobMarketplacePageRoutingModule } from './job-marketplace-routing.module';

import { JobMarketplacePage } from './job-marketplace.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    JobMarketplacePageRoutingModule
  ],
  declarations: [JobMarketplacePage]
})
export class JobMarketplacePageModule {}
