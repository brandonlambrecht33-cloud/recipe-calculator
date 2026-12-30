// --- Convert fractions like "1/2", "3/4", "1 1/2" into numbers ---
function parseFraction(input) {
  if (!input) return NaN;

  input = input.trim();

  // Case 1: Mixed fraction (e.g., "1 1/2")
  if (input.includes(" ")) {
    const [whole, frac] = input.split(" ");
    const [num, den] = frac.split("/");
    return parseFloat(whole) + (parseFloat(num) / parseFloat(den));
  }

  // Case 2: Simple fraction (e.g., "3/4")
  if (input.includes("/")) {
    const [num, den] = input.split("/");
    return parseFloat(num) / parseFloat(den);
  }

  // Case 3: Regular number
  return parseFloat(input);
}


// --- Convert decimals back into fractions ---
function toFraction(decimal) {
  if (isNaN(decimal)) return "";

  // Round to avoid floating-point weirdness
  decimal = Math.round(decimal * 1000) / 1000;

  const whole = Math.floor(decimal);
  const frac = decimal - whole;

  if (frac === 0) return `${whole}`;

  const denominator = 16; // good cooking precision
  const numerator = Math.round(frac * denominator);

  // Reduce fraction
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(numerator, denominator);

  const finalNum = numerator / divisor;
  const finalDen = denominator / divisor;

  if (whole === 0) {
    return `${finalNum}/${finalDen}`;
  }

  return `${whole} ${finalNum}/${finalDen}`;
}


// --- Elements ---
const calculateBtn = document.getElementById("calculate");
const resultsBox = document.getElementById("results");


// --- Main Calculation ---
calculateBtn.addEventListener("click", () => {
  const scaleValue = parseFloat(document.getElementById("scale-value").value);
  const scaleType = document.getElementById("scale-type").value;

  const ingredientRows = document.querySelectorAll(".ingredient-row");

  let resultsHTML = "";

  ingredientRows.forEach(row => {
    const amount = parseFraction(row.querySelector(".amount").value);
    const unit = row.querySelector(".unit").value;
    const name = row.querySelector(".name").value;

    if (!isNaN(amount)) {
      let newAmount = amount;

      if (scaleType === "multiply") {
        newAmount = amount * scaleValue;
      } else if (scaleType === "divide") {
        newAmount = amount / scaleValue;
      }

      resultsHTML += `${toFraction(newAmount)} ${unit} ${name}<br>`;
    }
  });

  resultsBox.innerHTML = resultsHTML;
});