import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { Templates } from './templates';
import { CertificateData } from './templates';
import { vi } from 'vitest';

// Mock das libs externas
vi.mock('jspdf', () => ({
  default: vi.fn().mockImplementation(() => ({
    internal: { pageSize: { getWidth: () => 297 } },
    addImage: vi.fn(),
    save: vi.fn(),
  })),
}));

vi.mock('html2canvas', () => ({
  default: vi.fn().mockResolvedValue({
    toDataURL: () => 'data:image/png;base64,xyz',
    height: 500,
    width: 1000,
  }),
}));

const makeCert = (overrides: Partial<CertificateData> = {}): CertificateData => ({
  id: crypto.randomUUID(),
  studentName: 'João Silva',
  courseName: 'Angular Avançado',
  workload: 40,
  issueDate: '2025-06-01',
  instructorName: 'Maria Oliveira',
  generatedAt: new Date('2025-06-01T10:00:00'),
  ...overrides,
});

describe('Templates', () => {
  let component: Templates;
  let fixture: ComponentFixture<Templates>;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [Templates, CommonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(Templates);
    component = fixture.componentInstance;
  });

  // ─────────────────────────────────────────────
  //  CRIAÇÃO DO COMPONENTE
  // ─────────────────────────────────────────────
  describe('Criação', () => {
    it('deve criar o componente', () => {
      fixture.detectChanges();
      expect(component).toBeTruthy();
    });

    it('deve iniciar com lista de certificados vazia quando localStorage está limpo', () => {
      fixture.detectChanges();
      expect(component.certificates).toEqual([]);
    });

    it('deve iniciar com selectedCert = null', () => {
      fixture.detectChanges();
      expect(component.selectedCert).toBeNull();
    });

    it('deve iniciar com isGenerating = false', () => {
      fixture.detectChanges();
      expect(component.isGenerating).toBe(false);
    });
  });

  // ─────────────────────────────────────────────
  //  loadCertificates()
  // ─────────────────────────────────────────────
  describe('loadCertificates()', () => {
    it('deve carregar certificados do localStorage ao inicializar', () => {
      const cert = makeCert();
      localStorage.setItem('savedCertificates', JSON.stringify([cert]));

      fixture.detectChanges(); // dispara ngOnInit

      expect(component.certificates).toHaveLength(1);
      expect(component.certificates[0].studentName).toBe('João Silva');
    });

    it('deve ordenar certificados do mais recente ao mais antigo', () => {
      const cert1 = makeCert({ generatedAt: new Date('2025-01-01'), studentName: 'Antigo' });
      const cert2 = makeCert({ generatedAt: new Date('2025-06-01'), studentName: 'Recente' });

      localStorage.setItem('savedCertificates', JSON.stringify([cert1, cert2]));

      fixture.detectChanges();

      expect(component.certificates[0].studentName).toBe('Recente');
      expect(component.certificates[1].studentName).toBe('Antigo');
    });

    it('deve permanecer com lista vazia se não houver nada no localStorage', () => {
      fixture.detectChanges();
      expect(component.certificates).toHaveLength(0);
    });

    it('deve carregar múltiplos certificados corretamente', () => {
      const certs = [makeCert({ studentName: 'A' }), makeCert({ studentName: 'B' }), makeCert({ studentName: 'C' })];
      localStorage.setItem('savedCertificates', JSON.stringify(certs));

      fixture.detectChanges();

      expect(component.certificates).toHaveLength(3);
    });
  });

  // ─────────────────────────────────────────────
  //  deleteCertificate()
  // ─────────────────────────────────────────────
  describe('deleteCertificate()', () => {
    it('deve remover o certificado da lista após confirmação', () => {
      const cert = makeCert();
      localStorage.setItem('savedCertificates', JSON.stringify([cert]));
      fixture.detectChanges();

      // Simula o window.confirm retornando true
      vi.spyOn(window, 'confirm').mockReturnValue(true);

      component.deleteCertificate(cert.id);

      expect(component.certificates).toHaveLength(0);
    });

    it('deve atualizar o localStorage após deletar', () => {
      const cert = makeCert();
      localStorage.setItem('savedCertificates', JSON.stringify([cert]));
      fixture.detectChanges();

      vi.spyOn(window, 'confirm').mockReturnValue(true);
      component.deleteCertificate(cert.id);

      const saved = JSON.parse(localStorage.getItem('savedCertificates') || '[]');
      expect(saved).toHaveLength(0);
    });

    it('NÃO deve remover o certificado se o usuário cancelar', () => {
      const cert = makeCert();
      localStorage.setItem('savedCertificates', JSON.stringify([cert]));
      fixture.detectChanges();

      vi.spyOn(window, 'confirm').mockReturnValue(false);
      component.deleteCertificate(cert.id);

      expect(component.certificates).toHaveLength(1);
    });

    it('deve remover apenas o certificado correto quando há múltiplos', () => {
      const cert1 = makeCert({ studentName: 'Aluno A' });
      const cert2 = makeCert({ studentName: 'Aluno B' });
      localStorage.setItem('savedCertificates', JSON.stringify([cert1, cert2]));
      fixture.detectChanges();

      vi.spyOn(window, 'confirm').mockReturnValue(true);
      component.deleteCertificate(cert1.id);

      expect(component.certificates).toHaveLength(1);
      expect(component.certificates[0].studentName).toBe('Aluno B');
    });
  });

  // ─────────────────────────────────────────────
  //  downloadCertificate()
  // ─────────────────────────────────────────────
  describe('downloadCertificate()', () => {
    it('deve definir selectedCert ao iniciar o download', () => {
      const cert = makeCert();
      fixture.detectChanges();

      component.downloadCertificate(cert);

      expect(component.selectedCert).toEqual(cert);
    });

    it('deve definir isGenerating = true ao iniciar o download', () => {
      const cert = makeCert();
      fixture.detectChanges();

      component.downloadCertificate(cert);

      expect(component.isGenerating).toBe(true);
    });
  });

  // ─────────────────────────────────────────────
  //  RENDERIZAÇÃO DO TEMPLATE
  // ─────────────────────────────────────────────
  describe('Renderização do template', () => {
    it('deve exibir mensagem de lista vazia quando não há certificados', async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const compiled: HTMLElement = fixture.nativeElement;
      const texto = compiled.textContent || '';
      // Aceita qualquer mensagem de "sem histórico"
      expect(texto.toLowerCase()).toMatch(/histórico|nenhum|vazio|certificado/);
    });

    it('deve renderizar o nome do aluno na lista quando existirem certificados', async () => {
      const cert = makeCert({ studentName: 'Fernanda Teste' });
      localStorage.setItem('savedCertificates', JSON.stringify([cert]));

      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const compiled: HTMLElement = fixture.nativeElement;
      expect(compiled.textContent).toContain('Fernanda Teste');
    });

    it('deve renderizar o nome do curso na lista', async () => {
      const cert = makeCert({ courseName: 'TypeScript Expert' });
      localStorage.setItem('savedCertificates', JSON.stringify([cert]));

      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const compiled: HTMLElement = fixture.nativeElement;
      expect(compiled.textContent).toContain('TypeScript Expert');
    });
  });
});
