import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InitialInspectionPage } from './initial-inspection.page';

describe('InitialInspectionPage', () => {
  let component: InitialInspectionPage;
  let fixture: ComponentFixture<InitialInspectionPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ InitialInspectionPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InitialInspectionPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
