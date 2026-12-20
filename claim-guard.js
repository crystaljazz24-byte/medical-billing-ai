console.log("Assure Med Claim Guard Loaded");


// ==========================================
// LOAD VERIFIED CLAIM RULES
// ==========================================

window.assureMedClaimRules =
    JSON.parse(
        localStorage.getItem("assureMedClaimRules")
    ) || [];


// ==========================================
// FIND VERIFIED CLAIM RULE
// ==========================================

function findVerifiedClaimRule(payer, code) {

    const rules =
        window.assureMedClaimRules || [];

    return rules.find(rule =>

        rule.status === "VERIFIED"

        &&

        rule.payer.toLowerCase() ===
        payer.toLowerCase()

        &&

        rule.cpt.toLowerCase() ===
        code.toLowerCase()

    );

}


// =====================================================
// CLAIM GUARD DECISION ENGINE
// =====================================================

function checkClaimGuard(claim) {


    // ================================================
    // 1. PAYER REQUIRED
    // ================================================

    if (!claim.payer) {

        return {

            decision: "REVIEW",

            reason:
                "The patient's insurance payer could not be identified.",

            action:
                "Verify the patient's insurance information before claim submission."

        };

    }


    // ================================================
    // 2. CPT REQUIRED
    // ================================================

    if (!claim.code) {

        return {

            decision: "BLOCK",

            reason:
                "No CPT or procedure code was entered.",

            action:
                "Enter the CPT or procedure code before continuing."

        };

    }


    // ================================================
    // 3. FIND VERIFIED RULE
    // ================================================

    const verifiedRule =
        findVerifiedClaimRule(
            claim.payer,
            claim.code
        );


    // ================================================
    // 4. NO VERIFIED RULE = HUMAN REVIEW
    // ================================================

    if (!verifiedRule) {

        return {

            decision: "REVIEW",

            reason:
                `Assure Med does not currently have a verified requirement rule for ${claim.payer} and CPT ${claim.code}.`,

            action:
                "Verify the payer's referral, prior authorization, and precertification requirements before submitting the claim."

        };

    }


    // ================================================
    // 5. REFERRAL
    // ================================================

    if (
        verifiedRule.referral?.required === true
    ) {

        if (!claim.referralNumber) {

            return {

                decision: "BLOCK",

                reason:
                    `A verified referral requirement exists for ${claim.payer} and CPT ${claim.code}. No referral number was entered.`,

                action:
                    "Obtain and enter the referral number before claim submission."

            };

        }

    }

// ================================================
// 6. PRIOR AUTHORIZATION
// ================================================

if (
    verifiedRule.priorAuthorization?.required === true
) {

    if (!claim.authorizationNumber) {

        return {

            decision: "BLOCK",

            reason:
                `A verified prior authorization requirement exists for ${claim.payer} and CPT ${claim.code}. No authorization number was entered.`,

            action:
                "Obtain and enter the authorization number before claim submission."

        };

    }

}


// ================================================
// 7. PRECERTIFICATION
// ================================================

if (
    verifiedRule.precertification?.required === true
) {

    if (!claim.precertificationNumber) {

        return {

            decision: "BLOCK",

            reason:
                `A verified precertification requirement exists for ${claim.payer} and CPT ${claim.code}. No precertification number was entered.`,

            action:
                "Obtain and enter the precertification number before claim submission."

        };

    }

}


// ================================================
// 8. VERIFIED REQUIREMENTS SATISFIED
// ================================================



return {
    decision: "CLEAR",

    reason:
        `Verified payer requirements for ${claim.payer} and CPT ${claim.code} were satisfied.`,

    action:
        "Verified requirements satisfied. Claim may proceed to the next workflow step.",

    verificationDate:
        verifiedRule.verificationDate,

      verificationSource:
        verifiedRule.verificationSource
};

}