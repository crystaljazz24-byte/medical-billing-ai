console.log("Assure Med Encounter Management Loaded");

let encounters =
    JSON.parse(localStorage.getItem("assureMedEncounters")) || [];

let editingEncounterId = null;

const patients =
    JSON.parse(localStorage.getItem("assureMedPatients")) || [];

    
 // ==========================================
 // EDIT EXISTING ENCOUNTER
 // ==========================================

function editEncounter(id) {

    const encounter = encounters.find(
        item => String(item.id) === String(id)
    );

    if (!encounter) {
        alert("Encounter not found.");
        return;
    }

    editingEncounterId = encounter.id;

    // Retrieve the saved Claim Guard audit
    const savedAudits = JSON.parse(
        localStorage.getItem("assureMedClaimGuardAudits") || "[]"
    );

    latestClaimGuardAudit =
        savedAudits.find(
            audit =>
                String(audit.id) ===
                String(encounter.guardAuditId)
        ) || null;

    // Populate existing encounter information
    patientSelect.value = String(encounter.patientId);

    document.getElementById("serviceDate").value =
        encounter.serviceDate || "";

    document.getElementById("provider").value =
        encounter.provider || "";

    document.getElementById("visitType").value =
        encounter.visitType || "";

    document.getElementById("diagnosis").value =
        encounter.diagnosis || "";

    document.getElementById("cpt").value =
        encounter.cpt || "";

    document.getElementById("units").value =
        encounter.units ?? 1;

    document.getElementById("charge").value =
        encounter.charge ?? 0;

    document.getElementById("encounterStatus").value =
        encounter.status || "Draft";

    const submitButton =
        newEncounterForm.querySelector(
            'button[type="submit"]'
        );

    if (submitButton) {
        submitButton.textContent = "Update Encounter";
    }

    encounterForm.style.display = "block";

    window.scrollTo({
        top: document.body.scrollHeight,
        behavior: "smooth"
    });

}


// ==========================================
// DELETE EXISTING ENCOUNTER
// ==========================================

function deleteEncounter(id) {

    const encounter = encounters.find(
        item => String(item.id) === String(id)
    );

    if (!encounter) {
        alert("Encounter not found.");
        return;
    }

    const confirmed = confirm(
        `Are you sure you want to delete this encounter?\n\n` +
        `Patient: ${encounter.patientName}\n` +
        `Date: ${encounter.serviceDate}\n` +
        `CPT: ${encounter.cpt}\n` +
        `Charge: $${Number(encounter.charge || 0).toFixed(2)}\n\n` +
        `This action cannot be undone.`
    );

    if (!confirmed) {
        return;
    }

    encounters = encounters.filter(
        item => String(item.id) !== String(id)
    );

    localStorage.setItem(
        "assureMedEncounters",
        JSON.stringify(encounters)
    );

    if (String(editingEncounterId) === String(id)) {

        editingEncounterId = null;
        latestClaimGuardAudit = null;

        newEncounterForm.reset();
        hideEncounterForm();

        const submitButton =
            newEncounterForm.querySelector(
                'button[type="submit"]'
            );

        if (submitButton) {
            submitButton.textContent = "Save Encounter";
        }
    }

    renderEncounters();

    alert("Encounter deleted successfully.");

    }

    // ==========================================
// CLAIM GUARD AUDIT TRAIL
// ==========================================

let claimGuardAudits =
    JSON.parse(
        localStorage.getItem("assureMedClaimGuardAudits")
    ) || [];

    let latestClaimGuardAudit = null;


console.log("Patients loaded:", patients);


// ===============================
// PAGE ELEMENTS
// ===============================

const patientSelect =
    document.getElementById("patientSelect");


const newEncounterBtn =
    document.getElementById("newEncounterBtn");


const encounterForm =
    document.getElementById("encounterForm");


const closeEncounterBtn =
    document.getElementById("closeEncounterBtn");


const cancelEncounterBtn =
    document.getElementById("cancelEncounterBtn");


