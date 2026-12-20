
"use strict";

const AR_CLAIMS_KEY = "assureMedClaims";
const AR_PAYMENTS_KEY = "assureMedPayments";

let arClaims = [];
let arPayments = [];

function arMoney(value) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(value);
}

function arReadStorage(key) {
    const raw = localStorage.getItem(key);

    if (raw === null) {
        return [];
    }

    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
        throw new Error(`Saved data for ${key} is not a list.`);
    }

    return parsed;
}

function arText(value) {
    return String(value ?? "");
}

function arEscape(value) {
    return arText(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function arGetDate(value) {
    if (!value) return null;

    const date = new Date(`${value}T00:00:00`);

    return Number.isNaN(date.getTime()) ? null : date;
}

function arAgeInDays(serviceDate) {
    const start = arGetDate(serviceDate);

    if (!start) return null;

    const now = new Date();
    now.setHours(0, 0, 0, 0);

    return Math.max(
        0,
        Math.floor((now.getTime() - start.getTime()) / 86400000)
    );
}

function arAgingBucket(days) {
    if (days === null) return "Unknown";
    if (days <= 30) return "0-30";
    if (days <= 60) return "31-60";
    if (days <= 90) return "61-90";

    return "90+";
}

function arCalculateRows() {
    return arClaims.map(claim => {
        const charge = Number(claim.charge) || 0;

        const payments = arPayments
            .filter(payment =>
                String(payment.claimId) === String(claim.id)
            )
            .reduce((total, payment) => {
                return total + (Number(payment.amount) || 0);
            }, 0);

        const balance = Math.round((charge - payments) * 100) / 100;
        const age = arAgeInDays(claim.serviceDate);

        return {
            claim,
            charge,
            payments,
            balance,
            age,
            bucket: arAgingBucket(age)
        };
    });
}

function arDisplayName(claim) {
    return claim.patientName ||
        claim.patientId ||
        "Unspecified patient";
}

function arUpdateSummary(rows) {
    const positiveRows = rows.filter(row => row.balance > 0);
    const credits = rows.filter(row => row.balance < 0);

    const outstanding = positiveRows.reduce(
        (total, row) => total + row.balance,
        0
    );

    const over30 = positiveRows
        .filter(row => row.age !== null && row.age > 30)
        .reduce((total, row) => total + row.balance, 0);

    const creditTotal = credits.reduce(
        (total, row) => total + Math.abs(row.balance),
        0
    );

    document.getElementById("ar-total").textContent =
        arMoney(outstanding);

    document.getElementById("ar-open-count").textContent =
        positiveRows.length;

    document.getElementById("ar-over-30").textContent =
        arMoney(over30);

    document.getElementById("ar-credit-total").textContent =
        arMoney(creditTotal);
}

function arRender() {
    const rows = arCalculateRows();

    arUpdateSummary(rows);

    const search = document.getElementById("ar-search")
        .value.trim().toLowerCase();

    const aging = document.getElementById("ar-aging-filter").value;

    const filteredRows = rows.filter(row => {
        const claim = row.claim;

        const searchable = [
            claim.id,
            claim.encounterId,
            arDisplayName(claim),
            claim.payer,
            claim.status
        ].map(arText).join(" ").toLowerCase();

        const matchesSearch = searchable.includes(search);

        const matchesAging = aging === "all"
            ? true
            : aging === "credit"
                ? row.balance < 0
                : row.bucket === aging;

        return matchesSearch && matchesAging;
    });

    const tbody = document.getElementById("ar-table-body");

    tbody.replaceChildren();

    filteredRows.forEach(row => {
        const claim = row.claim;
        const tr = document.createElement("tr");

        let status = claim.status || "Unspecified";

        if (row.balance < 0) {
            status = "Credit review";
        } else if (row.balance === 0) {
            status = "Paid in full (demo)";
        } else if (row.age !== null && row.age > 30) {
            status = "Follow-up review";
        }

        const values = [
            claim.id || claim.encounterId || "—",
            arDisplayName(claim),
            claim.payer || "Unspecified",
            claim.serviceDate || "—",
            arMoney(row.charge),
            arMoney(row.payments),
            arMoney(row.balance),
            row.age === null ? "Unknown" : `${row.age} days`,
            status
        ];

        values.forEach(value => {
            const td = document.createElement("td");
            td.textContent = arText(value);
            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });

    document.getElementById("ar-empty").hidden =
        filteredRows.length > 0;
}

function arExportCSV() {
    const rows = arCalculateRows();

    const headers = [
        "Claim ID",
        "Patient",
        "Payer",
        "Service Date",
        "Charge",
        "Posted Payments",
        "Estimated Balance",
        "Age in Days",
        "Aging Bucket",
        "Claim Status"
    ];

    const csvCell = value =>
        `"${arText(value).replace(/"/g, '""')}"`;

    const lines = [
        headers.map(csvCell).join(","),
        ...rows.map(row => [
            row.claim.id || row.claim.encounterId || "",
            arDisplayName(row.claim),
            row.claim.payer || "",
            row.claim.serviceDate || "",
            row.charge.toFixed(2),
            row.payments.toFixed(2),
            row.balance.toFixed(2),
            row.age === null ? "" : row.age,
            row.bucket,
            row.claim.status || ""
        ].map(csvCell).join(","))
    ];

    const blob = new Blob(
        ["\uFEFF" + lines.join("\r\n")],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "assure-med-ar-demo.csv";
    link.click();

    URL.revokeObjectURL(url);
}

function arLoadData() {
    const error = document.getElementById("ar-error");

    try {
        arClaims = arReadStorage(AR_CLAIMS_KEY);
        arPayments = arReadStorage(AR_PAYMENTS_KEY);

        error.hidden = true;
        error.textContent = "";

        arRender();
    } catch (exception) {
        console.error("AR loading failed:", exception);

        error.hidden = false;
        error.textContent =
            "AR data could not be loaded. Check the browser console and saved demo data.";

        document.getElementById("ar-table-body").replaceChildren();
    }
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("ar-search")
        .addEventListener("input", arRender);

    document.getElementById("ar-aging-filter")
        .addEventListener("change", arRender);

    document.getElementById("ar-refresh")
        .addEventListener("click", arLoadData);

    document.getElementById("ar-export")
        .addEventListener("click", arExportCSV);

    arLoadData();
});

/* ==========================================
   AR FOLLOW-UP WORK QUEUE
========================================== */

const AR_FOLLOWUPS_KEY = "assureMedARFollowUps";
let arFollowUps = [];
let arEditingFollowUpId = null;


function arLoadFollowUps() {
    try {
        const stored = localStorage.getItem(AR_FOLLOWUPS_KEY);
        const parsed = stored === null ? [] : JSON.parse(stored);

        if (!Array.isArray(parsed)) {
            throw new Error("Follow-up data must be a list.");
        }

        arFollowUps = parsed;
        arPopulateFollowUpClaims();
        arRenderFollowUps();
    } catch (error) {
        console.error("Unable to load AR follow-ups:", error);

        document.getElementById("followup-message").textContent =
            "Follow-ups could not be loaded. Check the browser console.";
    }
}

function arSaveFollowUps() {
    try {
        localStorage.setItem(
            AR_FOLLOWUPS_KEY,
            JSON.stringify(arFollowUps)
        );
        return true;
    } catch (error) {
        console.error("Unable to save AR follow-ups:", error);

        document.getElementById("followup-message").textContent =
            "Follow-up could not be saved. Browser storage may be unavailable.";

        return false;
    }
}

function arPopulateFollowUpClaims() {
    const select = document.getElementById("followup-claim");
    const previousValue = select.value;

    select.replaceChildren();

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Select a claim";
    select.appendChild(placeholder);

    arClaims.forEach(claim => {
        const option = document.createElement("option");
        option.value = String(claim.id);
        option.textContent =
            `${claim.id} — ${claim.patientName || "Unspecified patient"}`;
        select.appendChild(option);
    });

    if ([...select.options].some(option => option.value === previousValue)) {
        select.value = previousValue;
    }
}


function arRenderFollowUps() {
    const tbody = document.getElementById("ar-followup-body");
    const empty = document.getElementById("ar-followup-empty");

    tbody.replaceChildren();

    const sorted = [...arFollowUps].sort((a, b) => {
        if (a.status === "Resolved" && b.status !== "Resolved") return 1;
        if (b.status === "Resolved" && a.status !== "Resolved") return -1;

        return (a.nextDate || "9999-12-31")
            .localeCompare(b.nextDate || "9999-12-31");
    });

    sorted.forEach(item => {
        const claim = arClaims.find(
            record => String(record.id) === String(item.claimId)
        );

        const row = document.createElement("tr");

        const values = [
            item.claimId,
            claim?.patientName || "Unspecified patient",
            claim?.payer || "Unspecified",
            item.nextDate || "—",
            item.status || "Pending",
            item.lastContactDate || "—",
            [
                item.reference ? `Ref: ${item.reference}` : "",
                item.notes || ""
            ].filter(Boolean).join(" — ") || "—"
        ];

        values.forEach((value, index) => {
            const cell = document.createElement("td");
            cell.textContent = String(value ?? "");

            if (
                index === 3 &&
                item.status !== "Resolved" &&
                item.nextDate &&
                item.nextDate < new Date(
                    Date.now() - new Date().getTimezoneOffset() * 60000
                ).toISOString().slice(0, 10)
            ) {
                cell.textContent += " (Overdue)";
            }

            row.appendChild(cell);
        });

        const actions = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => {
            arEditFollowUp(item.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => {
            arDeleteFollowUp(item.id);
        });

        actions.append(editButton, deleteButton);
        row.appendChild(actions);
        tbody.appendChild(row);
    });

    empty.hidden = sorted.length > 0;
}


function arResetFollowUpForm() {
    const form = document.getElementById("ar-followup-form");

    form.reset();

    arEditingFollowUpId = null;

    document.getElementById("followup-message").textContent = "";

    const cancelButton = document.getElementById("followup-cancel-edit");
    if (cancelButton) {
        cancelButton.hidden = true;
    }
}

function arEditFollowUp(id) {
    const item = arFollowUps.find(
        followUp => String(followUp.id) === String(id)
    );

    if (!item) {
        return;
    }

    arEditingFollowUpId = item.id;

    document.getElementById("followup-claim").value =
        String(item.claimId);

    document.getElementById("followup-date").value =
        item.nextDate || "";

    document.getElementById("followup-status").value =
        item.status || "Pending";

    document.getElementById("followup-contact-date").value =
        item.lastContactDate || "";

    document.getElementById("followup-reference").value =
        item.reference || "";

    document.getElementById("followup-notes").value =
        item.notes || "";

    document.getElementById("followup-message").textContent =
        "Editing follow-up record.";

    const cancelButton = document.getElementById("followup-cancel-edit");
    if (cancelButton) {
        cancelButton.hidden = false;
    }
}

function arDeleteFollowUp(id) {
    const item = arFollowUps.find(
        followUp => String(followUp.id) === String(id)
    );

    if (!item) {
        return;
    }

    if (!confirm("Delete this follow-up record?")) {
        return;
    }

    const previousFollowUps = [...arFollowUps];

    arFollowUps = arFollowUps.filter(
        followUp => String(followUp.id) !== String(id)
    );

    if (!arSaveFollowUps()) {
        arFollowUps = previousFollowUps;
        arRenderFollowUps();
        return;
    }

    arRenderFollowUps();
    arResetFollowUpForm();

    document.getElementById("followup-message").textContent =
        "Follow-up deleted successfully.";
}

function arHandleFollowUpSubmit(event) {
    event.preventDefault();

    const claimId = document.getElementById("followup-claim").value;
    const nextDate = document.getElementById("followup-date").value;
    const status = document.getElementById("followup-status").value;
    const lastContactDate =
        document.getElementById("followup-contact-date").value;

    const reference =
        document.getElementById("followup-reference").value.trim();

    const notes =
        document.getElementById("followup-notes").value.trim();

    if (!claimId || !nextDate || !status) {
        document.getElementById("followup-message").textContent =
            "Please select a claim, next follow-up date, and status.";
        return;
    }

    const previousFollowUps = [...arFollowUps];

    const record = {
        id: arEditingFollowUpId ?? (
            window.crypto?.randomUUID?.() ||
            `${Date.now()}-${Math.random().toString(16).slice(2)}`
        ),
        claimId,
        nextDate,
        status,
        lastContactDate,
        reference,
        notes,
        updatedAt: new Date().toISOString()
    };

    if (arEditingFollowUpId !== null) {
        arFollowUps = arFollowUps.map(item =>
            String(item.id) === String(arEditingFollowUpId)
                ? { ...item, ...record }
                : item
        );
    } else {
        arFollowUps.push({
            ...record,
            createdAt: new Date().toISOString()
        });
    }

    if (!arSaveFollowUps()) {
        arFollowUps = previousFollowUps;
        arRenderFollowUps();
        return;
    }

    arRenderFollowUps();
    arResetFollowUpForm();

    document.getElementById("followup-message").textContent =
        "Follow-up saved successfully.";
}


function arResetFollowUpForm() {
    const form = document.getElementById("ar-followup-form");

    form.reset();

    arEditingFollowUpId = null;

    document.getElementById("followup-message").textContent = "";

    const cancelButton = document.getElementById("followup-cancel-edit");
    if (cancelButton) {
        cancelButton.hidden = true;
    }
}

function arEditFollowUp(id) {
    const item = arFollowUps.find(
        followUp => String(followUp.id) === String(id)
    );

    if (!item) {
        return;
    }

    arEditingFollowUpId = item.id;

    document.getElementById("followup-claim").value =
        String(item.claimId);

    document.getElementById("followup-date").value =
        item.nextDate || "";

    document.getElementById("followup-status").value =
        item.status || "Pending";

    document.getElementById("followup-contact-date").value =
        item.lastContactDate || "";

    document.getElementById("followup-reference").value =
        item.reference || "";

    document.getElementById("followup-notes").value =
        item.notes || "";

    document.getElementById("followup-message").textContent =
        "Editing follow-up record.";

    const cancelButton = document.getElementById("followup-cancel-edit");
    if (cancelButton) {
        cancelButton.hidden = false;
    }
}

function arDeleteFollowUp(id) {
    const item = arFollowUps.find(
        followUp => String(followUp.id) === String(id)
    );

    if (!item) {
        return;
    }

    if (!confirm("Delete this follow-up record?")) {
        return;
    }

    const previousFollowUps = [...arFollowUps];

    arFollowUps = arFollowUps.filter(
        followUp => String(followUp.id) !== String(id)
    );

    if (!arSaveFollowUps()) {
        arFollowUps = previousFollowUps;
        arRenderFollowUps();
        return;
    }

    arRenderFollowUps();
    arResetFollowUpForm();

    document.getElementById("followup-message").textContent =
        "Follow-up deleted successfully.";
}

function arHandleFollowUpSubmit(event) {
    event.preventDefault();

    const claimId = document.getElementById("followup-claim").value;
    const nextDate = document.getElementById("followup-date").value;
    const status = document.getElementById("followup-status").value;
    const lastContactDate =
        document.getElementById("followup-contact-date").value;

    const reference =
        document.getElementById("followup-reference").value.trim();

    const notes =
        document.getElementById("followup-notes").value.trim();

    if (!claimId || !nextDate || !status) {
        document.getElementById("followup-message").textContent =
            "Please select a claim, next follow-up date, and status.";
        return;
    }

    const previousFollowUps = [...arFollowUps];

    const record = {
        id: arEditingFollowUpId ?? (
            window.crypto?.randomUUID?.() ||
            `${Date.now()}-${Math.random().toString(16).slice(2)}`
        ),
        claimId,
        nextDate,
        status,
        lastContactDate,
        reference,
        notes,
        updatedAt: new Date().toISOString()
    };

    if (arEditingFollowUpId !== null) {
        arFollowUps = arFollowUps.map(item =>
            String(item.id) === String(arEditingFollowUpId)
                ? { ...item, ...record }
                : item
        );
    } else {
        arFollowUps.push({
            ...record,
            createdAt: new Date().toISOString()
        });
    }

    if (!arSaveFollowUps()) {
        arFollowUps = previousFollowUps;
        arRenderFollowUps();
        return;
    }

    arRenderFollowUps();
    arResetFollowUpForm();

    document.getElementById("followup-message").textContent =
        "Follow-up saved successfully.";
}


function arResetFollowUpForm() {
    const form = document.getElementById("ar-followup-form");

    form.reset();

    arEditingFollowUpId = null;

    document.getElementById("followup-message").textContent = "";

    const cancelButton = document.getElementById("followup-cancel-edit");
    if (cancelButton) {
        cancelButton.hidden = true;
    }
}

function arEditFollowUp(id) {
    const item = arFollowUps.find(
        followUp => String(followUp.id) === String(id)
    );

    if (!item) {
        return;
    }

    arEditingFollowUpId = item.id;

    document.getElementById("followup-claim").value =
        String(item.claimId);

    document.getElementById("followup-date").value =
        item.nextDate || "";

    document.getElementById("followup-status").value =
        item.status || "Pending";

    document.getElementById("followup-contact-date").value =
        item.lastContactDate || "";

    document.getElementById("followup-reference").value =
        item.reference || "";

    document.getElementById("followup-notes").value =
        item.notes || "";

    document.getElementById("followup-message").textContent =
        "Editing follow-up record.";

    const cancelButton = document.getElementById("followup-cancel-edit");
    if (cancelButton) {
        cancelButton.hidden = false;
    }
}

function arDeleteFollowUp(id) {
    const item = arFollowUps.find(
        followUp => String(followUp.id) === String(id)
    );

    if (!item) {
        return;
    }

    if (!confirm("Delete this follow-up record?")) {
        return;
    }

    const previousFollowUps = [...arFollowUps];

    arFollowUps = arFollowUps.filter(
        followUp => String(followUp.id) !== String(id)
    );

    if (!arSaveFollowUps()) {
        arFollowUps = previousFollowUps;
        arRenderFollowUps();
        return;
    }

    arRenderFollowUps();
    arResetFollowUpForm();

    document.getElementById("followup-message").textContent =
        "Follow-up deleted successfully.";
}

function arHandleFollowUpSubmit(event) {
    event.preventDefault();

    const claimId = document.getElementById("followup-claim").value;
    const nextDate = document.getElementById("followup-date").value;
    const status = document.getElementById("followup-status").value;
    const lastContactDate =
        document.getElementById("followup-contact-date").value;

    const reference =
        document.getElementById("followup-reference").value.trim();

    const notes =
        document.getElementById("followup-notes").value.trim();

    if (!claimId || !nextDate || !status) {
        document.getElementById("followup-message").textContent =
            "Please select a claim, next follow-up date, and status.";
        return;
    }

    const previousFollowUps = [...arFollowUps];

    const record = {
        id: arEditingFollowUpId ?? (
            window.crypto?.randomUUID?.() ||
            `${Date.now()}-${Math.random().toString(16).slice(2)}`
        ),
        claimId,
        nextDate,
        status,
        lastContactDate,
        reference,
        notes,
        updatedAt: new Date().toISOString()
    };

    if (arEditingFollowUpId !== null) {
        arFollowUps = arFollowUps.map(item =>
            String(item.id) === String(arEditingFollowUpId)
                ? { ...item, ...record }
                : item
        );
    } else {
        arFollowUps.push({
            ...record,
            createdAt: new Date().toISOString()
        });
    }

    if (!arSaveFollowUps()) {
        arFollowUps = previousFollowUps;
        arRenderFollowUps();
        return;
    }

    arRenderFollowUps();
    arResetFollowUpForm();

    document.getElementById("followup-message").textContent =
        "Follow-up saved successfully.";
}


document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("ar-followup-form");
    const cancelButton = document.getElementById("followup-cancel-edit");

    if (form) {
        form.addEventListener("submit", arHandleFollowUpSubmit);
    }

    if (cancelButton) {
        cancelButton.hidden = true;
        cancelButton.addEventListener("click", arResetFollowUpForm);
    }

    arLoadFollowUps();
});




