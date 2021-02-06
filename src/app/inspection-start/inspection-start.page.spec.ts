import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InspectionStartPage } from './inspection-start.page';

describe('InspectionStartPage', () => {
  let component: InspectionStartPage;
  let fixture: ComponentFixture<InspectionStartPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ InspectionStartPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InspectionStartPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
