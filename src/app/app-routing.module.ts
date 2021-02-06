import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { LoginCheckService } from './services/login-check.service';
import { CheckLoginService } from './services/check-login.service';
const routes: Routes = [
  {
    path: '',

    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'home',
    canActivate: [CheckLoginService],
    loadChildren: './home/home.module#HomePageModule'
  },
  {
    path: 'list',
    canActivate: [CheckLoginService],
    loadChildren: './list/list.module#ListPageModule'
  },
  {
    path: 'login',
    canActivate: [LoginCheckService],
    loadChildren: './login/login.module#LoginPageModule'
  },
  {
    path: 'dashboard',
    canActivate: [CheckLoginService],
    loadChildren: './dashboard/dashboard.module#DashboardPageModule'
  },
  {
    path: 'inspection-list',
    canActivate: [CheckLoginService],
    loadChildren:
      './inspection-list/inspection-list.module#InspectionListPageModule'
  },
  {
    path: 'inspection-details',
    canActivate: [CheckLoginService],
    loadChildren:
      './inspection-details/inspection-details.module#InspectionDetailsPageModule'
  },
  {
    path: 'inspection-start',
    canActivate: [CheckLoginService],
    loadChildren:
      './inspection-start/inspection-start.module#InspectionStartPageModule'
  },
  {
    path: 'how-it-works',
    canActivate: [CheckLoginService],
    loadChildren: './how-it-works/how-it-works.module#HowItWorksPageModule'
  },
  {
    path: 'about-us',
    canActivate: [CheckLoginService],
    loadChildren: './about-us/about-us.module#AboutUsPageModule'
  },
  {
    path: 'pricing',
    canActivate: [CheckLoginService],
    loadChildren: './pricing/pricing.module#PricingPageModule'
  },
  {
    path: 'add-inspection',
    canActivate: [CheckLoginService],
    loadChildren:
      './add-inspection/add-inspection.module#AddInspectionPageModule'
  },
  {
    path: 'my-schedule',
    canActivate: [CheckLoginService],
    loadChildren: './my-schedule/my-schedule.module#MySchedulePageModule'
  },
  {
    path: 'quick-inspection',
    canActivate: [CheckLoginService],
    loadChildren:
      './quick-inspection/quick-inspection.module#QuickInspectionPageModule'
  },
  {
    path: 'initial-inspection',
    canActivate: [CheckLoginService],
    loadChildren:
      './initial-inspection/initial-inspection.module#InitialInspectionPageModule'
  },  { path: 'sqlite', loadChildren: './sqlite/sqlite.module#SqlitePageModule' },
  { path: 'settings', loadChildren: './settings/settings.module#SettingsPageModule' },
  { path: 'account-setting-info', loadChildren: './account-setting-info/account-setting-info.module#AccountSettingInfoPageModule' }

];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule],
  providers: [LoginCheckService, CheckLoginService]
})
export class AppRoutingModule {}
