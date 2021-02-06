import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import {
  ToastController,
  Platform,
  LoadingController,
  AlertController
} from '@ionic/angular';
import { Geolocation } from '@ionic-native/geolocation/ngx';
import { ApiService } from '../services/api.service';
import { HelperService } from '../services/helper.service';
import { ActivatedRoute, Router } from '@angular/router';
declare var google: any;

@Component({
  selector: 'app-inspection-start',
  templateUrl: './inspection-start.page.html',
  styleUrls: ['./inspection-start.page.scss']
})
export class InspectionStartPage implements OnInit {
  @ViewChild('map') mapElement: ElementRef;

  map: any;
  usrPostion = {};
  mapOptions: any;

  location: any;
  infowindow: any;
  userLat: any;
  userLng: any;
  address: any;
  apiUrl = 'create_case';

  constructor(
    public alertCtrl: AlertController,
    public loadingCtrl: LoadingController,
    public toastCtrl: ToastController,
    private platform: Platform,
    public api: ApiService,
    private helperService: HelperService,
    private geolocation: Geolocation,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  async ngOnInit() {
    // this.address = 'kolkata testing';
    /***:- map env setup -:***/
    await this.platform.ready();

    const loading = await this.loadingCtrl.create();
    await loading.present();

    await this.geolocation
      .getCurrentPosition()
      .then(resp => {
        this.userLng = resp.coords.latitude.toString();
        this.userLat = resp.coords.longitude.toString();
      })
      .catch(err => alert('Error getting locatio:=>' + JSON.stringify(err)));

    this.mapOptions = {
      center: await new google.maps.LatLng(this.userLng, this.userLat), // { lat: parseFloat(this.userLat), lng: parseFloat(this.userLng) },
      zoom: 16,
      minZoom: 13,
      mapTypeId: google.maps.MapTypeId.ROADMAP
    };
    // this.map.setOptions(mapOptions);
    this.map = await new google.maps.Map(
      this.mapElement.nativeElement,
      this.mapOptions
    );

    const geocoder = await new google.maps.Geocoder();
    const infowindow = await new google.maps.InfoWindow();

    const marker = new google.maps.Marker({
      position: await new google.maps.LatLng(this.userLng, this.userLat),
      draggable: true,
      animation: google.maps.Animation.DROP,
      map: await this.map
    });

    await geocoder.geocode(
      { latLng: await new google.maps.LatLng(this.userLng, this.userLat) },
      async (results, status) => {
        if (status === google.maps.GeocoderStatus.OK) {
          if (results[0]) {
            await loading.dismiss();
            this.address = await results[0].formatted_address;
            infowindow.setContent(results[0].formatted_address);
            infowindow.open(this.map, marker);
          }
        }
      }
    );

    // tslint:disable-next-line: only-arrow-functions
    google.maps.event.addListener(marker, 'dragend', evt => {
      geocoder.geocode(
        { latLng: marker.getPosition() },
        async (results, status) => {
          if (status === google.maps.GeocoderStatus.OK) {
            if (results[0]) {
              this.address = await results[0].formatted_address;
              infowindow.setContent(results[0].formatted_address);
              infowindow.open(this.map, marker);
            }
          }
        }
      );
    });
    // tslint:disable-next-line: only-arrow-functions
    google.maps.event.addListener(this.map, 'click', async event => {
      geocoder.geocode({ latLng: event.latLng }, async (results, status) => {
        if (status === google.maps.GeocoderStatus.OK) {
          if (results[0]) {
            // marker.position = event.latLng;
            await marker.setPosition(event.latLng);
            // await marker.getPosition();
            this.address = await results[0].formatted_address;
            infowindow.setContent(results[0].formatted_address);

            infowindow.open(this.map, marker);
          }
        }
      });
    });

    // this.address=marker.get
  }

  /***:- start inspection -:***/
  async createInspection() {
    const prompt = await this.alertCtrl.create({
      header: 'Project',
      message: this.address,
      inputs: [
        {
          name: 'name',
          placeholder: 'name'
        }
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          cssClass: 'secondary',
          handler: data => {

          }
        },
        {
          text: 'Create',
          handler: async data => {
            if (data.name.length === 0) {
              this.presentAlert();
              // await this.helperService.showErrorToast("Please enter the Project name!")
              return false;
            } else {

              const params = {
                // tslint:disable-next-line: radix
                admin_id: parseInt(localStorage.getItem('admin_id')),
                // tslint:disable-next-line: radix
                insp_id: parseInt(localStorage.getItem('insp_id')),
                addr: this.address,
                assigned: '',
                name: data.name,
                schedule: this.helperService.changeDateFormat()
              };
              // return false;

              await this.api.postApiData(this.apiUrl, params, true).then(
                async (response: any) => {
                  if (response.success) {
                    const res = await response.data;
                    return this.router.navigate(['/inspection-details', res]);
                    // this.router.navigate(['/inspection-details', { name: params.name, address: params.addr }]);
                    // return this.router.navigate(['/inspection-list']);
                  }
                },
                err => alert('createInspection:=>' + JSON.stringify(err)));

            }
          }
        }
      ],
      backdropDismiss: false
    });
    await prompt.present();
  }
  /***:- Set alert -:***/
  async presentAlert() {
    const alert = await this.alertCtrl.create({
      // header: 'Validation select',
      header: 'Please enter the Project name!',
      buttons: [
        {
          text: 'Ok',
          handler: async data => {
            await this.createInspection();
          }
        }
      ],
      backdropDismiss: false
    });
    alert.present();
  }
}
