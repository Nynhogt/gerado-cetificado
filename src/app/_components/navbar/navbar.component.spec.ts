import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  let component: NavbarComponent;
  let fixture: ComponentFixture<NavbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent, RouterTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve renderizar links de navegação', async () => {
    await fixture.whenStable();
    const compiled: HTMLElement = fixture.nativeElement;
    const links = compiled.querySelectorAll('a');
    expect(links.length).toBeGreaterThan(0);
  });

  it('deve conter link para a página Home', async () => {
    await fixture.whenStable();
    const compiled: HTMLElement = fixture.nativeElement;
    const textos = Array.from(compiled.querySelectorAll('a')).map(a => a.textContent?.trim().toLowerCase());
    expect(textos.some(t => t?.includes('home') || t?.includes('início'))).toBe(true);
  });

  it('deve conter link para o Gerador de Certificados', async () => {
    await fixture.whenStable();
    const compiled: HTMLElement = fixture.nativeElement;
    const textos = Array.from(compiled.querySelectorAll('a')).map(a => a.textContent?.trim().toLowerCase());
    // O link do gerador tem o texto "Novo Certificado"
    expect(textos.some(t => t?.match(/novo|certificado|gerador|generator|gerar/i))).toBe(true);
  });

  it('deve conter link para o Histórico/Templates', async () => {
    await fixture.whenStable();
    const compiled: HTMLElement = fixture.nativeElement;
    const textos = Array.from(compiled.querySelectorAll('a')).map(a => a.textContent?.trim().toLowerCase());
    // Aceita "histórico", "templates" ou "certificados"
    expect(textos.some(t => t?.match(/histórico|templates|certificados/i))).toBe(true);
  });
});
