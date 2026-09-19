import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';

import { Landing } from './landing';
import { ConfigService } from '../config.service';

describe('Landing', () => {
  let component: Landing;
  let fixture: ComponentFixture<Landing>;
  let originalUrl: string;

  beforeEach(async () => {
    originalUrl = window.location.href;
    await TestBed.configureTestingModule({
      imports: [Landing],
      providers: [provideHttpClient(), provideRouter([]), provideZonelessChangeDetection()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Landing);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    window.history.replaceState(null, '', originalUrl);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders a labeled footer navigation with the four sections in order', () => {
    const element: HTMLElement = fixture.nativeElement;
    const nav = element.querySelector('footer nav')!;
    const links = nav.querySelectorAll<HTMLAnchorElement>('a');

    expect(nav.getAttribute('aria-label')).toBe('Footer navigation');
    expect(Array.from(links, (link) => link.textContent?.trim())).toEqual([
      'Overview', 'Leadership', 'Professional Experience', 'Projects',
    ]);
    expect(Array.from(links, (link) => link.getAttribute('href'))).toEqual([
      './#home-section', './#volunteering-section', './#experience-section', './#projects-section',
    ]);
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toBe('Overview');
    expect(element.querySelector('.copyright')).toBeTruthy();
    expect(element.querySelector('.made-with')).toBeTruthy();
  });

  it('switches sections from footer links and scrolls to the top', async () => {
    const scroll: jasmine.Spy = spyOn(window, 'scrollTo');
    const element: HTMLElement = fixture.nativeElement;

    for (const section of ['#projects-section', '#experience-section', '#volunteering-section', '#home-section']) {
      const link = element.querySelector<HTMLAnchorElement>(`.footer-nav a[href="./${section}"]`)!;
      const event = new MouseEvent('click', { bubbles: true, cancelable: true });
      link.dispatchEvent(event);
      await new Promise((resolve) => setTimeout(resolve, 0));
      fixture.detectChanges();

      expect(event.defaultPrevented).toBeTrue();
      expect(window.location.hash).toBe(section);
      expect(element.querySelector(section)).toBeTruthy();
      expect(link.getAttribute('aria-current')).toBe('page');
      expect(element.querySelectorAll('.footer-nav [aria-current]').length).toBe(1);
      expect(scroll).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
      scroll.calls.reset();
    }

    element.querySelector<HTMLAnchorElement>('.footer-nav a[href="./#home-section"]')!.click();
    expect(scroll).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
  });

  it('returns from a detail page to the selected section', () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture.componentRef.setInput('detailSlug', 'coding-competition-2nd-place');
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('.footer-nav [aria-current]')?.textContent).toBe('Leadership');
    for (const section of ['home-section', 'volunteering-section', 'experience-section', 'projects-section']) {
      element.querySelector<HTMLAnchorElement>(`.footer-nav a[href="./#${section}"]`)!.click();
      expect(navigate).toHaveBeenCalledWith(['/'], { fragment: section });
    }
  });

  it('keeps native modified-click behavior for opening links in another tab', () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate');
    const scroll: jasmine.Spy = spyOn(window, 'scrollTo');
    const hash = window.location.hash;
    const event = new MouseEvent('click', { ctrlKey: true, cancelable: true });

    component.goToSection(event, '#projects-section');

    expect(event.defaultPrevented).toBeFalse();
    expect(window.location.hash).toBe(hash);
    expect(navigate).not.toHaveBeenCalled();
    expect(scroll).not.toHaveBeenCalled();
  });

  it('omits footer links for disabled sections', () => {
    fixture.destroy();
    spyOn(TestBed.inject(ConfigService), 'getFeature').and.returnValue(false);
    fixture = TestBed.createComponent(Landing);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelectorAll('.footer-nav a').length).toBe(1);
    expect(element.querySelector('.footer-nav a')?.textContent).toBe('Overview');
  });

  it('links company logos and names to their websites in a new tab', () => {
    const element: HTMLElement = fixture.nativeElement;
    const links = element.querySelectorAll<HTMLAnchorElement>('.logo-card[href]');

    expect(links.length).toBe(2);
    for (const [name, url] of [
      ['ExpertFlow', 'https://www.expertflow.com/'],
      ['ColdSend', 'https://www.coldsend.pro/'],
    ]) {
      const link = element.querySelector<HTMLAnchorElement>(`.logo-card[href="${url}"]`)!;
      expect(link).toBeTruthy();
      expect(link.target).toBe('_blank');
      expect(link.relList.contains('noopener')).toBeTrue();
      expect(link.relList.contains('noreferrer')).toBeTrue();
      expect(link.querySelector('img')?.alt).toBe(`${name} logo`);
      expect(link.getAttribute('aria-label')).toContain('opens in a new tab');
    }
    expect(links[1].querySelector('span')?.textContent).toBe('ColdSend');
  });

  it('keeps companies without a website as non-link cards', () => {
    const element: HTMLElement = fixture.nativeElement;
    const cards = element.querySelectorAll('div.logo-card');

    expect(cards.length).toBe(2);
    expect(cards[0].textContent).toContain('Google');
    expect(cards[1].textContent).toContain('Microsoft');
    expect(element.querySelectorAll('.logo-card img').length).toBe(4);
  });
});
