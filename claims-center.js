console.log("Assure Med Claims Center Loaded");


// ==========================================
// LOAD ASSURE MED DATA
// ==========================================

let encounters =
    JSON.parse(
        localStorage.getItem("assureMedEncounters")
    ) || [];


let claimAudits =
    JSON.parse(
        localStorage.getItem("assureMedClaimGuardAudits")
    ) || [];


let claims =
    JSON.parse(
        localStorage.getItem("assureMedClaims")
    ) || [];


// ==========================================
// PAGE ELEMENTS
// ==========================================

const claimsTableBody =
    document.getElementById("claimsTableBody");

const claimSearch =
    document.getElementById("claimSearch");

const totalClaims =
    document.getElementById("totalClaims");

const readyClaims =
    document.getElementById("readyClaims");

const reviewClaims =
    document.getElementById("reviewClaims");

const blockedClaims =
    document.getElementById("blockedClaims");


// ==========================================
// MODAL ELEMENTS
// ==========================================

const claimDetailsModal =
    document.getElementById("claimDetailsModal");

const claimDetailsContent =
    document.getElementById("claimDetailsContent");

const closeClaimModal =
    document.getElementById("closeClaimModal");

const closeClaimModalBottom =
    document.getElementById("closeClaimModalBottom");


// ==========================================
// FIND LATEST CLAIM GUARD AUDIT
// ==========================================

function findClaimAudit(encounter) {

    const matchingAudits =
        claimAudits.filter(audit =>

            String(audit.patientName || "")
                .toLowerCase() ===
            String(encounter.patientName || "")
                .toLowerCase()

            &&

            String(audit.payer || "")
                .toLowerCase() ===
            String(encounter.insurance || "")
                .toLowerCase()

            &&

            String(audit.cpt || "")
                .toLowerCase() ===
            String(encounter.cpt || "")
                .toLowerCase()

        );


    if (matchingAudits.length === 0) {

        return null;

    }


    return matchingAudits
        .sort(
            (a, b) =>
                new Date(b.checkedAt) -
                new Date(a.checkedAt)
        )[0];

}


// ==========================================
// DETERMINE CLAIM GUARD STATUS
// ==========================================


function getGuardStatus(audit) {

    if (!audit) {
        return {
            decision: "REVIEW",
            label: "HUMAN REVIEW",
            className: "badge-review"
        };
    }

    if (audit.decision === "CLEAR") {
        return {
            decision: "CLEAR",
            label: "CLEAR",
            className: "badge-clear"
        };
    }

    if (audit.decision === "BLOCK") {
        return {
            decision: "BLOCK",
            label: "BLOCKED",
            className: "badge-blocked"
        };
    }

    return {
        decision: "REVIEW",
        label: "HUMAN REVIEW",
        className: "badge-review"
    };

}



// ==========================================
// CREATE CLAIM RECORDS FROM ENCOUNTERS
// ==========================================

function buildClaimsFromEncounters() {

    const existingClaims =
        [...claims];


    encounters.forEach(encounter => {

        const existingClaim =
            existingClaims.find(
                claim =>
                    String(claim.encounterId) ===
                    String(encounter.id)
            );


        const audit =
            findClaimAudit(encounter);


        const guard =
            getGuardStatus(audit);


        if (!existingClaim) {

            const claim = {

                id: Date.now() +
                    Math.floor(
                        Math.random() * 100000
                    ),

                encounterId:
                    encounter.id,

                patientId:
                    encounter.patientId,

                patientName:
                    encounter.patientName,

                patientDob:
                    encounter.patientDob,

                payer:
                    encounter.insurance,

                memberId:
                    encounter.memberId,

                serviceDate:
                    encounter.serviceDate,

                provider:
                    encounter.provider,

                visitType:
                    encounter.visitType,

                diagnosis:
                    encounter.diagnosis,

                cpt:
                    encounter.cpt,

                units:
                    encounter.units,

                charge:
                    Number(encounter.charge || 0),

                guardDecision:
                    guard.decision,

                guardAuditId:
                    audit?.id || null,

                status:
                    guard.decision === "CLEAR"
                        ? "READY"
                        : guard.decision === "BLOCK"
                            ? "BLOCKED"
                            : "REVIEW",

                createdAt:
                    new Date().toISOString()

            };


            existingClaims.push(claim);

        }

    });


    claims =
        existingClaims;


    localStorage.setItem(
        "assureMedClaims",
        JSON.stringify(claims)
    );

}


