import { Injectable } from '@angular/core';
import { ToastController, AlertController } from '@ionic/angular';
import dateFormat from 'date-and-time';
@Injectable({
  providedIn: 'root'
})
export class HelperService {
  constructor(
    private toastCtrl: ToastController,
    public alertCtrl: AlertController
  ) { }

  /***:- print validation message -:****/
  validationMessage() {
    return {
      /***:- add inspection validation-:***/
      buildingName: [
        { type: 'required', message: 'Building name is required.' }
      ],
      buildingAddress: [
        { type: 'required', message: 'Building address is required.' }
      ],
      assignedFor: [{ type: 'required', message: 'Assign for is required.' }],
      selectDate: [{ type: 'required', message: 'Date is required.' }],
      selectTime: [{ type: 'required', message: 'Time is required.' }],

      /***:-login validation-:***/
      username: [
        { type: 'required', message: 'User name is required.' },
        { type: 'pattern', message: 'Please enter a valid user name.' }
      ],

      password: [
        { type: 'required', message: 'Password is required.' },
        {
          type: 'minlength',
          message: 'Password must be at least 5 characters long.'
        },
        {
          type: 'pattern',
          message:
            'Your password must contain at least one uppercase, one lowercase, and one number.'
        }
      ]
    };
  }

  /***:- Print Full date time -:****/
  changeDateFormat(date = new Date(), format = 'YYYY-MM-DD HH:mm:ss') {
    if (date) {
      date = dateFormat.format(date, format);
    }
    return date;
  }

  /***:- Show the error message -:****/
  async showErrorToast(data: any, colors = 'danger') {
    const toast = await this.toastCtrl.create({
      message: data,
      duration: 4000,
      position: 'top',
      color: colors
    });

    toast.present();
  }
  /***:- Show the error message -:****/
  async removeHtmlTag(result: any) {
    const resultEdited = result
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '\'')
      .replace(/&nbsp;/g, '\'')
      .replace(/<p>/g, '')
      .replace(/<&sol;p>/g, '');

    return resultEdited;
  }

  /***:- Set alert massage -:***/
  async alert(msg: any) {
    const alert = await this.alertCtrl.create({
      // header: 'Validation select',
      header: msg,
      buttons: [
        {
          text: 'Ok',
          handler: async data => {
          }
        }
      ],
      backdropDismiss: false
    });
    alert.present();
  }
}
