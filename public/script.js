
let chart = null;

document.getElementById('generate-btn').addEventListener('click', async () => {
    document.getElementById("chart-canvas").style.display = "none";
    document.getElementById("pictograma-container").style.display = "none";
    const rawData = document.getElementById('data-input').value.trim();
    const tableType = document.getElementById('table-type').value;
    const chartType = document.getElementById('chart-type').value;
    const chartSelect = document.getElementById('chart-type');
  
    if (!rawData) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Por favor ingresa algunos datos.'
      });
      return;
    }
  
    let proceed = true;
  
    if (tableType === 'simple' && (chartType === 'histogram' || chartType === 'line')) {
      const result = await Swal.fire({
        icon: 'warning',
        title: 'Atención',
        text: 'Has elegido un tipo de gráfico pensado para datos agrupados (Histograma o Polígono). Puede que no represente bien datos simples.',
        showCancelButton: true,
        confirmButtonText: 'Continuar',
        cancelButtonText: 'Cambiar'
      });
  
      if (!result.isConfirmed) {
        proceed = false;
        chartSelect.focus(); 
      }
    }
  
    if (tableType === 'grouped' && (chartType === 'bar' || chartType === 'pie')) {
      const result = await Swal.fire({
        icon: 'warning',
        title: 'Atención',
        text: 'Has elegido un tipo de gráfico pensado para datos simples (Barras o Sectores). Puede que no sea ideal para intervalos agrupados.',
        showCancelButton: true,
        confirmButtonText: 'Continuar',
        cancelButtonText: 'Cambiar'
      });
  
      if (!result.isConfirmed) {
        proceed = false;
        chartSelect.focus(); 
      }
    }
  
    if (!proceed) {
      return; 
    }
  
    const variableType = document.getElementById('variable-type').value;

if (variableType === 'qualitative') {
  const tempArray = rawData.split(/[,\s]+/)
    .map(val => val.trim())
    .filter(val => val !== '');

  const numerosDetectados = tempArray.some(val => !isNaN(parseFloat(val)));

  if (numerosDetectados) {
    const result = await Swal.fire({
      icon: 'warning',
      title: 'Atención',
      text: 'Parece que ingresaste números pero seleccionaste variable cualitativa. ¿Es correcto?',
      showCancelButton: true,
      confirmButtonText: 'Sí, continuar',
      cancelButtonText: 'Cambiar tipo de variable'
    });

    if (!result.isConfirmed) {
      document.getElementById('variable-type').focus();
      return;
    }
  }
}

if (variableType === 'quantitative') {
  const tempArray = rawData.split(/[,\s]+/)
    .map(val => val.trim())
    .filter(val => val !== '');

  const noNumerosDetectados = tempArray.some(val => isNaN(parseFloat(val)));

  if (noNumerosDetectados) {
    const result = await Swal.fire({
      icon: 'warning',
      title: 'Atención',
      text: 'Parece que ingresaste valores no numéricos pero seleccionaste variable cuantitativa. ¿Es correcto?',
      showCancelButton: true,
      confirmButtonText: 'Sí, continuar',
      cancelButtonText: 'Cambiar tipo de variable'
    });

    if (!result.isConfirmed) {
      document.getElementById('variable-type').focus();
      return;
    }
  }
}


    if (chartType === "pictograma" && variableType === "quantitative") {
    Swal.fire({
      icon: 'warning',
      title: 'Tipo de gráfico no válido',
      text: 'El gráfico de pictograma solo está disponible para variables cualitativas.'
    });
    return;
  }

    let dataArray;

    if (variableType === 'quantitative') {
      dataArray = parseData(rawData); 
    } else {
      dataArray = rawData.split(/[,\s]+/).map(val => val.trim()).filter(val => val !== '');
    }

    window.datosActuales = dataArray;

    if (dataArray.length === 0) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron reconocer datos válidos.'
      });
      return;
    }

    const frecuencias = calcularFrecuencias();
    
    const isNumeric = dataArray.every(val => !isNaN(parseFloat(val)) && isFinite(val));
    if (isNumeric) {
      createFrequencyTable(frecuencias); 
    } else {
      createFrequencyTableWithoutAcc(frecuencias); 
    }

    const stats = calculateStatistics(dataArray);
    displayStatistics(stats);
  
    if (chart) {
  chart.destroy();
  chart = null;
}
document.getElementById("pictograma-container").style.display = "none";

