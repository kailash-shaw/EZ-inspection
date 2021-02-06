import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  Renderer2,
  ChangeDetectorRef
} from '@angular/core';
import {
  ActionSheetController,
  Platform,
  ToastController,
  LoadingController,
  AlertController,
  ModalController
} from '@ionic/angular';

import {
  HttpClient,
  HttpHeaders,
  HttpErrorResponse
} from '@angular/common/http';
import { ImageViewerComponent } from '../shared/components/image-viewer/image-viewer.component';
import { ActivatedRoute } from '@angular/router';
import {
  Camera,
  CameraOptions,
  PictureSourceType
} from '@ionic-native/camera/ngx';
import { File, FileEntry } from '@ionic-native/file/ngx';
import { WebView } from '@ionic-native/ionic-webview/ngx';
import { Storage } from '@ionic/storage';
import { FilePath } from '@ionic-native/file-path/ngx';

import { finalize } from 'rxjs/operators';

const STORAGE_KEY = 'my_images';
const httpOptions = {
  headers: new HttpHeaders({
    'Cache-Control':
      'no-cache, no-store, must-revalidate, post-check=0, pre-check=0',
    Pragma: 'no-cache',
    Expires: '0'
  })
};
// import { DomSanitizer } from '@angular/platform-browser';
import { HelperService } from '../services/helper.service';
import { ApiService } from '../services/api.service';


import { MasterDataService } from '../services/offline/master-data.service';
import { NetworkService, ConnectionStatus } from '../services/offline/network.service';



@Component({
  selector: 'app-initial-inspection',
  templateUrl: './initial-inspection.page.html',
  styleUrls: ['./initial-inspection.page.scss']
})
export class InitialInspectionPage implements OnInit {
  @ViewChild('myModal', { read: ElementRef }) modalBox: ElementRef;
  @ViewChild('picNotes', { read: ElementRef }) picNotes: ElementRef;

  images = [];
  public items: any = [];
  intItems: any = [];
  public pics: any = [];

  icon = '';
  comments = '';
  picSrc = '';
  picNote = '';
  currentIndex: any = null;

  caseId: any = localStorage.getItem('case_id');
  inspId: any = localStorage.getItem('insp_id');
  typeId: any;
  typeName: any;
  pageTitle: any;
  questionId: any = localStorage.getItem('question_id');
  timestmp: any = +new Date();

  quest: any;
  fullData: any;
  postData = [];
  postImage = [];
  catIndex: any;
  accordianCategoryTab = 'Interior';

  arrLen: any;
  incrLen: any;
  incrImg: any = 0;
  arrImg: any;
  offlineQuest: any = [];

  sync: any;
  syncOfflineData = false;
  compltStatus = '1';


  constructor(
    private network: NetworkService,
    private data: MasterDataService,

    public alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    public modalController: ModalController,
    // private helperService: HelperService,
    private api: ApiService,
    private renderer: Renderer2,
    private router: ActivatedRoute,
    private camera: Camera,
    private file: File,
    private http: HttpClient,
    private webview: WebView,
    private actionSheetController: ActionSheetController,
    private toastController: ToastController,
    private storage: Storage,
    private plt: Platform,
    private loadingController: LoadingController,
    private ref: ChangeDetectorRef,
    private filePath: FilePath
  ) { }

  async ngOnInit() {
    this.images = [];

    this.items = [{ expanded: false }];
    this.intItems = [{ expanded: true }];
    await this.router.paramMap.subscribe((typeID: any) => {
      this.typeId = typeID.params.typeId;
      this.pageTitle = typeID.params.pageTitle;
    });

    /*******:- upload section -:********/
    if (this.network.getCurrentNetworkStatus() == ConnectionStatus.Offline) {
      this.plt.ready().then(async () => {
        this.sync = 0;
        await this.getOfflineQuestList();
      });
    } else {
      await this.getquestion();
      await this.getCaseTypeStatus();
      await this.countOfflineData();
    }

  }


