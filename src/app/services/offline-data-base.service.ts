import { Injectable } from '@angular/core';

import { Platform } from '@ionic/angular';
import { SQLitePorter } from '@ionic-native/sqlite-porter/ngx';
import { HttpClient } from '@angular/common/http';
import { SQLite, SQLiteObject } from '@ionic-native/sqlite/ngx';
import { BehaviorSubject, Observable } from 'rxjs';
import { Storage } from '@ionic/storage';

export interface Dev {
  id: number;
  name: string;
  skills: any[];
  img: string;
}
export interface insList {
  id: number;
  address: string;
  admin_id: string;
  assigned_for: string;
  case_id: string;
  case_status: string;
  created_date: string;
  inspecter: string;
  name: string;
  schedule: string;
  show_gal: number;
  status: string;
  sync: number;
  offline: number;
}
const DATABASE_FILE_NAME = 'users.db';

@Injectable({
  providedIn: 'root'
})
export class OfflineDataBaseService {

  private database: SQLiteObject;
  private dbReady: BehaviorSubject<boolean> = new BehaviorSubject(false);

  developers = new BehaviorSubject([]);
  inspLists = new BehaviorSubject([]);
  products = new BehaviorSubject([]);

  constructor(
    private plt: Platform,
    private storage: Storage,
    private sqlitePorter: SQLitePorter,
    private sqlite: SQLite,
    private http: HttpClient
  ) {
    this.dbReady = new BehaviorSubject(false);
    this.plt.ready().then(() => {
      this.sqlite.create({
        name: DATABASE_FILE_NAME,
        location: 'default'
      }).then((db: SQLiteObject) => {
        this.database = db;
        this.storage.get('database_filled').then(val => {
          if (val) {
            this.dbReady.next(true);
          } else {
            this.seedDatabase();
          }
        });
      });
    });
  }
  seedDatabase() {
    this.http.get('assets/seed.sql', { responseType: 'text' })
      .subscribe(sql => {
        this.sqlitePorter.importSqlToDb(this.database, sql)
          .then(_ => {
            this.dbReady.next(true);
            this.storage.set('database_filled', true);
          })
          .catch(e => alert('table ceate issue :' + JSON.stringify(e))
            // console.error(e)
          );
      });
  }

  getDatabaseState() {
    return this.dbReady.asObservable();
  }

  getInspts(): Observable<Dev[]> {
    return this.inspLists.asObservable();
  }

  getDevs(): Observable<Dev[]> {
    return this.developers.asObservable();
  }

  getProducts(): Observable<any[]> {
    return this.products.asObservable();
  }
  loadIncpectCase() {
    return this.database.executeSql('SELECT * FROM case_list', []).then(data => {
      const inspecList: insList[] = [];
      if (data.rows.length > 0) {
        for (let i = 0; i < data.rows.length; i++) {
          inspecList.push({
            id: data.rows.item(i).id,
            address: data.rows.item(i).address,
            admin_id: data.rows.item(i).admin_id,
            assigned_for: data.rows.item(i).assigned_for,
            case_id: data.rows.item(i).case_id,
            case_status: data.rows.item(i).case_status,
            created_date: data.rows.item(i).created_date,
            inspecter: data.rows.item(i).inspecter,
            name: data.rows.item(i).name,
            schedule: data.rows.item(i).schedule,
            show_gal: data.rows.item(i).show_gal === true ? 1 : 0,
            status: data.rows.item(i).status,
            sync: data.rows.item(i).sync === true ? 1 : 0,
            offline: data.rows.item(i).offline
          });
        }
      }
      // this.inspLists.next(inspecList);
      return inspecList;
    }, err => {
      alert('loadIncpectCase:=> ' + err);
      return err;
    });
  }


  addCase(caseData: any = []) {
    if (caseData.length > 0) {
      for (let i = 0; i < caseData.length; i++) {
        const data = [
          caseData[i].address,
          caseData[i].admin_id,
          caseData[i].assigned_for,
          caseData[i].case_id,
          caseData[i].case_status,
          caseData[i].created_date,
          caseData[i].inspecter,
          caseData[i].name,
          caseData[i].schedule,
          caseData[i].show_gal === true ? 1 : 0,
          caseData[i].status,
          caseData[i].sync === true ? 1 : 0,
        ];
        if (i == 0) {
          const del = 'DELETE FROM case_list ';
          this.database.executeSql(del); // .then( data => { });
        }
        const sql = 'INSERT INTO case_list (address, admin_id, assigned_for,case_id,case_status,created_date,inspecter,name,schedule,show_gal,status,sync) VALUES (?, ?, ?,?, ?, ?,?, ?, ?,?, ?, ?)';
        this.database.executeSql(sql, data).then(data => { });
      }
      return this.loadIncpectCase();
    }
  }

  loadDevelopers() {
    return this.database.executeSql('SELECT * FROM developer', []).then(data => {
      const developers: Dev[] = [];

      if (data.rows.length > 0) {
        for (let i = 0; i < data.rows.length; i++) {
          let skills = [];
          if (data.rows.item(i).skills != '') {
            skills = JSON.parse(data.rows.item(i).skills);
          }

          developers.push({
            id: data.rows.item(i).id,
            name: data.rows.item(i).name,
            skills,
            img: data.rows.item(i).img
          });
        }
      }
      this.developers.next(developers);
    });
  }
  addDeveloper(name, skills, img) {
    const data = [name, JSON.stringify(skills), img];
    return this.database.executeSql('INSERT INTO developer (name, skills, img) VALUES (?, ?, ?)', data).then(data => {
      this.loadDevelopers();
    });
  }

  getDeveloper(id): Promise<Dev> {
    return this.database.executeSql('SELECT * FROM developer WHERE id = ?', [id]).then(data => {
      let skills = [];
      if (data.rows.item(0).skills != '') {
        skills = JSON.parse(data.rows.item(0).skills);
      }

      return {
        id: data.rows.item(0).id,
        name: data.rows.item(0).name,
        skills,
        img: data.rows.item(0).img
      };
    });
  }

  deleteDeveloper(id) {
    return this.database.executeSql('DELETE FROM developer WHERE id = ?', [id]).then(_ => {
      this.loadDevelopers();
      this.loadProducts();
    });
  }

  updateDeveloper(dev: Dev) {
    const data = [dev.name, JSON.stringify(dev.skills), dev.img];
    return this.database.executeSql(`UPDATE developer SET name = ?, skills = ?, img = ? WHERE id = ${dev.id}`, data).then(data => {
      this.loadDevelopers();
    });
  }

  loadProducts() {
    const query = 'SELECT product.name, product.id, developer.name AS creator FROM product JOIN developer ON developer.id = product.creatorId';
    return this.database.executeSql(query, []).then(data => {
      const products = [];
      if (data.rows.length > 0) {
        for (let i = 0; i < data.rows.length; i++) {
          products.push({
            name: data.rows.item(i).name,
            id: data.rows.item(i).id,
            creator: data.rows.item(i).creator,
          });
        }
      }
      this.products.next(products);
    });
  }

  addProduct(name, creator) {
    const data = [name, creator];
    return this.database.executeSql('INSERT INTO product (name, creatorId) VALUES (?, ?)', data).then(data => {
      this.loadProducts();
    });
  }
}
