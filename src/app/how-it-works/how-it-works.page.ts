import { Component, OnInit } from '@angular/core';
import { ApiService } from '../services/api.service';
import { HelperService } from '../services/helper.service';
@Component({
  selector: 'app-how-it-works',
  templateUrl: './how-it-works.page.html',
  styleUrls: ['./how-it-works.page.scss']
})
export class HowItWorksPage implements OnInit {
  url = 'getcms';
  cmsData = '';

  constructor(private api: ApiService, private helperService: HelperService) { }

  ngOnInit() {
    this.cmsContent();
  }

  cmsContent() {
    this.api.postApiData(this.url, { cms_id: 2 }, true).then(
      async (res: any) => {
        const result = await res.data;
        const resultEdited = await this.helperService.removeHtmlTag(result);
        this.cmsData = resultEdited;
      },
      err => alert('cmsContent:=>' + JSON.stringify(err)));
  }
}
