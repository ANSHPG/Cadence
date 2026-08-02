import { toPng, toJpeg } from 'html-to-image';
import jsPDF from 'jspdf';

export type ImageExportFormat = 'png' | 'jpeg';

const exportNodeFilter = (node: HTMLElement): boolean => {
  if (node && typeof node.hasAttribute === 'function') {
    if (node.hasAttribute('data-hide-on-export') || node.classList?.contains('no-export')) {
      return false;
    }
  }
  return true;
};

export async function exportHomeSnapshot(
  heroElement: HTMLElement | null, 
  title: string, 
  format: ImageExportFormat = 'png'
): Promise<void> {
  if (!heroElement) {
    throw new Error('Home section element not found.');
  }

  try {
    const commonOptions = {
      quality: 1.0,
      pixelRatio: 3, // 3x Retina density for pristine ultra-HD clarity
      backgroundColor: '#1E4941',
      cacheBust: true,
      filter: exportNodeFilter,
      style: {
        transform: 'none',
        transition: 'none',
        boxShadow: 'none'
      }
    };

    let dataUrl = '';
    let ext = format.toUpperCase();

    if (format === 'jpeg') {
      dataUrl = await toJpeg(heroElement, { ...commonOptions, quality: 0.99 });
      ext = 'JPG';
    } else {
      dataUrl = await toPng(heroElement, { ...commonOptions });
      ext = 'PNG';
    }

    const safeTitle = (title || 'WhatsApp_Analytics').replace(/\s+/g, '_').toLowerCase();
    const link = document.createElement('a');
    link.download = `${safeTitle}_100vh_snapshot.${ext.toLowerCase()}`;
    link.href = dataUrl;
    link.click();
  } catch (err) {
    console.error(`Error generating home snapshot (${format}):`, err);
    throw err;
  }
}

export async function exportFullPDF(
  sectionElements: (HTMLElement | null)[], 
  title: string, 
  yearLabel: string
): Promise<void> {
  const validElements = sectionElements.filter((el): el is HTMLElement => el !== null);
  
  if (validElements.length === 0) {
    throw new Error('No valid dashboard sections found for PDF export.');
  }

  try {
    const safeTitle = (title || 'WhatsApp_Analytics').replace(/\s+/g, '_').toUpperCase();
    let pdf: jsPDF | null = null;

    for (let i = 0; i < validElements.length; i++) {
      const element = validElements[i];
      
      const dataUrl = await toPng(element, {
        quality: 1.0,
        pixelRatio: 2.5,
        backgroundColor: '#1E4941',
        cacheBust: true,
        filter: exportNodeFilter,
        style: {
          transform: 'none',
          transition: 'none',
          boxShadow: 'none'
        }
      });

      const img = new Image();
      img.src = dataUrl;
      await new Promise((resolve) => { img.onload = resolve; });

      const imgWidth = img.width;
      const imgHeight = img.height;
      const aspect = imgWidth / imgHeight;

      const pageWidth = 280;
      const pageHeight = Math.round(pageWidth / aspect);

      if (i === 0) {
        pdf = new jsPDF({
          orientation: pageHeight > pageWidth ? 'portrait' : 'landscape',
          unit: 'mm',
          format: [pageWidth, pageHeight]
        });
      } else if (pdf) {
        pdf.addPage([pageWidth, pageHeight], pageHeight > pageWidth ? 'portrait' : 'landscape');
      }

      if (pdf) {
        pdf.setFillColor(30, 73, 65); // #1E4941 Emerald Background
        pdf.rect(0, 0, pageWidth, pageHeight, 'F');
        pdf.addImage(dataUrl, 'PNG', 0, 0, pageWidth, pageHeight, undefined, 'FAST');
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(251, 203, 188); // #FBCBBC Peach
        pdf.text(`${title.toUpperCase()} · TELEMETRY REPORT (${yearLabel}) · PAGE ${i + 1} OF ${validElements.length}`, 8, pageHeight - 4);
      }
    }

    if (pdf) {
      pdf.save(`${safeTitle}_${yearLabel}_Report.pdf`);
    }
  } catch (err) {
    console.error('Error generating PDF report:', err);
    throw err;
  }
}
