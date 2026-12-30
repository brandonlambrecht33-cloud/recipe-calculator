// --- Ingredient Container ---
const ingredientsContainer = document.getElementById("ingredients");
const addIngredientBtn = document.getElementById("add-ingredient");

// --- Instructions ---
const instructionsBox = document.getElementById("recipe-instructions");
const printBtn = document.getElementById("print-recipe");
const printArea = document.getElementById("print-area");

// --- Load Saved Data on Startup ---
window.addEventListener("DOMContentLoaded", () => {
  const saved = JSON.parse(localStorage.getItem("ingredients")) || [];
  saved.forEach(addIngredientRow);

  const savedInstructions = localStorage.getItem("recipeInstructions") || "";
  instructionsBox.value = savedInstructions;
});

// --- Save Ingredients ---
function saveIngredients() {
  const rows = [...document.querySelectorAll(".ingredient-row")].map(row => ({
    amount: row.querySelector(".amount").value,
    unit: row.querySelector(".unit").value,
    name: row.querySelector(".name").value,
    category: row.querySelector(".category").value
  }));

  localStorage.setItem("ingredients", JSON.stringify(rows));
}

// --- Save Instructions ---
instructionsBox.addEventListener("input", () => {
  localStorage.setItem("recipeInstructions", instructionsBox.value);
});

// --- Fraction Utilities ---
function gcd(a, b) {
  return b ? gcd(b, a % b) : a;
}

function decimalToFraction(decimal) {
  const tolerance = 1.0E-6;
  let numerator = 1;
  let denominator = 1;

  while (Math.abs(numerator / denominator - decimal) > tolerance) {
    if (numerator / denominator < decimal) numerator++;
    else denominator++;
  }

  const divisor = gcd(numerator, denominator);
  return `${numerator / divisor}/${denominator / divisor}`;
}

function normalizeFraction(input) {
  input = input.trim();

  if (/^\d+\s+\d+\/\d+$/.test(input)) {
    const [whole, frac] = input.split(" ");
    const [num, den] = frac.split("/").map(Number);
    const divisor = gcd(num, den);
    return `${whole} ${num / divisor}/${den / divisor}`;
  }

  if (/^\d+\/\d+$/.test(input)) {
    let [num, den] = input.split("/").map(Number);
    const divisor = gcd(num, den);
    return `${num / divisor}/${den / divisor}`;
  }

  if (!isNaN(parseFloat(input)) && input.includes(".")) {
    const decimal = parseFloat(input);
    return decimalToFraction(decimal);
  }

  return input;
}

// --- Category Colors ---
const categoryColors = {
  Dry: "#f7e9b4",
  Wet: "#cfe8ff",
  Spices: "#ffd1c4",
  Other: "#e2e2e2"
};

function applyCategoryColor(row, category) {
  row.style.backgroundColor = categoryColors[category] || categoryColors.Other;
}

// --- Create Ingredient Row ---
function addIngredientRow(data = {}) {
  const row = document.createElement("div");
  row.classList.add("ingredient-row");
  row.setAttribute("draggable", "true");

  const categoryValue = data.category || "Other";

  row.innerHTML = `
    <input type="text" class="amount" placeholder="e.g. 1/2 or 1 1/2" value="${data.amount || ""}">
    <input type="text" class="unit" placeholder="cup" list="unit-suggestions" value="${data.unit || ""}">
    <input type="text" class="name" placeholder="flour" value="${data.name || ""}">

    <select class="category">
      <option value="Dry">Dry</option>
      <option value="Wet">Wet</option>
      <option value="Spices">Spices</option>
      <option value="Other">Other</option>
    </select>

    <button class="delete-ingredient">❌</button>
  `;

  row.querySelector(".category").value = categoryValue;
  applyCategoryColor(row, categoryValue);

  // Delete ingredient
  row.querySelector(".delete-ingredient").addEventListener("click", () => {
    row.remove();
    saveIngredients();
  });

  // Fraction formatting
  const amountInput = row.querySelector(".amount");
  amountInput.addEventListener("blur", () => {
    amountInput.value = normalizeFraction(amountInput.value);
    saveIngredients();
  });

  // Save on input change
  row.querySelectorAll("input, select").forEach(input => {
    input.addEventListener("input", () => {
      if (input.classList.contains("category")) {
        applyCategoryColor(row, input.value);
      }
      saveIngredients();
    });
  });

  // Drag events
  row.addEventListener("dragstart", () => {
    row.classList.add("dragging");
  });

  row.addEventListener("dragend", () => {
    row.classList.remove("dragging");
    saveIngredients();
  });

  ingredientsContainer.appendChild(row);
}

// --- Add Ingredient Button ---
addIngredientBtn.addEventListener("click", () => {
  addIngredientRow();
  saveIngredients();
});

// --- Drag & Drop Sorting ---
ingredientsContainer.addEventListener("dragover", e => {
  e.preventDefault();
  const dragging = document.querySelector(".dragging");
  const siblings = [...ingredientsContainer.querySelectorAll(".ingredient-row:not(.dragging)")];

  let nextSibling = siblings.find(sibling => {
    return e.clientY <= sibling.offsetTop + sibling.offsetHeight / 2;
  });

  ingredientsContainer.insertBefore(dragging, nextSibling);
});

// --- Unit Suggestions ---
const unitSuggestions = document.createElement("datalist");
unitSuggestions.id = "unit-suggestions";
unitSuggestions.innerHTML = `
  <option value="cup">
  <option value="tbsp">
  <option value="tsp">
  <option value="g">
  <option value="kg">
  <option value="ml">
  <option value="l">
  <option value="oz">
`;
document.body.appendChild(unitSuggestions);

// --- PRINT RECIPE ---
printBtn.addEventListener("click", () => {
  const ingredients = [...document.querySelectorAll(".ingredient-row")].map(row => {
    const amount = row.querySelector(".amount").value;
    const unit = row.querySelector(".unit").value;
    const name = row.querySelector(".name").value;
    return `${amount} ${unit} ${name}`;
  });

  printArea.innerHTML = `
    <h1>Recipe</h1>

    <h2>Ingredients</h2>
    <ul>
      ${ingredients.map(i => `<li>${i}</li>`).join("")}
    </ul>

    <h2>Instructions</h2>
    <p>${instructionsBox.value.replace(/\n/g, "<br>")}</p>
  `;

  window.print();
});