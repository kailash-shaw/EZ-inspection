import { Injectable } from '@angular/core';
/*
import {
  GoogleMaps,
  GoogleMap,
  GoogleMapsEvent,
  Geocoder,
  BaseArrayClass,
  GeocoderResult,
  Marker,
  Environment
} from '@ionic-native/google-maps';
*/
import { Geolocation } from '@ionic-native/geolocation/ngx';

import { LoadingController } from '@ionic/angular';

@Injectable({
  providedIn: 'root'
})
export class GeocoderService {
  address = '';
  name = '';
  map: any;
  constructor(
    private geolocation: Geolocation,
    private loadingCtrl: LoadingController
  ) { }

  /***:- create map function for address list -:***/
  /***
  async loadMap(mapParams: any, location: any, dragStatus: boolean = false) {
    const loading = await this.loadingCtrl.create();
    await loading.present();
    this.map = mapParams;
    await this.map.clear();
    // Address -> latitude,longitude
    Geocoder.geocode(location).then(async (results: GeocoderResult[]) => {
      if (results.length > 0) {
        await loading.dismiss();
        this.address = results[0].extra.lines.toString();
        const marker: Marker = this.map.addMarkerSync({
          position: results[0].position,
          title: this.address, //  JSON.stringify(results[0].position),
          draggable: dragStatus
        });
        this.map.animateCamera({
          target: marker.getPosition(),
          zoom: 16
        });

        marker.showInfoWindow();
        // If clicked it, display the alert
        marker.on(GoogleMapsEvent.MARKER_DRAG_END).subscribe(async marEnd => {
          // tslint:disable-next-line: no-shadowed-variable
          const location: any = {
            position: { lat: marEnd[0].lat, lng: marEnd[0].lng }
          };
          await this.loadMap(this.map, location, true);
          return this.address;
        });
      } else {
        alert('Not found');
      }
    });
  }
*/
  /***:- set map  env -:***/
  /***
  Environment() {
    return Environment.setEnv({
      API_KEY_FOR_BROWSER_RELEASE: 'AIzaSyDEwzMKanMDxDJ7HHiftMuwnjpBo3KdEzc',
      API_KEY_FOR_BROWSER_DEBUG: 'AIzaSyDEwzMKanMDxDJ7HHiftMuwnjpBo3KdEzc'
    });
  }
  */

  /***:- get current address -:***/
  /* async getLocation(location): Promise<any> {
    return new Promise(async (resolve, reject) => {
      await Geocoder.geocode(location)

        .then(async (results: GeocoderResult[]) => {
          resolve(await results);
        })
        .catch(async (error: any) => {
          console.log(error);
          reject(await error);
        });
    });
  }
*/
  /***:- get current position -:***/
  getCurrentPosition(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.geolocation
        .getCurrentPosition()
        .then(res => {
          resolve(res);
        })
        .catch((err: any) => {
          alert('getCurrentPosition:=>' + JSON.stringify(err));
          reject(err);
        });
    });
  }
}
