import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Routes, RouterModule } from '@angular/router';

import { IonicModule } from '@ionic/angular';

import { InspectionDetailsPage } from './inspection-details.page';
import { SharedModule } from '../shared/shared.module';
import { ModalComponent } from '../components/modal/modal.component';

import { SliderComponent } from '../components/slider/slider.component';
import { from } from 'rxjs';

const routes: Routes = [
  {
    path: '',
    component: InspectionDetailsPage
  }
];

@NgModule({
  imports: [
    SharedModule,
    CommonModule,

    FormsModule,
    IonicModule,
    RouterModule.forChild(routes)
  ],
  exports: [ModalComponent, SliderComponent],
  entryComponents: [ModalComponent, SliderComponent],
  declarations: [InspectionDetailsPage, ModalComponent, SliderComponent]
})
export class InspectionDetailsPageModule {}
