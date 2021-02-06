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
import { ActivatedRoute } from '@angular/router';
import { ImageViewerComponent } from '../shared/components/image-viewer/image-viewer.component';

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

@Component({
  selector: 'app-quick-inspection',
  templateUrl: './quick-inspection.page.html',
  styleUrls: ['./quick-inspection.page.scss']
})
export class QuickInspectionPage implements OnInit {
  @ViewChild('myModal', { read: ElementRef }) modalBox: ElementRef;
  @ViewChild('picNotes', { read: ElementRef }) picNotes: ElementRef;
  images = [];
  public items: any = [];
  public pics: any = [];
  // formData = new FormData();
  icon = '';
  comments = '';
  picSrc = '';
  picNote = '';
  currentIndex: any = null;

  caseId: any = localStorage.getItem('case_id');
  inspId: any = localStorage.getItem('insp_id');
  typeId: any; // = localStorage.getItem('type_id');
  questionId: any; // = localStorage.getItem('question_id');
  // timestmp: any = +new Date();

  arrLen: any;
  incrLen: any;
  constructor(
    public alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    public modalController: ModalController,
    private helperService: HelperService,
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

    await this.router.paramMap.subscribe((typeID: any) => {
      this.typeId = typeID.params.typeId;
    });

    /****:- upload section -:****/
    this.plt.ready().then(() => {
      // this.loadStoredImages();
    });

    await this.getquestion();
  }
  /***:- accordian -:***/
  expandItem(item): void {
    if (item.expanded) {
      item.expanded = false;
    } else {
      this.items.map(listItem => {
        if (item === listItem) {
          listItem.expanded = !listItem.expanded;
        } else {
          listItem.expanded = false;
        }
        return listItem;
      });
    }
  }
  /*
  loadStoredImages() {
    this.storage.get(STORAGE_KEY).then(images => {
      if (images) {
        const arr = JSON.parse(images);
        this.images = [];
        for (const img of arr) {
          const filePath = this.file.dataDirectory + img;
          const resPath = this.pathForImage(filePath);
          this.images.push({
            name: img,
            note: '',
            image_path: resPath,
            filePath
          });
        }
      }
    });
  }
*/
  async presentToast(text) {
    const toast = await this.toastController.create({
      message: text,
      position: 'bottom',
      duration: 3000
    });
    toast.present();
  }