  getOfflineQuestList() {
    this.data.getDatabaseState().subscribe(rdy => {

      if (rdy) {
        this.data.loadAllQuestion().then(questList => {
          // this.inspectionlistArr = caseList;
          this.fullData = questList[0].questions;
          this.fullData = this.fullData.map(sub => {
            if (typeof sub.sub_cat !== 'undefined') {
              sub.sub_cat.map(ext => {
                ext.question.map(quest => {
                  quest.img.map(img => {
                    img.need_upload = false;
                    return img;
                  });
                  return quest;
                });
                ext.expanded = false;
                ext.btn = true;
                return ext;
              });
            }
            return sub;
          });
          this.fullData.map((sub) => {
            sub.sub_cat = sub.sub_cat.filter(ext => {
              return ext.question.some(quest => quest.type_id === this.typeId);
            }); // this.filterData(sub);


            return sub;
          });
        },
          err => alert('inspection list error' + JSON.stringify(err)));
      }
    });
  }

  /***:- accordian -:***/
  expandItem(index, item, autoOpen = false): void {
    /*if (item.expanded) {
      item.expanded = false;
    } else {*/
    this.fullData.map(listItem => {
      if (this.accordianCategoryTab === listItem.category) {
        listItem.sub_cat.map((subCat, i) => {
          if (index === i) {
            if (autoOpen) {
              subCat.expanded = false;
            } else {
              subCat.expanded = !subCat.expanded;
            }
          } else if (autoOpen === true && index + 1 === i) {
            subCat.expanded = true;
          } else {
            subCat.expanded = false;
          }
          return subCat;
        });
      }
      return listItem;
    });
    // }
  }
  loadStoredImages() {
    this.storage.get(STORAGE_KEY).then(async images => {
      if (images) {
        const arr = JSON.parse(images);
        this.images = [];
        for (const img of arr) {
          const filePath = this.file.dataDirectory + img;
          const resPath = this.pathForImage(filePath);
          const newEntry = {
            name: img,
            comments: '',
            need_upload: true,
            image_path: resPath,
            filePath
          };
          this.fullData = await this.fullData.map(insCat => {
            if (insCat.category === this.accordianCategoryTab) {
              insCat.sub_cat.map(subCat => {
                subCat.question.map(async quest => {
                  if (quest.questions_id === this.quest.questions_id) {
                    quest.img = await [newEntry, ...quest.img];
                  }
                  return quest;
                });
                return subCat;
              });
            }
            return insCat;
          });
          /*this.images.push({
            name: img,
            comments: '',
            image_path: resPath,
            filePath
          });*/
        }
      }
    });
  }
  pathForImage(img) {
    if (img === null) {
      return '';
    } else {
      const converted = this.webview.convertFileSrc(img);
      return converted;
    }
  }

  async presentToast(text) {
    const toast = await this.toastController.create({
      message: text,
      position: 'bottom',
      duration: 3000
    });
    toast.present();
  }

  /***:- select images -:****/
  async selectImage(catIndex, quest) {

    this.catIndex = catIndex;
    this.quest = quest;



    const actionSheet = await this.actionSheetController.create({
      header: 'Select Image source',
      buttons: [
        {
          text: 'Load from Library',
          handler: () => {
            this.takePicture(this.camera.PictureSourceType.PHOTOLIBRARY);
          }
        },
        {
          text: 'Use Camera',
          handler: () => {

            this.takePicture(this.camera.PictureSourceType.CAMERA);

          }
        },
        {
          text: 'Cancel',
          role: 'cancel'
        }
      ]
    });
    await actionSheet.present();
  }
  takePicture(sourceType: PictureSourceType) {
    // sourceType : this.camera.PictureSourceType.CAMERA,
    const options: CameraOptions = {
      quality: 10,
      sourceType,
      saveToPhotoAlbum: false,
      correctOrientation: true
    };

    this.camera.getPicture(options).then(imagePath => {
      if (this.plt.is('android') && sourceType === this.camera.PictureSourceType.PHOTOLIBRARY) {
        this.filePath.resolveNativePath(imagePath).then(filePath => {
          const correctPath = filePath.substr(0, filePath.lastIndexOf('/') + 1);
          const currentName = imagePath.substring(
            imagePath.lastIndexOf('/') + 1,
            imagePath.lastIndexOf('?')
          );
          const d = +new Date(),
            newFileName = d + '.jpg';
          this.copyFileToLocalDir(
            correctPath,
            currentName,
            newFileName
          );
        });
      } else {
        const currentName = imagePath.substr(imagePath.lastIndexOf('/') + 1);
        const correctPath = imagePath.substr(0, imagePath.lastIndexOf('/') + 1);
        const d = +new Date(),
          newFileName = d + '.jpg';
        this.copyFileToLocalDir(correctPath, currentName, newFileName);
      }
    });
  }
  copyFileToLocalDir(namePath, currentName, newFileName) {
    this.file
      .copyFile(namePath, currentName, this.file.dataDirectory, newFileName)
      .then(
        success => {
          this.updateStoredImages(newFileName);
        },
        err => {
          alert('Error while storing file.' + JSON.stringify(err));
          this.presentToast('Error while storing file.');
        }
      );
  }


