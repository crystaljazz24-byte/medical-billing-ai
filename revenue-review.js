console.log("Assure Med Revenue Review Loaded");


// ==========================================
// FORM
// ==========================================

const revenueReviewForm =
    document.getElementById("revenueReviewForm");

const formMessage =
    document.getElementById("formMessage");


// ==========================================
// MAKE SURE FORM EXISTS
// ==========================================

if (!revenueReviewForm) {

    console.error(
        "Revenue Review form was not found."
    );

} else {

    // ======================================
    // SUBMIT REVENUE REVIEW
    // ======================================

    revenueReviewForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const formData =
                new FormData(revenueReviewForm);


            const lead = {

                id: Date.now(),

                firstName:
                    formData.get("firstName"),

                lastName:
                    formData.get("lastName"),

                practiceName:
                    formData.get("practiceName"),

                email:
                    formData.get("email"),

                phone:
                    formData.get("phone"),

                practiceType:
                    formData.get("practiceType"),

                providerCount:
                    formData.get("providerCount"),

                billingConcern:
                    formData.get("billingConcern"),

                message:
                    formData.get("message"),

                status: "NEW",

                createdAt:
                    new Date().toISOString()

            };


            // ==================================
            // LOAD EXISTING LEADS
            // ==================================

            const existingLeads =
                JSON.parse(
                    localStorage.getItem(
                        "assureMedRevenueReviewLeads"
                    )
                ) || [];


            // ==================================
            // SAVE LEAD
            // ==================================

            existingLeads.push(lead);


            localStorage.setItem(
                "assureMedRevenueReviewLeads",
                JSON.stringify(existingLeads)
            );


            // ==================================
            // SUCCESS MESSAGE
            // ==================================

            formMessage.textContent =
                "Thank you. Your Revenue Recovery Review request has been received.";

            formMessage.style.color =
                "#087b42";


            revenueReviewForm.reset();


            console.log(
                "Assure Med Revenue Review Lead Saved:",
                lead
            );

        }
    );

}