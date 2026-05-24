# 🧮 Step-by-Step Calculator

A modern, responsive web calculator that doesn't just give you the answer—it shows you the work. Built with a custom mathematical parsing engine, this calculator evaluates complex expressions, follows the order of operations (PEMDAS), and generates human-readable step-by-step explanations.

## ✨ Features
* **Advanced Arithmetic:** Supports parentheses, exponents, negative numbers, and decimals.
* **Show Your Work:** Generates a real-time, step-by-step breakdown of the evaluation process.
* **Custom Math Engine:** Uses a Shunting Yard algorithm and Postfix (RPN) evaluator—no unsafe `eval()` calls.
* **Modern UI:** Responsive grid layout, dark/light mode, and smooth interactions.
* **Keyboard Support:** Type naturally using your keyboard (Enter to calculate, Esc to clear, Backspace to delete).
* **Zero Dependencies:** Pure HTML, CSS, and Vanilla ES6 JavaScript. No build tools required.

## 🚀 Quick Start
Because this project uses native ES6 modules, no build step or package manager is required.
1. Clone the repository: `git clone https://github.com/yourusername/calculator-app.git`
2. Serve the directory using any local web server. For example:
   * **Python:** `python3 -m http.server`
   * **VS Code:** Use the "Live Server" extension.
   * **Node:** `npx serve .`
3. Open `http://localhost:8000` in your browser.

## 🛠️ Architecture
* **`js/math.js`**: Contains the `CalculatorEngine`. It tokenizes string inputs, converts them to Reverse Polish Notation (RPN), and evaluates them while tracking state changes to generate human-readable steps.
* **`js/app.js`**: Handles the DOM manipulation, theme toggling, and keyboard event mappings.
* **`css/styles.css`**: Utilizes CSS variables for seamless light/dark mode switching and CSS Grid for layout.