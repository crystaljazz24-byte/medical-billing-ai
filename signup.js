console.log("Assure Med Signup Loaded");

// ==========================================
// READ PLAN FROM PRICING PAGE
// ==========================================

const planFromUrl =
    new URLSearchParams(window.location.search).get("plan");

console.log("Plan selected from URL:", planFromUrl);

const signupForm = document.getElementById("signupForm");
const signupMessage = document.getElementById("signupMessage");

if (signupForm) {

        // ==========================================
    // PRESELECT PLAN FROM URL
    // ==========================================

    if (planFromUrl) {

        const planRadio =
            document.querySelector(
                `input[name="plan"][value="${planFromUrl}"]`
            );

        if (planRadio) {

            planRadio.checked = true;

            console.log(
                "Assure Med plan automatically selected:",
                planFromUrl
            );

        }

    }

    signupForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const practiceName =
            document.getElementById("practiceName").value.trim();

        const practiceType =
            document.getElementById("practiceType").value;

        const providerCount =
            document.getElementById("providerCount").value;

        const firstName =
            document.getElementById("firstName").value.trim();

        const lastName =
            document.getElementById("lastName").value.trim();

        const email =
            document.getElementById("email").value.trim().toLowerCase();

        const phone =
            document.getElementById("phone").value.trim();

        const password =
            document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;


        /* ==========================================
           PASSWORD CHECK
        ========================================== */

        if (password.length < 8) {

            signupMessage.textContent =
                "Password must be at least 8 characters.";

            signupMessage.style.color = "#dc2626";

            return;
        }


        if (password !== confirmPassword) {

            signupMessage.textContent =
                "Passwords do not match.";

            signupMessage.style.color = "#dc2626";

            return;
        }


        /* ==========================================
           LOAD EXISTING PRACTICES
        ========================================== */

        let practices = [];

        try {

            practices =
                JSON.parse(
                    localStorage.getItem("assureMedPractices")
                ) || [];

        } catch (error) {

            practices = [];

        }


        /* ==========================================
           CHECK DUPLICATE EMAIL
        ========================================== */

        const existingPractice =
            practices.find(
                practice => practice.email === email
            );


        if (existingPractice) {

            signupMessage.textContent =
                "An account already exists for this business email.";

            signupMessage.style.color = "#dc2626";

            return;
        }

        const selectedPlan =
    document.querySelector(
        'input[name="plan"]:checked'
    )?.value;


if (!selectedPlan) {

    signupMessage.textContent =
        "Please select an Assure Med plan.";

    signupMessage.style.color =
        "#dc2626";

    return;
}


const selectedPlanDetails =
    getAssureMedPlan(selectedPlan);


if (!selectedPlanDetails) {

    signupMessage.textContent =
        "The selected plan could not be found.";

    signupMessage.style.color =
        "#dc2626";

    return;
}


        /* ==========================================
           CREATE PRACTICE RECORD
        ========================================== */

        const practice = {

    id: "AM-" + Date.now(),

    practiceName:
        practiceName,

    practiceType:
        practiceType,

    providerCount:
        providerCount,

    administrator: {

        firstName:
            firstName,

        lastName:
            lastName

    },

    email:
        email,

    phone:
        phone,

    plan: {

    id:
        selectedPlanDetails.id,

    name:
        selectedPlanDetails.name,

    price:
        selectedPlanDetails.price,

    billing:
        selectedPlanDetails.billing,

    status:
        "TRIAL",

    startedAt:
        new Date().toISOString()

},
    createdAt:
        new Date().toISOString(),

    status:
        "ACTIVE"

};

        /* ==========================================
           SAVE PRACTICE
        ========================================== */

        practices.push(practice);

        localStorage.setItem(
            "assureMedPractices",
            JSON.stringify(practices)
        );


        /* ==========================================
           SAVE CURRENT PRACTICE
        ========================================== */

        localStorage.setItem(
            "assureMedCurrentPractice",
            JSON.stringify(practice)
        );


        /* ==========================================
           SUCCESS MESSAGE
        ========================================== */

        signupMessage.innerHTML = `
            <strong>
                Practice account created successfully.
            </strong>

            <br><br>

            Your Assure Med practice profile has been saved.

            <br><br>

            <a
                href="login.html"
                style="
                    color:#3158c9;
                    font-weight:800;
                    text-decoration:none;
                "
            >
                Continue to Sign In →
            </a>
        `;

        signupMessage.style.color = "#15803d";


        /* ==========================================
           DISABLE BUTTON AFTER SUCCESS
        ========================================== */

        const button =
            signupForm.querySelector(
                ".signup-button"
            );

        if (button) {

            button.textContent =
                "Account Created";

            button.disabled = true;

            button.style.opacity = "0.7";

        }


        console.log(
            "Assure Med Practice Created:",
            practice
        );

    });

}