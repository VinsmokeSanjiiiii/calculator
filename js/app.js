import { CalculatorEngine } from './math.js';

document.addEventListener('DOMContentLoaded', () => {
    let currentInput = "";
    
    // DOM Elements
    const inputDisplay = document.getElementById('main-input');
    const exprDisplay = document.getElementById('expression-display');
    const stepsOutput = document.getElementById('steps-output');
    const themeToggle = document.getElementById('theme-toggle');
    const copyBtn = document.getElementById('copy-btn');

    // Theme Toggle
    themeToggle.addEventListener('click', () => {
        const isDark = document.body.classList.toggle('dark-mode');
        themeToggle.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
    });

    // Update Display
    const updateDisplay = () => {
        inputDisplay.value = currentInput || "0";
    };

    // Render Steps
    const renderSteps = (resultData) => {
        let html = `
            <div class="result-summary">
                <p><strong>Expression:</strong> <span class="math-font">${resultData.original}</span></p>
                <p><strong>Operation:</strong> ${resultData.operationType}</p>
            </div>
            <div class="result-steps">
                <p><strong>Steps:</strong></p>
                <ul>
                    ${resultData.steps.map(step => `<li>${step}</li>`).join('')}
                </ul>
            </div>
            <div class="result-final">
                <p><strong>Final Answer:</strong> <span class="math-font highlight">${resultData.result}</span></p>
            </div>
        `;
        stepsOutput.innerHTML = html;
        exprDisplay.innerText = `${resultData.original} =`;
    };

    const renderError = (message) => {
        stepsOutput.innerHTML = `
            <div class="error-msg">
                <strong>Error:</strong> ${message}
                <p class="error-hint">Please check your syntax and try again.</p>
            </div>
        `;
    };

    // Calculate Logic
    const calculate = () => {
        if (!currentInput) return;
        try {
            const resultData = CalculatorEngine.evaluate(currentInput);
            renderSteps(resultData);
            currentInput = resultData.result.toString();
            updateDisplay();
        } catch (error) {
            renderError(error.message);
        }
    };

    // Input Handler
    const handleInput = (val) => {
        if (val === 'C') {
            currentInput = "";
            exprDisplay.innerText = "";
            stepsOutput.innerHTML = '<p class="placeholder-text">Enter an expression to see the step-by-step solution.</p>';
        } else if (val === 'DEL') {
            currentInput = currentInput.slice(0, -1);
        } else if (val === '=') {
            calculate();
            return;
        } else if (val === '()') {
            // Smart parenthesis wrapping
            const openCount = (currentInput.match(/\(/g) || []).length;
            const closeCount = (currentInput.match(/\)/g) || []).length;
            if (openCount > closeCount && !['+', '-', '*', '/'].includes(currentInput.slice(-1))) {
                currentInput += ')';
            } else {
                currentInput += '(';
            }
        } else if (val === '%') {
            currentInput += '/100';
        } else {
            currentInput += val;
        }
        updateDisplay();
    };

    // Button Listeners
    document.querySelectorAll('.key').forEach(btn => {
        btn.addEventListener('click', (e) => {
            handleInput(e.target.dataset.val);
            btn.classList.add('pressed');
            setTimeout(() => btn.classList.remove('pressed'), 100);
        });
    });

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
        const keyMap = {
            'Enter': '=',
            'Escape': 'C',
            'Backspace': 'DEL',
        };
        
        let val = keyMap[e.key] || e.key;
        
        // Accept valid math characters
        if (['0','1','2','3','4','5','6','7','8','9','+','-','*','/','.','(',')','^'].includes(val) || val === '=' || val === 'C' || val === 'DEL') {
            e.preventDefault();
            handleInput(val);
        }
    });

    // Copy to Clipboard
    copyBtn.addEventListener('click', () => {
        const textToCopy = stepsOutput.innerText;
        if (textToCopy && !textToCopy.includes('Enter an expression')) {
            navigator.clipboard.writeText(textToCopy);
            copyBtn.textContent = "✅ Copied!";
            setTimeout(() => copyBtn.textContent = "📋 Copy", 2000);
        }
    });
});