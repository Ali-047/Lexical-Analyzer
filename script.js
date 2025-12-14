document.getElementById("analyzeBtn").addEventListener("click", analyze);

function analyze() {
  const input = document.getElementById("codeInput").value;
  const tokens = [];
  const errors = [];

  const keywords = ["if", "for", "while"];
  const symbolTable = {
    keywords: [...keywords],
    ids: [],
  };

  const lines = input.split("\n");

  for (let lineNumber = 0; lineNumber < lines.length; lineNumber++) {
    const line = lines[lineNumber];
    let i = 0;

    while (i < line.length) {
      const ch = line[i];

      if (isWhitespace(ch)) {
        i++;
        continue;
      }

      if (ch === "/" && line[i + 1] === "/") {
        tokens.push(`comment(line ${lineNumber + 1}): ${line.slice(i)}`);
        break;
      }

      if (isRelopStart(ch)) {
        const op = readRelop(line, i);
        tokens.push(`relop(${op.value})`);
        i += op.length;
        continue;
      }

      if (isDigit(ch)) {
        const num = readNumber(line, i);
        tokens.push(`num(${num.value})`);
        i += num.length;
        continue;
      }

      if (isLetter(ch) || ch === "_") {
        const id = readIdentifier(line, i);
        if (keywords.includes(id.value)) {
          tokens.push(`keyword(${id.value})`);
        } else {
          tokens.push(`id(${id.value})`);
          if (!symbolTable.ids.includes(id.value))
            symbolTable.ids.push(id.value);
        }
        i += id.length;
        continue;
      }

      if (isOperator(ch)) {
        tokens.push(`op(${ch})`);
        i++;
        continue;
      }

      errors.push(
          `Lexical error (line ${lineNumber + 1}): unexpected character '${ch}'`
      );
      i++;
    }
  }

  const out = tokens.join("\n");

  let symbols = "Keywords:\n" + symbolTable.keywords.join("\n");
  if (symbolTable.ids.length > 0)
    symbols += "\n\nIdentifiers:\n" + symbolTable.ids.join("\n");

  let resultText = out;
  if (errors.length > 0) resultText += "\n\n Errors:\n" + errors.join("\n");

  document.getElementById("output").textContent = resultText;
  document.getElementById("symbolTable").textContent = symbols;
}

//functions
function isWhitespace(ch) {
  return ch === " " || ch === "\t" || ch === "\r";
}

function isDigit(ch) {
  return ch >= "0" && ch <= "9";
}

function isLetter(ch) {
  return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z");
}

function isOperator(ch) {
  return ["+", "-", "*", "/", "=", ":"].includes(ch);
}

function isRelopStart(ch) {
  return ["<", ">", "=", "!"].includes(ch);
}

function readRelop(line, start) {
  let op = line[start];
  const next = line[start + 1];
  if (
      (op === "<" || op === ">" || op === "=" || op === "!") &&
      next === "="
  ) {
    op += "=";
  }
  return { value: op, length: op.length };
}

function readNumber(line, start) {
  let i = start;
  let hasDot = false;
  while (i < line.length) {
    const ch = line[i];
    if (isDigit(ch)) {
      i++;
    } else if (ch === "." && !hasDot) {
      hasDot = true;
      i++;
    } else {
      break;
    }
  }
  return { value: line.slice(start, i), length: i - start };
}

function readIdentifier(line, start) {
  let i = start;
  while (i < line.length) {
    const ch = line[i];
    if (isLetter(ch) || isDigit(ch) || ch === "_") {
      i++;
    } else {
      break;
    }
  }
  return { value: line.slice(start, i), length: i - start };
}
