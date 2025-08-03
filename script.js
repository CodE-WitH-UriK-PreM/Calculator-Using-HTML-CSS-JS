const display = document.getElementById('display');
const buttons = document.querySelectorAll('.btn');
const historyList = document.getElementById('historyList');
const themeSwitch = document.getElementById('themeSwitch');
const clearHistoryBtn = document.getElementById('clearHistory');

let currentInput = '';
let history = JSON.parse(localStorage.getItem('calcHistory')) || [];

// Theme: Apply saved theme or default to light
const savedTheme = localStorage.getItem('theme') || 'light';
document.body.classList.add(savedTheme);
themeSwitch.checked = savedTheme === 'dark';
themeSwitch.setAttribute('aria-checked', themeSwitch.checked);

// History: Save and render
function saveHistory() {
  localStorage.setItem('calcHistory', JSON.stringify(history));
}

function updateHistory(expression, result) {
  const entry = `${expression} = ${result}`;
  history.unshift(entry);
  if (history.length > 10) history.pop();
  saveHistory();
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = '';
  history.forEach(item => {
    const li = document.createElement('li');
    li.textContent = item;
    li.tabIndex = 0;
    li.setAttribute('role', 'button');
    li.setAttribute('aria-label', `Recall: ${item}`);
    li.addEventListener('click', () => {
      const [expr, res] = item.split(' = ');
      currentInput = res;
      display.value = res;
      display.focus();
    });
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        li.click();
      }
    });
    historyList.appendChild(li);
  });
}

renderHistory();

// Utility: Prevent invalid operator sequences
function isValidInput(next) {
  const ops = '+-*/.';
  if (!currentInput && ops.includes(next) && next !== '-') return false;
  if (ops.includes(next) && ops.includes(currentInput.slice(-1))) return false;
  if (next === '.' && currentInput.split(/[\+\-\*\/]/).pop().includes('.')) return false;
  return true;
}

// Button click/keyboard support
buttons.forEach(button => {
  function handleButton() {
    const value = button.getAttribute('data-value');
    if (button.id === 'clear') {
      currentInput = '';
      display.value = '';
    } else if (button.id === 'equals') {
      try {
        const result = math.evaluate(currentInput);
        display.value = result;
        updateHistory(currentInput, result);
        currentInput = result.toString();
      } catch {
        display.value = 'Error';
        currentInput = '';
      }
    } else if (button.id === 'sqrt') {
      try {
        const result = math.sqrt(math.evaluate(currentInput));
        updateHistory(`√(${currentInput})`, result);
        display.value = result;
        currentInput = result.toString();
      } catch {
        display.value = 'Error';
        currentInput = '';
      }
    } else if (button.id === 'percent') {
      try {
        const result = math.evaluate(currentInput) / 100;
        updateHistory(`${currentInput}%`, result);
        display.value = result;
        currentInput = result.toString();
      } catch {
        display.value = 'Error';
        currentInput = '';
      }
    } else {
      if (isValidInput(value)) {
        currentInput += value;
        display.value = currentInput;
      }
    }
  }
  button.addEventListener('click', handleButton);
  button.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleButton();
    }
  });
});

// Keyboard input
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'BUTTON' || e.target === display) return;
  const validKeys = '0123456789.+-*/()';
  if (validKeys.includes(e.key)) {
    if (isValidInput(e.key)) {
      currentInput += e.key;
      display.value = currentInput;
    }
  } else if (e.key === 'Enter') {
    try {
      const result = math.evaluate(currentInput);
      display.value = result;
      updateHistory(currentInput, result);
      currentInput = result.toString();
    } catch {
      display.value = 'Error';
      currentInput = '';
    }
  } else if (e.key === 'Backspace') {
    currentInput = currentInput.slice(0, -1);
    display.value = currentInput;
  } else if (e.key === 'Escape') {
    currentInput = '';
    display.value = '';
  }
});

// Theme toggle
themeSwitch.addEventListener('change', () => {
  const isDark = themeSwitch.checked;
  document.body.classList.toggle('dark', isDark);
  document.body.classList.toggle('light', !isDark);
  themeSwitch.setAttribute('aria-checked', isDark);
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// Clear history
clearHistoryBtn.addEventListener('click', () => {
  history = [];
  saveHistory();
  renderHistory();
});

// Display: select all on click for easy copy
display.addEventListener('click', () => {
  display.select();
});

// ...existing code...
display.addEventListener('click', () => {
  display.select();
});

// Accessibility: focus display on calculator load
window.addEventListener('DOMContentLoaded', () => {
  display.focus();
});