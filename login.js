console.log("Assure Med Login Loaded");

// ==========================================
// LOGIN FORM
// ==========================================

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");


// ==========================================
// SUBMIT LOGIN
// ==========================================

if (loginForm) {

    loginForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const email =
            document.getElementById("email")
                .value
                .trim()
                .toLowerCase();

        const password =
            document.getElementById("password")
                .value;


        // ======================================
        // BASIC VALIDATION
        // ======================================

        if (!email || !password) {

            loginMessage.textContent =
                "Please enter your business email and password.";

            loginMessage.style.color = "#d92d20";

            return;
        }


        // ======================================
        // LOAD ASSURE MED PRACTICES
        // ======================================

        let practices = [];

        try {

            practices =
                JSON.parse(
                    localStorage.getItem("assureMedPractices")
                ) || [];

        } catch (error) {

            console.error(
                "Unable to load Assure Med practices:",
                error
            );

            loginMessage.textContent =
                "Unable to load your Assure Med account.";

            loginMessage.style.color = "#d92d20";

            return;
        }


        // ======================================
        // FIND PRACTICE BY BUSINESS EMAIL
        // ======================================

        const practice =
            practices.find(
                item =>
                    item.email &&
                    item.email.toLowerCase() === email
            );


        // ======================================
        // ACCOUNT NOT FOUND
        // ======================================

        if (!practice) {

            loginMessage.textContent =
                "No Assure Med account was found for this email.";

            loginMessage.style.color =
                "#d92d20";

            console.log(
                "No practice found for:",
                email
            );

            return;
        }


        // ======================================
        // PROTOTYPE PASSWORD NOTICE
        // ======================================

        /*
            IMPORTANT:

            This is still a development prototype.

            Password authentication will be moved
            to the secure Assure Med backend before
            production use.

            For now, we verify that the practice
            account exists.
        */


        // ======================================
        // SAVE CURRENT PRACTICE
        // ======================================

        localStorage.setItem(
            "assureMedCurrentPractice",
            JSON.stringify(practice)
        );


        // ======================================
        // SUCCESS MESSAGE
        // ======================================

        loginMessage.textContent =
            "Sign in successful. Opening your platform...";

        loginMessage.style.color =
            "#087b42";


        console.log(
            "Assure Med Practice Signed In:",
            practice
        );


        console.log(
            "Practice:",
            practice.practiceName
        );


        console.log(
            "Plan:",
            practice.plan
        );


        // ======================================
        // OPEN PLATFORM
        // ======================================

        setTimeout(function () {

            window.location.href =
                "dashboard.html";

        }, 800);

    });

}