const newEncounterForm =
    document.getElementById("newEncounterForm");


const encounterTable =
    document.getElementById("encounterTable");


const encounterCount =
    document.getElementById("encounterCount");


const encounterSearch =
    document.getElementById("encounterSearch");


const runClaimGuardBtn =
    document.getElementById("runClaimGuardBtn");


const claimGuardResult =
    document.getElementById("claimGuardResult");


// ===============================
// LOAD PATIENTS
// ===============================

function loadPatients() {

    console.log("Patients loaded:", patients);
console.log("Patient count:", patients.length);

    patientSelect.innerHTML = `
        <option value="">
            Select a patient
        </option>
    `;


    patients.forEach(patient => {

        const option =
            document.createElement("option");


        option.value =
            patient.id;


        option.textContent =
            `${patient.firstName} ${patient.lastName}`;


        patientSelect.appendChild(option);

    });

}

// ==========================================
// SAVE CLAIM GUARD AUDIT
// ==========================================

function saveClaimGuardAudit(
    claim,
    result,
    verifiedRule,
    selectedPatient
) {

    const auditRecord = {

        id: Date.now(),

        patientId:
            selectedPatient?.id || "",

        patientName:
            selectedPatient
                ? `${selectedPatient.firstName} ${selectedPatient.lastName}`
                : "",

        payer:
            claim.payer || "",

        cpt:
            claim.code || "",

        decision:
            result.decision,

        reason:
            result.reason,

        action:
            result.action,

        referralSatisfied:
            verifiedRule?.referral?.required
                ? Boolean(claim.referralNumber)
                : null,

        authorizationSatisfied:
            verifiedRule?.priorAuthorization?.required
                ? Boolean(claim.authorizationNumber)
                : null,

        precertificationSatisfied:
            verifiedRule?.precertification?.required
                ? Boolean(claim.precertificationNumber)
                : null,

        verificationDate:
            verifiedRule?.verificationDate || "",

        verificationSource:
            verifiedRule?.verificationSource || "",

        verificationNotes:
            verifiedRule?.verificationNotes || "",

        checkedAt:
            new Date().toISOString()

    };


    claimGuardAudits.push(
        auditRecord
    );


    localStorage.setItem(
        "assureMedClaimGuardAudits",
        JSON.stringify(claimGuardAudits)
    );


    console.log(
        "Claim Guard audit saved:",
        auditRecord
    );


return auditRecord;

}


// ===============================
// CLAIM GUARD
// ===============================

