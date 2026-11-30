import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StatCardComponent } from './stat-card.component.js';
import { ComponentRef } from '@angular/core';

describe('StatCardComponent (Molecule)', () => {
  let fixture: ComponentFixture<StatCardComponent>;
  let componentRef: ComponentRef<StatCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatCardComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(StatCardComponent);
    componentRef = fixture.componentRef;
  });

  it('should render title and numeric value', () => {
    componentRef.setInput('title', 'Active Incidents');
    componentRef.setInput('value', 42);
    componentRef.setInput('accent', 'danger');
    fixture.detectChanges();

    const titleEl = fixture.nativeElement.querySelector('.stat-title');
    const valueEl = fixture.nativeElement.querySelector('.stat-value');
    const cardEl = fixture.nativeElement.querySelector('.stat-card');

    expect(titleEl?.textContent).toContain('Active Incidents');
    expect(valueEl?.textContent).toContain('42');
    expect(cardEl?.classList.contains('border-danger')).toBe(true);
  });
});
