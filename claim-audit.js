console.log("Assure Med Claim Audit Loaded");


// ==========================================
// LOAD CLAIM GUARD AUDITS
// ==========================================

let claimAudits =
    JSON.parse(
        localStorage.getItem("assureMedClaimGuardAudits")
    ) || [];


// ==========================================
// PAGE ELEMENTS
// ==========================================

const auditTableBody =
    document.getElementById("auditTableBody");

const auditSearch =
    document.getElementById("auditSearch");

  const auditDetailsModal =
    document.getElementById("auditDetailsModal");

const auditDetailsContent =
    document.getElementById("auditDetailsContent");  

const totalAudits =
    document.getElementById("totalAudits");

const clearAudits =
    document.getElementById("clearAudits");

const reviewAudits =
    document.getElementById("reviewAudits");

const blockedAudits =
    document.getElementById("blockedAudits");


// ==========================================
// DECISION BADGE
// ==========================================

function getDecisionBadge(decision) {

    if (decision === "CLEAR") {

        return `
            <span class="audit-badge audit-clear">
                🟢 CLEAR
            </span>
        `;

    }


    if (decision === "REVIEW") {

        return `
            <span class="audit-badge audit-review">
                🟡 REVIEW
            </span>
        `;

    }


    if (decision === "BLOCK") {

        return `
            <span class="audit-badge audit-blocked">
                🔴 BLOCKED
            </span>
        `;

    }


    return `
        <span class="audit-badge">
            ${decision || "UNKNOWN"}
        </span>
    `;

}


// ==========================================
// FORMAT DATE
// ==========================================

function formatAuditDate(dateValue) {

    if (!dateValue) {

        return "—";

    }

    const date =
        new Date(dateValue);

    if (Number.isNaN(date.getTime())) {

        return dateValue;

    }

    return date.toLocaleString();

}


// ==========================================
// UPDATE SUMMARY COUNTS
// ==========================================

function updateSummary(audits) {

    totalAudits.textContent =
        audits.length;


    clearAudits.textContent =
        audits.filter(
            audit =>
                audit.decision === "CLEAR"
        ).length;


    reviewAudits.textContent =
        audits.filter(
            audit =>
                audit.decision === "REVIEW"
        ).length;


    blockedAudits.textContent =
        audits.filter(
            audit =>
                audit.decision === "BLOCK"
        ).length;

}


// ==========================================
// RENDER AUDIT TABLE
// ==========================================

function renderAuditTable(audits) {

    auditTableBody.innerHTML = "";


    if (audits.length === 0) {

        auditTableBody.innerHTML = `

            <tr>

                <td
                    colspan="7"
                    class="empty-state">

                    <strong>
                        No Claim Guard audits found
                    </strong>

                    Run Claim Guard from an encounter
                    to create an audit record.

                </td>

            </tr>

        `;

        return;

    }


    audits.forEach(audit => {

        const row =
            document.createElement("tr");


        row.innerHTML = `

            <td>
                ${formatAuditDate(audit.checkedAt)}
            </td>

            <td>
                ${audit.patientName || "—"}
            </td>

            <td>
                ${audit.payer || "—"}
            </td>

            <td>
                ${audit.cpt || "—"}
            </td>

            <td>
                ${getDecisionBadge(audit.decision)}
            </td>

            <td class="verification-status">
                ${audit.verificationSource || "Not verified"}
            </td>

            <td>

                <button
                    class="view-audit-btn"
                    onclick="viewAudit('${audit.id}')">

                    View

                </button>

            </td>

        `;


        auditTableBody.appendChild(row);

    });

}


// ==========================================
// SEARCH AUDITS
// ==========================================

function searchAudits() {

    const searchTerm =
        auditSearch.value
            .trim()
            .toLowerCase();


    if (!searchTerm) {

        updateSummary(claimAudits);

        renderAuditTable(claimAudits);

        return;

    }


    const filteredAudits =
        claimAudits.filter(audit => {

            return (

                String(
                    audit.patientName || ""
                )
                .toLowerCase()
                .includes(searchTerm)

                ||

                String(
                    audit.payer || ""
                )
                .toLowerCase()
                .includes(searchTerm)

                ||

                String(
                    audit.cpt || ""
                )
                .toLowerCase()
                .includes(searchTerm)

                ||

                String(
                    audit.decision || ""
                )
                .toLowerCase()
                .includes(searchTerm)

                ||

                String(
                    audit.verificationSource || ""
                )
                .toLowerCase()
                .includes(searchTerm)

            );

        });


    updateSummary(filteredAudits);

    renderAuditTable(filteredAudits);

}


/// ==========================================
// VIEW AUDIT DETAILS
// ==========================================

