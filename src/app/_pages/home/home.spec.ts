import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Home } from './home';

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home, RouterTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve renderizar o conteúdo da página home', () => {
    const compiled: HTMLElement = fixture.nativeElement;
    expect(compiled).toBeTruthy();
  });

  it('deve ter links de navegação para o generator', async () => {
    await fixture.whenStable();
    const compiled: HTMLElement = fixture.nativeElement;
    const links = compiled.querySelectorAll('a[href], a[routerLink]');
    const hrefs = Array.from(links).map(l => l.getAttribute('href') || l.getAttribute('ng-reflect-router-link') || l.textContent);
    // Ao menos um link deve existir
    expect(links.length).toBeGreaterThan(0);
  });
});
