console.log("Assure Med Founding Practice Lead Capture Loaded");

const demoForm = document.getElementById("demoForm");
const demoMessage = document.getElementById("demoMessage");

if (demoForm) {
    demoForm.addEventListener("submit", function (event) {
        event.preventDefault();

        // Get form values
        const practiceName =
            document.getElementById("practiceName").value.trim();

        const contactName =
            document.getElementById("contactName").value.trim();

        const email =
            document.getElementById("email").value.trim().toLowerCase();

        const practiceType =
            document.getElementById("practiceType").value;

        const message =
            document.getElementById("message").value.trim();

        // Basic validation
        if (
            !practiceName ||
            !contactName ||
            !email ||
            !practiceType
        ) {
            demoMessage.textContent =
                "Please complete all required fields.";

            demoMessage.classList.remove("success");

            return;
        }

        // Create lead
        const lead = {
            id: "LEAD-" + Date.now(),

            practiceName: practiceName,

            contactName: contactName,

            email: email,

            practiceType: practiceType,

            message: message,

            status: "NEW",

            source: "Founding Practice Page",

            createdAt: new Date().toISOString()
        };

        // Load existing leads
        let leads = [];

        try {
            leads =
                JSON.parse(
                    localStorage.getItem("assureMedDemoLeads")
                ) || [];
        } catch (error) {
            console.error(
                "Unable to load existing Assure Med leads:",
                error
            );

            leads = [];
        }

        // Save new lead
        leads.push(lead);

        localStorage.setItem(
            "assureMedDemoLeads",
            JSON.stringify(leads)
        );

        console.log(
            "New Assure Med Founding Practice Lead:",
            lead
        );

        // Success message
        demoMessage.textContent =
            "Thank you. Your request has been received. The Assure Med team will follow up with you.";

        demoMessage.classList.add("success");

        // Clear form
        demoForm.reset();
    });
}