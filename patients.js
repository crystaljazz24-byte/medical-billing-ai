// ==========================================
// ASSURE MED PATIENT MANAGEMENT
// ==========================================

let patients = JSON.parse(
    localStorage.getItem("assureMedPatients")
) || [];

const newPatientBtn =
    document.getElementById("newPatientBtn");

const patientFormPanel =
    document.getElementById("patientFormPanel");

const closePatientForm =
    document.getElementById("closePatientForm");

const cancelPatient =
    document.getElementById("cancelPatient");

const patientForm =
    document.getElementById("patientForm");

const patientTableBody =
    document.getElementById("patientTableBody");

const patientSearch =
    document.getElementById("patientSearch");

const patientCount =
    document.getElementById("patientCount");

const patientDetailsPanel =
    document.getElementById("patientDetailsPanel");

const patientDetails =
    document.getElementById("patientDetails");

const closePatientDetails =
    document.getElementById("closePatientDetails");


// ==========================================
// OPEN FORM
// ==========================================

newPatientBtn.addEventListener("click", () => {

    patientFormPanel.style.display = "block";

    patientFormPanel.scrollIntoView({
        behavior: "smooth"
    });

});


// ==========================================
// CLOSE FORM
// ==========================================

function closeForm() {

    patientFormPanel.style.display = "none";

    patientForm.reset();

}

closePatientForm.addEventListener(
    "click",
    closeForm
);

cancelPatient.addEventListener(
    "click",
    closeForm
);


// ==========================================
// SAVE PATIENT
// ==========================================

patientForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

       const patient = {

    id: Date.now(),

    firstName:
        document.getElementById("firstName").value.trim(),

    lastName:
        document.getElementById("lastName").value.trim(),

    dob:
        document.getElementById("dob").value,

    insurance:
        document.getElementById("insurance").value.trim(),

    memberId:
        document.getElementById("memberId").value.trim(),

    groupNumber:
        document.getElementById("groupNumber").value.trim(),

    relationship:
        document.getElementById("relationship").value,

    effectiveDate:
        document.getElementById("effectiveDate").value,

    payerPhone:
        document.getElementById("payerPhone").value.trim(),

        eligibilityStatus:
    document.getElementById("eligibilityStatus").value,

verifiedDate:
    document.getElementById("verifiedDate").value,

terminationDate:
    document.getElementById("terminationDate").value,

copay:
    document.getElementById("copay").value,

coinsurance:
    document.getElementById("coinsurance").value,

deductible:
    document.getElementById("deductible").value,

deductibleRemaining:
    document.getElementById("deductibleRemaining").value,

eligibilitySource:
    document.getElementById("eligibilitySource").value,

    phone:
        document.getElementById("phone").value.trim(),

    email:
        document.getElementById("email").value.trim(),

    status: "Active"

};
        patients.push(patient);


        localStorage.setItem(
            "assureMedPatients",
            JSON.stringify(patients)
        );


        closeForm();

        renderPatients();

    }
);


// ==========================================
// DISPLAY PATIENTS
// ==========================================

function renderPatients(searchTerm = "") {

    patientTableBody.innerHTML = "";


    const filteredPatients =
        patients.filter(patient => {

            const searchableText = (

                patient.firstName +
                " " +
                patient.lastName +
                " " +
                patient.dob +
                " " +
                patient.insurance

            ).toLowerCase();

            return searchableText.includes(
                searchTerm.toLowerCase()
            );

        });


    patientCount.textContent =
        `${filteredPatients.length} patient${
            filteredPatients.length === 1 ? "" : "s"
        }`;


    if (filteredPatients.length === 0) {

        patientTableBody.innerHTML = `

            <tr>

                <td colspan="6"
                    style="text-align:center;padding:40px;color:#6b7280;">

                    No patients found.

                </td>

            </tr>

        `;

        return;

    }


    filteredPatients.forEach(patient => {

        const row =
            document.createElement("tr");


        row.innerHTML = `

            <td>

                <div class="patient-name">

                    ${patient.firstName}
                    ${patient.lastName}

                </div>

            </td>

            <td>

                ${patient.dob}

            </td>

            <td>

                ${patient.insurance}

            </td>

            <td>

                ${patient.phone || "—"}

            </td>

            <td>

                <span class="status">

                    ${patient.status}

                </span>

            </td>

            <td>

                <button
                    class="view-btn"
                    onclick="viewPatient(${patient.id})">

                    View

                </button>

            </td>

        `;


        patientTableBody.appendChild(row);

    });

}


