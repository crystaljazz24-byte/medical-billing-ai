console.log("Assure Med Dashboard Loaded");


// ==========================================
// LOAD CURRENT PRACTICE
// ==========================================

let currentPractice = null;

try {

    currentPractice =
        JSON.parse(
            localStorage.getItem(
                "assureMedCurrentPractice"
            )
        );

} catch (error) {

    console.error(
        "Unable to load current Assure Med practice:",
        error
    );

}


// ==========================================
// CHECK PRACTICE
// ==========================================

if (!currentPractice) {

    console.warn(
        "No active Assure Med practice was found."
    );

} else {

    console.log(
        "Current Assure Med Practice:",
        currentPractice
    );

}


// ==========================================
// PRACTICE INFORMATION
// ==========================================

if (currentPractice) {

    console.log(
        "Practice:",
        currentPractice.practiceName
    );

    console.log(
        "Practice Type:",
        currentPractice.practiceType
    );

    console.log(
        "Providers:",
        currentPractice.providerCount
    );

}


// ==========================================
// SUBSCRIPTION INFORMATION
// ==========================================

if (
    currentPractice &&
    currentPractice.plan
) {

    console.log(
        "Assure Med Plan:",
        currentPractice.plan.name
    );

    console.log(
        "Plan Price:",
        "$" +
        currentPractice.plan.price +
        "/month"
    );

    console.log(
        "Plan Status:",
        currentPractice.plan.status
    );

}


/* ==========================================
   REVENUE OPPORTUNITY FINDER
========================================== */

function loadRevenueOpportunities() {
    const money = (amount) =>
        new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD"
        }).format(amount);

    let claims = [];

    try {
        const savedClaims = localStorage.getItem("assureMedClaims");
        claims = savedClaims ? JSON.parse(savedClaims) : [];

        if (!Array.isArray(claims)) {
            claims = [];
        }
    } catch (error) {
        console.error("Unable to load Assure Med claims:", error);

        document.getElementById("opportunity-data-note").textContent =
            "Unable to read claim records. Please check the saved claims data.";

        return;
    }

    const attentionStatuses = ["REVIEW", "BLOCKED", "REJECTED"];

    const attentionClaims = claims.filter((claim) =>
        attentionStatuses.includes(
            String(claim.status || "").toUpperCase()
        )
    );

    const readyStatuses = ["READY", "PREPARED"];

    const readyClaims = claims.filter((claim) =>
        readyStatuses.includes(
            String(claim.status || "").toUpperCase()
        )
    );

    // Update the top dashboard KPI cards
    const totalCharges = claims.reduce((total, claim) => {
        const charge = Number(claim.charge);
        return total + (
            Number.isFinite(charge) ? charge : 0
        );
    }, 0);

    document.getElementById("kpi-total-charges").textContent =
        money(totalCharges);

    document.getElementById("kpi-total-claims").textContent =
        claims.length;

    document.getElementById("kpi-attention-claims").textContent =
        attentionClaims.length;

    document.getElementById("kpi-ready-claims").textContent =
        readyClaims.length;

        
    // ==========================================
    // UPDATE TODAY'S WORK QUEUE
    // ==========================================

    document.getElementById("queue-awaiting-submission").textContent =
        readyClaims.length;

         const followUpStatuses = ["REVIEW", "BLOCKED", "REJECTED"];

    const followUpCount = claims.filter((claim) =>
        followUpStatuses.includes(
            String(claim.status || "").toUpperCase()
        )
    ).length;

    document.getElementById("queue-needing-follow-up").textContent =
        followUpCount;    
   
    // ==========================================
    // UPDATE DASHBOARD ALERTS
    // ==========================================

    const alertsContainer = document.getElementById("dashboard-alerts");


    const alertGroups = [
        {
            status: "BLOCKED",
            label: "Blocked claims",
            action: "Review Claim Guard findings and resolve blocking issues."
        },
        {
            status: "REJECTED",
            label: "Rejected claims",
            action: "Review rejection details and determine the necessary correction."
        },
        {
            status: "REVIEW",
            label: "Claims needing review",
            action: "Check claim details and supporting documentation."
        }
    ];

    const activeAlerts = alertGroups
        .map((group) => ({
            ...group,
            count: claims.filter((claim) =>
                String(claim.status || "").toUpperCase() === group.status
            ).length
        }))
        .filter((group) => group.count > 0);

    alertsContainer.replaceChildren();

    if (activeAlerts.length === 0) {
        alertsContainer.textContent =
            "✓ No claims currently require review, correction, or unblocking.";
    } else {
        activeAlerts.forEach((alert) => {
           
const item = document.createElement("p");
item.style.marginBottom = "10px";

const message = document.createElement("span");
message.textContent =
    `⚠️ ${alert.label}: ${alert.count}. ${alert.action} `;

const link = document.createElement("a");
link.href = "claims-center.html";
link.textContent = "Open Claims Center";
link.style.display = "inline-block";
link.style.marginLeft = "6px";
link.style.color = "#2563eb";
link.style.fontWeight = "600";
link.style.textDecoration = "none";

item.append(message, link);
alertsContainer.appendChild(item);

        });
    }

    const attentionCharges = attentionClaims.reduce((total, claim) => {
        const charge = Number(claim.charge);
        return total + (Number.isFinite(charge) ? charge : 0);
    }, 0);

    document.getElementById("opportunity-attention-count").textContent =
        attentionClaims.length;

    document.getElementById("opportunity-attention-charges").textContent =
        money(attentionCharges);

    document.getElementById("opportunity-ready-count").textContent =
        readyClaims.length;

    const list = document.getElementById("opportunity-list");
    list.replaceChildren();

    const actionGroups = [
        {
            title: "Review claims flagged for review",
            description: "Check documentation and claim details before submission.",
            statuses: ["REVIEW"]
        },
        {
            title: "Resolve blocked claims",
            description: "Review Claim Guard findings and correct blocking issues.",
            statuses: ["BLOCKED"]
        },
        {
            title: "Follow up on rejected claims",
            description: "Review rejection details and determine the appropriate correction.",
            statuses: ["REJECTED"]
        },

        {
            title: "Prepare claims for submission",
            description: "Review ready or prepared claims in the Claims Center.",
            statuses: ["READY", "PREPARED"]
        }
    ];

    let actionsShown = 0;

    actionGroups.forEach((group) => {
        const matchingClaims = claims.filter((claim) =>
            group.statuses.includes(
                String(claim.status || "").toUpperCase()
            )
        );

        if (matchingClaims.length === 0) {
            return;
        }

        const item = document.createElement("li");
        item.className = "opportunity-item";

        const content = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = group.title;

        const description = document.createElement("p");
        description.textContent =
            `${group.description} ${matchingClaims.length} claim(s) identified.`;

        content.append(heading, description);

        const count = document.createElement("span");
        count.className = "opportunity-count";
        count.textContent = `${matchingClaims.length} claim(s)`;

        item.append(content, count);
        list.appendChild(item);

        actionsShown++;
    });

    if (actionsShown === 0) {
        const empty = document.createElement("li");
        empty.className = "opportunity-empty";
        empty.textContent = claims.length === 0
            ? "No saved claims found. Add a demo claim in the Claims Center to see opportunities here."
            : "No claims currently match these action categories.";

        list.appendChild(empty);
    }

    document.getElementById("opportunity-data-note").textContent =
        `Based on ${claims.length} saved claim(s) in this browser. ` +
        "Charge totals are not payment-adjusted balances.";
}

document.addEventListener("DOMContentLoaded", loadRevenueOpportunities);
