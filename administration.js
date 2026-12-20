console.log("Assure Med Administration Loaded");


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
        "Unable to load current practice:",
        error
    );

}


// ==========================================
// ELEMENTS
// ==========================================

const practiceName =
    document.getElementById("practiceName");

const practiceType =
    document.getElementById("practiceType");

const providerCount =
    document.getElementById("providerCount");

const planName =
    document.getElementById("planName");

const planStatus =
    document.getElementById("planStatus");

const usersContainer =
    document.getElementById("usersContainer");

const providersContainer =
    document.getElementById("providersContainer");


// ==========================================
// DISPLAY PRACTICE
// ==========================================

if (currentPractice) {

    practiceName.textContent =
        currentPractice.practiceName ||
        "Practice";

    practiceType.textContent =
        currentPractice.practiceType ||
        "Not specified";

    providerCount.textContent =
        currentPractice.providerCount ||
        "Not specified";


    if (currentPractice.plan) {

        planName.textContent =
            currentPractice.plan.name ||
            "Assure Med Plan";

        planStatus.textContent =
            currentPractice.plan.status ||
            "ACTIVE";

    } else {

        planName.textContent =
            "No plan";

        planStatus.textContent =
            "Not configured";

    }

}


function loadUsers() {

    if (
        !currentPractice ||
        !Array.isArray(currentPractice.users) ||
        currentPractice.users.length === 0
    ) {

        usersContainer.innerHTML = `
            <div class="empty-state">
                No users have been added yet.
            </div>
        `;

        return;
    }


    usersContainer.innerHTML =
        currentPractice.users
            .map(user => `

                <div class="user-management-row">

                    <div class="user-management-info">

                        <div class="user-management-role">
                            ${escapeLogText(user.role || "USER")}
                        </div>

                        <div class="user-management-name">
                            ${escapeLogText(user.firstName || "")}
                            ${escapeLogText(user.lastName || "")}
                        </div>

                        <div class="user-management-email">
                            ${escapeLogText(user.email || "")}
                        </div>

                    </div>


                    <div class="user-management-status">

                        <span class="user-status-badge ${
                            String(user.status || "ACTIVE").toLowerCase()
                        }">
                            ${escapeLogText(user.status || "ACTIVE")}
                        </span>

                    </div>


                    <div class="user-management-actions">

                        <button
                            type="button"
                            class="secondary-admin-button user-edit-button"
                            data-user-id="${escapeLogText(user.id)}"
                        >
                            Edit
                        </button>

                    </div>

                </div>

            `)
            .join("");


    /* ------------------------------------------
       EDIT USER BUTTONS
    ------------------------------------------ */

  const editButtons =
    usersContainer.querySelectorAll(
        ".user-edit-button"
    );


editButtons.forEach(function(button) {

    button.addEventListener(
        "click",
        function(event) {

            event.preventDefault();

            console.log(
    "EDIT USER SAVE SUBMIT FIRED"
);
            event.stopPropagation();

            const userId =
                button.getAttribute(
                    "data-user-id"
                );

            console.log(
                "EDIT BUTTON CLICKED"
            );

            console.log(
                "User ID:",
                userId
            );

            openEditUserModal(userId);

        }
    );

});


} // CLOSE loadUsers()


/* ==========================================
   EDIT USER MODAL
========================================== */

const editUserModal = document.getElementById("editUserModal");
const editUserForm = document.getElementById("editUserForm");

function openEditUserModal(userId) {
    if (!currentPractice || !Array.isArray(currentPractice.users)) {
        alert("Unable to load users for this practice.");
        return;
    }

    const user = currentPractice.users.find(
        item => String(item.id) === String(userId)
    );

    if (!user) {
        alert("User not found. Please refresh and try again.");
        return;
    }

    document.getElementById("editUserId").value = user.id;
    document.getElementById("editUserFirstName").value = user.firstName || "";
    document.getElementById("editUserLastName").value = user.lastName || "";
    document.getElementById("editUserEmail").value = user.email || "";
    document.getElementById("editUserRole").value = user.role || "";
    document.getElementById("editUserStatus").value = user.status || "ACTIVE";

    editUserModal.hidden = false;

    document.getElementById("editUserFirstName").focus();

    console.log("Edit User modal opened:", user.id);
}

/* ==========================================
   SAVE EDITED USER
========================================== */

if (editUserForm) {
    editUserForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const userId = document.getElementById("editUserId").value;

        const user = currentPractice?.users?.find(
            item => String(item.id) === String(userId)
        );

        if (!user) {
            alert("Unable to save changes. User not found.");
            return;
        }

        const firstName = document.getElementById("editUserFirstName").value.trim();
        const lastName = document.getElementById("editUserLastName").value.trim();
        const email = document.getElementById("editUserEmail").value.trim().toLowerCase();
        const role = document.getElementById("editUserRole").value;
        const status = document.getElementById("editUserStatus").value;

        if (!firstName || !lastName || !email || !role) {
            alert("Please complete all required fields.");
            return;
        }

        const duplicate = currentPractice.users.find(
            item =>
                String(item.id) !== String(userId) &&
                String(item.email || "").toLowerCase() === email
        );

        if (duplicate) {
            alert("Another user already has this email address.");
            return;
        }

        user.firstName = firstName;
        user.lastName = lastName;
        user.email = email;
        user.role = role;
        user.status = status;

        localStorage.setItem(
            "assureMedCurrentPractice",
            JSON.stringify(currentPractice)
        );

        editUserModal.hidden = true;

        if (typeof loadUsers === "function") {
            loadUsers();
        }

        if (typeof recordAssureMedEvent === "function") {
            recordAssureMedEvent(
                "Practice Data",
                `User updated: ${firstName} ${lastName}`,
                "SUCCESS"
            );
        }

        alert("User details updated successfully!");
        console.log("User updated:", user);
    });
}

