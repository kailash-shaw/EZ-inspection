import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { QuickInspectionPage } from './quick-inspection.page';

describe('QuickInspectionPage', () => {
  let component: QuickInspectionPage;
  let fixture: ComponentFixture<QuickInspectionPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ QuickInspectionPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(QuickInspectionPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
