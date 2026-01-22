class VoiceInput {
constructor(inputElement, buttonElement) {
  this.input = inputElement;
  this.button = buttonElement;
  this.stopButton = document.getElementById('stop-voice-btn'); 
  this.stopButton = document.getElementById('stop-results-btn');
  this.recognition = null;
  this.isListening = false;
  this.currentVariableType = 'quantitative';
  this.lastTranscript = '';
  this.awaitingVariableType = false;
  
  this.init();
}


init() {
  if (!('webkitSpeechRecognition' in window)) {
    this.disableButton('Voz no disponible');
    return;
  }

  const typeSelect = document.getElementById('variable-type');
  if (typeSelect) {
    this.currentVariableType = typeSelect.value;
    typeSelect.addEventListener('change', (e) => {
      this.currentVariableType = e.target.value;
    });
  }

  this.setupRecognition();
  this.setupEvents();
  
  if (this.stopButton) {
    this.stopButton.addEventListener('click', () => this.stopListening());
  }
}

  setupRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new SpeechRecognition();
    
    this.recognition.lang = 'es-ES';
    this.recognition.interimResults = false;
    this.recognition.continuous = true;
    this.recognition.maxAlternatives = 5;
    
    this.recognition.onresult = (event) => this.handleResult(event);
    this.recognition.onerror = (event) => this.handleError(event.error);
    this.recognition.onend = () => {
      if (this.isListening) {
        this.recognition.start();
      }
    };
  }

  setupEvents() {
    this.button.addEventListener('click', () => this.startListening());
  }

startListening() {
  if (this.isListening) return;
  
  try {
    this.isListening = true;
    this.stopButton.style.display = 'inline-block';
    this.updateButtonState(true);
    this.lastTranscript = '';
    this.awaitingVariableType = true;
    
    Swal.fire({
      title: '¿Qué vas a ingresar?',
      html: `<div style="font-size:1.2rem;margin-bottom:10px;">
              Di <strong>"números"</strong> para datos cuantitativos<br>
              O <strong>"palabras"</strong> para cualitativos
            </div>`,
      timer: 5000,
      showConfirmButton: false
    });
    
    this.recognition.start();
  } catch (error) {
    console.error('Error:', error);
    this.stopListening();
  }
}

stopListening() {
  if (!this.isListening) return;
  
  this.isListening = false;
  this.stopButton.style.display = 'none';
  this.updateButtonState(false);
  this.awaitingVariableType = false;
  
  try {
    this.recognition.stop();
    this.recognition.abort(); 
  } catch (e) {
    console.log('Error al detener:', e);
  }
}

  handleResult(event) {
    const result = event.results[event.results.length - 1];
    const transcript = result[0].transcript.trim().toLowerCase();
    
    if (transcript === this.lastTranscript) return;
    this.lastTranscript = transcript;
    
    console.log('Transcripción:', transcript);
    
    if (transcript.includes('detener') || transcript.includes('parar')|| transcript.includes('listo')) {
      this.stopListening();
      this.showFeedback('Reconocimiento detenido', 'El sistema ha dejado de escuchar', 'info');
      return;
    }
    
    if (this.awaitingVariableType) {
      this.handleVariableTypeSelection(transcript);
      return;
    }
    
    if (this.currentVariableType === 'quantitative') {
      const numbers = this.processNumbers(transcript);
      if (numbers && numbers.length > 0) {
        this.insertData(numbers);
        this.showFeedback(
          '✓ Datos reconocidos', 
          `Se agregaron: <strong>${numbers.join(', ')}</strong><br><small>Usa "punto" para decimales</small>`, 
          'success'
        );
      } else {
        this.showFeedback(
          'Formato incorrecto', 
          'Ejemplos válidos:<br>"cinco punto tres" → 5.3<br>"veinte punto cinco" → 20.5', 
          'error'
        );
      }
    } else {
      const words = this.processWords(transcript);
      if (words && words.length > 0) {
        this.insertData(words);
        this.showFeedback('✓ Palabras reconocidas', words.join(', '), 'success');
      } else {
        this.showFeedback('No se reconocieron palabras', 'Di algo como: "rojo, azul, verde"', 'error');
      }
    }
  }

  handleVariableTypeSelection(transcript) {
    const numericKeywords = ['número', 'numeros', 'numeral', 'cuantitativa', 'cantidad', 'dígito', 'dígitos'];
    const wordKeywords = ['palabra', 'palabras', 'cualitativa', 'texto', 'categoría', 'categorias'];
    
    if (numericKeywords.some(keyword => transcript.includes(keyword))) {
      this.currentVariableType = 'quantitative';
      document.getElementById('variable-type').value = 'quantitative';
      this.awaitingVariableType = false;
      this.showFeedback(
        'Modo numérico activado', 
        'Ahora di los números<br>Ej: "cinco punto tres" o "veinte punto cinco"', 
        'info'
      );
    } 
    else if (wordKeywords.some(keyword => transcript.includes(keyword))) {
      this.currentVariableType = 'qualitative';
      document.getElementById('variable-type').value = 'qualitative';
      this.awaitingVariableType = false;
      this.showFeedback(
        'Modo palabras activado', 
        'Ahora di las palabras<br>Ej: "rojo, azul, verde"', 
        'info'
      );
    }
    else {
      this.showFeedback(
        'No entendí', 
        'Di claramente:<br><strong>"números"</strong> o <strong>"palabras"</strong>', 
        'error'
      );
    }
  }

  processNumbers(text) {
    const numberMap = {
      'cero': '0', 'uno': '1', 'un': '1', 'dos': '2', 'tres': '3', 'cuatro': '4',
      'cinco': '5', 'seis': '6', 'siete': '7', 'ocho': '8', 'nueve': '9', 'diez': '10',
      'once': '11', 'doce': '12', 'trece': '13', 'catorce': '14', 'quince': '15',
      'dieciséis': '16', 'diecisiete': '17', 'dieciocho': '18', 'diecinueve': '19',
      'veinte': '20', 'veintiuno': '21', 'veintidós': '22', 'veintitrés': '23',
      'veinticuatro': '24', 'veinticinco': '25', 'veintiséis': '26', 'veintisiete': '27',
      'veintiocho': '28', 'veintinueve': '29', 'treinta': '30', 'treinta y uno': '31',
      'cuarenta': '40', 'cincuenta': '50', 'sesenta': '60', 'setenta': '70', 
      'ochenta': '80', 'noventa': '90', 'cien': '100', 'ciento': '100', 
      'doscientos': '200', 'mil': '1000', 'medio': '0.5', 'cuarto': '0.25',
      'tercio': '0.33', 'décima': '0.1', 'centésima': '0.01'
    };

    let processedText = text.toLowerCase()
      .replace(/[,;]/g, ' ')  
      .replace(/\s+y\s+/g, ' ')
      .replace(/\s+/g, ' ')   
      .trim();

    processedText = processedText.replace(/(\d+)\s+(punto|coma)\s+(\d+)/g, '$1.$3');


    Object.keys(numberMap).forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'g');
      processedText = processedText.replace(regex, numberMap[word]);
    });

    
    const numberRegex = /-?\d*\.?\d+/g;
    const matches = processedText.match(numberRegex);

    return matches ? matches.map(Number).filter(num => !isNaN(num)) : [];
  }