/* ==========================================
   CLOSE EDIT USER MODAL
========================================== */

function closeEditUserModal() {
    if (editUserModal) {
        editUserModal.hidden = true;
    }
}

document.getElementById("closeEditUserButton")?.addEventListener(
    "click",
    closeEditUserModal
);

document.getElementById("cancelEditUserButton")?.addEventListener(
    "click",
    closeEditUserModal
);


// ==========================================
// PROVIDER EDIT STATE
// ==========================================

let editingProviderId = null;


// ==========================================
// LOAD PROVIDERS
// ==========================================

function loadProviders() {

    if (
        !currentPractice ||
        !Array.isArray(currentPractice.providers) ||
        currentPractice.providers.length === 0
    ) {

        providersContainer.innerHTML = `
            <div class="empty-state">
                No providers have been added yet.
            </div>
        `;

        return;
    }


        providersContainer.innerHTML =
        currentPractice.providers
            .map(provider => `

                <div class="activity-row">

                    <span>
                        ${provider.credentials || "Provider"}
                    </span>

                    <strong>
                        ${provider.firstName || ""}
                        ${provider.lastName || ""}
                        <br>
                        <small>
                            ${provider.specialty || ""}
                        </small>
                    </strong>

                    <small>
                        ${provider.status || "ACTIVE"}
                    </small>

                    <button
                        type="button"
                        class="secondary-admin-button provider-edit-button"
                        data-provider-id="${escapeLogText(provider.id)}"
                    >
                        Edit
                    </button>

                </div>

            `)
            .join("");

       /* ------------------------------------------
       EDIT PROVIDER BUTTONS
    ------------------------------------------ */

    const editProviderButtons =
        providersContainer.querySelectorAll(
            ".provider-edit-button"
        );


    editProviderButtons.forEach(function(button) {

        button.addEventListener(
            "click",
            function(event) {

                event.preventDefault();

                const providerId =
                    button.getAttribute(
                        "data-provider-id"
                    );

                console.log(
                    "PROVIDER EDIT BUTTON CLICKED"
                );

                console.log(
                    "Provider ID:",
                    providerId
                );

                openEditProviderModal(
                    providerId
                );

            }
        );

    });

}

/* ==========================================
   OPEN EDIT PROVIDER MODAL
========================================== */

function openEditProviderModal(providerId) {

    if (
        !currentPractice ||
        !Array.isArray(currentPractice.providers)
    ) {

        alert(
            "Unable to edit provider. Practice providers could not be loaded."
        );

        return;

    }


    const provider =
        currentPractice.providers.find(
            item =>
                String(item.id) ===
                String(providerId)
        );


    if (!provider) {

        alert(
            "The selected provider could not be found."
        );

        return;

    }


    editingProviderId =
        provider.id;


    document.getElementById(
        "providerFirstName"
    ).value =
        provider.firstName || "";


    document.getElementById(
        "providerLastName"
    ).value =
        provider.lastName || "";


    document.getElementById(
        "providerCredentials"
    ).value =
        provider.credentials || "";


    document.getElementById(
        "providerSpecialty"
    ).value =
        provider.specialty || "";


    document.getElementById(
        "providerNPI"
    ).value =
        provider.npi || "";


    document.getElementById(
        "providerStatus"
    ).value =
        provider.status || "ACTIVE";


    document.getElementById(
        "providerEffectiveDate"
    ).value =
        provider.effectiveDate || "";


    const modalTitle =
        document.getElementById(
            "addProviderTitle"
        );

    if (modalTitle) {

        modalTitle.textContent =
            "Edit Practice Provider";

    }


   if (addProviderModal) {

    addProviderModal.hidden =
        false;

}



    const firstName =
        document.getElementById(
            "providerFirstName"
        );

    if (firstName) {

        firstName.focus();

    }


    console.log(
        "Assure Med Editing Provider:",
        provider
    );

}

// ==========================================
// INITIALIZE
// ==========================================

loadUsers();

loadProviders();


// ==========================================
// DEBUG INFORMATION
// ==========================================

console.log(
    "Current Assure Med Practice:",
    currentPractice
);

console.log(
    "Users:",
    currentPractice?.users || []
);

console.log(
    "Providers:",
    currentPractice?.providers || []
);

/* ==========================================
   ASSURE MED SYSTEM HEALTH
========================================== */

