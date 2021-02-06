import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { IonRouterOutlet, Platform, LoadingController, ToastController } from '@ionic/angular';
import { SplashScreen } from '@ionic-native/splash-screen/ngx';
import { StatusBar } from '@ionic-native/status-bar/ngx';
import { NetworkService, ConnectionStatus } from './services/offline/network.service';
@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html'
})
export class AppComponent {

  // set up hardware back button event.
  lastTimeBackPress = 0;
  timePeriodToExit = 2000;

  public appPages = [{
    title: 'Dashboard',
    url: 'dashboard',
    icon: 'home'
  },
  {
    title: 'Inspection List',
    url: 'inspection-list',
    icon: 'list'
  },
  {
    title: 'My Schedule',
    url: 'my-schedule',
    icon: 'clipboard'
  },
  {
    title: 'Start Inspection',
    url: 'inspection-start',
    icon: 'camera'
  },
  {
    title: 'How It Works',
    url: 'how-it-works',
    icon: 'gift'
  },
  {
    title: 'Account Setup Info',
    url: 'account-setting-info',
    icon: 'key'
  },
  {
    title: 'About Us',
    url: 'about-us',
    icon: 'people'
  },
  {
    title: 'Pricing',
    url: 'pricing',
    icon: 'cash'
  },
  {
    title: 'Settings',
    url: 'settings',
    icon: 'construct'
  }
    //   ,{
    //   title: 'SQLite',
    //   url: '/sqlite',
    //   icon: 'construct'
    // }
  ];
  @ViewChild(IonRouterOutlet) routerOutlet: IonRouterOutlet;
  constructor(
    private platform: Platform,
    private splashScreen: SplashScreen,
    private statusBar: StatusBar,
    private router: Router,
    private loadingCtrl: LoadingController,
    private network: NetworkService,

    private toast: ToastController,
  ) {
    this.initializeApp();
  }

  initializeApp() {

    this.platform.ready().then(() => {

      this.statusBar.styleLightContent();
      setTimeout(() => {
        this.splashScreen.hide();
      }, 3000);
    });

    this.platform.backButton.subscribe(async () => {

      if (this.routerOutlet && this.routerOutlet.canGoBack()) {
        this.routerOutlet.pop();
      } else if (this.router.url === '/dashboard') {
        if (new Date().getTime() - this.lastTimeBackPress < this.timePeriodToExit) {
          // tslint:disable-next-line: no-string-literal
          navigator['app'].exitApp(); // work in ionic 4

        } else {
          const toast = this.toast.create({
            message: `Press back again to exit App.`,
            duration: 2000,
            position: 'bottom'
          });
          this.lastTimeBackPress = new Date().getTime();
          toast.then(toast => toast.present());
        }
      }

    });
  }

  async rootRedirection(url) {
    if (this.network.getCurrentNetworkStatus() == ConnectionStatus.Offline) {
      if (url === 'inspection-list' || url === 'dashboard') {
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

}
