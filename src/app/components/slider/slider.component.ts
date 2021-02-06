import { Component, OnInit, Input } from '@angular/core';
import { ModalController, NavParams } from '@ionic/angular';

@Component({
  selector: 'app-slider',
  templateUrl: './slider.component.html',
  styleUrls: ['./slider.component.scss']
})
export class SliderComponent implements OnInit {
  @Input() imgSource = '';
  @Input() imgTitle = '';
  @Input() imgDescription = '';
  slideOpts = {
    centeredSlides: 'true',
    initialSlide: 1,
    speed: 400
  };
  images: any;
  constructor(
    private modalController: ModalController,
    public navParams: NavParams
  ) { }

  ngOnInit() {
    this.images = this.navParams.get('caseImages');
    this.slideOpts.initialSlide = this.navParams.get('intSlide');
  }

  closeModal() {
    this.modalController.dismiss();
  }
}