function runAssureMedSystemHealth() {

    console.log("Assure Med System Health Check Started");

    const overallStatus =
        document.getElementById("overallSystemStatus");

    const healthApplication =
        document.getElementById("healthApplication");

    const healthPractice =
        document.getElementById("healthPractice");

    const healthAuthentication =
        document.getElementById("healthAuthentication");

    const healthClaims =
        document.getElementById("healthClaims");

    const healthPayments =
        document.getElementById("healthPayments");

    const healthReporting =
        document.getElementById("healthReporting");


    const results = [];


    /* ------------------------------------------
       HELPER
    ------------------------------------------ */

    function setHealthStatus(element, healthy) {

        if (!element) {
            return;
        }

        if (healthy) {

            element.textContent = "✓ Operational";

            element.style.background = "#eef8f2";
            element.style.color = "#087b42";

        } else {

            element.textContent = "⚠ Attention";

            element.style.background = "#fff7ed";
            element.style.color = "#c2410c";

        }

    }


    /* ------------------------------------------
       APPLICATION CHECK
    ------------------------------------------ */

    const applicationHealthy =
        document.readyState === "complete" ||
        document.readyState === "interactive";

    setHealthStatus(
        healthApplication,
        applicationHealthy
    );

    results.push(applicationHealthy);


    /* ------------------------------------------
       PRACTICE DATA CHECK
    ------------------------------------------ */

    let practiceHealthy = false;

    try {

        const currentPractice =
            localStorage.getItem(
                "assureMedCurrentPractice"
            );

        practiceHealthy =
            !!currentPractice &&
            JSON.parse(currentPractice);

    } catch (error) {

        console.error(
            "Practice data health check failed:",
            error
        );

        practiceHealthy = false;
    }

    setHealthStatus(
        healthPractice,
        practiceHealthy
    );

    results.push(!!practiceHealthy);


    /* ------------------------------------------
       AUTHENTICATION CHECK
    ------------------------------------------ */

    let authenticationHealthy = false;

    try {

        const currentPractice =
            localStorage.getItem(
                "assureMedCurrentPractice"
            );

        authenticationHealthy =
            !!currentPractice;

    } catch (error) {

        console.error(
            "Authentication health check failed:",
            error
        );

        authenticationHealthy = false;
    }

    setHealthStatus(
        healthAuthentication,
        authenticationHealthy
    );

    results.push(authenticationHealthy);


    /* ------------------------------------------
       STORAGE / MODULE CHECK
       
       These are prototype environment checks.
       They confirm that the application can
       access its local data layer.
    ------------------------------------------ */

    let storageHealthy = false;

    try {

        const testKey =
            "assureMedHealthCheck";

        localStorage.setItem(
            testKey,
            "OK"
        );

        const testValue =
            localStorage.getItem(testKey);

        localStorage.removeItem(testKey);

        storageHealthy =
            testValue === "OK";

    } catch (error) {

        console.error(
            "Assure Med storage check failed:",
            error
        );

        storageHealthy = false;
    }


    /* ------------------------------------------
       CLAIMS
    ------------------------------------------ */

    setHealthStatus(
        healthClaims,
        storageHealthy
    );

    results.push(storageHealthy);


    /* ------------------------------------------
       PAYMENTS
    ------------------------------------------ */

    setHealthStatus(
        healthPayments,
        storageHealthy
    );

    results.push(storageHealthy);


    /* ------------------------------------------
       REPORTING
    ------------------------------------------ */

    setHealthStatus(
        healthReporting,
        storageHealthy
    );

    results.push(storageHealthy);


    /* ------------------------------------------
       OVERALL SYSTEM STATUS
    ------------------------------------------ */

    const allHealthy =
        results.every(
            result => result === true
        );


    if (overallStatus) {

        if (allHealthy) {

            overallStatus.textContent =
                "✓ All Systems Operational";

            overallStatus.style.background =
                "#eef8f2";

            overallStatus.style.color =
                "#087b42";

        } else {

            overallStatus.textContent =
                "⚠ Attention Required";

            overallStatus.style.background =
                "#fff7ed";

            overallStatus.style.color =
                "#c2410c";
        }
    }


    console.log(
        "Assure Med System Health Results:",
        {
            application: applicationHealthy,
            practiceData: practiceHealthy,
            authentication: authenticationHealthy,
            claims: storageHealthy,
            payments: storageHealthy,
            reporting: storageHealthy,
            overall: allHealthy
        }
    );
}


/* ==========================================
   START HEALTH CHECK
========================================== */

if (
    document.readyState === "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        runAssureMedSystemHealth
    );

} else {

    runAssureMedSystemHealth();

}

/* ==========================================
   ASSURE MED TROUBLESHOOTING LOG
========================================== */

const ASSURE_MED_LOG_KEY =
    "assureMedTroubleshootingLogs";


function getAssureMedLogs() {

    try {

        return JSON.parse(
            localStorage.getItem(
                ASSURE_MED_LOG_KEY
            )
        ) || [];

    } catch (error) {

        console.error(
            "Unable to load troubleshooting logs:",
            error
        );

        return [];
    }
}


function saveAssureMedLogs(logs) {

    localStorage.setItem(
        ASSURE_MED_LOG_KEY,
        JSON.stringify(logs)
    );

}


function createReferenceId(moduleName) {

    const moduleCode =
        moduleName
            .replace(/[^a-zA-Z]/g, "")
            .substring(0, 8)
            .toUpperCase();

    const randomPart =
        Math.random()
            .toString(36)
            .substring(2, 8)
            .toUpperCase();

    return (
        "AM-" +
        moduleCode +
        "-" +
        randomPart
    );

}


function recordAssureMedEvent(
    moduleName,
    eventDescription,
    status = "SUCCESS"
) {

    const logs =
        getAssureMedLogs();

    const event = {

        id:
            "LOG-" +
            Date.now(),

        referenceId:
            createReferenceId(
                moduleName
            ),

        module:
            moduleName,

        event:
            eventDescription,

        status:
            status,

        createdAt:
            new Date().toISOString()

    };


    logs.unshift(event);


    // Keep the prototype log manageable.
    const limitedLogs =
        logs.slice(0, 100);


    saveAssureMedLogs(
        limitedLogs
    );


    console.log(
        "Assure Med Event Recorded:",
        event
    );


    renderAssureMedLogs();


    return event;
}


