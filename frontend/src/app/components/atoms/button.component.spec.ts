import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ButtonComponent } from './button.component.js';
import { ComponentRef } from '@angular/core';

describe('ButtonComponent (Atom)', () => {
  let fixture: ComponentFixture<ButtonComponent>;
  let componentRef: ComponentRef<ButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ButtonComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ButtonComponent);
    componentRef = fixture.componentRef;
  });

  it('should render correct variant and size classes', () => {
    componentRef.setInput('variant', 'ai');
    componentRef.setInput('size', 'lg');
    fixture.detectChanges();

    const btn = fixture.nativeElement.querySelector('button');
    expect(btn?.classList.contains('btn-ai')).toBe(true);
    expect(btn?.classList.contains('btn-lg')).toBe(true);
  });

  it('should emit clicked event on button click when not disabled', () => {
    let clicked = false;
    fixture.componentInstance.clicked.subscribe(() => {
      clicked = true;
    });

    const btn = fixture.nativeElement.querySelector('button');
    btn?.click();
    expect(clicked).toBe(true);
  });

  it('should disable button and display spinner when loading is true', () => {
    componentRef.setInput('loading', true);
    fixture.detectChanges();

    const btn = fixture.nativeElement.querySelector('button');
    expect(btn?.disabled).toBe(true);
    expect(btn?.querySelector('.btn-spinner')).toBeTruthy();
  });
});