function runClaimGuard() {

    const selectedPatient =
        patients.find(
            patient =>
                String(patient.id) ===
                String(patientSelect.value)
        );


    // ==========================================
    // PATIENT CHECK
    // ==========================================

    if (!selectedPatient) {

        claimGuardResult.innerHTML = `

            <strong style="color:#b54708;">
                🟡 HUMAN REVIEW REQUIRED
            </strong>

            <p>
                Please select a patient before running Claim Guard.
            </p>

        `;

        return;

    }


    // ==========================================
    // COLLECT CLAIM INFORMATION
    // ==========================================

    const payer =
        selectedPatient.insurance || "";

    const code =
        document
            .getElementById("cpt")
            .value
            .trim();

    const authorizationNumber =
        document
            .getElementById("authorizationNumber")
            .value
            .trim();

    const precertificationNumber =
        document
            .getElementById("precertificationNumber")
            .value
            .trim();

    const referralNumber =
        document
            .getElementById("referralNumber")
            .value
            .trim();


    const claim = {

        payer: payer,

        code: code,

        authorizationNumber:
            authorizationNumber,

        precertificationNumber:
            precertificationNumber,

        referralNumber:
            referralNumber

    };


    // ==========================================
    // RUN CLAIM GUARD ENGINE
    // ==========================================

    const result =
        checkClaimGuard(claim);


    // ==========================================
    // FIND VERIFIED RULE
    // ==========================================

    const verifiedRule =
        findVerifiedClaimRule(
            payer,
            code
        );


        // ==========================================
// SAVE CLAIM GUARD AUDIT
// ==========================================

const auditRecord = saveClaimGuardAudit(
    claim,
    result,
    verifiedRule,
    selectedPatient
);

latestClaimGuardAudit = auditRecord;

    // ==========================================
    // BLOCKED
    // ==========================================

    if (result.decision === "BLOCK") {

        claimGuardResult.innerHTML = `

            <strong style="color:#b42318;">
                🔴 CLAIM BLOCKED
            </strong>

            <p>
                ${result.reason}
            </p>

            <p>
                <strong>Required Action:</strong>
                ${result.action}
            </p>

            ${
                verifiedRule
                    ? `
                        <hr>

                        <strong>
                            Verified Requirement Details
                        </strong>

                        <p>
                            Referral:
                            ${
                                verifiedRule.referral?.required
                                    ? "🔴 Required"
                                    : "🟢 Not Required"
                            }
                        </p>

                        <p>
                            Prior Authorization:
                            ${
                                verifiedRule.priorAuthorization?.required
                                    ? "🔴 Required"
                                    : "🟢 Not Required"
                            }
                        </p>

                        <p>
                            Precertification:
                            ${
                                verifiedRule.precertification?.required
                                    ? "🔴 Required"
                                    : "🟢 Not Required"
                            }
                        </p>

                        <p>
                            <strong>Verification Date:</strong>
                            ${verifiedRule.verificationDate || "Not provided"}
                        </p>

                        <p>
                            <strong>Verification Source:</strong>
                            ${verifiedRule.verificationSource || "Not provided"}
                        </p>
                    `
                    : ""
            }

        `;

        return;

    }


    // ==========================================
    // HUMAN REVIEW
    // ==========================================

    if (result.decision === "REVIEW") {

        claimGuardResult.innerHTML = `

            <strong style="color:#b54708;">
                🟡 HUMAN REVIEW REQUIRED
            </strong>

            <p>
                ${result.reason}
            </p>

            <p>
                <strong>Required Action:</strong>
                ${result.action}
            </p>

            <p>
                <strong>
                    Assure Med will not assume an unverified payer requirement.
                </strong>
            </p>

        `;

        return;

    }


    // ==========================================
    // CLAIM GUARD CLEAR
    // ==========================================

    claimGuardResult.innerHTML = `

        <strong style="color:#067647;">
            🟢 CLAIM GUARD CLEAR
        </strong>

        <p>
            Verified payer requirements for
            <strong>${payer}</strong>
            and CPT
            <strong>${code}</strong>
            were satisfied.
        </p>


        <hr>


        <strong>
            Verified Requirement Details
        </strong>


        <p>
            Referral:
            ${
                verifiedRule?.referral?.required
                    ? "🟢 Required — satisfied"
                    : "⚪ Not Required"
            }
        </p>


        <p>
            Prior Authorization:
            ${
                verifiedRule?.priorAuthorization?.required
                    ? "🟢 Required — satisfied"
                    : "⚪ Not Required"
            }
        </p>


        <p>
            Precertification:
            ${
                verifiedRule?.precertification?.required
                    ? "🟢 Required — satisfied"
                    : "⚪ Not Required"
            }
        </p>


        <hr>


        <p>
            <strong>Verification Date:</strong>
            ${result.verificationDate || "Not provided"}
        </p>


        <p>
            <strong>Verification Source:</strong>
            ${result.verificationSource || "Not provided"}
        </p>


        ${
            verifiedRule?.verificationNotes
                ? `
                    <p>
                        <strong>Verification Notes:</strong>
                        ${verifiedRule.verificationNotes}
                    </p>
                `
                : ""
        }


        <p>
            <strong>Next Step:</strong>
            ${result.action}
        </p>

    `;

}

// ===============================
// CONNECT CLAIM GUARD BUTTON
// ===============================

