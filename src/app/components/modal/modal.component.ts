import { ApiService } from './../../services/api.service';
import { Component, OnInit, Input } from '@angular/core';
import { ModalController, NavParams } from '@ionic/angular';

import { SliderComponent } from '../slider/slider.component';

@Component({
  selector: 'app-modal',
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss']
})
export class ModalComponent implements OnInit {
  @Input() value: number;
  slideOpts = {
    initialSlide: 1,
    speed: 400
  };
  caseData: any;
  images: any;
  constructor(
    private modalController: ModalController,
    private api: ApiService,
    public navParams: NavParams
  ) { }

  async ngOnInit() {
    this.caseData = this.navParams.get('caseDetails');
    await this.api
      .getApiData('gallery?case_id=' + this.caseData.case_id, true)
      .then(
        async (res: any) => {
          this.images = await res.gallery;
        },
        err => alert('ngOnInit:=>' + JSON.stringify(err)));
  }

  /***:- open-gallary -:***/
  async openSlides(indx) {
    const modal = await this.modalController.create({
      component: SliderComponent,
      componentProps: { caseImages: this.images, intSlide: indx }
    });
    return await modal.present();
  }

  closeModal() {
    this.modalController.dismiss();
  }
}
