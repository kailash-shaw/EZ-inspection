import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiService } from '../services/api.service';
import { IonInfiniteScroll } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-my-schedule',
  templateUrl: './my-schedule.page.html',
  styleUrls: ['./my-schedule.page.scss']
})
export class MySchedulePage implements OnInit {
  @ViewChild(IonInfiniteScroll) infiniteScroll: IonInfiniteScroll;

  dataList: any;
  limit = 0;
  offset = 10;
  totalData = 0;
  searchTerm = '';
  url = 'getcase';
  inspectionlistArr = [];

  constructor(private api: ApiService, private router: Router) { }

  ngOnInit() {
    this.initInspection();
  }

  /***:- infinity loader -:***/
  loadData(event) {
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
      this.initInspection();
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
