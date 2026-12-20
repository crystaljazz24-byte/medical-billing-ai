
"use strict";

// ==========================================
// ASSURE MED — PAYMENT POSTING
// ==========================================

const CLAIMS_KEY = "assureMedClaims";
const PAYMENTS_KEY = "assureMedPayments";

let savedClaims = [];
let savedPayments = [];
let editingPaymentId = null;

const getElement = (id) => document.getElementById(id);

const formatMoney = (amount) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(amount);

function readLocalStorage(key, fallback) {
    try {
        const value = localStorage.getItem(key);

        if (value === null) {
            return fallback;
        }

        const parsed = JSON.parse(value);

        return parsed;
    } catch (error) {
        console.error(`Unable to read ${key}:`, error);
        throw new Error(`Unable to read saved ${key} data.`);
    }
}

function savePayments() {
    try {
        localStorage.setItem(
            PAYMENTS_KEY,
            JSON.stringify(savedPayments)
        );

        return true;
    } catch (error) {
        console.error("Unable to save payments:", error);
        showMessage(
            "Payments could not be saved. Check browser storage and try again.",
            true
        );

        return false;
    }
}

function showMessage(message, isError = false) {
    const box = getElement("payment-message");

    box.textContent = message;
    box.hidden = false;
    box.style.background = isError ? "#fef2f2" : "#ecfdf5";
    box.style.color = isError ? "#991b1b" : "#065f46";
}

function getClaimLabel(claim) {
    const patient = claim.patientName || "Unnamed demo patient";
    const date = claim.serviceDate || "No service date";
    const code = claim.cpt || "No CPT";

    return `${patient} — ${date} — CPT ${code}`;
}

function loadClaims() {
    const selector = getElement("payment-claim");
    selector.replaceChildren();

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Select a claim";
    selector.appendChild(placeholder);

    savedClaims.forEach((claim) => {
        const option = document.createElement("option");
        option.value = String(claim.id);
        option.textContent = getClaimLabel(claim);
        selector.appendChild(option);
    });

    getElement("payment-claim-count").textContent =
        savedClaims.length;

    if (savedClaims.length === 0) {
        placeholder.textContent = "No saved claims found";
    }
}


function cancelPaymentEdit() {
    if (editingPaymentId === null) {
        return;
    }

    editingPaymentId = null;

    const form = getElement("payment-form");
    form.reset();

    // Restore today's local date.
    const now = new Date();
    const localDate = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);

    getElement("payment-date").value = localDate;

    // Restore the normal submit button label.
    const submitButton = form.querySelector(
        'button[type="submit"]'
    );
    submitButton.textContent = "Save Payment";

    // Remove the Cancel Edit button.
    const cancelButton = getElement("cancel-payment-edit");
    if (cancelButton) {
        cancelButton.remove();
    }

    showMessage(
        "Edit cancelled. The existing payment was not changed."
    );
}

