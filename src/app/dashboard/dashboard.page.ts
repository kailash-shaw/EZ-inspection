import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LoadingController } from '@ionic/angular';
import { Platform } from '@ionic/angular';
import { MenuController } from '@ionic/angular';
import { MasterDataService } from '../services/offline/master-data.service';
import { NetworkService, ConnectionStatus } from '../services/offline/network.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss']
})
export class DashboardPage implements OnInit {
  dashboard: any;
  constructor(
    private menuCtrl: MenuController,
    private data: MasterDataService,
    private network: NetworkService,
    private plt: Platform,
    private router: Router,
    private loadingCtrl: LoadingController) { }

  ngOnInit() {
    this.dashboard = [{
      class: '',
      img_src: '../assets/images/icon-inspection-list.png',
      title: 'Inspection List',
      redirect_url: 'inspection-list'

    },
    {
      class: 'schedule',
      img_src: '../assets/images/icon-schedule.png',
      title: 'My Schedule',
      redirect_url: 'my-schedule'
    },
    {
      class: 'inspection',
      img_src: '../assets/images/icon-start-inspection.png',
      title: 'Start Inspection',
      redirect_url: 'inspection-start'

    },
    {
      class: 'sync-info',
      img_src: '../assets/images/icon-add-inspection.png',
      title: 'Add Inspection',
      redirect_url: 'add-inspection'
    },
    {
      class: 'how-it-work',
      img_src: '../assets/images/icon-how-it-works.png',
      title: 'How it Works',
      redirect_url: 'how-it-works'
    },
    {
      class: 'settings',
      img_src: '../assets/images/icon-settings.png',
      title: 'Settings',
      redirect_url: 'settings'

    }
    ];
    this.plt.ready().then(async () => {
      if (this.network.getCurrentNetworkStatus() != ConnectionStatus.Offline) {
        await this.getAllMasterData();
      }
    });
  }
  getAllMasterData() {
    this.data.getDatabaseState().subscribe(rdy => {
      if (rdy) {
        this.data.allInspectionsType();
        this.data.allCaseList();
        this.data.allQuestionList();
      }
    });
  }
  async dashboradRedirection(url) {

    if (this.network.getCurrentNetworkStatus() == ConnectionStatus.Offline) {
      if (url === 'inspection-list') {
        // return true;
      } else {
        alert('You are offline');
        return false;
      }
    }
    const loading = await this.loadingCtrl.create();
    await loading.present();
    if (this.router.navigate(['/' + url])) {
      await loading.dismiss();
    }
  }
  async ionRefresh(event) {
    if (this.network.getCurrentNetworkStatus() != ConnectionStatus.Offline) {
      await this.getAllMasterData();
      setTimeout(() => {
        event.target.complete();
      }, 10000);
    } else {
      alert('You are offline.');
      event.target.complete();
    }

  }

  ionViewWillEnter() {
    this.menuCtrl.enable(true);
    this.menuCtrl.swipeEnable(true);
  }
}