runClaimGuardBtn.addEventListener(
    "click",
    runClaimGuard
);


function showEncounterForm() {

    // Exit edit mode
    editingEncounterId = null;
    latestClaimGuardAudit = null;

    // Clear previous encounter information
    newEncounterForm.reset();

    // Restore default button label
    const submitButton =
        newEncounterForm.querySelector(
            'button[type="submit"]'
        );

    if (submitButton) {
        submitButton.textContent = "Save Encounter";
    }

    // Show a fresh encounter form
    encounterForm.style.display = "block";

    window.scrollTo({
        top: document.body.scrollHeight,
        behavior: "smooth"
    });

}


function hideEncounterForm() {

    // Exit edit mode
    editingEncounterId = null;
    latestClaimGuardAudit = null;

    // Clear the form
    newEncounterForm.reset();

    // Restore default button label
    const submitButton =
        newEncounterForm.querySelector(
            'button[type="submit"]'
        );

    if (submitButton) {
        submitButton.textContent = "Save Encounter";
    }

    // Hide the form
    encounterForm.style.display = "none";

}


newEncounterBtn.addEventListener(
    "click",
    showEncounterForm
);


closeEncounterBtn.addEventListener(
    "click",
    hideEncounterForm
);


cancelEncounterBtn.addEventListener(
    "click",
    hideEncounterForm
);



newEncounterForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        console.log("ENCOUNTER FORM SUBMITTED");

        const selectedPatient = patients.find(
            patient =>
                String(patient.id) ===
                String(patientSelect.value)
        );

        if (!selectedPatient) {
            alert("Please select a patient.");
            return;
        }

        const existingIndex = editingEncounterId !== null
            ? encounters.findIndex(
                item =>
                    String(item.id) ===
                    String(editingEncounterId)
            )
            : -1;

        if (editingEncounterId !== null && existingIndex === -1) {
            alert("The encounter being edited could not be found.");
            return;
        }

        const existingEncounter =
            existingIndex !== -1
                ? encounters[existingIndex]
                : null;

        const currentCpt =
            document.getElementById("cpt").value.trim();

        const currentPayer =
            selectedPatient.insurance || "";

        const sameGuardInputs =
            existingEncounter &&
            String(existingEncounter.patientId) ===
                String(selectedPatient.id) &&
            existingEncounter.insurance === currentPayer &&
            existingEncounter.cpt === currentCpt;

        // Only attach a new audit if it belongs
        // to this patient, payer, and CPT.
        const auditMatchesCurrentEncounter =
            latestClaimGuardAudit &&
            String(latestClaimGuardAudit.patientId) ===
                String(selectedPatient.id) &&
            latestClaimGuardAudit.payer === currentPayer &&
            String(latestClaimGuardAudit.cpt) === currentCpt;

        const encounter = {

            id: existingEncounter
                ? existingEncounter.id
                : Date.now(),

            patientId: selectedPatient.id,

            patientName:
                `${selectedPatient.firstName} ${selectedPatient.lastName}`,

            patientDob: selectedPatient.dob,

            insurance: currentPayer,

            memberId: selectedPatient.memberId || "",

            serviceDate:
                document.getElementById("serviceDate").value,

            provider:
                document.getElementById("provider").value.trim(),

            visitType:
                document.getElementById("visitType").value,

            diagnosis:
                document.getElementById("diagnosis").value.trim(),

            cpt: currentCpt,

            units:
                Number(document.getElementById("units").value),

            charge:
                Number(document.getElementById("charge").value),

            status:
                document.getElementById("encounterStatus").value,

            guardDecision: sameGuardInputs
                ? existingEncounter.guardDecision || ""
                : auditMatchesCurrentEncounter
                    ? latestClaimGuardAudit.decision || ""
                    : "",

            guardAuditId: sameGuardInputs
                ? existingEncounter.guardAuditId || null
                : auditMatchesCurrentEncounter
                    ? latestClaimGuardAudit.id || null
                    : null,

            guardCheckedAt: sameGuardInputs
                ? existingEncounter.guardCheckedAt || ""
                : auditMatchesCurrentEncounter
                    ? latestClaimGuardAudit.checkedAt || ""
                    : "",

            guardVerificationSource: sameGuardInputs
                ? existingEncounter.guardVerificationSource || ""
                : auditMatchesCurrentEncounter
                    ? latestClaimGuardAudit.verificationSource || ""
                    : ""

        };

        if (existingIndex !== -1) {

            encounters[existingIndex] = encounter;

        } else {

            encounters.push(encounter);

        }

        localStorage.setItem(
            "assureMedEncounters",
            JSON.stringify(encounters)
        );

        editingEncounterId = null;
        latestClaimGuardAudit = null;

        newEncounterForm.reset();

        const submitButton =
            newEncounterForm.querySelector(
                'button[type="submit"]'
            );

        if (submitButton) {
            submitButton.textContent = "Save Encounter";
        }

        hideEncounterForm();

        renderEncounters();

        alert(
            existingIndex !== -1
                ? "Encounter updated successfully."
                : "Encounter saved successfully."
        );

    }
);
       