function renderAssureMedLogs() {

    const container =
        document.getElementById(
            "troubleshootingLogContainer"
        );

    if (!container) {
        return;
    }


    const logs =
        getAssureMedLogs();


    if (!logs.length) {

        container.innerHTML = `
            <div class="empty-state">
                No troubleshooting events recorded yet.
            </div>
        `;

        updateTroubleshootingSummary(
            logs
        );

        return;
    }


    container.innerHTML =
        logs.map(function(log) {

            const date =
                new Date(
                    log.createdAt
                );

            const time =
                date.toLocaleTimeString(
                    [],
                    {
                        hour: "numeric",
                        minute: "2-digit"
                    }
                );


            const statusClass =
                log.status.toLowerCase();


            return `

                <div class="troubleshooting-log-row">

                    <div class="log-time">
                        ${time}
                    </div>


                    <div class="log-module">
                        ${escapeLogText(log.module)}
                    </div>


                    <div>

                        <div class="log-event">
                            ${escapeLogText(log.event)}
                        </div>

                        <div class="log-reference">
                            Reference:
                            ${escapeLogText(log.referenceId)}
                        </div>

                    </div>


                    <div>

                        <span
                            class="log-status ${statusClass}"
                        >
                            ${escapeLogText(log.status)}
                        </span>

                    </div>

                </div>

            `;

        }).join("");


    updateTroubleshootingSummary(
        logs
    );

}

/* ==========================================
   TROUBLESHOOTING FILTER CONTROLS
========================================== */

function applyTroubleshootingFilters() {
    const searchInput = document.getElementById("troubleshootingSearch");
    const moduleFilter = document.getElementById("troubleshootingModuleFilter");
    const statusFilter = document.getElementById("troubleshootingStatusFilter");

    const searchText = (searchInput?.value || "").trim().toLowerCase();
    const selectedModule = moduleFilter?.value || "ALL";
    const selectedStatus = (statusFilter?.value || "ALL")
        .replace(/\s+/g, "")
        .toUpperCase();

    const rows = document.querySelectorAll(
        "#troubleshootingLogContainer .troubleshooting-log-row"
    );

    rows.forEach(function(row) {
        const moduleText =
            row.querySelector(".log-module")?.textContent.trim() || "";

        const statusText = (
            row.querySelector(".log-status")?.textContent || ""
        ).replace(/\s+/g, "").toUpperCase();

        const rowText = row.textContent.toLowerCase();

        const matchesSearch =
            !searchText || rowText.includes(searchText);

        const matchesModule =
            selectedModule === "ALL" || moduleText === selectedModule;

        const matchesStatus =
            selectedStatus === "ALL" || statusText === selectedStatus;

        row.hidden = !(
            matchesSearch && matchesModule && matchesStatus
        );
    });
}

document.getElementById("troubleshootingSearch")?.addEventListener(
    "input", applyTroubleshootingFilters
);

const troubleshootingModuleFilter =
    document.getElementById("troubleshootingModuleFilter");

if (troubleshootingModuleFilter) {
    troubleshootingModuleFilter.addEventListener("change", function () {
        console.log("Applying module filter:", this.value);
        applyTroubleshootingFilters();
    });
}

document.getElementById("troubleshootingStatusFilter")?.addEventListener(
    "change", applyTroubleshootingFilters
);

document.getElementById("clearTroubleshootingFilters")?.addEventListener(
    "click", function() {
        document.getElementById("troubleshootingSearch").value = "";
        document.getElementById("troubleshootingModuleFilter").value = "ALL";
        document.getElementById("troubleshootingStatusFilter").value = "ALL";

        applyTroubleshootingFilters();
    }
);



function updateTroubleshootingSummary(
    logs
) {

    const total =
        document.getElementById(
            "totalLogEvents"
        );

    const warnings =
        document.getElementById(
            "warningLogEvents"
        );

    const errors =
        document.getElementById(
            "errorLogEvents"
        );

    const lastDiagnostic =
        document.getElementById(
            "lastDiagnostic"
        );


    if (total) {

        total.textContent =
            logs.length;

    }


    if (warnings) {

        warnings.textContent =
            logs.filter(
                log =>
                    log.status === "WARNING"
            ).length;

    }


    if (errors) {

        errors.textContent =
            logs.filter(
                log =>
                    log.status === "ERROR"
            ).length;

    }


    if (lastDiagnostic) {

        const diagnostic =
            logs.find(
                log =>
                    log.module ===
                    "Diagnostics"
            );


        if (diagnostic) {

            const date =
                new Date(
                    diagnostic.createdAt
                );

            lastDiagnostic.textContent =
                date.toLocaleTimeString(
                    [],
                    {
                        hour: "numeric",
                        minute: "2-digit"
                    }
                );

        } else {

            lastDiagnostic.textContent =
                "Not run";

        }

    }

}


/* ==========================================
   SAFE TEXT HANDLING
========================================== */

function escapeLogText(value) {

    return String(value)

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#039;");

}


/* ==========================================
   DIAGNOSTICS
========================================== */

