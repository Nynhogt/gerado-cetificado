import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Generator } from './generator';
import { vi } from 'vitest';

// Mock das libs externas para não precisar de browser real
vi.mock('jspdf', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      internal: { pageSize: { getWidth: () => 297, getHeight: () => 210 } },
      addImage: vi.fn(),
      save: vi.fn(),
    })),
  };
});

vi.mock('html2canvas', () => ({
  default: vi.fn().mockResolvedValue({
    toDataURL: () => 'data:image/png;base64,abc',
    height: 500,
    width: 1000,
  }),
}));

describe('Generator', () => {
  let component: Generator;
  let fixture: ComponentFixture<Generator>;

  beforeEach(async () => {
    // Limpa o localStorage antes de cada teste
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [Generator, ReactiveFormsModule, CommonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(Generator);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // ─────────────────────────────────────────────
  //  CRIAÇÃO DO COMPONENTE
  // ─────────────────────────────────────────────
  describe('Criação', () => {
    it('deve criar o componente', () => {
      expect(component).toBeTruthy();
    });

    it('deve iniciar com showCertificate = false', () => {
      expect(component.showCertificate).toBe(false);
    });

    it('deve iniciar com isGenerating = false', () => {
      expect(component.isGenerating).toBe(false);
    });

    it('deve iniciar com o formulário inválido (campos vazios)', () => {
      expect(component.certificateForm.valid).toBe(false);
    });
  });

  // ─────────────────────────────────────────────
  //  VALIDAÇÃO DO FORMULÁRIO
  // ─────────────────────────────────────────────
  describe('Validação do formulário', () => {
    it('deve marcar studentName como inválido quando vazio', () => {
      const ctrl = component.certificateForm.get('studentName');
      ctrl?.setValue('');
      expect(ctrl?.valid).toBe(false);
    });

    it('deve marcar courseName como inválido quando vazio', () => {
      const ctrl = component.certificateForm.get('courseName');
      ctrl?.setValue('');
      expect(ctrl?.valid).toBe(false);
    });

    it('deve marcar workload como inválido quando vazio', () => {
      const ctrl = component.certificateForm.get('workload');
      ctrl?.setValue('');
      expect(ctrl?.valid).toBe(false);
    });

    it('deve marcar workload como inválido quando for 0', () => {
      const ctrl = component.certificateForm.get('workload');
      ctrl?.setValue('0');
      expect(ctrl?.valid).toBe(false);
    });

    it('deve marcar workload como válido quando for >= 1', () => {
      const ctrl = component.certificateForm.get('workload');
      ctrl?.setValue('40');
      expect(ctrl?.valid).toBe(true);
    });

    it('deve marcar issueDate como inválido quando vazio', () => {
      const ctrl = component.certificateForm.get('issueDate');
      ctrl?.setValue('');
      expect(ctrl?.valid).toBe(false);
    });

    it('deve marcar instructorName como inválido quando vazio', () => {
      const ctrl = component.certificateForm.get('instructorName');
      ctrl?.setValue('');
      expect(ctrl?.valid).toBe(false);
    });

    it('deve ter o formulário válido com todos os campos preenchidos corretamente', () => {
      component.certificateForm.setValue({
        studentName: 'João Silva',
        courseName: 'Angular Avançado',
        workload: '40',
        issueDate: '2025-06-01',
        instructorName: 'Maria Oliveira',
      });
      expect(component.certificateForm.valid).toBe(true);
    });
  });

  // ─────────────────────────────────────────────
  //  COMPORTAMENTO DE generateCertificate()
  // ─────────────────────────────────────────────
  describe('generateCertificate()', () => {
    it('deve marcar todos os campos como touched quando o formulário é inválido', () => {
      component.generateCertificate();
      const controls = component.certificateForm.controls;
      Object.values(controls).forEach(ctrl => {
        expect(ctrl.touched).toBe(true);
      });
    });

    it('NÃO deve alterar showCertificate quando o formulário é inválido', () => {
      component.generateCertificate();
      expect(component.showCertificate).toBe(false);
    });

    it('deve definir showCertificate = true quando o formulário é válido', () => {
      component.certificateForm.setValue({
        studentName: 'João Silva',
        courseName: 'Angular Avançado',
        workload: '40',
        issueDate: '2025-06-01',
        instructorName: 'Maria Oliveira',
      });

      component.generateCertificate();
      expect(component.showCertificate).toBe(true);
    });

    it('deve definir isGenerating = true logo após chamar com formulário válido', () => {
      component.certificateForm.setValue({
        studentName: 'João Silva',
        courseName: 'Angular Avançado',
        workload: '40',
        issueDate: '2025-06-01',
        instructorName: 'Maria Oliveira',
      });

      component.generateCertificate();
      expect(component.isGenerating).toBe(true);
    });

    it('deve salvar o certificado no localStorage ao gerar', () => {
      component.certificateForm.setValue({
        studentName: 'João Silva',
        courseName: 'Angular Avançado',
        workload: '40',
        issueDate: '2025-06-01',
        instructorName: 'Maria Oliveira',
      });

      component.generateCertificate();

      const saved = localStorage.getItem('savedCertificates');
      expect(saved).not.toBeNull();
      const certs = JSON.parse(saved!);
      expect(certs).toHaveLength(1);
      expect(certs[0].studentName).toBe('João Silva');
      expect(certs[0].courseName).toBe('Angular Avançado');
      expect(certs[0].workload).toBe(40);
    });

    it('deve acumular múltiplos certificados no localStorage', () => {
      const dadosCert = {
        studentName: 'João Silva',
        courseName: 'Angular Avançado',
        workload: '40',
        issueDate: '2025-06-01',
        instructorName: 'Maria Oliveira',
      };

      component.certificateForm.setValue(dadosCert);
      component.generateCertificate();

      component.showCertificate = false;
      component.isGenerating = false;

      component.certificateForm.setValue({ ...dadosCert, studentName: 'Ana Lima' });
      component.generateCertificate();

      const saved = localStorage.getItem('savedCertificates');
      const certs = JSON.parse(saved!);
      expect(certs).toHaveLength(2);
    });

    it('deve gerar um id único (UUID) para cada certificado', () => {
      component.certificateForm.setValue({
        studentName: 'Aluno A',
        courseName: 'Curso X',
        workload: '10',
        issueDate: '2025-01-01',
        instructorName: 'Prof. Z',
      });
      component.generateCertificate();

      component.showCertificate = false;
      component.isGenerating = false;

      component.certificateForm.setValue({
        studentName: 'Aluno B',
        courseName: 'Curso Y',
        workload: '20',
        issueDate: '2025-02-01',
        instructorName: 'Prof. W',
      });
      component.generateCertificate();

      const saved = JSON.parse(localStorage.getItem('savedCertificates')!);
      expect(saved[0].id).not.toBe(saved[1].id);
    });
  });

  // ─────────────────────────────────────────────
  //  RENDERIZAÇÃO DO TEMPLATE
  // ─────────────────────────────────────────────
  describe('Renderização do template', () => {
    it('deve renderizar o título "Certificate Generator"', () => {
      const compiled: HTMLElement = fixture.nativeElement;
      expect(compiled.querySelector('h2')?.textContent).toContain('Certificate Generator');
    });

    it('deve renderizar o campo de studentName', () => {
      const compiled: HTMLElement = fixture.nativeElement;
      expect(compiled.querySelector('#studentName')).not.toBeNull();
    });

    it('deve renderizar o campo de courseName', () => {
      const compiled: HTMLElement = fixture.nativeElement;
      expect(compiled.querySelector('#courseName')).not.toBeNull();
    });

    it('deve renderizar o campo de workload', () => {
      const compiled: HTMLElement = fixture.nativeElement;
      expect(compiled.querySelector('#workload')).not.toBeNull();
    });

    it('deve renderizar o campo de issueDate', () => {
      const compiled: HTMLElement = fixture.nativeElement;
      expect(compiled.querySelector('#issueDate')).not.toBeNull();
    });

    it('deve renderizar o campo de instructorName', () => {
      const compiled: HTMLElement = fixture.nativeElement;
      expect(compiled.querySelector('#instructorName')).not.toBeNull();
    });

    it('deve renderizar o botão de submit', () => {
      const compiled: HTMLElement = fixture.nativeElement;
      const btn = compiled.querySelector('button[type="submit"]');
      expect(btn).not.toBeNull();
    });

    it('deve mostrar mensagem de erro de studentName após tocar o campo e deixar vazio', async () => {
      const ctrl = component.certificateForm.get('studentName');
      ctrl?.markAsTouched();
      fixture.detectChanges();
      await fixture.whenStable();

      const compiled: HTMLElement = fixture.nativeElement;
      const errors = compiled.querySelectorAll('.error');
      const errorTexts = Array.from(errors).map(e => e.textContent);
      expect(errorTexts.some(t => t?.includes('Nome do aluno'))).toBe(true);
    });

    it('NÃO deve exibir a div do certificado antes de gerar', () => {
      const compiled: HTMLElement = fixture.nativeElement;
      expect(compiled.querySelector('#certificate-template')).toBeNull();
    });
  });
});
