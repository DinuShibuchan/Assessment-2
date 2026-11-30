import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BadgeComponent } from './badge.component.js';
import { ComponentRef } from '@angular/core';

describe('BadgeComponent (Atom)', () => {
  let fixture: ComponentFixture<BadgeComponent>;
  let componentRef: ComponentRef<BadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BadgeComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(BadgeComponent);
    componentRef = fixture.componentRef;
  });

  it('should compute class according to variant input', () => {
    componentRef.setInput('variant', 'Critical');
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const badge = element.querySelector('.badge');
    expect(badge?.classList.contains('badge-critical')).toBe(true);
  });

  it('should format status with spaces into kebab-case', () => {
    componentRef.setInput('variant', 'In Progress');
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const badge = element.querySelector('.badge');
    expect(badge?.classList.contains('badge-in-progress')).toBe(true);
  });
});