function runAssureMedDiagnostics() {

    const button =
        document.getElementById(
            "runDiagnosticsButton"
        );


    if (button) {

        button.classList.add(
            "diagnostic-running"
        );

        button.textContent =
            "Running Diagnostics...";

    }


    const results = [];


    /* ------------------------------------------
       APPLICATION
    ------------------------------------------ */

    results.push({

        module: "Application",

        event:
            "Administration module responded successfully",

        status: "SUCCESS"

    });


    /* ------------------------------------------
       PRACTICE DATA
    ------------------------------------------ */

    let practiceDataHealthy =
        false;

    try {

        const storedPractice =
            localStorage.getItem(
                "assureMedCurrentPractice"
            );

        if (storedPractice) {

            JSON.parse(
                storedPractice
            );

            practiceDataHealthy =
                true;
        }

    } catch (error) {

        practiceDataHealthy =
            false;

    }


    results.push({

        module: "Practice Data",

        event:
            practiceDataHealthy
                ? "Practice data loaded successfully"
                : "Practice data could not be loaded",

        status:
            practiceDataHealthy
                ? "SUCCESS"
                : "ERROR"

    });


    /* ------------------------------------------
       AUTHENTICATION
    ------------------------------------------ */

    const authenticationHealthy =
        !!localStorage.getItem(
            "assureMedCurrentPractice"
        );


    results.push({

        module: "Authentication",

        event:
            authenticationHealthy
                ? "Current practice session detected"
                : "No active practice session detected",

        status:
            authenticationHealthy
                ? "SUCCESS"
                : "WARNING"

    });


    /* ------------------------------------------
       STORAGE
    ------------------------------------------ */

    let storageHealthy =
        false;

    try {

        const key =
            "assureMedDiagnosticTest";

        localStorage.setItem(
            key,
            "OK"
        );

        storageHealthy =
            localStorage.getItem(key)
            === "OK";

        localStorage.removeItem(key);

    } catch (error) {

        storageHealthy =
            false;

    }


    /* ------------------------------------------
       CLAIMS
    ------------------------------------------ */

    results.push({

        module: "Claims",

        event:
            storageHealthy
                ? "Application data layer is accessible"
                : "Application data layer could not be accessed",

        status:
            storageHealthy
                ? "SUCCESS"
                : "ERROR"

    });


    /* ------------------------------------------
       PAYMENTS
    ------------------------------------------ */

    results.push({

        module: "Payments",

        event:
            storageHealthy
                ? "Application storage is accessible"
                : "Payment data layer could not be accessed",

        status:
            storageHealthy
                ? "SUCCESS"
                : "ERROR"

    });


    /* ------------------------------------------
       REPORTING
    ------------------------------------------ */

    results.push({

        module: "Reporting",

        event:
            storageHealthy
                ? "Application storage is accessible"
                : "Reporting data layer could not be accessed",

        status:
            storageHealthy
                ? "SUCCESS"
                : "ERROR"

    });


    /* ------------------------------------------
       RECORD RESULTS
    ------------------------------------------ */

    results.forEach(function(result) {

        recordAssureMedEvent(

            result.module,

            result.event,

            result.status

        );

    });


    /* ------------------------------------------
       RECORD OVERALL DIAGNOSTIC
    ------------------------------------------ */

    recordAssureMedEvent(

        "Diagnostics",

        "System diagnostic scan completed",

        results.every(
            result =>
                result.status ===
                "SUCCESS"
        )
            ? "SUCCESS"
            : "WARNING"

    );


    /* ------------------------------------------
       RESTORE BUTTON
    ------------------------------------------ */

    if (button) {

        setTimeout(function() {

            button.classList.remove(
                "diagnostic-running"
            );

            button.textContent =
                "Run Diagnostics";

        }, 500);

    }

}


/* ==========================================
   DIAGNOSTIC BUTTON
========================================== */

const runDiagnosticsButton =
    document.getElementById(
        "runDiagnosticsButton"
    );


if (runDiagnosticsButton) {

    runDiagnosticsButton.addEventListener(
        "click",
        runAssureMedDiagnostics
    );

}


/* ==========================================
   INITIALIZE TROUBLESHOOTING
========================================== */

renderAssureMedLogs();

/* ==========================================
   TROUBLESHOOTING EVENT DETAILS
========================================== */

let selectedTroubleshootingEvent = null;


/* ------------------------------------------
   MODAL ELEMENTS
------------------------------------------ */

const eventDetailsModal =
    document.getElementById(
        "eventDetailsModal"
    );

const closeEventDetailsButton =
    document.getElementById(
        "closeEventDetailsButton"
    );

const cancelEventDetailsButton =
    document.getElementById(
        "cancelEventDetailsButton"
    );

const resolveEventButton =
    document.getElementById(
        "resolveEventButton"
    );


/* ------------------------------------------
   OPEN EVENT DETAILS
------------------------------------------ */

function openTroubleshootingEvent(
    eventRecord
) {

    if (!eventDetailsModal || !eventRecord) {
        return;
    }


    selectedTroubleshootingEvent =
        eventRecord;


    const reference =
        document.getElementById(
            "eventReference"
        );

    const module =
        document.getElementById(
            "eventModule"
        );

    const status =
        document.getElementById(
            "eventStatus"
        );

    const timestamp =
        document.getElementById(
            "eventTimestamp"
        );

    const description =
        document.getElementById(
            "eventDescription"
        );

    const practice =
        document.getElementById(
            "eventPractice"
        );

    const resolutionStatus =
        document.getElementById(
            "eventResolutionStatus"
        );

    const resolutionNotes =
        document.getElementById(
            "eventResolutionNotes"
        );


    if (reference) {

        reference.textContent =
            eventRecord.referenceId;

    }


    if (module) {

        module.textContent =
            eventRecord.module;

    }


    if (status) {

        status.textContent =
            eventRecord.status;

        status.classList.remove(
            "event-resolved"
        );

        if (eventRecord.resolved) {

            status.textContent =
                "RESOLVED";

            status.classList.add(
                "event-resolved"
            );

        }

    }


    if (timestamp) {

        const date =
            new Date(
                eventRecord.createdAt
            );

        timestamp.textContent =
            date.toLocaleString();

    }


    if (description) {

        description.textContent =
            eventRecord.event;

    }


    if (practice) {

        let currentPractice = null;

        try {

            currentPractice =
                JSON.parse(
                    localStorage.getItem(
                        "assureMedCurrentPractice"
                    )
                );

        } catch (error) {

            currentPractice = null;

        }


        practice.textContent =
            currentPractice?.practiceName ||
            "Current practice";

    }


    if (resolutionStatus) {

        resolutionStatus.textContent =
            eventRecord.resolved
                ? "Resolved"
                : "Open";

        resolutionStatus.className =
            eventRecord.resolved
                ? "event-resolved"
                : "";

    }


    if (resolutionNotes) {

        resolutionNotes.value =
            eventRecord.resolutionNotes ||
            "";

    }


    if (resolveEventButton) {

        resolveEventButton.textContent =
            eventRecord.resolved
                ? "Update Resolution"
                : "Mark Resolved";

    }


    eventDetailsModal.hidden = false;

}


