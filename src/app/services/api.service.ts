import { Injectable } from '@angular/core';

import {
  HttpClient,
  HttpHeaders,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { LoadingController } from '@ionic/angular';

const httpOptions = {
  headers: new HttpHeaders().set(
    'Content-Type',
    'application/x-www-form-urlencoded'
  )
};

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private BASE_URL = 'http://ez-inspect.com/api/';

  constructor(
    private http: HttpClient,
    public loadingCtrl: LoadingController
  ) { }

  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      // TODO: send the error to remote logging infrastructure
      console.error(error); // log to console instead

      // Let the app keep running by returning an empty result.
      return of(result as T);
    };
  }
  /***:- post api data -:***/
  async postApiData(apiurl, data, loader = false) {
    const loading = await this.loadingCtrl.create();

    if (loader === true) {
      await loading.present();
    }

    return new Promise((resolve, reject) => {
      this.http
        .post<any>(this.BASE_URL + apiurl, this.formatData(data), httpOptions)
        .subscribe(
          async res => {
            resolve(res);
            if (loader === true) {
              await loading.dismiss();
            }
          },
          async err => {
            reject(err);
            if (loader === true) {
              await loading.dismiss();
            }
          }
        );
    });
  }
  /***:- post api data -:***/
  async getApiData(apiUrl: string, loader = false) {
    const loading = await this.loadingCtrl.create();

    if (loader === true) {
      await loading.present();
    }

    return new Promise((resolve, reject) => {
      this.http.get<any>(this.BASE_URL + apiUrl, httpOptions).subscribe(
        async res => {
          resolve(res);
          if (loader === true) {
            await loading.dismiss();
          }
        },
        async err => {
          reject(err);
          if (loader === true) {
            await loading.dismiss();
          }
        }
      );
    });
  }

  getApiData1(apiUrl: string, loader = false): Observable<any> {
    return this.http.get<any>(this.BASE_URL + apiUrl, httpOptions).pipe(
      tap(heroes => console.log('fetched products')),
      catchError(this.handleError('getProducts', []))
    );
  }

  private formatData(data) {
    let returnData = '';
    let count = 0;
    // tslint:disable-next-line: forin
    for (const i in data) {
      if (count === 0) {
        returnData += i + '=' + data[i];
      } else {
        returnData += '&' + i + '=' + data[i];
      }
      count = count + 1;
    }
    return returnData;
  }
}
