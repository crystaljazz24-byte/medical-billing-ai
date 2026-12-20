document.addEventListener("DOMContentLoaded", function () {

    const contactForm =
        document.getElementById("contactForm");

    const successMessage =
        document.getElementById("contactSuccess");


    if (!contactForm) {
        return;
    }


    contactForm.addEventListener("submit", function (event) {

        event.preventDefault();


        const formData = {

            firstName:
                document.getElementById("firstName").value.trim(),

            lastName:
                document.getElementById("lastName").value.trim(),

            practiceName:
                document.getElementById("practiceName").value.trim(),

            email:
                document.getElementById("email").value.trim(),

            phone:
                document.getElementById("phone").value.trim(),

            practiceType:
                document.getElementById("practiceType").value,

            reason:
                document.getElementById("reason").value,

            message:
                document.getElementById("message").value.trim(),

            submittedAt:
                new Date().toISOString()

        };


        /*
         * Temporary local development storage.
         *
         * This lets us test the complete form workflow
         * before connecting the form to a production
         * backend/email service.
         */

        const existingMessages =
            JSON.parse(
                localStorage.getItem("assureMedContacts")
            ) || [];


        existingMessages.push(formData);


        localStorage.setItem(
            "assureMedContacts",
            JSON.stringify(existingMessages)
        );


        successMessage.style.display = "block";


        contactForm.reset();


        console.log(
            "Assure Med contact request saved:",
            formData
        );

    });

});