  async updateStoredImages(name) {
    this.storage.get(STORAGE_KEY).then(async images => {
      const arr = JSON.parse(images);
      if (!arr) {
        const newImages = [name];
        this.storage.set(STORAGE_KEY, JSON.stringify(newImages));
      } else {
        arr.push(name);
        this.storage.set(STORAGE_KEY, JSON.stringify(arr));
      }

      const filePath = this.file.dataDirectory + name;
      const resPath = this.pathForImage(filePath);
      const timestmp = +new Date();
      const newEntry = {
        name,
        image_path: resPath,
        need_upload: true,
        comments: '',
        timestamp: timestmp,
        filePath
      };

      // this.images = [newEntry, ...this.images];
      this.fullData = await this.fullData.map(insCat => {
        if (insCat.category === this.accordianCategoryTab) {
          insCat.sub_cat.map((subCat, catIndx) => {
            if (this.catIndex === catIndx) {
              subCat.btn = false;
            } else {
              subCat.btn = true;
            }
            subCat.question.map(async quest => {
              if (quest.questions_id === this.quest.questions_id) {
                quest.img = await [newEntry, ...quest.img];
              }
              return quest;
            });
            return subCat;
          });
        }
        return insCat;
      });
      this.ref.detectChanges(); // trigger change detection cycle
    });
  }

  async startUpload1() {
    this.incrLen = 0;
    this.arrLen = this.postImage.length;
    await this.uploadImageData();
  }

  /***:- post api data -:***/
  async startUpload() {

    this.incrLen = 0;
    this.arrLen = this.postImage.length;
    // await this.uploadImageData();
    const loading = await this.loadingCtrl.create();
    await loading.present();
    return new Promise(async (resolve, reject) => {
      await this.callDeleteImage().then(async () => {
        await this.uploadImageData();
        if (this.syncOfflineData) {
          this.data.deleteOfflineData(this.postImage);
          // if (this.data.deleteOfflineData(this.postImage)) { alert('data delete response'); }
        }
        await loading.dismiss();
        return resolve(true);

      });

    });
  }



