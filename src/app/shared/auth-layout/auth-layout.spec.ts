import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthLayoutComponent } from './auth-layout';

@Component({
  imports: [AuthLayoutComponent],
  template: `<app-auth-layout title="Sign in"><form id="form"></form></app-auth-layout>`,
})
class HostComponent {}

describe('AuthLayoutComponent', () => {
  it('renders brand, title and projected content', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.brand-name')?.textContent).toBe('DriveMate');
    expect(el.querySelector('h1')?.textContent).toBe('Sign in');
    expect(el.querySelector('#form')).not.toBeNull();
  });
});