// ==========================================
// UPDATE CLAIM GUARD STATUS
// ==========================================

function refreshClaimGuardStatuses() {

    claims.forEach(claim => {

        const encounter =
            encounters.find(
                item =>
                    String(item.id) ===
                    String(claim.encounterId)
            );


        if (!encounter) {

            return;

        }


        const audit =
            findClaimAudit(encounter);


        
if (!audit) {

    claim.guardDecision = "REVIEW";

    if (
        claim.status !== "SUBMITTED" &&
        claim.status !== "ACCEPTED" &&
        claim.status !== "REJECTED" &&
        claim.status !== "PREPARED"
    ) {
        claim.status = "REVIEW";
    }

    return;
}

claim.guardDecision = audit.decision;
claim.guardAuditId = audit.id;

/*
 * Preserve claims that have already advanced
 * through the workflow, including PREPARED.
 */

if (
    claim.status !== "SUBMITTED" &&
    claim.status !== "ACCEPTED" &&
    claim.status !== "REJECTED" &&
    claim.status !== "PREPARED"
) {

    if (audit.decision === "CLEAR") {
        claim.status = "READY";
    } else if (audit.decision === "BLOCK") {
        claim.status = "BLOCKED";
    } else {
        claim.status = "REVIEW";
    }

}

    });


    localStorage.setItem(
        "assureMedClaims",
        JSON.stringify(claims)
    );

}


// ==========================================
// CLAIM STATUS BADGE
// ==========================================

function getClaimStatusBadge(status) {

    if (status === "READY") {

        return `
            <span class="badge badge-ready">
                READY
            </span>
        `;

    }


    if (status === "REVIEW") {

        return `
            <span class="badge badge-review">
                HUMAN REVIEW
            </span>
        `;

    }


    if (status === "BLOCKED") {

        return `
            <span class="badge badge-blocked">
                BLOCKED
            </span>
        `;

    }


    if (status === "SUBMITTED") {

        return `
            <span class="badge badge-ready">
                SUBMITTED
            </span>
        `;

    }


    if (status === "ACCEPTED") {

        return `
            <span class="badge badge-ready">
                ACCEPTED
            </span>
        `;

    }


       if (status === "REJECTED") {

        return `
            <span class="badge badge-blocked">
                REJECTED
            </span>
        `;

    }


    if (status === "PREPARED") {

        return `
            <span class="badge badge-ready">
                PREPARED
            </span>
        `;

    }


    return `
        <span class="badge badge-draft">
            ${status || "DRAFT"}
        </span>
    `;

}


// ==========================================
// CLAIM GUARD BADGE
// ==========================================

function getGuardBadge(decision) {

    if (decision === "CLEAR") {

        return `
            <span class="badge badge-clear">
                🟢 CLEAR
            </span>
        `;

    }


    if (decision === "BLOCK") {

        return `
            <span class="badge badge-blocked">
                🔴 BLOCKED
            </span>
        `;

    }


    return `
        <span class="badge badge-review">
            🟡 REVIEW
        </span>
    `;

}


// ==========================================
// UPDATE SUMMARY
// ==========================================

function updateSummary(filteredClaims) {

    totalClaims.textContent =
        filteredClaims.length;


    readyClaims.textContent =
        filteredClaims.filter(
            claim =>
                claim.status === "READY"
        ).length;


    reviewClaims.textContent =
        filteredClaims.filter(
            claim =>
                claim.status === "REVIEW"
        ).length;


    blockedClaims.textContent =
        filteredClaims.filter(
            claim =>
                claim.status === "BLOCKED"
        ).length;

}