  async uploadImageData() {
    if (this.incrLen < this.arrLen) {
      const quest = this.postImage[this.incrLen];
      this.arrImg = quest.images.length;
      if (this.incrImg < this.arrImg) {
        const imgEntry = quest.images[this.incrImg];
        if (imgEntry.need_upload === true) {
          await this.file
            .resolveLocalFilesystemUrl(imgEntry.filePath)
            .then(async entry => {
              await (entry as FileEntry).file(async file => {
                const reader = new FileReader();
                const imgData = new FormData();
                reader.onloadend = async () => {
                  const imgBlob = new Blob([reader.result], {
                    type: file.type
                  });
                  imgData.append('img', imgBlob, file.name);
                  imgData.append('caseid', this.caseId);
                  imgData.append('inspecid', this.inspId);
                  imgData.append('question_id', quest.questions_id);
                  imgData.append('timestmp', imgEntry.timestamp);
                  imgData.append('comments', imgEntry.comments);
                };
                reader.readAsArrayBuffer(file);
                const loading = await this.loadingController.create();
                await loading.present();
                await this.http
                  .post(
                    'http://ez-inspect.com/api/uploadimg',
                    imgData,
                    httpOptions
                  )
                  .pipe(
                    finalize(() => {
                      loading.dismiss();
                    })
                  )
                  .subscribe(async (res: any) => {
                    if (res) {
                      this.incrImg++;
                      this.incrLen = this.incrLen;
                      await this.deleteFileFromLocalStorage(imgEntry);
                      await this.uploadImageData();
                    } else {
                      this.presentToast('File upload failed.');
                    }
                  });
              });
            })
            .catch(err => {
              this.presentToast('Error while reading file.');
            });
        } else {
          this.incrImg++;
          this.incrLen = this.incrLen;
          await this.uploadImageData();
        }
      } else {
        this.incrImg = 0;
        this.incrLen++;
        await this.uploadImageData();
      }
    } else {
      if (this.incrLen === this.arrLen) {
        await this.getquestion();
      }
    }
  }

  /****:- delete uploaded image -:****/
  async deleteImage(questId, imgEntry, index, catIndex, item) {
    const prompt = await this.alertCtrl.create({
      header: 'Are you sure want to delete ?',
      // message: this.address,
      buttons: [
        {
          text: 'No',
          role: 'cancel',
          cssClass: 'secondary',
          handler: data => { }
        },
        {
          text: 'Yes',
          handler: async data => {


            this.fullData = this.fullData.map(insCat => {
              if (insCat.category === this.accordianCategoryTab) {
                insCat.sub_cat.map((subCat, catIndx) => {
                  /*if (catIndex === catIndx) {
                    subCat.btn = false;
                  } else {
                    subCat.btn = true;
                  }*/
                  subCat.question.map(async quest => {
                    if (quest.questions_id === questId) {
                      if (imgEntry.need_upload == false) {
                        if (this.network.getCurrentNetworkStatus() == ConnectionStatus.Offline) {
                          const imgData = {
                            case_id: this.caseId,
                            inspec_id: this.inspId,
                            questions_id: questId,
                            timestamp: imgEntry.timestamp
                          };
                          await this.data.insertDeleteImage(imgData);
                        } else {
                          await this.api.postApiData('deleteimg', { question_id: questId, timestamp: imgEntry.timestamp }, false).then((msg: any) => {
                            if (msg.success) {
                              this.presentToast(msg.message);
                            }
                          }, err => alert('File removed issue :' + JSON.stringify(err)));
                        }
                      } else {
                        await this.deleteFileFromLocalStorage(imgEntry);
                      }
                      quest.img.splice(index, 1);
                    }

                    return quest;
                  });
                  return subCat;
                });
              }
              return insCat;
            });
            // await this.expandItem(catIndex, item, false);
          }
        }
      ],
      backdropDismiss: false
    });
    await prompt.present();
  }
  async callDeleteImage() {
    return new Promise((resolve, reject) => {
      this.data.loadAllDeleteImages(this.caseId, this.inspId).then(async (delImg: any) => {
        if (delImg.length > 0) {
          for (const img of delImg) {
            await this.api.postApiData('deleteimg', { question_id: img.questions_id, timestamp: img.timestamp }, true).then(() => {
              this.data.delImgs({ case_id: this.caseId, inspec_id: this.inspId, question_id: img.questions_id, timestamp: img.timestamp });
            });
          }
        }
        resolve(delImg);
      }, err => alert('error in retive delete image'));
    });
  }

  deleteFileFromLocalStorage(imgEntry: any) {
    this.storage.get(STORAGE_KEY).then(images => {
      const arr = JSON.parse(images);
      const filtered = arr.filter(name => name != imgEntry.name);
      this.storage.set(STORAGE_KEY, JSON.stringify(filtered));

      const correctPath = imgEntry.filePath.substr(0, imgEntry.filePath.lastIndexOf('/') + 1);

      this.file.removeFile(correctPath, imgEntry.name).then(res => {
        // this.presentToast('File removed.');
      }, err => alert('local file delete error :' + JSON.stringify(err)));
    }, err => alert('storage file error: ' + JSON.stringify(err)));
  }

