import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuController } from '@ionic/angular';

import { ApiService } from '../services/api.service';
import { HelperService } from '../services/helper.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss']
})
export class LoginPage implements OnInit, OnDestroy {
  res: any;
  keepLogin = true;
  loginErr = {
    errStatus: false,
    msg: ''
  };
  constructor(
    private menuCtrl: MenuController,
    public api: ApiService,
    private helperService: HelperService,
    public formBuilder: FormBuilder,
    private router: Router,
    public route: ActivatedRoute
  ) { }

  apiUrl = 'login';
  validationsForm: FormGroup;
  validationMessages = this.helperService.validationMessage();

  ngOnInit() {
    this.validationsForm = this.formBuilder.group({
      password: new FormControl(
        '',
        Validators.compose([
          Validators.minLength(5),
          Validators.required
          // Validators.pattern('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])[a-zA-Z0-9]+$')
        ])
      ),
      username: new FormControl(
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern('^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+.[a-zA-Z0-9-.]+$')
        ])
      ),
      keepLogin: new FormControl(this.keepLogin)
    });
  }
  async onSubmit(values) {
    await this.api.postApiData(this.apiUrl, values, true).then(
      async (res: any) => {
        if (res.success) {
          const user = await res.data;
          localStorage.setItem('insp_id', user[0].insp_id);
          localStorage.setItem('admin_id', user[0].admin_id);
          localStorage.setItem('keepLogin', values.keepLogin);
          this.router.navigate(['/dashboard']);
        } else {
          alert(res.message);
          this.loginErr.errStatus = true;
          this.loginErr.msg = 'Please check user name or password .';

          setTimeout(() => {
            this.loginErr.errStatus = false;
          }, 5000);
        }
      },
      err => alert('onSubmit:=>' + JSON.stringify(err)));

  }

  ionViewWillEnter() {
    this.menuCtrl.enable(false);
  }
  ngOnDestroy() {
    this.menuCtrl.enable(true);
    this.menuCtrl.swipeEnable(true);
  }
}
