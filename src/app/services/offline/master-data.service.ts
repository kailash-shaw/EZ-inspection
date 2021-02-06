import { Injectable } from '@angular/core';

import { Platform } from '@ionic/angular';
import { SQLitePorter } from '@ionic-native/sqlite-porter/ngx';
import { HttpClient } from '@angular/common/http';
import { SQLite, SQLiteObject } from '@ionic-native/sqlite/ngx';
import { BehaviorSubject, Observable } from 'rxjs';
import { CaseList, InsTypeInterface, AllQuestionsInterface, PostData, PostImages, DeleteImages } from '../interfaces/caseList';
import { ApiService } from '../../services/api.service';
import { Storage } from '@ionic/storage';
import { NetworkService, ConnectionStatus } from '../../services/offline/network.service';
import { JsonPipe } from '@angular/common';
const DATABASE_FILE_NAME = 'EZINSPECT.db';

@Injectable({
  providedIn: 'root'
})
export class MasterDataService {

  private database: SQLiteObject;
  private dbReady: BehaviorSubject<boolean> = new BehaviorSubject(false);
  /*
    inspLists = new BehaviorSubject([]);
    insTypeLists = new BehaviorSubject([]);
    allQuestions = new BehaviorSubject([]);
  */

  constructor(
    private network: NetworkService,
    private storage: Storage,
    private plt: Platform,
    private sqlitePorter: SQLitePorter,
    private sqlite: SQLite,
    private http: HttpClient,
    private api: ApiService) {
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
          .catch(e => alert('seedDatabase :' + JSON.stringify(e))
          );
      });
  }


  getDatabaseState() {
    return this.dbReady.asObservable();
  }
  /*
    getInspts(): Observable<CaseList[]> {
      return this.inspLists.asObservable();
    }
    getInsTypes(): Observable<CaseList[]> {
      return this.insTypeLists.asObservable();
    }
    getAllQuestions(): Observable<AllQuestionsInterface[]> {
      return this.allQuestions.asObservable();
    }*/

  async loadIncpectCase() {
    return this.database.executeSql('SELECT * FROM case_list', []).then(data => {
      const inspecList: CaseList[] = [];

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
      return inspecList; // this.inspLists.next(inspecList);
    });
  }
  async loadIncpectType() {
    return this.database.executeSql('SELECT * FROM inspection_type', []).then(data => {
      const inspecTypeList: InsTypeInterface[] = [];

      if (data.rows.length > 0) {
        for (let i = 0; i < data.rows.length; i++) {
          inspecTypeList.push({
            id: data.rows.item(i).id,
            admin_id: data.rows.item(i).admin_id,
            del_flag: data.rows.item(i).del_flag,
            type_id: data.rows.item(i).type_id,
            type_name: data.rows.item(i).type_name
          });
        }
      }
      return inspecTypeList; // this.insTypeLists.next(inspecTypeList);
    });
  }
  async loadAllQuestion() {
    return this.database.executeSql('SELECT * FROM all_question', []).then(data => {
      const allQuest: AllQuestionsInterface[] = [];

      if (data.rows.length > 0) {
        for (let i = 0; i < data.rows.length; i++) {
          allQuest.push({
            id: data.rows.item(i).id,
            questions: JSON.parse(data.rows.item(i).questions)
          });
        }
      }
      return allQuest; // this.allQuestions.next(allQuest);
    });
  }
  async loadAllPostData(caseid, inspecid) {
    return this.database.executeSql('SELECT * FROM post_data where case_id = ? and inspec_id = ?', [caseid, inspecid]).then(data => {
      const postData: PostData[] = [];
      if (data.rows.length > 0) {
        for (let i = 0; i < data.rows.length; i++) {
          postData.push({
            id: data.rows.item(i).id,
            case_id: data.rows.item(i).case_id,
            inspec_id: data.rows.item(i).inspec_id,
            questions_id: data.rows.item(i).questions_id,
            genrans: data.rows.item(i).genrans,
            val: JSON.parse(data.rows.item(i).val)
          });
        }
      }
      return postData; // this.allQuestions.next(allQuest);
    });
  }
  async loadAllPostImages(caseid, inspecid) {
    return this.database.executeSql('SELECT * FROM post_images where case_id = ? and inspec_id = ?', [caseid, inspecid]).then(data => {
      const postImages: PostImages[] = [];

      if (data.rows.length > 0) {
        for (let i = 0; i < data.rows.length; i++) {
          postImages.push({
            id: data.rows.item(i).id,
            case_id: data.rows.item(i).case_id,
            inspec_id: data.rows.item(i).inspec_id,
            questions_id: data.rows.item(i).questions_id,
            images: JSON.parse(data.rows.item(i).images)
          });
        }
      }
      return postImages; // this.allQuestions.next(allQuest);
    });
  }
  async loadAllDeleteImages(caseid, inspecid) {
    return this.database.executeSql('SELECT * FROM delete_images where case_id = ? and inspec_id = ?', [caseid, inspecid]).then(data => {
      const deleteImages: DeleteImages[] = [];
      if (data.rows.length > 0) {
        for (let i = 0; i < data.rows.length; i++) {
          deleteImages.push({
            id: data.rows.item(i).id,
            case_id: data.rows.item(i).case_id,
            inspec_id: data.rows.item(i).inspec_id,
            questions_id: data.rows.item(i).questions_id,
            timestamp: data.rows.item(i).timestamp
          });
        }
      }
      return deleteImages; // this.allQuestions.next(allQuest);
    }, err => alert('loadAllDeleteImages:=>' + JSON.stringify(err)));
  }

  /***:- insert or update post data -:****/
  insertPostData(postData: any) {
    const caseid = postData.caseid;
    const inspecid = postData.inspecid;
    const answares = postData.ans;
    const counter = 0;
    if (answares.length > 0) {
      for (const ans of answares) {
        const data = [
          caseid,
          inspecid,
          ans.questions_id,
          ans.genrans,
          JSON.stringify(ans.val)
        ];
        const sql = 'INSERT OR REPLACE INTO post_data (case_id, inspec_id, questions_id,genrans,val) VALUES (?, ?, ?,?,?)';
        this.database.executeSql(sql, data).then(returnData => {
        }, err => alert('insertPostData:=>' + JSON.stringify(err)));
      }
      return true;
    }
  }
  /***:- insert or update post images -:****/
  insertPostImages(postImages: any) {
    const caseid = postImages.caseid;
    const inspecid = postImages.inspecid;
    const imgs = postImages.ans;
    const counter = 0;
    if (imgs.length > 0) {
      for (const img of imgs) {
        const data = [
          caseid,
          inspecid,
          img.questions_id,
          JSON.stringify(img.images)
        ];
        const sql = 'INSERT OR REPLACE INTO post_images (case_id, inspec_id, questions_id,images) VALUES (?, ?, ?,?)';
        this.database.executeSql(sql, data).then(returnData => { },
          err => alert('image data insert error:' + JSON.stringify(err)));
      }
    }
    return true;
  }
  /***:- insert or update delte images -:****/
  insertDeleteImage(deleteImages: any) {
    const data = [
      deleteImages.case_id,
      deleteImages.inspec_id,
      deleteImages.questions_id,
      deleteImages.timestamp
    ];
    const sql = 'INSERT OR REPLACE INTO delete_images (case_id,inspec_id,questions_id,timestamp) VALUES (?, ?, ?, ?)';
    return this.database.executeSql(sql, data).then(returnData => returnData,
      err => alert('delete image data insert error:' + JSON.stringify(err)));

    // return true;
  }

  /***:- count pending case -:****/
  async casePending(caseid, inspecid) {
    let tData = 0;
    let tImages = 0;
    await this.loadAllPostData(caseid, inspecid).then(postData => {
      tData = postData.length;
    }, err => alert('post data counting error: ' + JSON.stringify(err)));
    await this.loadAllPostImages(caseid, inspecid).then(postImages => {
      tImages = postImages.length;
    });
    return tImages + tData;
  }
  /***:- dete post data -:****/
  delImgs(delImg) {
    const data = [delImg.case_id, delImg.inspec_id, delImg.questions_id, delImg.timestamp];
    const del = 'DELETE FROM delete_images where case_id = ? and  inspec_id=? and  questions_id =? and timestamp=?';
    this.database.executeSql(del, data).then(dataDelete => dataDelete,
      err => alert('delImgs error: ' + JSON.stringify(err)));
    return true;
  }
  /***:- dete post data -:****/
  deleteOfflineData(postData: any = []) {
    if (postData.length > 0) {
      for (let i = 0; i < postData.length; i++) {
        const data = [
          postData[i].case_id,
          postData[i].inspec_id,
          postData[i].questions_id,
        ];
        const del = 'DELETE FROM post_data where case_id = ? and  inspec_id=? and  questions_id =?';
        this.database.executeSql(del, data).then(dataDelete => dataDelete,
          err => alert('data delete error: ' + err));
      }
    }
    return true;
  }
  /***:- dete post images -:****/
  deleteOfflineImages(postImages: any = []) {
    if (postImages.length > 0) {
      for (let i = 0; i < postImages.length; i++) {
        const data = [
          postImages[i].case_id,
          postImages[i].inspec_id,
          postImages[i].questions_id,
        ];
        const del = 'DELETE FROM post_images where case_id = ? and  inspec_id=? and  questions_id =?';
        this.database.executeSql(del, data).then(dataDelete => dataDelete,
          err => alert('images delete error: ' + err));
      }
    }
    return true;
  }

  /***:- add case -:***/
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
        if (i === 0) {
          const del = 'DELETE FROM case_list ';
          this.database.executeSql(del); // .then( data => { });
        }
        const sql = 'INSERT INTO case_list (address, admin_id, assigned_for,case_id,case_status,created_date,inspecter,name,schedule,show_gal,status,sync) VALUES (?, ?, ?,?, ?, ?,?, ?, ?,?, ?, ?)';
        this.database.executeSql(sql, data).then(caseList => caseList, err => alert('addCase:=>' + JSON.stringify(err)));

      }
      return this.loadIncpectCase();
    }
  }
  addInspectType(insType: any = []) {
    if (insType.length > 0) {
      for (let i = 0; i < insType.length; i++) {
        const data = [
          insType[i].admin_id,
          insType[i].del_flag,
          insType[i].type_id,
          insType[i].type_name
        ];
        if (i === 0) {
          const del = 'DELETE FROM inspection_type ';
          this.database.executeSql(del); // .then( data => { });
        }
        const sql = 'INSERT INTO inspection_type (admin_id, del_flag, type_id,type_name) VALUES (?, ?, ?, ?)';
        this.database.executeSql(sql, data); // .then(data => { });
      }
      return this.loadIncpectType();
    }
  }
  addAllQuestion(quests: any) {
    if (quests.length > 0) {

      const del = 'DELETE FROM all_question ';
      this.database.executeSql(del); // .then( data => { });

      const sql = 'INSERT INTO all_question (questions) VALUES (?)';
      this.database.executeSql(sql, [quests]); // .then(data => { });
      return this.loadAllQuestion();
    }
  }


  /***:- get all question list -:***/
  allQuestionList() {
    this.api.postApiData('getallquestion', { inspc_id: localStorage.getItem('insp_id') }, true).then(
      async (res: any) => {
        const questList = await res.data;
        await this.getDatabaseState().subscribe(async rdy => {
          if (rdy) {
            await this.addAllQuestion(JSON.stringify(questList)).then(async caseData => {
              // await this.getIns();
            });
          }
        });

      },
      err => alert('allQuestionList:=>' + JSON.stringify(err)));

  }
  /***:- get all inspection type list -:***/
  allInspectionsType() {
    this.api.getApiData('getInspectionType', true).then(
      async (res: any) => {
        const inspectTypeList = await res.typeList;
        await this.getDatabaseState().subscribe(async rdy => {
          if (rdy) {
            await this.addInspectType(inspectTypeList).then(async caseData => {
              // await this.getIns();
            });
          }
        });
      },
      err => alert('allInspectionsType' + err));
  }
  /***:- call inspection list data -:***/
  allCaseList() {
    this.getTotalCaseNum().then((tNum) => {
      this.api
        .postApiData(
          'getcase',
          { insp_id: localStorage.getItem('insp_id'), limit: 0, offset: tNum },
          true
        )
        .then(
          async (res: any) => {
            const inspectList = await res.data.map((data) => {
              data.offline = 0;
              data.show_gal = data.show_gal === true ? 1 : 0;
              data.sync = data.sync === true ? 1 : 0;
              return data;
            });
            await this.getDatabaseState().subscribe(async rdy => {
              if (rdy) {
                await this.addCase(inspectList).then(async caseData => {
                  // await this.getIns();
                });
              }
            });

          },
          err => alert('allCaseList:=>' + JSON.stringify(err)));

    });
  }


  getTotalCaseNum() {
    return new Promise((resolve, reject) => {
      this.api
        .postApiData(
          'getcase',
          { insp_id: localStorage.getItem('insp_id'), limit: 0, offset: 1 },
          true
        )
        .then(
          async (res: any) => {
            if (res.success === false) {
              resolve(0);
            } else {
              resolve(await res.total_rows);
            }

          },
          err => reject(err)
        );
    });
  }
}