// ==========================================
// RENDER CLAIM TABLE
// ==========================================

function renderClaims(searchTerm = "") {

    claimsTableBody.innerHTML = "";


    const search =
        searchTerm
            .trim()
            .toLowerCase();


    const filteredClaims =
        claims.filter(claim => {

            if (!search) {

                return true;

            }


            return (

                String(
                    claim.patientName || ""
                )
                .toLowerCase()
                .includes(search)

                ||

                String(
                    claim.payer || ""
                )
                .toLowerCase()
                .includes(search)

                ||

                String(
                    claim.cpt || ""
                )
                .toLowerCase()
                .includes(search)

                ||

                String(
                    claim.status || ""
                )
                .toLowerCase()
                .includes(search)

                ||

                String(
                    claim.guardDecision || ""
                )
                .toLowerCase()
                .includes(search)

            );

        });


    updateSummary(
        filteredClaims
    );


    if (
        filteredClaims.length === 0
    ) {

        claimsTableBody.innerHTML = `

            <tr>

                <td
                    colspan="8"
                    style="
                        text-align:center;
                        padding:40px;
                    "
                >

                    <strong>
                        No claims found
                    </strong>

                    <br>

                    Claims will appear here
                    when encounters are available.

                </td>

            </tr>

        `;

        return;

    }


    filteredClaims.forEach(
        claim => {

            const row =
                document.createElement("tr");


            row.innerHTML = `

                <td>
                    ${claim.serviceDate || "—"}
                </td>

                <td>
                    ${claim.patientName || "—"}
                </td>

                <td>
                    ${claim.payer || "—"}
                </td>

                <td>
                    ${claim.cpt || "—"}
                </td>

                <td>
                    $${Number(
                        claim.charge || 0
                    ).toFixed(2)}
                </td>

                <td>
                    ${getGuardBadge(
                        claim.guardDecision
                    )}
                </td>

                <td>
                    ${getClaimStatusBadge(
                        claim.status
                    )}
                </td>

                <td>

                    <button
                        class="view-claim-btn"
                        onclick="viewClaim('${claim.id}')"
                    >
                        View
                    </button>

                </td>

            `;


            claimsTableBody.appendChild(row);

        }
    );

}

// ==========================================
// PREPARE CLAIM
// ==========================================