  /****:- get question id -:****/
  async getquestion() {
    this.fullData = [];
    this.intItems = [];
    this.postData = [];
    this.postImage = [];

    const questions = {
      inspc_id: this.inspId,
      case_id: this.caseId,
      type_id: this.typeId
    };

    /***:- get question list getallquestion  -:****/
    await this.api.postApiData('getquestion', questions, true).then(
      async (res: any) => {
        if (res.success) {
          this.fullData = await res.data.map(sub => {
            if (typeof sub.sub_cat !== 'undefined') {
              sub.sub_cat.map(ext => {
                ext.question.map(quest => {
                  quest.img.map(img => {
                    img.need_upload = false;
                    return img;
                  });
                  return quest;
                });
                ext.expanded = false;
                ext.btn = true;
                return ext;
              });
            }
            return sub;
          });
        }
      },
      err => alert('getquestion:=>' + JSON.stringify(err)));

  }

  async addComment(catIndex, quest) {
    this.catIndex = catIndex;
    this.quest = quest;
    this.comments = quest.global_ans;
    this.renderer.setStyle(this.modalBox.nativeElement, 'display', 'block');
  }

  /****:- comment added -:****/
  async commentAdded(comment) {
    this.fullData = await this.fullData.map(insCat => {
      if (insCat.category === this.accordianCategoryTab) {
        insCat.sub_cat.map((subCat, catIndx) => {
          if (this.catIndex === catIndx) {
            subCat.btn = false;
          } else {
            subCat.btn = true;
          }
          subCat.question.map(quest => {
            if (quest.questions_id === this.quest.questions_id) {
              quest.global_ans = comment;
              if (this.typeId == 1 || this.typeId == 4) {
                quest.ans = '';
              }
            } else {
              quest.global_ans = quest.global_ans;
            }
            return quest;
          });
          return subCat;
        });
      }
      return insCat;
    });
    // this.helperService.showErrorToast(comment, 'warning');
    this.comments = comment;
    this.renderer.setStyle(this.modalBox.nativeElement, 'display', 'none');
    // update complete inspections status
    this.compltStatus = '0';
  }

  /***:- add pic note -:***/
  async addPicNote(catIndex, quest, img, index) {
    this.catIndex = catIndex;
    this.quest = quest;
    const loading = await this.loadingCtrl.create();
    await loading.present();

    this.picSrc = img.image_path;
    this.picNote = img.comments;
    this.currentIndex = index;
    this.renderer.setStyle(this.picNotes.nativeElement, 'display', 'block');
    await loading.dismiss();
  }

  /***:- update pic note -:****/
  updatePicNote(note, index) {
    this.fullData = this.fullData.map(insCat => {
      if (insCat.category === this.accordianCategoryTab) {
        insCat.sub_cat.map((subCat, catIndx) => {
          if (this.catIndex === catIndx) {
            subCat.btn = false;
          } else {
            subCat.btn = true;
          }
          subCat.question.map(quest => {
            if (quest.questions_id === this.quest.questions_id) {
              quest.img.map(async (listItem, i) => {
                if (index === i) {
                  listItem.comments = note;
                }
                return listItem;
              });
            }

            return quest;
          });
          return subCat;
        });
      }
      return insCat;
    });

    /*this.images.map(async (listItem, i) => {
      if (index === i) {
        listItem.note = note;
      }
      return listItem;
    });*/
    this.renderer.setStyle(this.picNotes.nativeElement, 'display', 'none');

    // update complete inspections status
    this.compltStatus = '0';
  }

  closePicNote() {
    this.renderer.setStyle(this.picNotes.nativeElement, 'display', 'none');
  }
  closeModel() {
    this.renderer.setStyle(this.modalBox.nativeElement, 'display', 'none');
  }

