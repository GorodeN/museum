export default function initTicketsCalculator() {
  const prices = {
    "Permanent exhibition": { basic: 20, senior: 10 },
    "Temporary exhibition": { basic: 25, senior: 12.5 },
    "Combined Admission": { basic: 40, senior: 20 },
  };

  const ticketRadios = document.querySelectorAll('input[name="ticket"]');
  const basicInput = document.getElementById("basic-quantity");
  const seniorInput = document.getElementById("senior-quantity");
  const totalSpan = document.querySelector(".tickets__buy-total span");

  function adjustInputValue(input) {
    let value = parseInt(input.value, 10);

    if (isNaN(value) || value < 0) {
      input.value = 0;
      return 0;
    }

    if (value > 100) {
      input.value = 100;
      return 100;
    }

    input.value = value;
    return value;
  }

  function loadState() {
    const saved = localStorage.getItem("ticketsState");

    if (saved) {
      try {
        const state = JSON.parse(saved);

        ticketRadios.forEach((radio) => {
          if (radio.value === state.ticketType) radio.checked = true;
        });

        basicInput.value = state.basicQuantity ?? basicInput.value;
        seniorInput.value = state.seniorQuantity ?? seniorInput.value;
      } catch (e) {}
    }

    adjustInputValue(basicInput);
    adjustInputValue(seniorInput);
  }

  function saveState() {
    const state = {
      ticketType: document.querySelector('input[name="ticket"]:checked').value,
      basicQuantity: basicInput.value,
      seniorQuantity: seniorInput.value,
    };

    localStorage.setItem("ticketsState", JSON.stringify(state));
  }

  function calculateTotal() {
    const selectedValue = document.querySelector(
      'input[name="ticket"]:checked'
    ).value;

    const basicQty = adjustInputValue(basicInput);
    const seniorQty = adjustInputValue(seniorInput);

    const total =
      basicQty * prices[selectedValue].basic +
      seniorQty * prices[selectedValue].senior;

    totalSpan.textContent = total.toFixed(2);

    saveState();
  }

  loadState();
  calculateTotal();

  ticketRadios.forEach((radio) =>
    radio.addEventListener("change", calculateTotal)
  );

  basicInput.addEventListener("change", () => {
    adjustInputValue(basicInput);
    calculateTotal();
  });

  seniorInput.addEventListener("change", () => {
    adjustInputValue(seniorInput);
    calculateTotal();
  });

  document
    .querySelectorAll(".tickets__quantity-container")
    .forEach((container) => {
      const input = container.querySelector(".tickets__quantity-input");

      const minusBtn = container.querySelector(".tickets__quantity-btn--minus");

      const plusBtn = container.querySelector(".tickets__quantity-btn--plus");

      minusBtn.addEventListener("click", () => {
        let value = parseInt(input.value || "0", 10) - 1;

        if (isNaN(value) || value < 0) value = 0;
        if (value > 100) value = 100;

        input.value = value;

        calculateTotal();
      });

      plusBtn.addEventListener("click", () => {
        let value = parseInt(input.value || "0", 10) + 1;
        if (isNaN(value) || value < 0) value = 0;
        if (value > 100) value = 100;
        input.value = value;
        calculateTotal();
      });
    });
}
