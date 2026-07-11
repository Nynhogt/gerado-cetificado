import { Component } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export interface CertificateData {
  id: string;
  studentName: string;
  courseName: string;
  workload: number;
  issueDate: string;
  instructorName: string;
  generatedAt: Date;
}

@Component({
  selector: 'app-generator',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './generator.html',
  styleUrl: './generator.css'
})
export class Generator {
  certificateForm = new FormGroup({
    studentName: new FormControl('', Validators.required),
    courseName: new FormControl('', Validators.required),
    workload: new FormControl('', [Validators.required, Validators.min(1)]),
    issueDate: new FormControl('', Validators.required),
    instructorName: new FormControl('', Validators.required)
  });

  showCertificate = false;
  isGenerating = false;

  generateCertificate() {
    if (this.certificateForm.valid) {
      this.isGenerating = true;
      this.showCertificate = true;
      
      const formData = this.certificateForm.value;
      
      // Salvar no Histórico (localStorage)
      const newCert: CertificateData = {
        id: crypto.randomUUID(),
        studentName: formData.studentName || '',
        courseName: formData.courseName || '',
        workload: Number(formData.workload) || 0,
        issueDate: formData.issueDate || '',
        instructorName: formData.instructorName || '',
        generatedAt: new Date()
      };
      
      const savedList = localStorage.getItem('savedCertificates');
      const certificates: CertificateData[] = savedList ? JSON.parse(savedList) : [];
      certificates.push(newCert);
      localStorage.setItem('savedCertificates', JSON.stringify(certificates));

      // Usamos um pequeno atraso (setTimeout) para dar tempo de o Angular renderizar
      // a div "certificate-template" no HTML (já que ela estava escondida pelo *ngIf).
      setTimeout(async () => {
        const element = document.getElementById('certificate-template');
        if (element) {
          try {
            // Tira a "foto" do elemento HTML com o html2canvas
            const canvas = await html2canvas(element, { scale: 2 });
            const imgData = canvas.toDataURL('image/png');
            
            // Cria um novo PDF em formato paisagem (A4)
            const pdf = new jsPDF('landscape', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            
            // Adiciona a imagem no PDF
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            
            // Força o download do arquivo
            pdf.save(`Certificado_${newCert.studentName}.pdf`);
          } catch (err) {
            console.error('Erro ao gerar PDF:', err);
            alert('Houve um erro ao gerar o PDF. Verifique o console.');
          } finally {
            this.showCertificate = false;
            this.isGenerating = false;
          }
        }
      }, 100);

    } else {
      this.certificateForm.markAllAsTouched();
    }
  }
}