// ==========================================
// SEARCH
// ==========================================

patientSearch.addEventListener(
    "input",
    function() {

        renderPatients(this.value);

    }
);


// ==========================================
// VIEW PATIENT
// ==========================================

function viewPatient(id) {

    const patient =
        patients.find(
            patient => patient.id === id
        );


    if (!patient) return;


   patientDetails.innerHTML = `

    <div class="profile-section">

        <h3>Patient Information</h3>

        <div class="profile-grid">

            <div class="profile-item">
                <span>Patient Name</span>
                <strong>
                    ${patient.firstName} ${patient.lastName}
                </strong>
            </div>

            <div class="profile-item">
                <span>Date of Birth</span>
                <strong>
                    ${patient.dob}
                </strong>
            </div>

            <div class="profile-item">
                <span>Phone</span>
                <strong>
                    ${patient.phone || "Not provided"}
                </strong>
            </div>

            <div class="profile-item">
                <span>Email</span>
                <strong>
                    ${patient.email || "Not provided"}
                </strong>
            </div>

            <div class="profile-item">
                <span>Status</span>
                <strong>
                    ${patient.status}
                </strong>
            </div>

        </div>

    </div>

    <div class="profile-section">

    <h3>Eligibility & Benefits</h3>

    <div class="profile-grid">

        <div class="profile-item">

            <span>Eligibility Status</span>

            <strong>
                ${patient.eligibilityStatus || "Not Verified"}
            </strong>

        </div>


        <div class="profile-item">

            <span>Verification Date</span>

            <strong>
                ${patient.verifiedDate || "Not provided"}
            </strong>

        </div>


        <div class="profile-item">

            <span>Termination Date</span>

            <strong>
                ${patient.terminationDate || "Not provided"}
            </strong>

        </div>


        <div class="profile-item">

            <span>Copay</span>

            <strong>
                ${
                    patient.copay
                    ? "$" + Number(patient.copay).toFixed(2)
                    : "Not provided"
                }
            </strong>

        </div>


        <div class="profile-item">

            <span>Coinsurance</span>

            <strong>
                ${
                    patient.coinsurance
                    ? patient.coinsurance + "%"
                    : "Not provided"
                }
            </strong>

        </div>


        <div class="profile-item">

            <span>Deductible</span>

            <strong>
                ${
                    patient.deductible
                    ? "$" + Number(patient.deductible).toFixed(2)
                    : "Not provided"
                }
            </strong>

        </div>


        <div class="profile-item">

            <span>Deductible Remaining</span>

            <strong>
                ${
                    patient.deductibleRemaining
                    ? "$" + Number(patient.deductibleRemaining).toFixed(2)
                    : "Not provided"
                }
            </strong>

        </div>


        <div class="profile-item">

            <span>Eligibility Source</span>

            <strong>
                ${patient.eligibilitySource || "Not provided"}
            </strong>

        </div>

    </div>

</div>


    <div class="profile-section">

        <h3>Insurance Information</h3>

        <div class="profile-grid">

            <div class="profile-item">
                <span>Primary Payer</span>
                <strong>
                    ${patient.insurance || "Not provided"}
                </strong>
            </div>

            <div class="profile-item">
                <span>Member ID</span>
                <strong>
                    ${patient.memberId || "Not provided"}
                </strong>
            </div>

            <div class="profile-item">
                <span>Group Number</span>
                <strong>
                    ${patient.groupNumber || "Not provided"}
                </strong>
            </div>

            <div class="profile-item">
                <span>Subscriber Relationship</span>
                <strong>
                    ${patient.relationship || "Not provided"}
                </strong>
            </div>

            <div class="profile-item">
                <span>Effective Date</span>
                <strong>
                    ${patient.effectiveDate || "Not provided"}
                </strong>
            </div>

            <div class="profile-item">
                <span>Payer Phone</span>
                <strong>
                    ${patient.payerPhone || "Not provided"}
                </strong>
            </div>

        </div>

    </div>

`;

    patientDetailsPanel.style.display =
        "block";


    patientDetailsPanel.scrollIntoView({
        behavior: "smooth"
    });

}


closePatientDetails.addEventListener(
    "click",
    () => {

        patientDetailsPanel.style.display =
            "none";

    }
);


// ==========================================
// INITIAL LOAD
// ==========================================

renderPatients();