/* ------------------------------------------
   CLOSE EVENT DETAILS
------------------------------------------ */

function closeTroubleshootingEvent() {

    if (!eventDetailsModal) {
        return;
    }

    eventDetailsModal.hidden = true;

    selectedTroubleshootingEvent =
        null;

}


/* ------------------------------------------
   CLICK LOG EVENT
------------------------------------------ */

document.addEventListener(
    "click",
    function(event) {

        const row =
            event.target.closest(
                ".troubleshooting-log-row"
            );


        if (!row) {
            return;
        }


        const referenceElement =
            row.querySelector(
                ".log-reference"
            );


        if (!referenceElement) {
            return;
        }


        const referenceText =
            referenceElement.textContent
                .replace(
                    "Reference:",
                    ""
                )
                .trim();


        const logs =
            getAssureMedLogs();


        const matchingEvent =
            logs.find(
                log =>
                    log.referenceId ===
                    referenceText
            );


        if (matchingEvent) {

            openTroubleshootingEvent(
                matchingEvent
            );

        }

    }
);


/* ------------------------------------------
   CLOSE BUTTONS
------------------------------------------ */

if (closeEventDetailsButton) {

    closeEventDetailsButton.addEventListener(
        "click",
        closeTroubleshootingEvent
    );

}


if (cancelEventDetailsButton) {

    cancelEventDetailsButton.addEventListener(
        "click",
        closeTroubleshootingEvent
    );

}


/* ------------------------------------------
   CLICK OUTSIDE MODAL
------------------------------------------ */

if (eventDetailsModal) {

    eventDetailsModal.addEventListener(
        "click",
        function(event) {

            if (
                event.target ===
                eventDetailsModal
            ) {

                closeTroubleshootingEvent();

            }

        }
    );

}


/* ------------------------------------------
   ESC KEY
------------------------------------------ */

document.addEventListener(
    "keydown",
    function(event) {

        if (
            event.key === "Escape" &&
            eventDetailsModal &&
            !eventDetailsModal.hidden
        ) {

            closeTroubleshootingEvent();

        }

    }
);


/* ------------------------------------------
   MARK EVENT RESOLVED
------------------------------------------ */

if (resolveEventButton) {

    resolveEventButton.addEventListener(
        "click",
        function() {

            if (!selectedTroubleshootingEvent) {
                return;
            }


            const resolutionNotes =
                document.getElementById(
                    "eventResolutionNotes"
                );


            const notes =
                resolutionNotes
                    ? resolutionNotes.value.trim()
                    : "";


            const logs =
                getAssureMedLogs();


            const eventIndex =
                logs.findIndex(
                    log =>
                        log.referenceId ===
                        selectedTroubleshootingEvent.referenceId
                );


            if (eventIndex === -1) {

                return;

            }


            logs[eventIndex].resolved =
                true;

            logs[eventIndex].resolutionNotes =
                notes;

            logs[eventIndex].resolvedAt =
                new Date().toISOString();


            saveAssureMedLogs(
                logs
            );


            selectedTroubleshootingEvent =
                logs[eventIndex];


            renderAssureMedLogs();


            openTroubleshootingEvent(
                logs[eventIndex]
            );


            console.log(
                "Assure Med event resolved:",
                logs[eventIndex]
            );

        }
    );

}

/* ==========================================
   ASSURE MED USER MANAGEMENT
========================================== */

const addUserButton =
    document.getElementById("addUserButton");

const addUserModal =
    document.getElementById("addUserModal");

const closeAddUserButton =
    document.getElementById("closeAddUserButton");

const cancelAddUserButton =
    document.getElementById("cancelAddUserButton");

const addUserForm =
    document.getElementById("addUserForm");

    // ==========================================
// OPEN ADD USER MODAL
// ==========================================

if (addUserButton) {

    addUserButton.addEventListener(
        "click",
        function () {

            console.log("ADD USER BUTTON CLICKED");

            if (!addUserModal) {
                console.error("Add User modal was not found.");
                return;
            }

            if (addUserForm) {
                addUserForm.reset();
            }

            addUserModal.hidden = false;

            const firstName =
                document.getElementById("userFirstName");

            if (firstName) {
                firstName.focus();
            }

        }
    );

}

// ==========================================
// SAVE NEW PRACTICE USER
// ==========================================

