// Calculator State
let currentValue = '0';
let previousValue = '';
let operation = null;
let shouldResetDisplay = false;
let memory = 0;

// DOM Elements
const display = document.getElementById('display');
const expression = document.getElementById('expression');
const memoryIndicator = document.getElementById('memoryIndicator');
const buttons = document.querySelectorAll('.btn');

// Initialize Calculator
function init() {
    setupEventListeners();
    updateDisplay();
}

// Setup Event Listeners
function setupEventListeners() {
    // Button clicks
    buttons.forEach(button => {
        button.addEventListener('click', handleButtonClick);
    });

    // Keyboard input
    document.addEventListener('keydown', handleKeyPress);
}

// Handle Button Clicks
function handleButtonClick(e) {
    const button = e.currentTarget;
    const value = button.dataset.value;
    const action = button.dataset.action;

    // Add pressed animation
    button.classList.add('pressed');
    setTimeout(() => button.classList.remove('pressed'), 200);

    if (value !== undefined) {
        handleNumberInput(value);
    } else if (action) {
        handleAction(action);
    }
}

// Handle Number Input
function handleNumberInput(value) {
    if (shouldResetDisplay) {
        currentValue = value;
        shouldResetDisplay = false;
    } else {
        if (currentValue === '0') {
            currentValue = value;
        } else {
            // Limit to 15 digits
            if (currentValue.length < 15) {
                currentValue += value;
            }
        }
    }
    updateDisplay();
}

// Handle Actions
function handleAction(action) {
    switch (action) {
        case 'clear-all':
            clearAll();
            break;
        case 'clear-entry':
            clearEntry();
            break;
        case 'backspace':
            backspace();
            break;
        case 'decimal':
            addDecimal();
            break;
        case 'add':
            setOperation('+');
            break;
        case 'subtract':
            setOperation('−');
            break;
        case 'multiply':
            setOperation('×');
            break;
        case 'divide':
            setOperation('÷');
            break;
        case 'percentage':
            calculatePercentage();
            break;
        case 'equals':
            calculate();
            break;
        case 'memory-clear':
            memoryClear();
            break;
        case 'memory-recall':
            memoryRecall();
            break;
        case 'memory-add':
            memoryAdd();
            break;
        case 'memory-subtract':
            memorySubtract();
            break;
    }
}

// Clear All
function clearAll() {
    currentValue = '0';
    previousValue = '';
    operation = null;
    shouldResetDisplay = false;
    updateDisplay();
    updateExpression();
}

// Clear Entry
function clearEntry() {
    currentValue = '0';
    updateDisplay();
}

// Backspace
function backspace() {
    if (currentValue.length > 1) {
        currentValue = currentValue.slice(0, -1);
    } else {
        currentValue = '0';
    }
    updateDisplay();
}

// Add Decimal Point
function addDecimal() {
    if (shouldResetDisplay) {
        currentValue = '0.';
        shouldResetDisplay = false;
    } else if (!currentValue.includes('.')) {
        currentValue += '.';
    }
    updateDisplay();
}

// Set Operation
function setOperation(op) {
    if (operation !== null && !shouldResetDisplay) {
        calculate();
    }
    
    previousValue = currentValue;
    operation = op;
    shouldResetDisplay = true;
    updateExpression();
}

// Calculate Percentage
function calculatePercentage() {
    const value = parseFloat(currentValue);
    if (previousValue && operation) {
        // Percentage in context of previous value
        const prev = parseFloat(previousValue);
        currentValue = String(prev * (value / 100));
    } else {
        // Simple percentage
        currentValue = String(value / 100);
    }
    updateDisplay();
}

// Calculate Result
function calculate() {
    if (operation === null || shouldResetDisplay) {
        return;
    }

    const prev = parseFloat(previousValue);
    const current = parseFloat(currentValue);
    let result;

    switch (operation) {
        case '+':
            result = prev + current;
            break;
        case '−':
            result = prev - current;
            break;
        case '×':
            result = prev * current;
            break;
        case '÷':
            if (current === 0) {
                showError('Cannot divide by zero');
                return;
            }
            result = prev / current;
            break;
        default:
            return;
    }

    // Round to avoid floating point errors
    result = Math.round(result * 100000000) / 100000000;
    
    // Format result
    currentValue = formatNumber(result);
    operation = null;
    previousValue = '';
    shouldResetDisplay = true;
    updateDisplay();
    updateExpression();
}

// Format Number
function formatNumber(num) {
    const str = String(num);
    
    // Handle scientific notation for very large/small numbers
    if (Math.abs(num) > 999999999999999 || (Math.abs(num) < 0.000001 && num !== 0)) {
        return num.toExponential(6);
    }
    
    // Limit decimal places
    if (str.includes('.')) {
        const parts = str.split('.');
        if (parts[1].length > 8) {
            return num.toFixed(8).replace(/\.?0+$/, '');
        }
    }
    
    return str;
}

