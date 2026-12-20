console.log("Assure Med Claim Rules Manager Loaded");


// =====================================================
// LOAD SAVED RULES
// =====================================================

let claimRules =
    JSON.parse(
        localStorage.getItem("assureMedClaimRules")
    ) || [];


// =====================================================
// PAGE ELEMENTS
// =====================================================

const claimRuleForm =
    document.getElementById("claimRuleForm");

const claimRulesTable =
    document.getElementById("claimRulesTable");


// =====================================================
// SAVE RULE
// =====================================================

claimRuleForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();


        const payer =
            document
                .getElementById("rulePayer")
                .value
                .trim();


        const cpt =
            document
                .getElementById("ruleCpt")
                .value
                .trim();


        const verificationDate =
            document
                .getElementById("verificationDate")
                .value;


        const verificationSource =
            document
                .getElementById("verificationSource")
                .value;


        const verificationNotes =
            document
                .getElementById("verificationNotes")
                .value
                .trim();


        const referralRequired =
            document
                .getElementById("referralRequired")
                .checked;


        const priorAuthorizationRequired =
            document
                .getElementById("priorAuthorizationRequired")
                .checked;


        const precertificationRequired =
            document
                .getElementById("precertificationRequired")
                .checked;


        const rule = {

            id: Date.now(),

            payer: payer,

            cpt: cpt,

            referral: {

                required:
                    referralRequired

            },

            priorAuthorization: {

                required:
                    priorAuthorizationRequired

            },

            precertification: {

                required:
                    precertificationRequired

            },

            verificationDate:
                verificationDate,

            verificationSource:
                verificationSource,

            verificationNotes:
                verificationNotes,

            status:
                "VERIFIED"

        };


        claimRules.push(rule);


        localStorage.setItem(
            "assureMedClaimRules",
            JSON.stringify(claimRules)
        );


        // Make the rules available to Claim Guard
        window.assureMedClaimRules =
            claimRules;


        claimRuleForm.reset();


        renderClaimRules();


        alert(
            "Verified Claim Guard rule saved successfully."
        );

    }
);


// =====================================================
// DISPLAY RULES
// =====================================================

function renderClaimRules() {

    claimRulesTable.innerHTML = "";


    if (claimRules.length === 0) {

        claimRulesTable.innerHTML = `

            <tr>

                <td colspan="6"
                    style="text-align:center; padding:30px;">

                    No verified rules have been created yet.

                </td>

            </tr>

        `;

        return;

    }


    claimRules.forEach(rule => {

        const row =
            document.createElement("tr");


        row.innerHTML = `

            <td>
                ${rule.payer}
            </td>

            <td>
                ${rule.cpt}
            </td>

            <td>
                ${rule.referral.required
                    ? "Required"
                    : "Not Required"}
            </td>

            <td>
                ${rule.priorAuthorization.required
                    ? "Required"
                    : "Not Required"}
            </td>

            <td>
                ${rule.precertification.required
                    ? "Required"
                    : "Not Required"}
            </td>

            <td>

                <span class="verified-badge">
                    VERIFIED
                </span>

            </td>

        `;


        claimRulesTable.appendChild(row);

    });

}


// =====================================================
// INITIALIZE
// =====================================================

window.assureMedClaimRules =
    claimRules;

renderClaimRules();