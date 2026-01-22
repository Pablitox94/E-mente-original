function formatNumber(num) {
  return Number.isInteger(num) ? num : num.toFixed(3);
}

const breakPlugin = {
  id: 'breakAxisPlugin',
  beforeDraw(chart) {
    const xAxis = chart.scales.x;
    const yAxis = chart.scales.y;
    const ctx = chart.ctx;

    // Detectar si hay etiqueta vacía al inicio
    const hasBreak = chart.data.labels[0] === "";
    if (!hasBreak) return;

    const x = xAxis.getPixelForValue(0);
    const y = yAxis.bottom + 5;

    ctx.save();
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 5, y - 10);
    ctx.lineTo(x, y);
    ctx.moveTo(x + 5, y - 10);
    ctx.lineTo(x + 10, y);
    ctx.stroke();
    ctx.restore();
  }
};

Chart.register(breakPlugin);

// Generar lista de colores para el gráfico
function generateColors(n) {
  const palette = [
    "#4e79a7", "#f28e2b", "#e15759", "#76b7b2",
    "#59a14f", "#edc949", "#af7aa1", "#ff9da7",
    "#9c755f", "#bab0ab", "#a0cbe8", "#ffbe7d"
  ];

  let colors = [];
  for (let i = 0; i < n; i++) {
    colors.push(palette[i % palette.length]);
  }
  return colors;
}

function createGroupedChart(intervals, chartType) {
  const ctx = document.getElementById('chart-canvas').getContext('2d');
  if (chart) chart.destroy();

  const normalizedType = chartType === 'histogram' ? 'bar' : chartType; 

  const firstStart = intervals[0].start;
  const needsBreak = firstStart > 0;

  let labels = intervals.map(i => `${formatNumber(i.start)} - ${formatNumber(i.end)}`);
  let data = intervals.map(i => i.frequency);

  // Modificación para polígono de frecuencia: agregar puntos inicial y final con frecuencia 0
  if (normalizedType === 'line') {
    // Agregar un intervalo antes del primero con frecuencia 0
    const firstInterval = intervals[0];
    const beforeFirst = {
      start: firstInterval.start - (firstInterval.end - firstInterval.start),
      end: firstInterval.start,
      frequency: 0
    };
    
    // Agregar un intervalo después del último con frecuencia 0
    const lastInterval = intervals[intervals.length - 1];
    const afterLast = {
      start: lastInterval.end,
      end: lastInterval.end + (lastInterval.end - lastInterval.start),
      frequency: 0
    };
    
    labels = [
      `${formatNumber(beforeFirst.start)} - ${formatNumber(beforeFirst.end)}`,
      ...labels,
      `${formatNumber(afterLast.start)} - ${formatNumber(afterLast.end)}`
    ];
    data = [0, ...data, 0];
  } else if (needsBreak) {
    labels.unshift("");
    data.unshift(0);
  }

  const colors = generateColors(data.length);

  chart = new Chart(ctx, {
    type: normalizedType, 
    data: {
      labels: labels,
      datasets: [{
        label: 'Frecuencia',
        data: data,
        backgroundColor: normalizedType === 'line' ? colors[0] : colors,
        borderColor: normalizedType === 'line' ? colors[0] : undefined,
        borderWidth: normalizedType === 'line' ? 3 : undefined,
        fill: normalizedType === 'line' ? false : undefined,
        barPercentage: 1.0,
        categoryPercentage: 1.0,
        grouped: false 
      }]
    },
    options: {
      plugins: {
        legend: {
          display: chartType === 'pie'
        }
      },  
      scales: (normalizedType === 'pie' || normalizedType === 'doughnut') ? {} : {
        x: {
          title: {
            display: true,
            text: 'Intervalos',
            font: {
              weight: 'bold'
            }
          },
          type: 'category',
          grid: {
            display: false
          },
          ticks: {
            autoSkip: false
          }
        },
        y: {
          title: {
            display: true,
            text: 'Frecuencia',
            font: {
              weight: 'bold'
            }
          },
          beginAtZero: true,
          min: 0,
          ticks: {
            stepSize: 1
          }
        }
      }
    },
    plugins: needsBreak ? [breakPlugin] : []
  });
}
  