function viewAudit(id) {

    const audit =
        claimAudits.find(
            item =>
                String(item.id) === String(id)
        );


    if (!audit) {

        alert(
            "The selected audit record could not be found."
        );

        return;

    }


       if (!auditDetailsModal || !auditDetailsContent) {

        alert(
            "The Claim Guard Audit Details panel could not be loaded."
        );

        return;

    }


    let decisionClass =
        "audit-clear-large";

    let decisionLabel =
        "🟢 CLAIM GUARD CLEAR";


    if (audit.decision === "REVIEW") {

        decisionClass =
            "audit-review-large";

        decisionLabel =
            "🟡 HUMAN REVIEW REQUIRED";

    }


    if (audit.decision === "BLOCK") {

        decisionClass =
            "audit-blocked-large";

        decisionLabel =
            "🔴 CLAIM BLOCKED";

    }


    const referralStatus =
        audit.referralSatisfied === null
            ? "Not Required"
            : audit.referralSatisfied
                ? "🟢 Satisfied"
                : "🔴 Not Satisfied";


    const authorizationStatus =
        audit.authorizationSatisfied === null
            ? "Not Required"
            : audit.authorizationSatisfied
                ? "🟢 Satisfied"
                : "🔴 Not Satisfied";


    const precertificationStatus =
        audit.precertificationSatisfied === null
            ? "Not Required"
            : audit.precertificationSatisfied
                ? "🟢 Satisfied"
                : "🔴 Not Satisfied";


    auditDetailsContent.innerHTML = `

        <!-- DECISION -->

        <div class="audit-details-section">

            <div class="${decisionClass}">
                ${decisionLabel}
            </div>

        </div>


        <!-- ENCOUNTER INFORMATION -->

        <div class="audit-details-section">

            <h3>
                Encounter Information
            </h3>

            <div class="audit-details-grid">

                <div class="audit-detail-item">

                    <span class="audit-detail-label">
                        Patient
                    </span>

                    <span class="audit-detail-value">
                        ${audit.patientName || "—"}
                    </span>

                </div>


                <div class="audit-detail-item">

                    <span class="audit-detail-label">
                        Payer
                    </span>

                    <span class="audit-detail-value">
                        ${audit.payer || "—"}
                    </span>

                </div>


                <div class="audit-detail-item">

                    <span class="audit-detail-label">
                        CPT
                    </span>

                    <span class="audit-detail-value">
                        ${audit.cpt || "—"}
                    </span>

                </div>


                <div class="audit-detail-item">

                    <span class="audit-detail-label">
                        Checked
                    </span>

                    <span class="audit-detail-value">
                        ${formatAuditDate(
                            audit.checkedAt
                        )}
                    </span>

                </div>

            </div>

        </div>


        <!-- VERIFIED REQUIREMENTS -->

        <div class="audit-details-section">

            <h3>
                Verified Requirements
            </h3>


            <div class="audit-requirement">

                <strong>
                    Referral
                </strong>

                <div>
                    ${referralStatus}
                </div>

            </div>


            <div class="audit-requirement">

                <strong>
                    Prior Authorization
                </strong>

                <div>
                    ${authorizationStatus}
                </div>

            </div>


            <div class="audit-requirement">

                <strong>
                    Precertification
                </strong>

                <div>
                    ${precertificationStatus}
                </div>

            </div>

        </div>


        <!-- VERIFICATION -->

        <div class="audit-details-section">

            <h3>
                Verification
            </h3>

            <div class="audit-details-grid">

                <div class="audit-detail-item">

                    <span class="audit-detail-label">
                        Verification Date
                    </span>

                    <span class="audit-detail-value">
                        ${audit.verificationDate || "—"}
                    </span>

                </div>


                <div class="audit-detail-item">

                    <span class="audit-detail-label">
                        Verification Source
                    </span>

                    <span class="audit-detail-value">
                        ${audit.verificationSource || "—"}
                    </span>

                </div>

            </div>


            ${
                audit.verificationNotes
                    ? `
                        <div style="margin-top:18px;">

                            <span class="audit-detail-label">
                                Verification Notes
                            </span>

                            <div
                                class="audit-reason-box"
                                style="margin-top:8px;"
                            >
                                ${audit.verificationNotes}
                            </div>

                        </div>
                    `
                    : ""
            }

        </div>


        <!-- DECISION REASON -->

        <div class="audit-details-section">

            <h3>
                Decision Reason
            </h3>

            <div class="audit-reason-box">

                ${audit.reason || "—"}

            </div>

        </div>


        <!-- REQUIRED ACTION -->

        <div class="audit-details-section">

            <h3>
                Required Action
            </h3>

            <div class="audit-action-box">

                ${audit.action || "—"}

            </div>

        </div>


        <!-- AUDIT TIMESTAMP -->

        <div class="audit-details-section">

            <h3>
                Audit Record
            </h3>

            <div class="audit-details-grid">

                <div class="audit-detail-item">

                    <span class="audit-detail-label">
                        Audit ID
                    </span>

                    <span class="audit-detail-value">
                        ${audit.id}
                    </span>

                </div>


                <div class="audit-detail-item">

                    <span class="audit-detail-label">
                        Checked At
                    </span>

                    <span class="audit-detail-value">
                        ${formatAuditDate(
                            audit.checkedAt
                        )}
                    </span>

                </div>

            </div>

        </div>

    `;


    auditDetailsModal.style.display =
        "flex";

}

// ==========================================
// CLOSE AUDIT DETAILS MODAL
// ==========================================

const closeAuditModal =
    document.getElementById(
        "closeAuditModal"
    );

const closeAuditModalBottom =
    document.getElementById(
        "closeAuditModalBottom"
    );


function closeAuditDetails() {

    auditDetailsModal.style.display =
        "none";

}


closeAuditModal.addEventListener(
    "click",
    closeAuditDetails
);


closeAuditModalBottom.addEventListener(
    "click",
    closeAuditDetails
);


auditDetailsModal.addEventListener(
    "click",
    function(event) {

        if (
            event.target ===
            auditDetailsModal
        ) {

            closeAuditDetails();

        }

    }
);

// ==========================================
// SEARCH EVENT
// ==========================================

auditSearch.addEventListener(
    "input",
    searchAudits
);


// ==========================================
// INITIALIZE
// ==========================================

updateSummary(claimAudits);

renderAuditTable(claimAudits);