function renderEncounters(searchTerm = "") {

    encounterTable.innerHTML = "";


    const filteredEncounters =
        encounters.filter(encounter => {

            const search =
                searchTerm.toLowerCase();

            return (

                encounter.patientName
                    .toLowerCase()
                    .includes(search)

                ||

                encounter.provider
                    .toLowerCase()
                    .includes(search)

                ||

                encounter.serviceDate
                    .includes(search)

            );

        });


    encounterCount.textContent =
        `${filteredEncounters.length} encounter${
            filteredEncounters.length === 1
                ? ""
                : "s"
        }`;


    if (filteredEncounters.length === 0) {

        encounterTable.innerHTML = `

            <tr>

                <td colspan="8"
                    style="text-align:center; padding:30px;">

                    No encounters found.

                </td>

            </tr>

        `;

        return;

    }


    filteredEncounters.forEach(
        encounter => {

            const row =
                document.createElement("tr");


            row.innerHTML = `

                <td>
                    <strong>
                        ${encounter.patientName}
                    </strong>
                </td>

                <td>
                    ${encounter.serviceDate}
                </td>

                <td>
                    ${encounter.provider}
                </td>

                <td>
                    ${encounter.visitType}
                </td>

                <td>
                    ${encounter.cpt}
                </td>

                <td>
                    $${encounter.charge.toFixed(2)}
                </td>

                <td>

                    <span class="status">

                        ${encounter.status}

                    </span>

                </td>

                                <td>

                    <button
                        class="view-btn"
                        onclick="viewEncounter(${encounter.id})">
                        View
                    </button>

                    <button
                        class="edit-btn"
                        onclick="editEncounter(${encounter.id})">
                        Edit
                    </button>

                    <button
    class="delete-btn"
    onclick="deleteEncounter(${encounter.id})">
    Delete
</button>

                </td>

            `;

            encounterTable.appendChild(row);

        }
    );

}


function viewEncounter(id) {

    const encounter =
        encounters.find(
            item => item.id === id
        );


    if (!encounter) {

        return;

    }

    alert(

        `Patient: ${encounter.patientName}\n` +

        `Date of Service: ${encounter.serviceDate}\n` +

        `Provider: ${encounter.provider}\n` +

        `Visit Type: ${encounter.visitType}\n` +

        `Diagnosis: ${encounter.diagnosis || "Not provided"}\n` +

        `CPT: ${encounter.cpt}\n` +

        `Units: ${encounter.units}\n` +

        `Charge: $${encounter.charge.toFixed(2)}\n` +

        `Status: ${encounter.status}`

    );

}


encounterSearch.addEventListener(
    "input",
    function() {

        renderEncounters(
            encounterSearch.value
        );

    }
);


loadPatients();
renderEncounters();