  async picZoom(src: string, note: string) {
    // this.helperService.alert(this.domSanitizer.bypassSecurityTrustUrl(src));
    const modal = await this.modalController.create({
      component: ImageViewerComponent,
      componentProps: {
        imgSource: src,
        imgTitle: note,
        imgDescription: src
      },
      cssClass: 'modal-fullscreen',
      keyboardClose: true,
      showBackdrop: true
    });

    return await modal.present();
  }

  /***:- set-accordian-category-tab -:****/
  setAccordianCategoryTab(catType) {
    this.accordianCategoryTab = catType;
  }

  /***:- update array -:***/
  async updateOpt(catIndex, inputType, quesId, e, optID = '') {
    if (
      inputType === 'select' ||
      inputType === 'radio' ||
      inputType === 'number' ||
      inputType === 'checkbox' ||
      inputType === 'text'
    ) {
      this.fullData = await this.fullData.map(insCat => {
        if (insCat.category === this.accordianCategoryTab) {
          insCat.sub_cat.map((subCat, catIndx) => {
            if (catIndex === catIndx) {
              subCat.btn = false;
            } else {
              subCat.btn = true;
            }
            subCat.question.map(quest => {
              if (quest.questions_id === quesId) {
                if (inputType === 'text') {
                  quest.ans = e.detail.value;
                }
                quest.options.map(opt => {
                  if (inputType === 'checkbox' || inputType === 'number') {
                    if (opt.options_id === optID) {
                      if (inputType === 'checkbox') {
                        opt.ans = e.detail.checked === true ? '1' : '0';
                      } else if (inputType === 'number') {
                        opt.ans = e.detail.value;
                      }
                    } else {
                      opt.ans = opt.ans;
                    }
                  } else if (inputType === 'select' || inputType === 'radio') {
                    if (opt.options_id === e.detail.value) {
                      opt.ans = e.detail.value;
                    } else {
                      opt.ans = '';
                    }
                  }
                  return opt;
                });
              }
              return quest;
            });
            return subCat;
          });
        }
        return insCat;
      });
      this.compltStatus = '0';
    }
  }
  /****:- number fild up/down -:****/
  async incNum(quesId, optID, inputType) {
    this.fullData = await this.fullData.map(insCat => {
      if (insCat.category === this.accordianCategoryTab) {
        insCat.sub_cat.map(subCat => {
          subCat.question.map(quest => {
            if (quest.questions_id === quesId) {
              quest.options.map(opt => {
                if (opt.options_id === optID) {
                  if (inputType) {
                    opt.ans = (Number(opt.ans) + 1).toString();
                  } else {
                    if (opt.ans > 0) {
                      opt.ans = (Number(opt.ans) - 1).toString();
                    }
                  }
                } else {
                  opt.ans = opt.ans;
                }

                return opt;
              });
            }
            return quest;
          });
          return subCat;
        });
      }
      return insCat;
    });
  }
  async proceedNext(index, item) {
    this.postData = [];
    this.postImage = [];
    const data: any = {};
    await this.fullData.map(insCat => {
      if (insCat.category === this.accordianCategoryTab) {
        insCat.sub_cat.map((subCat, indx) => {
          if (indx === index) {
            subCat.question.map(async quest => {
              let data1: any;
              const data2 = [];
              let img1: any;
              const img2 = [];

              data1 = {
                questions_id: quest.questions_id,
                genrans: quest.global_ans,
                val: quest.ans
              };
              img1 = {
                questions_id: quest.questions_id,
                images: quest.img
              };
              quest.img.map(imgStatus => {
                // if (imgStatus.need_upload === true) {
                img2.push(imgStatus);
                // }
                img1.images = img2;
                return imgStatus;
              });

              await quest.options.map(async (opt, i) => {
                // let data3: any;

                switch (quest.type) {
                  case 'select':
                  case 'radio':
                    if (opt.options_id === opt.ans) {
                      data1.val = opt.ans;
                    }
                    break;
                  case 'checkbox':
                    data2.push({
                      val: opt.ans === '1' ? true : false,
                      options_id: opt.options_id
                    });
                    data1.val = data2;
                    break;
                  case 'number':
                    data2.push({
                      val: opt.ans,
                      options_id: opt.options_id
                    });
                    data1.val = data2;
                    break;
                  default:
                  // code block
                }

                return opt;
              });

              this.postData.push(data1);
              this.postImage.push(img1);
              return quest;
            });

            return false;
          }
          return subCat;
        });
      }
      return insCat;
    });
    this.uploadOnlineData(index, item);
  }