// crear gráfico
function createChart(frequencies, chartType, forPDF = false) {
if (chartType === "pictograma") {
  document.getElementById("chart-canvas").style.display = "none";
  document.getElementById("pictograma-container").style.display = "block";
  const frecuenciasAdaptadas = frequencies.map(item => ({
    value: item.label || item.value,
    frecuencia: item.frequency
  }));
  crearGraficoPictograma(frecuenciasAdaptadas, "pictograma-container");
  return; 
}

else {
    document.getElementById("pictograma-container").style.display = "none";
    document.getElementById("chart-canvas").style.display = "block";
  }  
  const ctx = document.getElementById('chart-canvas').getContext('2d');
  if (chart) chart.destroy();
    // Aumentar calidad para PDF
  const canvas = document.getElementById('chart-canvas');
  if (forPDF) {
    canvas.style.width = '800px';
    canvas.style.height = '500px';
  }

  const normalizedType = chartType === 'histogram' ? 'bar' : chartType; 

  chart = new Chart(ctx, {
    type: normalizedType, 
    data: {
      labels: frequencies.map(f => f.value),
      datasets: [{
        label: 'Frecuencia',
        data: frequencies.map(f => f.frequency),
        backgroundColor: generateColors(frequencies.length),
        borderColor: generateColors(frequencies.length),
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: normalizedType !== 'bar' 
        }
      },
      scales: (normalizedType === 'pie' || normalizedType === 'doughnut') ? {} : {
        x: {
          title: { display: true, text: 'Valor' }
        },
        y: {
          beginAtZero: true,
          title: { display: true, text: 'Frecuencia' }
        }
      }
    }
  });
}


function crearGraficoPictograma(frecuencias, contenedorId) {
    const iconos = ["🔷", "🔶", "🔺", "🔵", "🟢", "🟣", "🟤", "⭐", "🧩"];
    const contenedor = document.getElementById(contenedorId);
   
    contenedor.innerHTML = "<h3 style='margin-bottom: 8px;'>Pictograma</h3>";

    contenedor.style.display = "block"; 

    frecuencias.forEach((item, index) => {
        const fila = document.createElement("div");
        const emoji = iconos[index % iconos.length];
        const repeticiones = emoji.repeat(item.frequency);
        console.log("Item:", item);


        fila.innerHTML = `
            <strong>${item.value}:</strong> 
            <span style="font-size: 24px; display: inline-block; margin: 4px 0;">${repeticiones}</span>
        `;

        contenedor.appendChild(fila);
    });
}

function mostrarPictogramaAdicionalSiCorresponde(frequencies, variableType, chartType) {
  const esCualitativa = variableType === "qualitative";
  const esGraficoApto = chartType === "bar" || chartType === "pie" || chartType === "doughnut";

  const pictogramaContainer = document.getElementById("pictograma-container");
  pictogramaContainer.innerHTML = "";

  if (esCualitativa && esGraficoApto) {
    pictogramaContainer.style.display = "block";
    const frecuenciasAdaptadas = frequencies.map(item => ({
      value: item.label || item.value,
      frequency: item.frequency
    }));
    crearGraficoPictograma(frecuenciasAdaptadas, "pictograma-container");
  } else {
    pictogramaContainer.style.display = "none";
  }
}


window.mostrarPictogramaAdicionalSiCorresponde = mostrarPictogramaAdicionalSiCorresponde;
window.generateColors = generateColors;
window.createGroupedChart = createGroupedChart;
window.createChart = createChart;
window.crearGraficoPictograma = crearGraficoPictograma;