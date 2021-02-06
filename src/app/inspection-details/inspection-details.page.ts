import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LoadingController, ModalController } from '@ionic/angular';
// import { GoogleMaps, GoogleMap } from '@ionic-native/google-maps';
import { ApiService } from '../services/api.service';
import { Platform } from '@ionic/angular';
import { GeocoderService } from '../services/geocoder.service';

import { Geolocation } from '@ionic-native/geolocation/ngx';
import { HelperService } from '../services/helper.service';


import { MasterDataService } from '../services/offline/master-data.service';
import { NetworkService, ConnectionStatus } from '../services/offline/network.service';


declare var google: any;

import { ModalComponent } from '../components/modal/modal.component';
@Component({
  selector: 'app-inspection-details',
  templateUrl: './inspection-details.page.html',
  styleUrls: ['./inspection-details.page.scss']
})
export class InspectionDetailsPage implements OnInit {
  // @ViewChild('map') element;
  @ViewChild('map') mapElement: ElementRef;
  getValue: any;
  incons = [
    '../assets/images/quick-icon.png',
    '../assets/images/initial.png',
    '../assets/images/final.png',
    '../assets/images/scan_doc.png'
  ];
  map: any;
  address = '';
  name = '';
  insTypeList = [];
  mapOptions: any;
  userLat: any;
  userLng: any;
  // insUrl = [
  //   'quick-inspection',
  //   'initial-inspection',
  //   'final-inspection',
  //   'scan-document'
  // ];
  constructor(
    private network: NetworkService,
    private data: MasterDataService,

    private api: ApiService,
    private router: ActivatedRoute,
    private platform: Platform,
    // private loadMap: GeocoderService,
    // public googleMaps: GoogleMaps,
    private route: Router,
    public loadingCtrl: LoadingController,
    private modalCtrl: ModalController,
    // private helperService: HelperService,
    private geolocation: Geolocation
  ) { }

  async ngOnInit() {

    this.router.paramMap.subscribe((item: any) => {
      this.getValue = item.params;
      this.address = item.params.address;
      localStorage.setItem('case_id', item.params.case_id);
    });

    if (this.network.getCurrentNetworkStatus() == ConnectionStatus.Offline) {
      this.platform.ready().then(async () => {
        await this.getCaseTypeList();
      });
    } else {
      this.loadGoogleMap();
      await this.getInspectionType();
    }


    // await this.getInspectionType();

  }
  async  loadGoogleMap() {

    const loading = await this.loadingCtrl.create();
    await loading.present();

    await this.geolocation
      .getCurrentPosition()
      .then(resp => {
        this.userLng = resp.coords.latitude.toString();
        this.userLat = resp.coords.longitude.toString();
      })
      .catch(err => alert('Error getting location:=>' + JSON.stringify(err)));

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

    await geocoder.geocode(
      { address: await this.address },
      async (results, status) => {
        if (status === google.maps.GeocoderStatus.OK) {
          await loading.dismiss();
          if (results[0]) {
            await this.map.setCenter(results[0].geometry.location);
            const marker = new google.maps.Marker({
              position: await results[0].geometry.location,
              draggable: false,
              animation: google.maps.Animation.DROP,
              map: await this.map
            });
            this.address = await results[0].formatted_address;
            infowindow.setContent(results[0].formatted_address);
            infowindow.open(this.map, marker);
          }
        }
      }
    );

    /*
    await this.loadMap.Environment();
    await this.platform.ready();
    this.map = GoogleMaps.create('map_canvas1');
    await this.loadMap.loadMap(this.map, { address: this.address }, false);
*/

    await loading.dismiss();
  }


  getCaseTypeList() {
    this.data.getDatabaseState().subscribe(rdy => {

      if (rdy) {
        this.data.loadIncpectType().then(caseTypeList => {
          // this.inspectionlistArr = caseList;
          this.insTypeList = caseTypeList;
        },
          err => alert('inspection list error' + JSON.stringify(err)));
      }
    });
  }

  /****:- redirect  inspection page -:****/
  async insPage(typeID: any, pageT: any) {
    const loading = await this.loadingCtrl.create();
    await loading.present();
    this.route
      .navigate(['/initial-inspection', { typeId: typeID, pageTitle: pageT }])
      .then(async () => {
        await loading.dismiss();
      });
  }

  /****:- get inspect type list -:****/
  async getInspectionType() {
    await this.api.getApiData('getInspectionType', true).then(
      async (res: any) => {
        this.insTypeList = await res.typeList;
      },
      err => alert('getInspectionType:=>' + JSON.stringify(err)));
    return this.insTypeList;
  }

  /***:- open-gallary -:***/
  async openGallary() {
    if (this.network.getCurrentNetworkStatus() == ConnectionStatus.Offline) {
      alert('You are offline');
      return false;
    }

    const modal = await this.modalCtrl.create({
      component: ModalComponent,
      componentProps: { caseDetails: this.getValue }
    });
    return await modal.present();
  }
}