if (tableType === 'grouped') {
  const intervals = calculateGroupedFrequencies(dataArray);
  createGroupedTable(intervals);
  createGroupedChart(intervals, chartType);
} else {
  let frequencies;
  if (variableType === 'quantitative') {
    frequencies = calculateSimpleFrequencies(dataArray);
    createFrequencyTable(frequencies); 
  } else {
    frequencies = calculateQualitativeFrequencies(dataArray);
    createFrequencyTableWithoutAcc(frequencies);
  }

  createChart(frequencies, chartType);
  mostrarPictogramaAdicionalSiCorresponde(frequencies, variableType, chartType);
}
});  

function parseData(rawData) {
  const variableType = document.getElementById('variable-type').value;

  if (variableType === 'quantitative') {
    return rawData
      .split(/[\s,]+/)
      .map(Number)
      .filter(num => !isNaN(num));
  } else {
    return rawData
      .split(/[\s,]+/)
      .map(val => val.trim().toLowerCase())
      .filter(val => val.length > 0);
  }
}



  const calcularBtn = document.getElementById("calculate-position");
  if (calcularBtn) {
    calcularBtn.addEventListener("click", () => {
      const tipo = document.getElementById("measure-type").value;
      const valor = parseInt(document.getElementById("measure-value").value);
      let label = '';
      if (tipo === 'percentile') {
        label = 'percentil';
      } else if (tipo === 'decile') {
        label = 'decil';
      } else if (tipo === 'quartile') {
        label = 'cuartil';
      }

      const datosTexto = document.getElementById("data-input").value;

      if (!datosTexto.trim()) {
        Swal.fire("Error", "Por favor, ingresa datos para calcular.", "error");
        return;
      }

      let datos = datosTexto
        .split(/[\s,]+/)
        .map(n => parseFloat(n))
        .filter(n => !isNaN(n))
        .sort((a, b) => a - b);

      if (datos.length === 0) {
        Swal.fire("Error", "No se encontraron datos válidos.", "error");
        return;
      }

      let posicion;
      switch (tipo) {
        case "percentile":
          if (valor < 1 || valor > 100) return Swal.fire("Error", "El percentil debe estar entre 1 y 100", "error");
          posicion = (valor / 100) * (datos.length + 1);
          break;
        case "decile":
          if (valor < 1 || valor > 10) return Swal.fire("Error", "El decil debe estar entre 1 y 10", "error");
          posicion = (valor / 10) * (datos.length + 1);
          break;
        case "quartile":
          if (valor < 1 || valor > 4) return Swal.fire("Error", "El cuartil debe estar entre 1 y 4", "error");
          posicion = (valor / 4) * (datos.length + 1);
          break;
      }

      const k = Math.floor(posicion) - 1;
      const d = posicion % 1;
      let resultado;

      if (k < 0) {
        resultado = datos[0];
      } else if (k >= datos.length - 1) {
        resultado = datos[datos.length - 1];
      } else {
        resultado = datos[k] + d * (datos[k + 1] - datos[k]);
      }

      document.getElementById("position-result").innerHTML = `
        <p>📘 El ${label} ${valor} es aproximadamente: <strong>${resultado.toFixed(2)}</strong></p>
      `;
    });
  }

document.getElementById('table-type').addEventListener('change', function () {
  const intervalWrapper = document.getElementById('interval-count-wrapper');
  intervalWrapper.style.display = this.value === 'grouped' ? 'block' : 'none';
});

document.addEventListener("DOMContentLoaded", function () {
  const tipoVariable = document.getElementById("variable-type");

  tipoVariable.addEventListener("change", function () {
    const esCualitativa = this.value === "Cualitativa";

    if (!esCualitativa) {
      document.getElementById("pictograma-container").style.display = "none";
      document.getElementById("chart-canvas").style.display = "block";
      if (tableType === 'grouped') {
  createGroupedChart(intervals, chartType);
} else {
  createChart(frequencies, chartType);
}
    }
  });
});


