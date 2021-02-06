import { Directive, ElementRef, HostListener } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Directive({
  selector: '[appLogOut]'
})
export class LogOutDirective {

  constructor(el: ElementRef, private router: Router) {
    // el.nativeElement.style.backgroundColor = 'yellow';
  }

  @HostListener('click', ['$event'])
  clickEvent(event) {
    event.preventDefault();
    event.stopPropagation();
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}
