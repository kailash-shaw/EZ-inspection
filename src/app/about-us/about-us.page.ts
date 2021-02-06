import { Component, OnInit } from '@angular/core';
import { ApiService } from '../services/api.service';
import { HelperService } from '../services/helper.service';

@Component({
  selector: 'app-about-us',
  templateUrl: './about-us.page.html',
  styleUrls: ['./about-us.page.scss']
})
export class AboutUsPage implements OnInit {
  url = 'getcms';
  aboutCmsData = '';

  constructor(private api: ApiService, private helperService: HelperService) { }

  ngOnInit() {
    this.aboutCmsContent();
  }

  aboutCmsContent() {
    this.api.postApiData(this.url, { cms_id: 3 }, true).then(
      async (res: any) => {
        const result = await res.data;
        const resultEdited = await this.helperService.removeHtmlTag(result);
        this.aboutCmsData = resultEdited;
      },
      err => alert('aboutCmsContent:=>' + JSON.stringify(err)));
  }
}
