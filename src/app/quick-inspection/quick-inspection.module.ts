import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Routes, RouterModule } from '@angular/router';

import { IonicModule } from '@ionic/angular';

import { QuickInspectionPage } from './quick-inspection.page';
import { SharedModule } from '../shared/shared.module';
import { ImageViewerComponent } from '../shared/components/image-viewer/image-viewer.component';

const routes: Routes = [
  {
    path: '',
    component: QuickInspectionPage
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
  entryComponents: [ImageViewerComponent],
  declarations: [QuickInspectionPage]
})
export class QuickInspectionPageModule {}