function renderPayments() {
    const history = getElement("payment-history");
    history.replaceChildren();

    const total = savedPayments.reduce((sum, payment) => {
        const amount = Number(payment.amount);

        return sum + (
            Number.isFinite(amount) && amount > 0 ? amount : 0
        );
    }, 0);

    getElement("payment-total").textContent = formatMoney(total);
    getElement("payment-count").textContent = savedPayments.length;

    if (savedPayments.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = "No payment entries have been recorded.";

        row.appendChild(cell);
        history.appendChild(row);

        return;
    }

    [...savedPayments]
        .sort((a, b) =>
            String(b.paymentDate).localeCompare(String(a.paymentDate))
        )
        .forEach((payment) => {
            const claim = savedClaims.find(
                (item) => String(item.id) === String(payment.claimId)
            );

            const values = [
                payment.paymentDate || "—",
                payment.claimId || "—",
                claim?.patientName || "Claim not found",
                payment.method || "—",
                payment.reference || "—",
                formatMoney(Number(payment.amount) || 0)
            ];

            const row = document.createElement("tr");

            values.forEach((value) => {
                const cell = document.createElement("td");
                cell.textContent = String(value);
                row.appendChild(cell);
            });

            // Actions cell
            const actionsCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.textContent = "Edit";
            editButton.style.marginRight = "8px";

            editButton.addEventListener("click", () => {
                editPayment(payment.id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                deletePayment(payment.id);
            });

            actionsCell.append(editButton, deleteButton);
            row.appendChild(actionsCell);
            history.appendChild(row);
        });
}
          
function handlePaymentSubmit(event) {
    event.preventDefault();

    const claimId = getElement("payment-claim").value;
    const paymentDate = getElement("payment-date").value;
    const amount = Number(getElement("payment-amount").value);
    const method = getElement("payment-method").value;
    const reference = getElement("payment-reference").value.trim();
    const notes = getElement("payment-notes").value.trim();

    const claimExists = savedClaims.some(
        (claim) => String(claim.id) === String(claimId)
    );

    if (!claimId || !claimExists) {
        showMessage("Please select a valid saved claim.", true);
        return;
    }

    if (!paymentDate) {
        showMessage("Please enter the payment date.", true);
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        showMessage("Enter a valid payment amount greater than zero.", true);
        return;
    }

    if (!method) {
        showMessage("Please select a payment method.", true);
        return;
    }

    const normalizedAmount = Math.round(amount * 100) / 100;

    if (editingPaymentId !== null) {
        const index = savedPayments.findIndex(
            (item) => String(item.id) === String(editingPaymentId)
        );

        if (index === -1) {
            showMessage(
                "The payment being edited could not be found. Please refresh and try again.",
                true
            );
            editingPaymentId = null;
            return;
        }

        const originalPayment = savedPayments[index];

        const updatedPayment = {
            ...originalPayment,
            claimId,
            paymentDate,
            amount: normalizedAmount,
            method,
            reference,
            notes,
            updatedAt: new Date().toISOString()
        };

        savedPayments[index] = updatedPayment;

        if (!savePayments()) {
            savedPayments[index] = originalPayment;
            return;
        }

       
        editingPaymentId = null;

        const cancelButton = getElement("cancel-payment-edit");
        if (cancelButton) {
            cancelButton.remove();
        }

        getElement("payment-form").reset();
        getElement("payment-form").querySelector(
            'button[type="submit"]'
        ).textContent = "Save Payment";

        renderPayments();

        showMessage(
            `Payment updated successfully to ${formatMoney(normalizedAmount)}.`
        );

        return;
    }

    const payment = {
        id: `PAY-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        claimId,
        paymentDate,
        amount: normalizedAmount,
        method,
        reference,
        notes,
        createdAt: new Date().toISOString()
    };

    savedPayments.push(payment);

    if (!savePayments()) {
        savedPayments.pop();
        return;
    }

    renderPayments();
    getElement("payment-form").reset();

    showMessage(
        `Payment of ${formatMoney(payment.amount)} recorded successfully.`
    );
}



function editPayment(paymentId) {
    const payment = savedPayments.find(
        (item) => String(item.id) === String(paymentId)
    );

    if (!payment) {
        showMessage("Payment record could not be found.", true);
        return;
    }

    const confirmed = window.confirm(
        `Edit the payment currently recorded as ${formatMoney(
            Number(payment.amount) || 0
        )}?`
    );

    if (!confirmed) {
        return;
    }

    getElement("payment-claim").value = String(payment.claimId);
    getElement("payment-date").value = payment.paymentDate || "";
    getElement("payment-amount").value = payment.amount;
    getElement("payment-method").value = payment.method || "";
    getElement("payment-reference").value = payment.reference || "";
    getElement("payment-notes").value = payment.notes || "";

    editingPaymentId = payment.id;

    const submitButton = getElement("payment-form").querySelector(
        'button[type="submit"]'
    );

    submitButton.textContent = "Save Payment Changes";

    let cancelButton = getElement("cancel-payment-edit");

    if (!cancelButton) {
        cancelButton = document.createElement("button");
        cancelButton.id = "cancel-payment-edit";
        cancelButton.type = "button";
        cancelButton.textContent = "Cancel Edit";
        cancelButton.style.marginTop = "8px";
        cancelButton.style.marginLeft = "8px";
        cancelButton.style.padding = "10px 16px";
        cancelButton.style.cursor = "pointer";

        cancelButton.addEventListener("click", cancelPaymentEdit);

        submitButton.insertAdjacentElement("afterend", cancelButton);
    }

    showMessage(
        "Editing an existing payment. Update the fields and save your changes."
    );

    getElement("payment-form").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


function deletePayment(paymentId) {
    const confirmed = confirm(
        "Are you sure you want to delete this payment?"
    );

    if (!confirmed) {
        return;
    }

    savedPayments = savedPayments.filter(
        payment => payment.id !== paymentId
    );

    savePayments();
    renderPayments();

    showMessage("Payment deleted successfully.");
}
            
function initializePaymentPosting() {
    try {
        const claimsData = readLocalStorage(CLAIMS_KEY, []);
        const paymentsData = readLocalStorage(PAYMENTS_KEY, []);

        if (!Array.isArray(claimsData)) {
            throw new Error("Saved claims data is not a list.");
        }

        if (!Array.isArray(paymentsData)) {
            throw new Error("Saved payment data is not a list.");
        }

        savedClaims = claimsData;
        savedPayments = paymentsData;

        loadClaims();
        renderPayments();

        getElement("payment-form").addEventListener(
            "submit",
            handlePaymentSubmit
        );

        // Default to today's local date.
        const now = new Date();
        const localDate = new Date(
            now.getTime() - now.getTimezoneOffset() * 60000
        ).toISOString().slice(0, 10);

        getElement("payment-date").value = localDate;
    } catch (error) {
        console.error("Payment Posting initialization failed:", error);

        showMessage(
            "Payment Posting could not load its saved data. Check the browser console.",
            true
        );
    }
}

document.addEventListener(
    "DOMContentLoaded",
    initializePaymentPosting
);
