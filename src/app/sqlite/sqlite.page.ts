import { Component, OnInit } from '@angular/core';
import { ApiService } from '../services/api.service';
import { OfflineDataBaseService, insList } from '../services/offline-data-base.service';
import { Platform } from '@ionic/angular';

@Component({
  selector: 'app-sqlite',
  templateUrl: './sqlite.page.html',
  styleUrls: ['./sqlite.page.scss'],
})
export class SqlitePage implements OnInit {
  url = 'getcase';
  inspectionlistArr: any = [];

  inspectList: any;

  constructor(private plt: Platform, private api: ApiService, private db: OfflineDataBaseService) { }

  ngOnInit() {
    this.plt.ready().then(async () => {
      await this.initInspection();
    });
  }

  getIns() {
    this.db.getDatabaseState().subscribe(rdy => {
      if (rdy) {
        this.db.loadIncpectCase().then(devs => {
          this.inspectionlistArr = devs;
        });
        // this.products = this.db.getProducts();
      }
    });
  }
  /***:- call inspection list data -:***/
  initInspection() {
    this.getTotalCaseNum().then((tNum) => {
      this.api
        .postApiData(
          this.url,
          { insp_id: localStorage.getItem('insp_id'), limit: 0, offset: tNum },
          true
        )
        .then(
          async (res: any) => {
            this.inspectList = await res.data.map((data) => {
              data.offline = 0;
              data.show_gal = data.show_gal == true ? 1 : 0;
              data.sync = data.sync == true ? 1 : 0;
              return data;
            });
            await this.db.getDatabaseState().subscribe(async rdy => {
              if (rdy) {
                await this.db.addCase(this.inspectList).then(async caseData => {
                  await this.getIns();
                  // this.inspectionlistArr = await caseData;
                });
                // this.products = this.db.getProducts();
              }
            });

          },
          err => alert('initInspection:=>' + JSON.stringify(err)));

    });
  }


  getTotalCaseNum() {
    return new Promise((resolve, reject) => {
      this.api
        .postApiData(
          this.url,
          { insp_id: localStorage.getItem('insp_id'), limit: 0, offset: 1 },
          true
        )
        .then(
          async (res: any) => {
            resolve(await res.total_rows);
          },
          err => reject(err)
        );
    });

  }
}