function prepareClaim(id) {

    const claim =
        claims.find(
            item =>
                String(item.id) === String(id)
        );

    if (!claim) {

        alert(
            "The selected claim could not be found."
        );

        return;
    }


    // Claim Guard must be CLEAR
    if (claim.guardDecision !== "CLEAR") {

        alert(
            "This claim cannot be prepared. Claim Guard requires human review or has blocked the claim."
        );

        return;
    }


    // Find the Claim Guard audit
    const audit =
        claimAudits.find(
            item =>
                String(item.id) ===
                String(claim.guardAuditId)
        );


    if (!audit) {

        alert(
            "This claim does not have a matching Claim Guard audit. Please run Claim Guard before preparing the claim."
        );

        return;
    }


    // Load existing preparation records
    let preparations =
        JSON.parse(
            localStorage.getItem(
                "assureMedClaimPreparations"
            )
        ) || [];


    // Check whether this claim was already prepared
    const existingPreparation =
        preparations.find(
            item =>
                String(item.claimId) ===
                String(claim.id)
        );


    // Create preparation record
    const preparation = {

        id:
            existingPreparation?.id ||
            Date.now(),

        claimId:
            claim.id,

        encounterId:
            claim.encounterId,

        patientId:
            claim.patientId,

        patientName:
            claim.patientName,

        patientDob:
            claim.patientDob,

        payer:
            claim.payer,

        memberId:
            claim.memberId,

        serviceDate:
            claim.serviceDate,

        provider:
            claim.provider,

        visitType:
            claim.visitType,

        diagnosis:
            claim.diagnosis,

        cpt:
            claim.cpt,

        units:
            Number(
                claim.units || 0
            ),

        charge:
            Number(
                claim.charge || 0
            ),

        guardDecision:
            claim.guardDecision,

        guardAuditId:
            claim.guardAuditId,

        verificationDate:
            audit.verificationDate || null,

        verificationSource:
            audit.verificationSource || null,

        referralSatisfied:
            audit.referralSatisfied === true,

        authorizationSatisfied:
            audit.authorizationSatisfied === true,

        precertificationSatisfied:
            audit.precertificationSatisfied === true,

        status:
            "PREPARED",

        preparedAt:
            existingPreparation?.preparedAt ||
            new Date().toISOString()

    };


    // Update existing preparation
    if (existingPreparation) {

        preparations =
            preparations.map(
                item =>
                    String(item.claimId) ===
                    String(claim.id)
                        ? preparation
                        : item
            );

    }

    // Create new preparation
    else {

        preparations.push(
            preparation
        );

    }


    // Save preparation
    localStorage.setItem(

        "assureMedClaimPreparations",

        JSON.stringify(
            preparations
        )

    );


    // Move claim to PREPARED
    claim.status =
        "PREPARED";


    claim.preparedAt =
        preparation.preparedAt;


    claim.preparationId =
        preparation.id;


    // Save updated claims
    localStorage.setItem(

        "assureMedClaims",

        JSON.stringify(
            claims
        )

    );


    alert(
        "Claim prepared successfully. The claim preparation record has been saved."
    );


    closeClaimDetails();


    renderClaims(
        claimSearch.value
    );

}

// ==========================================
// VIEW CLAIM
// ==========================================