if (addUserForm) {
    addUserForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!currentPractice) {
            alert("Unable to save user. No active practice was found.");
            return;
        }

        const firstName = document.getElementById("userFirstName").value.trim();
        const lastName = document.getElementById("userLastName").value.trim();
        const email = document.getElementById("userEmail").value.trim().toLowerCase();
        const role = document.getElementById("userRole").value;
        const status = document.getElementById("userStatus").value;

        if (!firstName || !lastName || !email || !role) {
            alert("Please complete all required fields.");
            return;
        }

        if (!Array.isArray(currentPractice.users)) {
            currentPractice.users = [];
        }

        const duplicateUser = currentPractice.users.find(
            user => String(user.email || "").toLowerCase() === email
        );

        if (duplicateUser) {
            alert("A user with this email address already exists.");
            return;
        }

        const newUser = {
            id: "USR-" + Date.now(),
            firstName,
            lastName,
            email,
            role,
            status: status || "ACTIVE",
            createdAt: new Date().toISOString()
        };

        currentPractice.users.push(newUser);

        localStorage.setItem(
            "assureMedCurrentPractice",
            JSON.stringify(currentPractice)
        );

        if (typeof loadUsers === "function") {
            loadUsers();
        }

        if (typeof recordAssureMedEvent === "function") {
            recordAssureMedEvent(
                "Practice Data",
                `User added: ${firstName} ${lastName}`,
                "SUCCESS"
            );
        }

        addUserForm.reset();

        if (addUserModal) {
            addUserModal.hidden = true;
        }

        alert(`${firstName} ${lastName} was added successfully.`);

        console.log("Assure Med User Added:", newUser);
    });
}

    /* ==========================================
   ASSURE MED PROVIDER MANAGEMENT
========================================== */

const addProviderButton =
    document.getElementById("addProviderButton");

const addProviderModal =
    document.getElementById("addProviderModal");

const closeAddProviderButton =
    document.getElementById("closeAddProviderButton");

const cancelAddProviderButton =
    document.getElementById("cancelAddProviderButton");

const addProviderForm =
    document.getElementById("addProviderForm");

    // ==========================================
// OPEN PROVIDER MODAL
// ==========================================

if (addProviderButton) {

    addProviderButton.addEventListener(
        "click",
        function() {

            console.log(
                "ADD PROVIDER BUTTON CLICKED"
            );

            /* ------------------------------------------
               RESET EDIT MODE
            ------------------------------------------ */

            editingProviderId = null;


            /* ------------------------------------------
               RESET FORM
            ------------------------------------------ */

            if (addProviderForm) {

                addProviderForm.reset();

            }


            /* ------------------------------------------
               RESTORE MODAL TITLE
            ------------------------------------------ */

            const modalTitle =
                document.getElementById(
                    "addProviderTitle"
                );

            if (modalTitle) {

                modalTitle.textContent =
                    "Add Practice Provider";

            }


            /* ------------------------------------------
               OPEN MODAL
            ------------------------------------------ */

            if (addProviderModal) {

                addProviderModal.hidden = false;

            }

        }
    );

}

// ==========================================
// CLOSE PROVIDER MODAL
// ==========================================

function closeAddProviderModal() {

    if (addProviderModal) {

        addProviderModal.hidden = true;

    }

}


// ==========================================
// CLOSE BUTTON
// ==========================================

if (closeAddProviderButton) {

    closeAddProviderButton.addEventListener(
        "click",
        function() {

            closeAddProviderModal();

        }
    );

}


// ==========================================
// CANCEL BUTTON
// ==========================================

if (cancelAddProviderButton) {

    cancelAddProviderButton.addEventListener(
        "click",
        function() {

            closeAddProviderModal();

        }
    );

}

/* ==========================================
   SAVE / UPDATE PRACTICE PROVIDER
========================================== */