  async  uploadOnlineData(index, item, postData = this.postData) {
    if (this.network.getCurrentNetworkStatus() == ConnectionStatus.Offline) {
      this.data.insertPostData({ caseid: this.caseId, inspecid: this.inspId, ans: postData });
      this.data.insertPostImages({ caseid: this.caseId, inspecid: this.inspId, ans: this.postImage });
      await this.expandItem(index, item, true);
    } else {
      // online data submit
      const frmData = new FormData();
      frmData.append('caseid', this.caseId);
      frmData.append('inspecid', this.inspId);
      frmData.append('ans', JSON.stringify(postData));
      const loading = await this.loadingController.create();
      await loading.present();

      this.http
        .post('http://ez-inspect.com/api/getanswer', frmData)
        .pipe(
          finalize(() => {
            loading.dismiss();
          })
        )
        .subscribe(async (res: any) => {
          if (res) {
            if (this.syncOfflineData) {
              if (this.data.deleteOfflineData(postData)) {
                this.syncOfflineData = false;
              }
            } else {
              await this.startUpload().then(async (sd) => {
                if (sd) {
                  loading.dismiss();
                  await this.expandItem(index, item, true);
                }
              });
            }



          } else {
            this.presentToast('Data upload failed.');
          }
        }, error => alert('data saved error :' + JSON.stringify(error)));
    }


  }

  async syncData() {
    this.syncOfflineData = true;
    await this.data.loadAllPostData(this.caseId, this.inspId).then(async postData => {
      if (postData.length > 0) {

        await this.uploadOnlineData(0, [], postData);
      }

      await this.data.loadAllPostImages(this.caseId, this.inspId).then(async postImages => {
        if (postImages.length > 0) {
          this.postImage = postImages;
          await this.startUpload().then(async (sd) => {
            if (sd) {
              if (this.data.deleteOfflineImages(postImages)) {
                this.countOfflineData();
              }
            }
          });
        }
      }, err => alert('loadAllPostData : ' + JSON.stringify(err)));
    }, err => alert('loadAllPostData : ' + JSON.stringify(err)));
  }
  async countOfflineData() {
    await this.data.casePending(this.caseId, this.inspId).then((total) => {
      this.sync = total;
    });
  }
  async getCaseTypeStatus() {
    // let compltStatus = false;
    await this.api.getApiData('getstat?insp_id=' + this.caseId, true).then((data: any) => {

      if (data.success == true) {
        const typeStatus = data.inspec_status[0];
        switch (this.typeId) {
          case '1':
            this.compltStatus = typeStatus.quick_status;
            this.typeName = 'quick';
            break;
          case '3':
            this.compltStatus = typeStatus.initial_status;
            this.typeName = 'initial';
            break;
          case '4':
            this.compltStatus = typeStatus.final_status;
            this.typeName = 'final';
            break;
          case '5':
            this.compltStatus = typeStatus.scan_status;
            this.typeName = 'scan';
            break;
          default:
            this.compltStatus = '1';
            this.typeName = '';

        }
      }
    });

  }

  async compltIns(status) {
    if (status == '0') {
      if (this.network.getCurrentNetworkStatus() != ConnectionStatus.Offline) {
        await this.api.postApiData('change_stat', { insp_id: this.caseId, type: this.typeName, status: 1 }, true).then(async (msg: any) => {
          if (msg.success) {
            this.presentToast(msg.message);
            await this.getCaseTypeStatus();
          }
        }, err => alert('err compltIns :' + JSON.stringify(err)));
      } else {
        alert('You are offline.');
        this.compltStatus = '1';
        return false;
      }
    }
  }
}