processWords(text) {

  const words = text
  .toLowerCase()
  .replace(/[.,;¿?¡!]/g, ' ')
  .split(/\s+/)
  .filter(word => word.length > 0)
  .map(word => {
    if (word === 'negro') return 'Negro';
    return word.charAt(0).toUpperCase() + word.slice(1);
  });



  return words
    .filter((word, index, self) => self.indexOf(word) === index) 
    .map(word => word.charAt(0).toUpperCase() + word.slice(1)); 
}  
  

  insertData(items) {
    if (!items || items.length === 0) return;
    
    const newData = items.join(', ');
    
    if (this.input.value) {
      this.input.value += this.input.value.endsWith(',') ? ' ' : ', ';
    }
    
    this.input.value += newData;
    this.input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  showFeedback(title, html, type = 'success') {
    const colors = {
      success: '#4caf50',
      error: '#f44336',
      info: '#4361ee'
    };
    
    Swal.fire({
      title: title,
      html: `<div style="font-size:1.1rem;text-align:left;">${html}</div>`,
      timer: type === 'error' ? 4000 : 2500,
      timerProgressBar: true,
      showConfirmButton: false,
      position: 'top',
      background: colors[type] || '#4361ee',
      color: 'white',
      width: '26em'
    });
  }

  handleError(error) {
    console.error('Error de reconocimiento:', error);
    this.stopListening();
    
    const errorMessages = {
      'no-speech': 'No se detectó voz. Intenta nuevamente.',
      'audio-capture': 'No se pudo acceder al micrófono. Verifica los permisos.',
      'not-allowed': 'Permiso para usar el micrófono denegado.',
      'language-not-supported': 'Idioma no soportado.',
      'service-not-allowed': 'Servicio de reconocimiento no disponible.'
    };
    
    this.showFeedback(
      '✖ Error', 
      errorMessages[error] || 'Error en el reconocimiento de voz', 
      'error'
    );
  }

  updateButtonState(listening) {
    this.button.classList.toggle('listening', listening);
    this.button.innerHTML = listening 
      ? '🎤 Escuchando... <img src="pictogramas/voz.png" alt="Voz" class="icono-picto">' 
      : '🎤 Cargar por voz <img src="pictogramas/voz.png" alt="Voz" class="icono-picto">';
  }

  disableButton(text) {
    this.button.disabled = true;
    this.button.innerHTML = `🎤 ${text} <img src="pictogramas/voz.png" alt="Voz" class="icono-picto">`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const voiceBtn = document.getElementById('voice-btn');
  const dataInput = document.getElementById('data-input');
  
  if (voiceBtn && dataInput) {
    window.voiceInput = new VoiceInput(dataInput, voiceBtn);
    
  }
});
