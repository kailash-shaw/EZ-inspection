import { Component, OnInit } from '@angular/core';
import { ApiService } from '../services/api.service';
import { HelperService } from '../services/helper.service';

@Component({
  selector: 'app-pricing',
  templateUrl: './pricing.page.html',
  styleUrls: ['./pricing.page.scss']
})
export class PricingPage implements OnInit {
  url = 'getcms';
  pricingData = '';

  constructor(private api: ApiService, private helperService: HelperService) { }

  ngOnInit() {
    this.pricingContent();
  }

  pricingContent() {
    this.api.postApiData(this.url, { cms_id: 4 }, true).then(
      async (res: any) => {
        const result = await res.data;
        const resultEdited = await this.helperService.removeHtmlTag(result);
        this.pricingData = resultEdited;
      },
      err => alert('pricingContent:=>' + JSON.stringify(err)));

  }
}
