import { describeConversion } from './convert.js';

const MESSAGES = {
  'need-price': 'Enter a price per pound.',
  'bad-price': 'Enter a price using digits, like 1.25.',
  'price-range': 'That price is too large.',
  'bad-weight': 'Enter a weight in pounds, or leave it blank.',
  'weight-range': 'That weight is too large.',
};

const form = document.querySelector('#converter');
const priceInput = document.querySelector('#price');
const weightInput = document.querySelector('#weight');
const priceField = document.querySelector('#price-field');
const weightField = document.querySelector('#weight-field');
const clearPrice = document.querySelector('#clear-price');
const clearWeight = document.querySelector('#clear-weight');
const rateBlock = document.querySelector('#rate-block');
const rateValue = document.querySelector('#rate-value');
const extras = document.querySelector('#extras');
const totalValue = document.querySelector('#total-value');
const kgValue = document.querySelector('#kg-value');
const messageEl = document.querySelector('#message');

function render() {
  const view = describeConversion(priceInput.value, weightInput.value);

  clearPrice.hidden = priceInput.value.length === 0;
  clearWeight.hidden = weightInput.value.length === 0;
  priceField.classList.toggle('is-invalid', view.priceInvalid);
  weightField.classList.toggle('is-invalid', view.weightInvalid);
  setInvalid(priceInput, view.priceInvalid);
  setInvalid(weightInput, view.weightInvalid);

  const message = MESSAGES[view.status] ?? '';
  messageEl.hidden = message === '';
  messageEl.textContent = message;
  messageEl.classList.toggle('is-error', message !== '' && view.status !== 'need-price');

  const showRate = view.rate != null;
  rateBlock.hidden = !showRate;
  if (showRate) rateValue.textContent = view.rate;

  const showExtras = view.status === 'full';
  extras.hidden = !showExtras;
  if (showExtras) {
    totalValue.textContent = view.total;
    kgValue.textContent = view.kilograms;
  }
}

function setInvalid(input, invalid) {
  input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
  if (invalid) input.setAttribute('aria-errormessage', 'message');
  else input.removeAttribute('aria-errormessage');
}

function clearField(input) {
  input.value = '';
  input.focus();
  render();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
});

priceInput.addEventListener('input', render);
weightInput.addEventListener('input', render);

priceInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    weightInput.focus();
  }
});

clearPrice.addEventListener('click', () => clearField(priceInput));
clearWeight.addEventListener('click', () => clearField(weightInput));

render();
setupInstall();
registerWorker();

function setupInstall() {
  const installButton = document.querySelector('#install');
  const hint = document.querySelector('#install-hint');
  let deferredPrompt = null;

  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  const isIos =
    /iphone|ipad|ipod/i.test(window.navigator.userAgent) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);

  if (isIos && !standalone) hint.hidden = false;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    installButton.hidden = false;
    hint.hidden = true;
  });

  installButton.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try {
      await deferredPrompt.userChoice;
    } finally {
      deferredPrompt = null;
      installButton.hidden = true;
    }
  });

  window.addEventListener('appinstalled', () => {
    installButton.hidden = true;
    hint.hidden = true;
  });
}

function registerWorker() {
  if (!('serviceWorker' in navigator)) return;

  const status = document.querySelector('#offline-ready');

  navigator.serviceWorker.register('./sw.js').then((registration) => {
    const markReady = () => {
      status.hidden = false;
    };

    if (registration.active) {
      markReady();
      return;
    }

    const worker = registration.installing || registration.waiting;
    if (!worker) return;

    worker.addEventListener('statechange', () => {
      if (worker.state === 'activated') markReady();
    });
  }).catch(() => {
    // The converter still runs online when the worker cannot register.
  });
}
