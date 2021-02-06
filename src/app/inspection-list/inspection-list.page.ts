import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiService } from '../services/api.service';

import { IonInfiniteScroll } from '@ionic/angular';

import { Router } from '@angular/router';
import { Platform } from '@ionic/angular';

import { MasterDataService } from '../services/offline/master-data.service';
import { NetworkService, ConnectionStatus } from '../services/offline/network.service';

@Component({
  selector: 'app-inspection-list',
  templateUrl: './inspection-list.page.html',
  styleUrls: ['./inspection-list.page.scss']
})
export class InspectionListPage implements OnInit {
  @ViewChild(IonInfiniteScroll) infiniteScroll: IonInfiniteScroll;

  dataList: any;
  limit = 0;
  offset = 10;
  totalData = 0;
  searchTerm = '';
  url = 'getcase';
  inspectionlistArr = [];

  constructor(
    private network: NetworkService,
    private plt: Platform,
    private data: MasterDataService,
    private api: ApiService,
    private router: Router) { }

  ngOnInit() {

    if (this.network.getCurrentNetworkStatus() == ConnectionStatus.Offline) {
      this.plt.ready().then(async () => {
        await this.getCaseList();
      });
    } else {
      this.initInspection();
    }
  }

  getCaseList() {
    this.data.getDatabaseState().subscribe(rdy => {
      if (rdy) {
        this.data.loadIncpectCase().then(caseList => {
          this.inspectionlistArr = caseList;
        },
          err => alert('inspection list error' + JSON.stringify(err)));
      }
    });
  }
  /***:- infinity loader -:***/
  loadData(event) {
    if (this.network.getCurrentNetworkStatus() == ConnectionStatus.Offline) {
      alert('You are offline');
      event.target.complete();
      return false;
    }
    setTimeout(async () => {
      this.limit += this.offset;
      this.offset += this.offset;

      await this.api
        .postApiData(
          this.url,
          { insp_id: 10, limit: this.limit, offset: this.offset },
          true
        )
        .then(
          async (res: any) => {
            const loadD = await res.data;
            this.inspectionlistArr.push(...loadD);
            this.totalData = await res.total_rows;
          },
          err => alert('loadData:=>' + JSON.stringify(err)));

      event.target.complete();
      // App logic to determine if all data is loaded
      // and disable the infinite scroll
      if (this.inspectionlistArr.length === this.totalData) {
        event.target.disabled = true;
      }
    }, 500);
  }

  toggleInfiniteScroll() {
    this.infiniteScroll.disabled = !this.infiniteScroll.disabled;
  }
  /***:- filter data -:***/
  setFilteredItems(ev: any) {
    const val = ev.target.value;
    if (val.length > 0) {
      this.inspectionlistArr = this.inspectionlistArr.filter(item => {
        return item.name.toLowerCase().indexOf(val.toLowerCase()) > -1;
      });
      this.infiniteScroll.disabled = false;
      return this.inspectionlistArr;
    } else {
      if (this.network.getCurrentNetworkStatus() == ConnectionStatus.Offline) {
        this.plt.ready().then(async () => {
          await this.getCaseList();
        });
      } else {
        this.initInspection();
      }
      // this.initInspection();
    }
  }

  /***:- call inspection list data -:***/
  initInspection() {
    this.limit = 0;
    this.offset = 10;
    this.api
      .postApiData(
        this.url,
        { insp_id: localStorage.getItem('insp_id'), limit: this.limit, offset: this.offset },
        true
      )
      .then(
        async (res: any) => {
          this.inspectionlistArr = await res.data;
        },
        err => alert('initInspection:=>' + JSON.stringify(err)));

  }

  /***:- transfer inspect data -:***/
  inspectDetails(items: any) {
    this.router.navigate(['/inspection-details', items]);
  }
}
