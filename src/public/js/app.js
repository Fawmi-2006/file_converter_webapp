const conversionRules = {
  image_to_pdf: { accept: '.jpg,.jpeg,.png,.webp', label: 'Allowed input: JPG, JPEG, PNG, WEBP' },
  pdf_to_png: { accept: '.pdf', label: 'Allowed input: PDF' },
  compress_image: { accept: '.jpg,.jpeg,.png,.webp', label: 'Allowed input: JPG, JPEG, PNG, WEBP' },
  png_to_jpg: { accept: '.png', label: 'Allowed input: PNG' },
  jpg_to_png: { accept: '.jpg,.jpeg', label: 'Allowed input: JPG, JPEG' },
  webp_to_jpg: { accept: '.webp', label: 'Allowed input: WEBP' },
  webp_to_png: { accept: '.webp', label: 'Allowed input: WEBP' },
  jpg_to_webp: { accept: '.jpg,.jpeg', label: 'Allowed input: JPG, JPEG' },
  png_to_webp: { accept: '.png', label: 'Allowed input: PNG' }
};

const form = document.getElementById('convertForm');
const conversionType = document.getElementById('conversionType');
const qualityGroup = document.getElementById('qualityGroup');
const fileInput = document.getElementById('fileInput');
const supportedTypes = document.getElementById('supportedTypes');
const loadingState = document.getElementById('loadingState');
const loadingText = document.getElementById('loadingText');
const resultBox = document.getElementById('resultBox');
const progressFill = document.getElementById('progressFill');
const conversionCards = document.querySelectorAll('.convert-card');
const dropZone = document.getElementById('dropZone');

function updateUiForConversion() {
  const selected = conversionType.value;
  const rule = conversionRules[selected];

  fileInput.setAttribute('accept', rule.accept);
  supportedTypes.textContent = rule.label;
  qualityGroup.classList.toggle('hidden', selected !== 'compress_image');

  conversionCards.forEach((card) => {
    card.classList.toggle('active', card.dataset.type === selected);
  });
}

function showResult({ success, message, downloadUrl, stats }) {
  resultBox.className = `result ${success ? 'success' : 'error'}`;

  if (!success) {
    resultBox.innerHTML = `<p>${message}</p>`;
    resultBox.classList.remove('hidden');
    return;
  }

  const statsHtml = stats
    ? `<p><strong>Size:</strong> ${stats.beforeMb} MB -> ${stats.afterMb} MB (${stats.savedPercent}% saved)</p>`
    : '';

  resultBox.innerHTML = `
    <p>${message}</p>
    ${statsHtml}
    <a class="download" href="${downloadUrl}">Download Converted File</a>
  `;
  resultBox.classList.remove('hidden');
}

function setLoading(isLoading) {
  loadingState.classList.toggle('hidden', !isLoading);
  form.querySelector('button[type="submit"]').disabled = isLoading;
  if (!isLoading) {
    progressFill.style.width = '0%';
    loadingText.textContent = 'Uploading and converting...';
  }
}

conversionCards.forEach((card) => {
  card.addEventListener('click', () => {
    conversionType.value = card.dataset.type;
    updateUiForConversion();
  });
});

conversionType.addEventListener('change', updateUiForConversion);

['dragenter', 'dragover'].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.add('dragging');
  });
});

['dragleave', 'drop'].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.remove('dragging');
  });
});

dropZone.addEventListener('drop', (event) => {
  const files = event.dataTransfer.files;
  if (files.length) {
    fileInput.files = files;
  }
});

dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    fileInput.click();
  }
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  resultBox.classList.add('hidden');

  if (!fileInput.files.length) {
    showResult({ success: false, message: 'Please choose a file first.' });
    return;
  }

  const formData = new FormData(form);
  const xhr = new XMLHttpRequest();

  setLoading(true);
  xhr.open('POST', '/api/convert', true);

  xhr.upload.addEventListener('progress', (evt) => {
    if (evt.lengthComputable) {
      const percent = Math.round((evt.loaded / evt.total) * 100);
      progressFill.style.width = `${percent}%`;
      loadingText.textContent = `Uploading: ${percent}%`;
    }
  });

  xhr.onload = () => {
    setLoading(false);

    let payload;
    try {
      payload = JSON.parse(xhr.responseText);
    } catch (_error) {
      showResult({ success: false, message: 'Unexpected server response.' });
      return;
    }

    if (xhr.status >= 200 && xhr.status < 300 && payload.success) {
      loadingText.textContent = 'Conversion completed.';
      showResult(payload);

      try {
        const history = JSON.parse(sessionStorage.getItem('recentConversions') || '[]');
        history.unshift({
          at: new Date().toISOString(),
          type: conversionType.value,
          fileName: fileInput.files[0].name
        });
        sessionStorage.setItem('recentConversions', JSON.stringify(history.slice(0, 5)));
      } catch (_storageErr) {
      }
    } else {
      showResult({ success: false, message: payload.message || 'Conversion failed.' });
    }
  };

  xhr.onerror = () => {
    setLoading(false);
    showResult({ success: false, message: 'Network error. Please try again.' });
  };

  xhr.send(formData);
});

updateUiForConversion();
