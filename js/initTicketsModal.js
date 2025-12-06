export default function initTicketsModal() {
  const prices = {
    "Permanent exhibition": { basic: 20, senior: 10 },
    "Temporary exhibition": { basic: 25, senior: 12.5 },
    "Combined Admission": { basic: 40, senior: 20 },
  };

  const buyButton = document.querySelector(".tickets__buy-button");
  const modal = document.querySelector(".tickets__modal");
  const modalContainer = document.querySelector(".tickets__modal-container");
  const closeButton = document.querySelector(
    ".tickets__modal-close .close-button"
  );
  const body = document.body;

  const ticketTypeSelect = document.querySelector(".ticket-type");
  const basicInputModal = document.getElementById(
    "entry-ticket__basic-quantity"
  );
  const seniorInputModal = document.getElementById(
    "entry-ticket__senior-quantity"
  );

  const selectedDateEl = document.querySelector(".selected-date");
  const selectedTimeEl = document.querySelector(".selected-time");
  const selectedTypeEl = document.querySelector(".selected-type");
  const modalTotalPrice = document.querySelector(".modal__order-total--price");
  const dateInput = document.querySelector(".ticket-date");
  const timeSelect = document.querySelector(".ticket-time");

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowISO = tomorrow.toISOString().split("T")[0];
  dateInput.min = tomorrowISO;
  dateInput.value = tomorrowISO;

  timeSelect.value = "09:00";

  function updateTicketInfo() {
    if (dateInput.value) {
      const date = new Date(dateInput.value);
      const options = { weekday: "long", month: "long", day: "numeric" };
      selectedDateEl.textContent = date.toLocaleDateString("en-US", options);
    }

    const selectedTime = timeSelect.value;
    if (selectedTime) {
      const [hours, minutes] = selectedTime.split(":");
      selectedTimeEl.textContent = `${hours} : ${minutes}`;
    }

    selectedTypeEl.textContent = ticketTypeSelect.value;

    const selectedTicket = ticketTypeSelect.value;
    document.querySelector(".entry-ticket__basic.price").textContent =
      prices[selectedTicket].basic;
    document.querySelector(".entry-ticket__senior.price").textContent =
      prices[selectedTicket].senior;

    const basicQty = parseInt(basicInputModal.value, 10) || 0;
    const seniorQty = parseInt(seniorInputModal.value, 10) || 0;

    const basicTickets = document.querySelector(
      ".modal__order-composition p:nth-child(1)"
    );
    const seniorTickets = document.querySelector(
      ".modal__order-composition p:nth-child(2)"
    );

    if (basicTickets && seniorTickets) {
      basicTickets.querySelector(".quantity").textContent = basicQty;
      basicTickets.querySelector(".price").textContent =
        prices[selectedTicket].basic;
      basicTickets.querySelector(".total-price").textContent = (
        basicQty * prices[selectedTicket].basic
      ).toFixed(2);

      seniorTickets.querySelector(".quantity").textContent = seniorQty;
      seniorTickets.querySelector(".price").textContent =
        prices[selectedTicket].senior;
      seniorTickets.querySelector(".total-price").textContent = (
        seniorQty * prices[selectedTicket].senior
      ).toFixed(2);
    }

    const total =
      basicQty * prices[selectedTicket].basic +
      seniorQty * prices[selectedTicket].senior;

    modalTotalPrice.textContent = total.toFixed(2);
  }

  buyButton.addEventListener("click", (e) => {
    e.stopPropagation();

    const selectedTicket = document.querySelector(
      'input[name="ticket"]:checked'
    ).value;
    const basicQty = document.getElementById("basic-quantity").value;
    const seniorQty = document.getElementById("senior-quantity").value;

    ticketTypeSelect.value = selectedTicket;
    basicInputModal.value = basicQty;
    seniorInputModal.value = seniorQty;

    updateTicketInfo();

    modal.classList.add("modal-open");
    setTimeout(() => modalContainer.classList.add("open"), 10);
    body.style.overflow = "hidden";
  });

  function closeModal() {
    modalContainer.classList.remove("open");
    setTimeout(() => {
      modal.classList.remove("modal-open");
      body.style.overflow = "auto";
    }, 300);
  }

  closeButton.addEventListener("click", () => closeModal());

  document.addEventListener("click", (e) => {
    if (
      !modalContainer.contains(e.target) &&
      modal.classList.contains("modal-open")
    ) {
      closeModal();
    }
  });

  function validateNameValue(name) {
    return /^[a-zA-Zа-яА-Я\s]{3,15}$/.test(name.trim());
  }

  function validateEmailValue(email) {
    const rx =
      /^(?!\.)(?!.*\.\.)[A-Za-z0-9_.-]{3,15}@[A-Za-z]{4,}(?:\.[A-Za-z]{2,})+$/;
    return rx.test(email);
  }

  function validatePhoneValue(phone) {
    if (!phone) return false;

    if (/[^0-9\s-]/.test(phone)) return false;

    if (/^[\s-]|[\s-]$/.test(phone)) return false;

    if (/[\s-]{2,}/.test(phone)) return false;

    const hasSpace = phone.indexOf(" ") !== -1;
    const hasDash = phone.indexOf("-") !== -1;
    if (hasSpace && hasDash) return false;

    const digits = phone.replace(/[^\d]/g, "");
    if (digits.length < 2 || digits.length > 10) return false;

    if (hasSpace || hasDash) {
      const sep = hasSpace ? " " : "-";
      const groups = phone.split(sep);
      for (const g of groups) {
        if (!/^\d+$/.test(g)) return false;
        if (!(g.length === 2 || g.length === 3)) return false;
      }
    } else {
      if (!/^\d{2,10}$/.test(phone)) return false;
    }

    return true;
  }

  function showError(input, message) {
    const errorElement = input.nextElementSibling;
    if (errorElement && errorElement.classList.contains("error-message")) {
      errorElement.textContent = message;
      input.classList.add("invalid");

      if (errorTimeouts.has(input)) {
        clearTimeout(errorTimeouts.get(input));
      }

      const t = setTimeout(() => {
        if (errorElement.textContent === message) {
          clearError(input);
        }
      }, 5000);

      errorTimeouts.set(input, t);
    }
  }

  function clearError(input) {
    const errorElement = input.nextElementSibling;
    if (errorElement && errorElement.classList.contains("error-message")) {
      errorElement.textContent = "";
      input.classList.remove("invalid");
    }
    if (errorTimeouts.has(input)) {
      clearTimeout(errorTimeouts.get(input));
      errorTimeouts.delete(input);
    }
  }

  const nameInput = document.querySelector(".ticket-name");
  const emailInput = document.querySelector(".ticket-email");
  const phoneInput = document.querySelector(".ticket-phone");

  const errorTimeouts = new Map();

  [nameInput, emailInput, phoneInput].forEach((input) => {
    if (!input) return;
    const next = input.nextElementSibling;
    if (!(next && next.classList && next.classList.contains("error-message"))) {
      const errorElement = document.createElement("span");
      errorElement.className = "error-message";
      input.parentNode.insertBefore(errorElement, input.nextSibling);
    }
  });

  nameInput.addEventListener("input", function () {
    const pos = this.selectionStart;
    let newValue = this.value.replace(/[^a-zA-Zа-яА-Я\s]/g, "");
    newValue = newValue.replace(/\s{2,}/g, " ");
    this.value = newValue;
    this.setSelectionRange(pos, pos);

    if (newValue.length > 0 && !/^[a-zA-Zа-яА-Я\s]*$/.test(newValue)) {
      showError(this, "Only letters and spaces allowed");
    } else {
      clearError(this);
    }
  });

  nameInput.addEventListener("blur", function () {
    const v = this.value.trim();
    if (!validateNameValue(v)) {
      showError(this, "Name must be 3-15 letters and spaces only");
    } else {
      clearError(this);
    }
  });

  emailInput.addEventListener("input", function (e) {
    const pos = this.selectionStart;
    const raw = this.value;

    let v = raw.replace(/\s+/g, "");
    v = v.replace(/[^A-Za-z0-9_.\-@]/g, "");

    const atCount = (v.match(/@/g) || []).length;
    if (atCount > 1) {
      const firstAt = v.indexOf("@");
      v = v.slice(0, firstAt + 1) + v.slice(firstAt + 1).replace(/@/g, "");
      showError(this, "Only one @ is allowed");
    } else {
      if (raw !== v) {
        showError(
          this,
          "Invalid characters removed (no spaces, only letters/digits/._-@)"
        );
      } else {
        clearError(this);
      }
    }

    this.value = v;
    this.setSelectionRange(
      Math.min(pos, this.value.length),
      Math.min(pos, this.value.length)
    );
  });

  emailInput.addEventListener("blur", function () {
    const v = this.value;
    if (!validateEmailValue(v)) {
      showError(this, "Invalid email format (username@example.com)");
    } else {
      clearError(this);
    }
  });

  let phoneTransientTimeout = null;

  phoneInput.addEventListener("input", function (e) {
    const pos = this.selectionStart;
    const raw = this.value;

    let v = raw.replace(/[^0-9\s-]/g, "");

    v = v.replace(/([ \-]){2,}/g, "$1");

    v = v.replace(/^[\s-]+/, "");

    let digits = v.replace(/[^\d]/g, "");

    if (digits.length > 10) {
      let allowed = 10;
      let rebuilt = "";

      for (const ch of v) {
        if (/\d/.test(ch)) {
          if (allowed > 0) {
            rebuilt += ch;
            allowed--;
          } else {
          }
        } else {
          rebuilt += ch;
        }
      }

      rebuilt = rebuilt.replace(/[\s-]{2,}/g, (m) => m[0]);
      v = rebuilt;
      digits = v.replace(/[^\d]/g, "");

      showError(this, "Phone number cannot exceed 10 digits");

      if (phoneTransientTimeout) clearTimeout(phoneTransientTimeout);
      phoneTransientTimeout = setTimeout(() => {
        if (validatePhoneValue(v)) clearError(this);
      }, 5000);
    }

    if (raw !== v) {
      showError(this, "Only digits, spaces and dashes allowed");
    }

    this.value = v;
    this.setSelectionRange(
      Math.min(pos, this.value.length),
      Math.min(pos, this.value.length)
    );

    if (v.length === 0) {
      clearError(this);
      return;
    }

    if (/^[\s-]/.test(v)) {
      showError(this, "Phone cannot start with a separator");
      return;
    }

    if (/[\s-]{2,}/.test(v)) {
      showError(this, "Consecutive separators are not allowed");
      return;
    }

    const hasSpace = v.indexOf(" ") !== -1;
    const hasDash = v.indexOf("-") !== -1;
    if (hasSpace && hasDash) {
      showError(this, "Use only one type of separator (spaces or dashes)");
      return;
    }

    const endsWithSep = /[\s-]$/.test(v);
    const groups = hasSpace ? v.split(" ") : hasDash ? v.split("-") : [v];

    if (hasSpace || hasDash) {
      for (let i = 0; i < groups.length; i++) {
        const g = groups[i];
        if (g.length === 0) {
          if (i !== groups.length - 1) {
            showError(this, "Groups cannot be empty");
            return;
          } else {
            continue;
          }
        }
        if (!/^\d+$/.test(g)) {
          showError(this, "Groups must contain only digits");
          return;
        }
        if (i < groups.length - 1 || !endsWithSep) {
          if (!(g.length === 2 || g.length === 3)) {
            showError(
              this,
              "Groups must be 2 or 3 digits when using separators"
            );
            return;
          }
        } else {
          if (g.length > 3) {
            showError(this, "Groups must be at most 3 digits");
            return;
          }
        }
      }
    } else {
      if (!/^\d{0,10}$/.test(v)) {
        showError(this, "Only digits allowed");
        return;
      }
    }

    const dcount = v.replace(/[^\d]/g, "").length;
    if (dcount > 0 && dcount < 2) {
      showError(this, "Phone must contain at least 2 digits");
      return;
    }
    if (dcount > 10) {
      showError(this, "Phone number cannot exceed 10 digits");
      return;
    }

    clearError(this);
  });

  phoneInput.addEventListener("blur", function () {
    const v = this.value.trim();
    const digits = v.replace(/[^\d]/g, "");

    if (digits.length < 2) {
      showError(this, "Phone must be at least 2 digits");
      return;
    }

    if (digits.length > 10) {
      showError(this, "Phone cannot exceed 10 digits");
      return;
    }

    if (/^[\s-]|[\s-]$/.test(v)) {
      showError(this, "Phone cannot start or end with a separator");
      return;
    }

    if (/[\s-]{2,}/.test(v)) {
      showError(this, "Consecutive separators are not allowed");
      return;
    }

    const hasSpace = v.indexOf(" ") !== -1;
    const hasDash = v.indexOf("-") !== -1;

    if (hasSpace && hasDash) {
      showError(this, "Use only one type of separator (spaces or dashes)");
      return;
    }

    if (!validatePhoneValue(v)) {
      showError(
        this,
        "Invalid phone format (digits 2-10, separators optional)"
      );
      return;
    }

    clearError(this);
  });

  dateInput.addEventListener("change", updateTicketInfo);
  timeSelect.addEventListener("change", updateTicketInfo);
  ticketTypeSelect.addEventListener("change", updateTicketInfo);

  function adjustTicketInputValue(input) {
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

  basicInputModal.addEventListener("change", function () {
    adjustTicketInputValue(this);
    updateTicketInfo();
  });

  seniorInputModal.addEventListener("change", function () {
    adjustTicketInputValue(this);
    updateTicketInfo();
  });

  document
    .querySelectorAll(".entry-ticket__quantity-container")
    .forEach((container) => {
      const input = container.querySelector(".entry-ticket__quantity-input");
      const minusBtn = container.querySelector(
        ".entry-ticket__quantity-btn--minus"
      );
      const plusBtn = container.querySelector(
        ".entry-ticket__quantity-btn--plus"
      );

      minusBtn.addEventListener("click", () => {
        let value = parseInt(input.value || "0", 10) - 1;
        if (isNaN(value) || value < 0) value = 0;
        if (value > 100) value = 100;
        input.value = value;
        updateTicketInfo();
      });

      plusBtn.addEventListener("click", () => {
        let value = parseInt(input.value || "0", 10) + 1;
        if (isNaN(value) || value < 0) value = 0;
        if (value > 100) value = 100;
        input.value = value;
        updateTicketInfo();
      });
    });

  updateTicketInfo();
}