  async selectImage() {
    const options: CameraOptions = {
      quality: 10,
      sourceType: this.camera.PictureSourceType.CAMERA,
      saveToPhotoAlbum: false,
      correctOrientation: true
    };

    this.camera.getPicture(options).then(imagePath => {
      const currentName = imagePath.substr(imagePath.lastIndexOf('/') + 1);
      const correctPath = imagePath.substr(0, imagePath.lastIndexOf('/') + 1);

      this.file
        .copyFile(
          correctPath,
          currentName,
          this.file.dataDirectory,
          currentName
        )
        .then(
          success => {
            this.updateStoredImages(currentName);
          },
          error => {
            this.presentToast('Error while storing file.');
          }
        );

      // }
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

  copyFileToLocalDir(namePath, currentName) {
    this.file
      .copyFile(namePath, currentName, this.file.dataDirectory, currentName)
      .then(
        success => {
          // this.updateStoredImages(newFileName);
          this.updateStoredImages(currentName);
        },
        error => {
          this.presentToast('Error while storing file.');
        }
      );
  }

  updateStoredImages(name) {
    this.storage.get(STORAGE_KEY).then(images => {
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
      const newEntry = {
        name,
        image_path: resPath,
        need_upload: true,
        note: '',
        filePath
      };

      this.images = [newEntry, ...this.images];
      this.ref.detectChanges(); // trigger change detection cycle
    });
  }
  async startUpload() {
    this.incrLen = 0;
    this.arrLen = this.images.length;
    this.uploadImageData();
  }
  async uploadImageData() {
    if (this.incrLen < this.arrLen) {
      const imgEntry = this.images[this.incrLen];
      if (imgEntry.need_upload === true) {
        await this.file
          .resolveLocalFilesystemUrl(imgEntry.filePath)
          .then(async entry => {
            await (entry as FileEntry).file(async file => {
              const reader = new FileReader();
              const formData = new FormData();
              const timestmp: any = +new Date();
              reader.onloadend = async () => {
                // const formData = new FormData();
                const imgBlob = new Blob([reader.result], {
                  type: file.type
                });

                formData.append('img', imgBlob, file.name);
                formData.append('caseid', this.caseId);
                formData.append('inspecid', this.inspId);
                formData.append('question_id', this.questionId);
                formData.append('timestmp', timestmp);
                formData.append('comments', imgEntry.note);
              };
              await reader.readAsArrayBuffer(file);

              const loading = await this.loadingController.create();
              await loading.present();
              this.http
                .post(
                  'http://ez-inspect.com/api/uploadimg',
                  formData,
                  httpOptions
                )
                .pipe(
                  finalize(() => {
                    loading.dismiss();
                  })
                )
                .subscribe(async (res: any) => {
                  if (res) {
                    // this.arrLen--;
                    this.incrLen++;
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
        this.incrLen++;
        await this.uploadImageData();
      }
    } else {
      if (this.images.length === this.incrLen) {
        await this.getquestion();
        this.items = [{ expanded: false }];
      }
    }
  }

  /****:- delete uploaded image -:****/
  async deleteImage(imgEntry, position) {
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
            /* this.images.splice(position, 1);
            this.storage.get(STORAGE_KEY).then(images => {
              const arr = JSON.parse(images);
              const filtered = arr.filter(name => name !== imgEntry.name);
              this.storage.set(STORAGE_KEY, JSON.stringify(filtered));

              const correctPath = imgEntry.filePath.substr(
                0,
                imgEntry.filePath.lastIndexOf('/') + 1
              );

              this.file.removeFile(correctPath, imgEntry.name).then(res => {
                this.presentToast('File removed.');
              });
            });*/
            /***:- delete current image -:****/
            await this.api.postApiData(
              'deleteimg',
              {
                question_id: this.questionId,
                timestamp: imgEntry.timestamp
              },
              true
            );
            /***:- update images -:***/
            await this.getquestion();
          }
        }
      ],
      backdropDismiss: false
    });
    await prompt.present();
  }

  /****:- get question id -:****/
  async getquestion() {
    const getQuestion = {
      inspc_id: this.inspId,
      case_id: this.caseId,
      type_id: this.typeId
    };
    await this.api.postApiData('getquestion', getQuestion, true).then(
      async (res: any) => {
        if (res.success) {
          const user = await res.data;
          this.questionId = user[0].sub_cat[0].question[0].questions_id;
          this.images = await user[0].sub_cat[0].question[0].img.map(data => {
            data.need_upload = false;
            data.note = data.comments;
            return data;
          });
        }
      },
      err => alert('getquestion:=>' + JSON.stringify(err)));

  }

  addComment() {
    this.renderer.setStyle(this.modalBox.nativeElement, 'display', 'block');
  }
  commentAdded(comment) {
    this.helperService.showErrorToast(comment, 'warning');
    this.comments = comment;
    this.renderer.setStyle(this.modalBox.nativeElement, 'display', 'none');
  }
  async addPicNote(data, index) {
    const loading = await this.loadingCtrl.create();
    await loading.present();

    this.picSrc = data.image_path;
    this.picNote = data.note;
    this.currentIndex = index;
    this.renderer.setStyle(this.picNotes.nativeElement, 'display', 'block');
    await loading.dismiss();
  }

  updatePicNote(note, index) {
    this.images.map(async (listItem, i) => {
      if (index === i) {
        listItem.note = note;
      }
      return listItem;
    });
    this.renderer.setStyle(this.picNotes.nativeElement, 'display', 'none');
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
}
