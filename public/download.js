function setupPDFDownload() {
  const downloadBtn = document.getElementById('download-pdf-btn');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', handlePDFDownload);
  }
}

async function handlePDFDownload() {
  try {
    if (!validateExportContent()) {
      Swal.fire('Error', 'No hay resultados para exportar', 'error');
      return;
    }

    const swalInstance = Swal.fire({
      title: 'Generando PDF',
      html: 'Procesando gráficos, tablas y resultados...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });

    const exportElement = await createExportContent();
    
    const pdfOptions = getPDFOptions();
    
    await html2pdf()
      .set(pdfOptions)
      .from(exportElement)
      .save();
    
    swalInstance.close();
    Swal.fire('¡PDF Listo!', 'Documento descargado correctamente', 'success');
    
  } catch (error) {
    console.error('Error en generación de PDF:', error);
    Swal.fire('Error', 'No se pudo generar el PDF completo', 'error');
  }
}

function validateExportContent() {
  const hasChart = !!document.querySelector('#chart-canvas');
  const hasTable = !!document.querySelector('#table-container table');
  const hasStats = !!document.querySelector('.statistics');
  
  return hasChart || hasTable || hasStats;
}

async function createExportContent() {
  const exportContainer = document.createElement('div');
  exportContainer.style.padding = '20px';
  
  addExportHeader(exportContainer);
  
  await addChartToExport(exportContainer);
  
  addFrequencyTableToExport(exportContainer);
  
  addStatisticsToExport(exportContainer);
  
  addExportFooter(exportContainer);
  
  return exportContainer;
}

function addExportHeader(container) {
  const header = document.createElement('div');
  header.innerHTML = `
    <h1 style="text-align: center; color: #4361ee; margin-bottom: 5px;">
      Resultados EstadísticaMente
    </h1>
    <div style="text-align: center; color: #666; margin-bottom: 20px; font-size: 14px;">
      Informe completo de análisis estadístico
    </div>
  `;
  container.appendChild(header);
}

async function addChartToExport(container) {
  const chartSection = document.createElement('div');
  chartSection.style.marginBottom = '30px';
  
  if (chart) {
    const imageData = chart.toBase64Image('image/png', 1.0);
    const imgElement = document.createElement('img');
    imgElement.src = imageData;
    imgElement.style.maxWidth = '100%';
    imgElement.style.height = 'auto';
    imgElement.style.display = 'block';
    imgElement.style.margin = '0 auto';
    
    const chartTitle = document.createElement('h2');
    chartTitle.textContent = 'Gráfico de Resultados';
    chartTitle.style.textAlign = 'center';
    chartTitle.style.marginBottom = '10px';
    chartTitle.style.color = '#333';
    
    chartSection.appendChild(chartTitle);
    chartSection.appendChild(imgElement);
  }
  
  container.appendChild(chartSection);
}

function addFrequencyTableToExport(container) {
  const tableContainer = document.querySelector('#table-container');
  if (tableContainer && tableContainer.innerHTML.trim() !== '') {
    const tableSection = document.createElement('div');
    tableSection.style.marginBottom = '30px';
    tableSection.style.pageBreakInside = 'avoid';
    
    const tableTitle = document.createElement('h2');
    tableTitle.textContent = 'Tabla de Frecuencias';
    tableTitle.style.textAlign = 'center';
    tableTitle.style.marginBottom = '10px';
    tableTitle.style.color = '#333';
    
    tableSection.appendChild(tableTitle);
    tableSection.appendChild(tableContainer.cloneNode(true));
    container.appendChild(tableSection);
  }
}

function addStatisticsToExport(container) {
  const statsContainer = document.querySelector('.statistics');
  if (statsContainer && statsContainer.innerHTML.trim() !== '') {
    const statsSection = document.createElement('div');
    statsSection.style.marginBottom = '30px';
    statsSection.style.pageBreakInside = 'avoid';
    
    const statsTitle = document.createElement('h2');
    statsTitle.textContent = 'Análisis Estadístico';
    statsTitle.style.textAlign = 'center';
    statsTitle.style.marginBottom = '10px';
    statsTitle.style.color = '#333';
    
    statsSection.appendChild(statsTitle);
    statsSection.appendChild(statsContainer.cloneNode(true));
    container.appendChild(statsSection);
  }
}

function addExportFooter(container) {
  const footer = document.createElement('div');
  footer.style.textAlign = 'center';
  footer.style.marginTop = '30px';
  footer.style.color = '#666';
  footer.style.fontSize = '12px';
  footer.innerHTML = `
    <p>Generado el ${new Date().toLocaleDateString()} a las ${new Date().toLocaleTimeString()}</p>
    <p>© ${new Date().getFullYear()} EstadísticaMente - Todos los derechos reservados</p>
  `;
  container.appendChild(footer);
}

function getPDFOptions() {
  return {
    margin: [15, 15],
    filename: `resultados_estadistica_${new Date().getTime()}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { 
      scale: 2,
      logging: false,
      useCORS: true,
      allowTaint: true,
      scrollX: 0,
      scrollY: 0
    },
    jsPDF: { 
      unit: 'mm', 
      format: 'a4', 
      orientation: 'portrait',
      compress: true
    },
    pagebreak: { 
      mode: ['avoid-all', 'css', 'legacy'],
      before: '.page-break' 
    }
  };
}

document.addEventListener('DOMContentLoaded', setupPDFDownload);

window.downloadPDF = handlePDFDownload;