function viewClaim(id) {

    const claim =
        claims.find(
            item =>
                String(item.id) ===
                String(id)
        );


    if (!claim) {

        alert(
            "The selected claim could not be found."
        );

        return;

    }


    const audit =
        claimAudits.find(
            item =>
                String(item.id) ===
                String(claim.guardAuditId)
        );


    claimDetailsContent.innerHTML = `

        <div class="claim-details">

            <h3>
                Claim Overview
            </h3>


            <div class="claim-details-grid">

                <div class="claim-detail-item">

                    <span class="claim-detail-label">
                        Patient
                    </span>

                    <span class="claim-detail-value">
                        ${claim.patientName || "—"}
                    </span>

                </div>


                <div class="claim-detail-item">

                    <span class="claim-detail-label">
                        Payer
                    </span>

                    <span class="claim-detail-value">
                        ${claim.payer || "—"}
                    </span>

                </div>


                <div class="claim-detail-item">

                    <span class="claim-detail-label">
                        Date of Service
                    </span>

                    <span class="claim-detail-value">
                        ${claim.serviceDate || "—"}
                    </span>

                </div>


                <div class="claim-detail-item">

                    <span class="claim-detail-label">
                        Provider
                    </span>

                    <span class="claim-detail-value">
                        ${claim.provider || "—"}
                    </span>

                </div>


                <div class="claim-detail-item">

                    <span class="claim-detail-label">
                        Diagnosis
                    </span>

                    <span class="claim-detail-value">
                        ${claim.diagnosis || "—"}
                    </span>

                </div>


                <div class="claim-detail-item">

                    <span class="claim-detail-label">
                        CPT
                    </span>

                    <span class="claim-detail-value">
                        ${claim.cpt || "—"}
                    </span>

                </div>


                <div class="claim-detail-item">

                    <span class="claim-detail-label">
                        Units
                    </span>

                    <span class="claim-detail-value">
                        ${claim.units || 0}
                    </span>

                </div>


                <div class="claim-detail-item">

                    <span class="claim-detail-label">
                        Charge
                    </span>

                    <span class="claim-detail-value">
                        $${Number(
                            claim.charge || 0
                        ).toFixed(2)}
                    </span>

                </div>

            </div>


            <h3>
                Claim Guard
            </h3>


            <div class="claim-detail-item">

                ${getGuardBadge(
                    claim.guardDecision
                )}

            </div>


            <br>


           <h3>
    Claim Workflow
</h3>


<div class="claim-detail-item">

    ${getClaimStatusBadge(
        claim.status
    )}

</div>


${
    claim.status === "READY" &&
    claim.guardDecision === "CLEAR"

    ? `

        <div
            style="
                margin-top:20px;
                padding:18px;
                border:1px solid #d9e2ec;
                border-radius:10px;
                background:#f8fbff;
            "
        >

            <strong>
                🛡️ Claim Guard Clear
            </strong>

            <p style="margin:8px 0 14px;">

                Verified payer requirements
                have been satisfied.

                This encounter is eligible
                for claim preparation.

            </p>

            <button
                class="view-claim-btn"
                onclick="prepareClaim('${claim.id}')"
            >

                Prepare Claim

            </button>

        </div>

    `

    :

    claim.status === "PREPARED"
    
    ? `

        <div
            style="
                margin-top:20px;
                padding:18px;
                border:1px solid #d9e2ec;
                border-radius:10px;
                background:#f8fbff;
            "
        >

            <strong>
                ✅ Claim Prepared
            </strong>

            <p style="margin:8px 0 0;">

                This claim has been prepared
                and recorded for the next
                submission workflow step.

            </p>

        </div>

    `

    :

    ""

}


${
    audit
        ? `
                        <br>

                        <h3>
                            Verification
                        </h3>

                        <div class="claim-details-grid">

                            <div class="claim-detail-item">

                                <span class="claim-detail-label">
                                    Verification Date
                                </span>

                                <span class="claim-detail-value">
                                    ${
                                        audit.verificationDate
                                        || "—"
                                    }
                                </span>

                            </div>


                            <div class="claim-detail-item">

                                <span class="claim-detail-label">
                                    Verification Source
                                </span>

                                <span class="claim-detail-value">
                                    ${
                                        audit.verificationSource
                                        || "—"
                                    }
                                </span>

                            </div>

                        </div>


                        <h3>
                            Claim Guard Decision
                        </h3>

                        <div class="claim-detail-item">

                            <span class="claim-detail-label">
                                Reason
                            </span>

                            <div>
                                ${
                                    audit.reason
                                    || "—"
                                }
                            </div>

                        </div>


                        <br>


                        <div class="claim-detail-item">

                            <span class="claim-detail-label">
                                Required Action
                            </span>

                            <div>
                                ${
                                    audit.action
                                    || "—"
                                }
                            </div>

                        </div>

                    `
                    : `

                        <br>

                        <div class="claim-detail-item">

                            <strong>
                                🟡 Claim Guard Review Required
                            </strong>

                            <p>
                                No matching verified Claim Guard
                                audit was found for this encounter.
                            </p>

                        </div>

                    `
            }

        </div>

    `;


    claimDetailsModal.style.display =
        "flex";

}


// ==========================================
// CLOSE CLAIM MODAL
// ==========================================

function closeClaimDetails() {

    claimDetailsModal.style.display =
        "none";

}


closeClaimModal.addEventListener(
    "click",
    closeClaimDetails
);


closeClaimModalBottom.addEventListener(
    "click",
    closeClaimDetails
);


claimDetailsModal.addEventListener(
    "click",
    function(event) {

        if (
            event.target ===
            claimDetailsModal
        ) {

            closeClaimDetails();

        }

    }
);


// ==========================================
// SEARCH
// ==========================================

claimSearch.addEventListener(
    "input",
    function() {

        renderClaims(
            claimSearch.value
        );

    }
);


// ==========================================
// INITIALIZE CLAIM CENTER
// ==========================================

buildClaimsFromEncounters();

refreshClaimGuardStatuses();

renderClaims();

console.log(
    "Assure Med Claims Center Ready:",
    claims
);