const voiceControls = {
  instructions: {
    utterance: null,
    isPaused: false,
    playBtn: document.getElementById('read-instructions-btn'),
    stopBtn: document.getElementById('stop-instructions-btn')
  },
  results: {
    utterance: null,
    isPaused: false,
    playBtn: document.getElementById('read-results-btn'),
    stopBtn: document.getElementById('stop-results-btn')
  }
};


voiceControls.instructions.playBtn.addEventListener('click', () => handleVoicePlayback('instructions'));
if (voiceControls.instructions.stopBtn) {
  voiceControls.instructions.stopBtn.addEventListener('click', () => stopSpeech('instructions'));
}

voiceControls.results.playBtn.addEventListener('click', () => handleVoicePlayback('results'));
if (voiceControls.results.stopBtn) {
  voiceControls.results.stopBtn.addEventListener('click', () => stopSpeech('results'));
}




const numberDictionary = {
  '0': 'cero', '1': 'uno', '2': 'dos', '3': 'tres', '4': 'cuatro',
  '5': 'cinco', '6': 'seis', '7': 'siete', '8': 'ocho', '9': 'nueve',
  '10': 'diez', '11': 'once', '12': 'doce', '13': 'trece', '14': 'catorce',
  '15': 'quince', '16': 'dieciséis', '17': 'diecisiete', '18': 'dieciocho',
  '19': 'diecinueve', '20': 'veinte', '21': 'veintiuno', '22': 'veintidós',
  '23': 'veintitrés', '24': 'veinticuatro', '25': 'veinticinco',
  '26': 'veintiséis', '27': 'veintisiete', '28': 'veintiocho',
  '29': 'veintinueve', '30': 'treinta', '40': 'cuarenta', 
  '50': 'cincuenta', '60': 'sesenta', '70': 'setenta', 
  '80': 'ochenta', '90': 'noventa', '100': 'cien',
  '200': 'doscientos', '300': 'trescientos', '400': 'cuatrocientos',
  '500': 'quinientos', '600': 'seiscientos', '700': 'setecientos',
  '800': 'ochocientos', '900': 'novecientos'
};

function numberToWords(num) {
  num = parseInt(num);
  if (num === 0) return 'cero';
  if (numberDictionary[num]) return numberDictionary[num];
  
  let result = '';

  if (num >= 1000000) {
    const millions = Math.floor(num / 1000000);
    result += numberToWords(millions) + (millions === 1 ? ' millón ' : ' millones ');
    num %= 1000000;
    if (num === 0) return result.trim();
  }

  if (num >= 1000) {
    const thousands = Math.floor(num / 1000);
    if (thousands === 1) {
      result += 'mil ';
    } else {
      result += numberToWords(thousands) + ' mil ';
    }
    num %= 1000;
    if (num === 0) return result.trim();
  }
 
  if (num >= 100) {
    const hundreds = Math.floor(num / 100) * 100;
    if (hundreds === 100 && num % 100 !== 0) {
      result += 'ciento ';
    } else if (numberDictionary[hundreds]) {
      result += numberDictionary[hundreds] + ' ';
    }
    num %= 100;
    if (num === 0) return result.trim();
  }

  if (num > 0) {
    if (numberDictionary[num]) {
      result += numberDictionary[num];
    } else {
      const tens = Math.floor(num / 10) * 10;
      const units = num % 10;
      if (tens === 20 && units > 0) {
        result += 'veinti' + numberDictionary[units];
      } else {
        result += numberDictionary[tens] + ' y ' + numberDictionary[units];
      }
    }
  }
  
  return result.trim();
}

const formatNumberForSpeech = (text) => {
  text = text.replace(/(\d+)\.(\d+)/g, (match, intPart, decPart) => {
    const intText = numberToWords(intPart);
    const decText = decPart.split('').map(d => numberDictionary[d] || d).join(' ');
    return `${intText} punto ${decText}`;
  });

  text = text.replace(/(\d+\.\d+)%/g, (match, num) => {
    return numberToWords(num) + ' por ciento';
  });
  text = text.replace(/(\d+)%/g, (match, num) => {
    return numberToWords(num) + ' por ciento';
  });

  text = text.replace(/\b\d+\b/g, (match) => {
    return numberToWords(match);
  });

  return text;
};



