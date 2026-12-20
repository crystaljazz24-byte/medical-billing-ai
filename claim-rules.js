console.log("Assure Med Verified Claim Rules Loaded");


// =====================================================
// ASSURE MED VERIFIED CLAIM RULES
// =====================================================
//
// IMPORTANT:
// An empty rules database means HUMAN REVIEW.
//
// Do NOT add payer requirements here unless the
// requirement has been independently verified.
//
// =====================================================

window.assureMedClaimRules = [

    // VERIFIED RULES WILL BE ADDED HERE
    //
    // Example structure:
    //
    // {
    //     payer: "Example Payer",
    //     cpt: "90834",
    //
    //     referral: {
    //         required: false
    //     },
    //
    //     priorAuthorization: {
    //         required: true
    //     },
    //
    //     precertification: {
    //         required: false
    //     },
    //
    //     verificationDate: "2026-08-20",
    //
    //     verificationSource: "Verified payer documentation",
    //
    //     status: "VERIFIED"
    // }

];