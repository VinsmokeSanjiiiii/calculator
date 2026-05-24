export class CalculatorEngine {
    static tokenize(expr) {
        const tokens = [];
        let numBuffer = '';
        const isOp = c => ['+', '-', '*', '/', '^'].includes(c);

        for (let i = 0; i < expr.length; i++) {
            const char = expr[i];
            if (char === ' ') continue;

            if (/[0-9.]/.test(char)) {
                numBuffer += char;
            } 
            // ---> FIXED LINE: Added numBuffer === '' check <---
            else if (char === '-' && numBuffer === '' && (tokens.length === 0 || isOp(tokens[tokens.length - 1]) || tokens[tokens.length - 1] === '(')) {
                numBuffer += char; 
            } 
            else {
                if (numBuffer) {
                    tokens.push(numBuffer);
                    numBuffer = '';
                }
                if (isOp(char) || char === '(' || char === ')') {
                    tokens.push(char);
                } else {
                    throw new Error(`Invalid character detected: ${char}`);
                }
            }
        }
        if (numBuffer) tokens.push(numBuffer);
        return tokens;
    }

    static toRPN(tokens) {
        const precedence = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };
        const associativity = { '+': 'L', '-': 'L', '*': 'L', '/': 'L', '^': 'R' };
        const output = [];
        const operators = [];

        for (const token of tokens) {
            if (!isNaN(parseFloat(token))) {
                output.push(token);
            } else if (token === '(') {
                operators.push(token);
            } else if (token === ')') {
                while (operators.length && operators[operators.length - 1] !== '(') {
                    output.push(operators.pop());
                }
                if (!operators.length) throw new Error("Mismatched parentheses");
                operators.pop(); 
            } else {
                while (
                    operators.length && operators[operators.length - 1] !== '(' &&
                    (
                        (associativity[token] === 'L' && precedence[token] <= precedence[operators[operators.length - 1]]) ||
                        (associativity[token] === 'R' && precedence[token] < precedence[operators[operators.length - 1]])
                    )
                ) {
                    output.push(operators.pop());
                }
                operators.push(token);
            }
        }
        while (operators.length) {
            const op = operators.pop();
            if (op === '(' || op === ')') throw new Error("Mismatched parentheses");
            output.push(op);
        }
        return output;
    }

    static generateDetailedStep(a, b, operator, result, stepCounter) {
        const opNames = { '+': 'addition', '-': 'subtraction', '*': 'multiplication', '/': 'division', '^': 'exponentiation' };
        let explanation = `<strong>Step ${stepCounter}: ${opNames[operator].charAt(0).toUpperCase() + opNames[operator].slice(1)} (${a} ${operator} ${b})</strong><br><span style="color: var(--text-muted); display: inline-block; margin-top: 4px;">`;
        
        switch (operator) {
            case '+':
                explanation += `To add ${a} and ${b}, we combine their values. `;
                if (a === b) {
                    explanation += `Since both numbers are the same, this is like doubling ${a}. `;
                } else if (Number.isInteger(a) && Number.isInteger(b) && (a > 9 || b > 9)) {
                    explanation += `You can think of this as aligning the numbers and adding the ones, then the tens, carrying over if needed. `;
                }
                explanation += `Combining them gives a total of <strong>${result}</strong>.`;
                break;
            case '-':
                explanation += `We take away ${b} from ${a}. `;
                if (b > a) {
                    explanation += `Because we are taking away a larger number (${b}) from a smaller number (${a}), our result drops below zero into the negatives. `;
                } else if (b === a) {
                    explanation += `Taking a number away from itself always leaves nothing. `;
                }
                explanation += `The final difference is <strong>${result}</strong>.`;
                break;
            case '*':
                explanation += `We multiply ${a} by ${b}. `;
                if (Number.isInteger(b) && b > 0 && b <= 5) {
                    const additionString = Array(b).fill(a).join(' + ');
                    explanation += `Multiplication is just repeated addition. This is the exact same as adding ${a} to itself ${b} times: (${additionString}). `;
                } else {
                    explanation += `This means taking ${a} and scaling it up by a factor of ${b}. `;
                }
                explanation += `The product is <strong>${result}</strong>.`;
                break;
            case '/':
                explanation += `We divide ${a} by ${b}. `;
                explanation += `This asks the question: "If I have ${a} and split it into ${b} equal parts, how much is in each part?" (Or, "How many times does ${b} fit inside ${a}?"). `;
                explanation += `The exact quotient is <strong>${result}</strong>.`;
                break;
            case '^':
                explanation += `We calculate ${a} to the power of ${b}. `;
                if (Number.isInteger(b) && b > 0 && b <= 5) {
                    const multiplyString = Array(b).fill(a).join(' * ');
                    explanation += `An exponent tells us to multiply the base number (${a}) by itself ${b} times: (${multiplyString}). `;
                }
                explanation += `The result is <strong>${result}</strong>.`;
                break;
        }
        explanation += `</span>`;
        return explanation;
    }

    static evaluate(expr) {
        if (!expr.trim()) throw new Error("Empty expression");
        
        const tokens = this.tokenize(expr);
        const rpn = this.toRPN(tokens);

        const stack = [];
        const steps = [];
        const opNames = { 
            '+': 'addition', 
            '-': 'subtraction', 
            '*': 'multiplication', 
            '/': 'division', 
            '^': 'exponentiation' 
        };
        const operationsUsed = new Set();
        let stepCounter = 1;

        rpn.forEach(token => {
            if (!isNaN(parseFloat(token))) {
                stack.push(parseFloat(token));
            } else {
                const b = stack.pop();
                const a = stack.pop();
                if (a === undefined || b === undefined) throw new Error("Malformed expression");

                let res;
                switch (token) {
                    case '+': res = a + b; break;
                    case '-': res = a - b; break;
                    case '*': res = a * b; break;
                    case '/':
                        if (b === 0) throw new Error("Division by zero is undefined");
                        res = a / b; break;
                    case '^': res = Math.pow(a, b); break;
                }

                operationsUsed.add(opNames[token]);
                
                // Prevent floating point drift (e.g., 0.1 + 0.2 = 0.30000000000000004)
                res = Math.round(res * 1e10) / 1e10;

                // Push the detailed step string instead of the basic template
                steps.push(this.generateDetailedStep(a, b, token, res, stepCounter));
                
                stack.push(res);
                stepCounter++;
            }
        });

        if (stack.length !== 1) throw new Error("Invalid mathematical expression");

        const opsArray = Array.from(operationsUsed);
        let operationType = opsArray.length > 1 ? "Mixed Operations" : opsArray[0];
        operationType = operationType ? operationType.charAt(0).toUpperCase() + operationType.slice(1) : "None";

        return {
            original: expr,
            operationType,
            steps,
            result: stack[0]
        };
    }
}