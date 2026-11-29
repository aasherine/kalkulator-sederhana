import { calculate } from "./calculator-core.js";

const resultElement = document.querySelector("#result");
const expressionElement = document.querySelector("#expression");
const messageElement = document.querySelector("#message");
const keypad = document.querySelector("#keypad");

let current = "0";
let storedValue = null;
let operator = null;
let waitingForInput = false;
let hasError = false;

const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function render() {
  resultElement.textContent = current;
}

function clearMessage() {
  messageElement.textContent = "";
  hasError = false;
}

function formatNumber(value) {
  if (Object.is(value, -0)) return "0";
  return String(Number(value.toPrecision(12)));
}

function enterDigit(digit) {
  clearMessage();
  if (waitingForInput || hasError) {
    current = digit;
    waitingForInput = false;
  } else if (current === "0" || current === "-0") {
    current = current.startsWith("-") ? `-${digit}` : digit;
  } else if (current.replace("-", "").replace(".", "").length < 15) {
    current += digit;
  }
  render();
}

function enterDecimal() {
  clearMessage();
  if (waitingForInput || hasError) {
    current = "0.";
    waitingForInput = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
  render();
}

function chooseOperator(nextOperator) {
  clearMessage();
  const inputValue = Number(current);

  if (operator && !waitingForInput) {
    try {
      storedValue = calculate(storedValue, operator, inputValue);
      current = formatNumber(storedValue);
    } catch (error) {
      showError(error);
      return;
    }
  } else if (storedValue === null || !operator) {
    storedValue = inputValue;
  }

  operator = nextOperator;
  waitingForInput = true;
  expressionElement.textContent = `${formatNumber(storedValue)} ${symbols[operator]}`;
  render();
}

function calculateResult() {
  if (!operator || storedValue === null || waitingForInput) return;

  const rightValue = Number(current);
  const expression = `${formatNumber(storedValue)} ${symbols[operator]} ${formatNumber(rightValue)} =`;
  try {
    current = formatNumber(calculate(storedValue, operator, rightValue));
    storedValue = null;
    operator = null;
    waitingForInput = true;
    expressionElement.textContent = expression;
    clearMessage();
    render();
  } catch (error) {
    showError(error);
  }
}

function showError(error) {
  current = "0";
  storedValue = null;
  operator = null;
  waitingForInput = true;
  hasError = true;
  expressionElement.textContent = "";
  messageElement.textContent = error.message;
  render();
}

function clearAll() {
  current = "0";
  storedValue = null;
  operator = null;
  waitingForInput = false;
  expressionElement.textContent = "Siap menghitung";
  clearMessage();
  render();
}

function toggleSign() {
  clearMessage();
  if (waitingForInput && operator) {
    current = "-0";
    waitingForInput = false;
  } else if (current !== "0" && !hasError) {
    current = current.startsWith("-") ? current.slice(1) : `-${current}`;
    waitingForInput = false;
  }
  render();
}

function backspace() {
  clearMessage();
  if (hasError || waitingForInput) {
    current = "0";
    waitingForInput = false;
  } else {
    current = current.length > 1 ? current.slice(0, -1) : "0";
    if (current === "-") current = "0";
  }
  render();
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const { action, value } = button.dataset;
  if (action === "digit") enterDigit(value);
  if (action === "decimal") enterDecimal();
  if (action === "operator") chooseOperator(value);
  if (action === "equals") calculateResult();
  if (action === "clear") clearAll();
  if (action === "sign") toggleSign();
  if (action === "backspace") backspace();
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) enterDigit(event.key);
  else if (event.key === "." || event.key === ",") enterDecimal();
  else if (["+", "-", "*", "/"].includes(event.key)) chooseOperator(event.key);
  else if (event.key === "Enter" || event.key === "=") calculateResult();
  else if (event.key === "Backspace") backspace();
  else if (event.key === "Escape" || event.key === "Delete") clearAll();
  else return;
  event.preventDefault();
});
