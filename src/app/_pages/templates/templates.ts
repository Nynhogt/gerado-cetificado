import { Component, OnInit } from '@angular/core';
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
  selector: 'app-templates',
  imports: [CommonModule],
  templateUrl: './templates.html',
  styleUrl: './templates.css'
})
export class Templates implements OnInit {
  certificates: CertificateData[] = [];
  selectedCert: CertificateData | null = null;
  isGenerating = false;

  ngOnInit() {
    this.loadCertificates();
  }

  loadCertificates() {
    const saved = localStorage.getItem('savedCertificates');
    if (saved) {
      this.certificates = JSON.parse(saved);
      this.certificates.sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime());
    }
  }

  deleteCertificate(id: string) {
    if (confirm('Tem certeza que deseja remover este certificado do histórico?')) {
      this.certificates = this.certificates.filter(c => c.id !== id);
      localStorage.setItem('savedCertificates', JSON.stringify(this.certificates));
    }
  }

  downloadCertificate(cert: CertificateData) {
    this.selectedCert = cert;
    this.isGenerating = true;

    setTimeout(async () => {
      const element = document.getElementById('certificate-template-historic');
      if (element) {
        try {
          const canvas = await html2canvas(element, { scale: 2 });
          const imgData = canvas.toDataURL('image/png');
          
          const pdf = new jsPDF('landscape', 'mm', 'a4');
          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
          
          pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
          pdf.save(`Certificado_${cert.studentName}.pdf`);
        } catch (err) {
          console.error('Erro ao gerar PDF:', err);
          alert('Houve um erro ao gerar o PDF.');
        } finally {
          this.selectedCert = null;
          this.isGenerating = false;
        }
      }
    }, 100);
  }
}
