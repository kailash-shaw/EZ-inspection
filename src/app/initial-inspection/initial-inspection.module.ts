import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Routes, RouterModule } from '@angular/router';

import { IonicModule } from '@ionic/angular';

import { InitialInspectionPage } from './initial-inspection.page';

const routes: Routes = [
  {
    path: '',
    component: InitialInspectionPage
  }
];
import { SharedModule } from '../shared/shared.module';
import { ImageViewerComponent } from '../shared/components/image-viewer/image-viewer.component';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    RouterModule.forChild(routes)
  ],
  entryComponents: [ImageViewerComponent],
  declarations: [InitialInspectionPage]
})
export class InitialInspectionPageModule {}
