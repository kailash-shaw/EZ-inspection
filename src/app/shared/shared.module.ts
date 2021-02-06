import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { LogOutDirective } from './directives/log-out.directive';
import { SafeHtmlPipe } from './pipes/safe-html.pipe';

import { AccordianComponent } from './components/accordian/accordian.component';
import { ImageViewerComponent } from './components/image-viewer/image-viewer.component';

@NgModule({
  declarations: [
    LogOutDirective,
    SafeHtmlPipe,
    AccordianComponent,
    ImageViewerComponent
  ],

  imports: [CommonModule, IonicModule],
  // entryComponents: [ImageViewerComponent],
  exports: [
    LogOutDirective,
    SafeHtmlPipe,
    AccordianComponent,
    ImageViewerComponent,
    CommonModule,
    IonicModule
  ]
})
export class SharedModule {}
