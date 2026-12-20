// ==========================================
// ASSURE MED PLAN CONFIGURATION
// ==========================================

const ASSURE_MED_PLANS = {

    visibility: {

        id: "visibility",

        name: "Practice Visibility",

        price: 299,

        billing: "monthly",

        description:
            "Core revenue-cycle visibility for independent practices.",

        features: [

            "dashboard",

            "patients",

            "encounters",

            "claims-visibility",

            "revenue-overview"

        ]

    },


    workflow: {

        id: "workflow",

        name: "Revenue Workflow",

        price: 599,

        billing: "monthly",

        popular: true,

        description:
            "Connected revenue-cycle workflows for practices ready to strengthen collections.",

        features: [

            "dashboard",

            "patients",

            "encounters",

            "claims-visibility",

            "revenue-overview",

            "claim-guard",

            "claim-audit",

            "claims-center",

            "payment-posting",

            "revenue-reporting"

        ]

    },


    expansion: {

        id: "expansion",

        name: "Practice Expansion",

        price: 999,

        billing: "monthly",

        description:
            "Advanced revenue-cycle capabilities for growing provider organizations.",

        features: [

            "dashboard",

            "patients",

            "encounters",

            "claims-visibility",

            "revenue-overview",

            "claim-guard",

            "claim-audit",

            "claims-center",

            "payment-posting",

            "revenue-reporting",

            "multi-provider",

            "advanced-ar",

            "advanced-denials",

            "credentialing",

            "advanced-reporting"

        ]

    },


    enterprise: {

        id: "enterprise",

        name: "Enterprise",

        price: null,

        billing: "custom",

        description:
            "Configured revenue-cycle technology for larger organizations.",

        features: [

            "everything",

            "multi-location",

            "organization-reporting",

            "workflow-configuration",

            "implementation-support",

            "priority-support"

        ]

    }

};


// ==========================================
// GET PLAN
// ==========================================

function getAssureMedPlan(planId) {

    return ASSURE_MED_PLANS[planId] || null;

}


// ==========================================
// CHECK FEATURE ACCESS
// ==========================================

function planHasFeature(planId, feature) {

    const plan =
        getAssureMedPlan(planId);

    if (!plan) {

        return false;

    }

    if (
        plan.features.includes("everything")
    ) {

        return true;

    }

    return plan.features.includes(feature);

}