// Memory Functions
function memoryClear() {
    memory = 0;
    updateMemoryIndicator();
}

function memoryRecall() {
    currentValue = String(memory);
    shouldResetDisplay = true;
    updateDisplay();
}

function memoryAdd() {
    memory += parseFloat(currentValue);
    updateMemoryIndicator();
    shouldResetDisplay = true;
}

function memorySubtract() {
    memory -= parseFloat(currentValue);
    updateMemoryIndicator();
    shouldResetDisplay = true;
}

function updateMemoryIndicator() {
    memoryIndicator.textContent = `M: ${formatNumber(memory)}`;
    if (memory !== 0) {
        memoryIndicator.style.color = '#f59e0b';
    } else {
        memoryIndicator.style.color = '#94a3b8';
    }
}

// Update Display
function updateDisplay() {
    // Remove error class if present
    display.classList.remove('error');
    
    // Format display value
    let displayValue = currentValue;
    
    // Add thousand separators for integers
    if (!displayValue.includes('.') && !displayValue.includes('e')) {
        const num = parseFloat(displayValue);
        if (!isNaN(num) && Math.abs(num) > 999) {
            displayValue = num.toLocaleString('en-US', { maximumFractionDigits: 0 });
        }
    }
    
    display.textContent = displayValue;
}

// Update Expression
function updateExpression() {
    if (previousValue && operation) {
        expression.textContent = `${previousValue} ${operation}`;
    } else {
        expression.textContent = '';
    }
}

// Show Error
function showError(message) {
    display.textContent = message;
    display.classList.add('error');
    
    setTimeout(() => {
        clearAll();
    }, 2000);
}

// Handle Keyboard Input
function handleKeyPress(e) {
    // Prevent default for calculator keys
    const validKeys = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 
                       '.', '+', '-', '*', '/', '%', '=', 'Enter', 'Escape', 'Backspace', 'Delete'];
    
    if (validKeys.includes(e.key)) {
        e.preventDefault();
    }

    // Number keys
    if (e.key >= '0' && e.key <= '9') {
        handleNumberInput(e.key);
        animateButton(`[data-value="${e.key}"]`);
    }
    
    // Decimal point
    else if (e.key === '.') {
        addDecimal();
        animateButton('[data-action="decimal"]');
    }
    
    // Operations
    else if (e.key === '+') {
        setOperation('+');
        animateButton('[data-action="add"]');
    }
    else if (e.key === '-') {
        setOperation('−');
        animateButton('[data-action="subtract"]');
    }
    else if (e.key === '*') {
        setOperation('×');
        animateButton('[data-action="multiply"]');
    }
    else if (e.key === '/') {
        setOperation('÷');
        animateButton('[data-action="divide"]');
    }
    else if (e.key === '%') {
        calculatePercentage();
        animateButton('[data-action="percentage"]');
    }
    
    // Equals
    else if (e.key === '=' || e.key === 'Enter') {
        calculate();
        animateButton('[data-action="equals"]');
    }
    
    // Clear
    else if (e.key === 'Escape') {
        clearAll();
        animateButton('[data-action="clear-all"]');
    }
    else if (e.key === 'Delete') {
        clearEntry();
        animateButton('[data-action="clear-entry"]');
    }
    
    // Backspace
    else if (e.key === 'Backspace') {
        backspace();
        animateButton('[data-action="backspace"]');
    }
}

// Animate Button on Keyboard Press
function animateButton(selector) {
    const button = document.querySelector(selector);
    if (button) {
        button.classList.add('pressed');
        setTimeout(() => button.classList.remove('pressed'), 200);
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);

// Easter egg: Konami code
let konamiCode = [];
const konamiPattern = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight'];

document.addEventListener('keydown', (e) => {
    konamiCode.push(e.key);
    konamiCode = konamiCode.slice(-8);
    
    if (konamiCode.join(',') === konamiPattern.join(',')) {
        activateEasterEgg();
    }
});

function activateEasterEgg() {
    const calculator = document.querySelector('.calculator');
    calculator.style.animation = 'none';
    
    setTimeout(() => {
        calculator.style.animation = 'rainbow 2s linear infinite';
    }, 10);
    
    setTimeout(() => {
        calculator.style.animation = '';
    }, 4000);
}

// Add rainbow animation to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes rainbow {
        0% { filter: hue-rotate(0deg); }
        100% { filter: hue-rotate(360deg); }
    }
`;
document.head.appendChild(style);
