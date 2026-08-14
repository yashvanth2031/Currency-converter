// Grab all the DOM elements we'll need, once, at the top
const amountInput   = document.getElementById('amount');
const fromSelect     = document.getElementById('fromCurrency');
const toSelect       = document.getElementById('toCurrency');
const swapBtn         = document.getElementById('swapBtn');
const resultAmountEl = document.getElementById('resultAmount');
const rateLineEl     = document.getElementById('rateLine');
const updatedLineEl  = document.getElementById('updatedLine');

// STEP 1: On page load, fetch the list of available currencies
// and use it to fill both dropdowns dynamically
async function loadCurrencyList() {
  try {
    const response = await fetch('https://api.frankfurter.dev/v1/currencies');
    const currencies = await response.json();

    Object.keys(currencies).forEach(code => {
      const label = `${code} — ${currencies[code]}`;
      const optionFrom = new Option(label, code);
      const optionTo   = new Option(label, code);
      fromSelect.add(optionFrom);
      toSelect.add(optionTo);
    });

    fromSelect.value = currencies['USD'] ? 'USD' : fromSelect.options[0].value;
    toSelect.value   = currencies['INR'] ? 'INR' : toSelect.options[1].value;
    
    convertCurrency();

  } catch (error) {
    showError('Could not load currency list. Check your internet connection.');
  }
}

// STEP 2: The core conversion function
async function convertCurrency() {
  const amount = parseFloat(amountInput.value);
  const from   = fromSelect.value;
  const to     = toSelect.value;

  if (isNaN(amount) || amount < 0) {
    showError('Enter a valid, non-negative amount.');
    return;
  }

  
  if (!from || !to) return;

  resultAmountEl.textContent = 'Converting…';
  rateLineEl.textContent = '';
  
  
  try {
    const url = `https://api.frankfurter.dev/v1/latest?amount=${amount}&from=${from}&to=${to}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('API request failed');
    }

    const data = await response.json();
    const convertedValue = data.rates[to];

    resultAmountEl.textContent = `${convertedValue.toLocaleString(undefined, {
      maximumFractionDigits: 2
    })} ${to}`;

    const oneUnitRate = convertedValue / amount;
    rateLineEl.textContent = `1 ${from} = ${oneUnitRate.toFixed(4)} ${to}`;

    updatedLineEl.textContent = `Rates as of ${data.date}`;
    resultAmountEl.style.color = 'var(--teal)';

  } catch (error) {
    showError('Conversion failed. Try again in a moment.');
  }
}

function showError(message) {
  resultAmountEl.textContent = message;
  resultAmountEl.style.color = 'var(--red)';
  rateLineEl.textContent = '';
}

// STEP 3: Wire up event listeners
amountInput.addEventListener('input', convertCurrency);
fromSelect.addEventListener('change', convertCurrency);
toSelect.addEventListener('change', convertCurrency);

swapBtn.addEventListener('click', () => {
  const temp = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = temp;

  swapBtn.classList.add('spin');
  setTimeout(() => swapBtn.classList.remove('spin'), 250);

  convertCurrency();
});

loadCurrencyList();