if (addProviderForm) {

    addProviderForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            console.log(
                "SAVE PROVIDER SUBMIT FIRED"
            );


            /* ------------------------------------------
               MAKE SURE A PRACTICE EXISTS
            ------------------------------------------ */

            if (!currentPractice) {

                alert(
                    "Unable to save provider. No active practice was found."
                );

                return;

            }


            /* ------------------------------------------
               MAKE SURE PROVIDERS ARRAY EXISTS
            ------------------------------------------ */

            if (
                !Array.isArray(
                    currentPractice.providers
                )
            ) {

                currentPractice.providers = [];

            }


            /* ------------------------------------------
               READ FORM VALUES
            ------------------------------------------ */

            const firstName =
                document
                    .getElementById("providerFirstName")
                    .value
                    .trim();

            const lastName =
                document
                    .getElementById("providerLastName")
                    .value
                    .trim();

            const credentials =
                document
                    .getElementById("providerCredentials")
                    .value;

            const specialty =
                document
                    .getElementById("providerSpecialty")
                    .value
                    .trim();

            const npi =
                document
                    .getElementById("providerNPI")
                    .value
                    .trim();

            const status =
                document
                    .getElementById("providerStatus")
                    .value;

            const effectiveDate =
                document
                    .getElementById("providerEffectiveDate")
                    .value;


            /* ------------------------------------------
               REQUIRED FIELD VALIDATION
            ------------------------------------------ */

            if (
                !firstName ||
                !lastName ||
                !credentials ||
                !specialty ||
                !npi
            ) {

                alert(
                    "Please complete all required provider fields."
                );

                return;

            }


            /* ------------------------------------------
               NPI VALIDATION
            ------------------------------------------ */

            if (!/^\d{10}$/.test(npi)) {

                alert(
                    "NPI must contain exactly 10 digits."
                );

                return;

            }


            /* ==========================================
               EDIT EXISTING PROVIDER
            ========================================== */

            if (editingProviderId !== null) {

                const providerIndex =
                    currentPractice.providers.findIndex(
                        provider =>
                            String(provider.id) ===
                            String(editingProviderId)
                    );


                if (providerIndex === -1) {

                    alert(
                        "The provider being edited could not be found."
                    );

                    return;

                }


                /* --------------------------------------
                   CHECK DUPLICATE NPI
                   EXCLUDE CURRENT PROVIDER
                -------------------------------------- */

                const duplicateProvider =
                    currentPractice.providers.find(
                        (provider, index) =>
                            index !== providerIndex &&
                            String(provider.npi || "")
                                .trim() === npi
                    );


                if (duplicateProvider) {

                    alert(
                        "Another provider with this NPI already exists."
                    );

                    return;

                }


                /* --------------------------------------
                   UPDATE PROVIDER
                -------------------------------------- */

                const existingProvider =
                    currentPractice.providers[
                        providerIndex
                    ];


                existingProvider.firstName =
                    firstName;

                existingProvider.lastName =
                    lastName;

                existingProvider.credentials =
                    credentials;

                existingProvider.specialty =
                    specialty;

                existingProvider.npi =
                    npi;

                existingProvider.status =
                    status || "ACTIVE";

                existingProvider.effectiveDate =
                    effectiveDate || "";

                existingProvider.updatedAt =
                    new Date().toISOString();


                /* --------------------------------------
                   SAVE CURRENT PRACTICE
                -------------------------------------- */

                localStorage.setItem(
                    "assureMedCurrentPractice",
                    JSON.stringify(
                        currentPractice
                    )
                );


                /* --------------------------------------
                   REFRESH DISPLAY
                -------------------------------------- */

                loadProviders();


                /* --------------------------------------
                   RECORD ACTIVITY
                -------------------------------------- */

                recordAssureMedEvent(
                    "Practice Data",
                    `Provider updated: ${firstName} ${lastName}`,
                    "SUCCESS"
                );


                /* --------------------------------------
                   RESET EDIT STATE
                -------------------------------------- */

                editingProviderId = null;


                /* --------------------------------------
                   RESET FORM
                -------------------------------------- */

                addProviderForm.reset();


                /* --------------------------------------
                   RESET MODAL TITLE
                -------------------------------------- */

                const modalTitle =
                    document.getElementById(
                        "addProviderTitle"
                    );

                if (modalTitle) {

                    modalTitle.textContent =
                        "Add Practice Provider";

                }


                /* --------------------------------------
                   CLOSE MODAL
                -------------------------------------- */

                closeAddProviderModal();


                /* --------------------------------------
                   CONFIRMATION
                -------------------------------------- */

                alert(
                    `${firstName} ${lastName} was updated successfully.`
                );


                console.log(
                    "Assure Med Provider Updated:",
                    existingProvider
                );


                return;

            }


            /* ==========================================
               ADD NEW PROVIDER
            ========================================== */

            const duplicateProvider =
                currentPractice.providers.find(
                    provider =>
                        String(provider.npi || "")
                            .trim() === npi
                );


            if (duplicateProvider) {

                alert(
                    "A provider with this NPI already exists."
                );

                return;

            }


            /* ------------------------------------------
               CREATE PROVIDER
            ------------------------------------------ */

            const newProvider = {

                id:
                    "PRV-" +
                    Date.now(),

                firstName:
                    firstName,

                lastName:
                    lastName,

                credentials:
                    credentials,

                specialty:
                    specialty,

                npi:
                    npi,

                status:
                    status || "ACTIVE",

                effectiveDate:
                    effectiveDate || "",

                createdAt:
                    new Date().toISOString()

            };


            /* ------------------------------------------
               ADD PROVIDER
            ------------------------------------------ */

           /* ------------------------------------------
   ADD OR UPDATE PROVIDER
------------------------------------------ */

if (editingProviderId) {

    /* ------------------------------------------
       EDIT EXISTING PROVIDER
    ------------------------------------------ */

    const providerIndex =
        currentPractice.providers.findIndex(
            provider =>
                String(provider.id) ===
                String(editingProviderId)
        );


    if (providerIndex === -1) {

        alert(
            "The provider being edited could not be found."
        );

        return;

    }


    const existingProvider =
        currentPractice.providers[providerIndex];


    currentPractice.providers[providerIndex] = {

        ...existingProvider,

        firstName:
            firstName,

        lastName:
            lastName,

        credentials:
            credentials,

        specialty:
            specialty,

        npi:
            npi,

        status:
            status || "ACTIVE",

        effectiveDate:
            effectiveDate || "",

        updatedAt:
            new Date().toISOString()

    };


} else {

    /* ------------------------------------------
       ADD NEW PROVIDER
    ------------------------------------------ */

    currentPractice.providers.push(
        newProvider
    );

}


            /* ------------------------------------------
               UPDATE PROVIDER COUNT
            ------------------------------------------ */

            currentPractice.providerCount =
                currentPractice.providers.length;


            /* ------------------------------------------
               SAVE CURRENT PRACTICE
            ------------------------------------------ */

            localStorage.setItem(
                "assureMedCurrentPractice",
                JSON.stringify(
                    currentPractice
                )
            );


            /* ------------------------------------------
               UPDATE PROVIDER COUNT DISPLAY
            ------------------------------------------ */

            if (providerCount) {

                providerCount.textContent =
                    currentPractice.providers.length;

            }


            /* ------------------------------------------
               REFRESH PROVIDER DISPLAY
            ------------------------------------------ */

            loadProviders();

/* ------------------------------------------
   RECORD ACTIVITY
------------------------------------------ */

recordAssureMedEvent(
    "Practice Data",

    editingProviderId
        ? `Provider updated: ${firstName} ${lastName}`
        : `Provider added: ${firstName} ${lastName}`,

    "SUCCESS"
);


             /* ------------------------------------------
               RESET FORM
            ------------------------------------------ */

            const wasEditing = editingProviderId !== null;

            addProviderForm.reset();
            editingProviderId = null;

            /* ------------------------------------------
               CLOSE MODAL
            ------------------------------------------ */

            closeAddProviderModal();

            alert(
                wasEditing
                    ? "Provider updated successfully."
                    : "Provider saved successfully."
            );

        }
    );
}