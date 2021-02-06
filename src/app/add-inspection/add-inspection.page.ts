import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { ApiService } from '../services/api.service';
import { HelperService } from '../services/helper.service';
@Component({
  selector: 'app-add-inspection',
  templateUrl: './add-inspection.page.html',
  styleUrls: ['./add-inspection.page.scss']
})
export class AddInspectionPage implements OnInit {
  constructor(
    public api: ApiService,
    private helperService: HelperService,
    public formBuilder: FormBuilder,
    private router: Router,
    public route: ActivatedRoute
  ) { }

  apiUrl = 'create_case';
  validationsForm: FormGroup;
  validationMessages = this.helperService.validationMessage();

  ngOnInit() {
    this.validationsForm = this.formBuilder.group({
      buildingName: new FormControl(
        '',
        Validators.compose([Validators.required])
      ),
      buildingAddress: new FormControl(
        '',
        Validators.compose([Validators.required])
      ),
      assignedFor: new FormControl(
        '',
        Validators.compose([Validators.required])
      ),
      selectDate: new FormControl(
        '',
        Validators.compose([Validators.required])
      ),
      selectTime: new FormControl('', Validators.compose([Validators.required]))
    });
  }

  async onSubmit(values) {
    const date = await this.helperService.changeDateFormat(
      new Date(values.selectDate),
      'YYYY-MM-DD'
    );
    const time = await this.helperService.changeDateFormat(
      new Date(values.selectTime),
      'HH:mm:ss'
    );
    const fullDateTime = date + ' ' + time;
    const params = {
      // tslint:disable-next-line: radix
      admin_id: parseInt(localStorage.getItem('admin_id')),
      // tslint:disable-next-line: radix
      insp_id: parseInt(localStorage.getItem('insp_id')),
      addr: values.buildingAddress,
      assigned: values.assignedFor,
      name: values.buildingName,
      schedule: fullDateTime
    };

    // return false;
    await this.api.postApiData(this.apiUrl, params, true).then(
      async (response: any) => {
        if (response.success) {
          const res = await response.data;
          return this.router.navigate(['/inspection-list']);
        }
      },
      err => alert('onSubmit:=>' + JSON.stringify(err)));
  }
}