function handleVoicePlayback(type) {
  const control = voiceControls[type];
  
  if (control.utterance && speechSynthesis.speaking && !control.isPaused) {
    speechSynthesis.pause();
    control.isPaused = true;
    updateButtonState(type, 'paused');
    return;
  }
  
  if (control.isPaused) {
    speechSynthesis.resume();
    control.isPaused = false;
    updateButtonState(type, 'playing');
    return;
  }

  let textToRead = '';
  if (type === 'instructions') {
    textToRead = 'Consignas: ';
    document.querySelectorAll('#instructions li').forEach(item => {
      textToRead += item.innerText + '. ';
    });
  } else { 
    const tableRows = document.querySelectorAll('#table-container tbody tr');
    const statsDiv = document.querySelector('.statistics');
    
    textToRead = 'Resultados: ';
   
    tableRows.forEach(row => {
      const cells = row.querySelectorAll('td');
      if (cells.length >= 2) {
        const value = formatNumberForSpeech(cells[0].innerText);
        const freq = formatNumberForSpeech(cells[1].innerText);
        textToRead += `Para ${value}, frecuencia ${freq}. `;
      }
    });
    
    if (statsDiv) {
      const sections = statsDiv.querySelectorAll('h3');
      
      sections.forEach(section => {
        const cleanTitle = section.innerText
          .replace(':', '')
          .replace('(', ' ')
          .replace(')', '');
        textToRead += ` ${cleanTitle}: `;
        
        let nextElement = section.nextElementSibling;
        while (nextElement && nextElement.tagName !== 'H3') {
          if (nextElement.tagName === 'P') {
            let measureText = nextElement.innerText
              .replace('(s²)', ' sigma cuadrado ')
              .replace('(s)', ' sigma ')
              .replace(':', ' es ');
            
            measureText = formatNumberForSpeech(measureText);
            textToRead += `${measureText}. `;
          }
          nextElement = nextElement.nextElementSibling;
        }
      });
    }
  }

  control.utterance = new SpeechSynthesisUtterance(textToRead);
  control.utterance.lang = 'es-ES';
  
 
  control.utterance.onend = control.utterance.onerror = () => {
    control.isPaused = false;
    updateButtonState(type, 'stopped');
  };
  
  
  updateButtonState(type, 'playing');
  speechSynthesis.speak(control.utterance);
}





function stopSpeech(type) {
  const control = voiceControls[type];
  speechSynthesis.cancel();
  control.isPaused = false;
  updateButtonState(type, 'stopped');
}

function updateButtonState(type, state) {
  const control = voiceControls[type];
  const iconPath = type === 'instructions' ? 'pictogramas/escuchar.png' : 'pictogramas/escuchar1.png';
  
  switch (state) {
    case 'playing':
      control.playBtn.innerHTML = `⏸️ Pausar ${type === 'instructions' ? 'Consignas' : 'Resultados'} <img src="${iconPath}" alt="Escuchar" class="icono-picto">`;
      if (control.stopBtn) control.stopBtn.style.display = 'inline-block';
      break;
      
    case 'paused':
      control.playBtn.innerHTML = `▶️ Reanudar ${type === 'instructions' ? 'Consignas' : 'Resultados'} <img src="${iconPath}" alt="Escuchar" class="icono-picto">`;
      if (control.stopBtn) control.stopBtn.style.display = 'inline-block';
      break;
      
    case 'stopped':
      control.playBtn.innerHTML = `🔊 Escuchar ${type === 'instructions' ? 'Consignas' : 'Resultados'} <img src="${iconPath}" alt="Escuchar" class="icono-picto">`;
      if (control.stopBtn) control.stopBtn.style.display = 'none';
      control.utterance = null;
      break;
  }
}


window.addEventListener('beforeunload', () => {
  speechSynthesis.cancel();
});
function addExportHeader(container) {
  const header = document.createElement('div');
  header.innerHTML = `
    <div style="text-align: center; margin-bottom: 15px;">
      <img src="img/profemarce.png" style="height: 50px; margin-bottom: 10px;">
      <h1 style="color: #4361ee; margin: 5px 0;">Resultados EstadísticaMente</h1>
    </div>
  `;
  container.appendChild(header);
}
