const mentors = [
    {
        id: "lina-farouk",
        name: "Lina Farouk",
        role: "Frontend Mentor",
        image: "images/mentor-lina.svg",
        about: "Lina helps students build clean pages with HTML, CSS, and JavaScript in a simple and practical way.",
        skills: ["HTML", "CSS", "JavaScript", "Responsive Design"],
        times: ["09:00 AM", "11:00 AM", "03:00 PM"]
    },
    {
        id: "omar-hassan",
        name: "Omar Hassan",
        role: "Career Mentor",
        image: "images/mentor-omar.svg",
        about: "Omar supports students with career planning, portfolio improvement, and clear next steps.",
        skills: ["Career Planning", "Portfolio Review", "Interview Prep"],
        times: ["10:00 AM", "01:00 PM", "05:00 PM"]
    },
    {
        id: "sara-nabil",
        name: "Sara Nabil",
        role: "UI Design Mentor",
        image: "images/mentor-sara.svg",
        about: "Sara focuses on simple interface design, better layout choices, and stronger visual structure.",
        skills: ["UI Design", "Wireframing", "User Flow"],
        times: ["08:30 AM", "12:00 PM", "04:00 PM"]
    },
    {
        id: "youssef-adel",
        name: "Youssef Adel",
        role: "JavaScript Mentor",
        image: "images/mentor-youssef.svg",
        about: "Youssef makes JavaScript easier to understand through small projects and basic DOM practice.",
        skills: ["JavaScript", "DOM", "Problem Solving"],
        times: ["09:30 AM", "02:00 PM", "06:00 PM"]
    }
];

const usersKey = "mentorUsers";
const currentUserKey = "mentorCurrentUser";
const bookingKey = "mentorBookings";
let selectedTime = "";
let paymentStep = 1;
let selectedBookingId = "";
let selectedPaymentMethod = "";

function getPage() {
    return document.body.getAttribute("data-page");
}

function getMentorIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("mentor") || mentors[0].id;
}

function getMentorById(id) {
    for (let i = 0; i < mentors.length; i += 1) {
        if (mentors[i].id === id) {
            return mentors[i];
        }
    }

    return mentors[0];
}

function readSavedList(key) {
    const saved = localStorage.getItem(key);

    if (!saved) {
        return [];
    }

    try {
        return JSON.parse(saved);
    } catch (error) {
        return [];
    }
}

function getUsers() {
    return readSavedList(usersKey);
}

function saveUsers(users) {
    localStorage.setItem(usersKey, JSON.stringify(users));
}

function getCurrentUser() {
    const saved = localStorage.getItem(currentUserKey);

    if (!saved) {
        return null;
    }

    try {
        return JSON.parse(saved);
    } catch (error) {
        return null;
    }
}

function saveCurrentUser(user) {
    localStorage.setItem(currentUserKey, JSON.stringify(user));
}

function clearCurrentUser() {
    localStorage.removeItem(currentUserKey);
}

function getBookings() {
    return readSavedList(bookingKey);
}

function saveBookings(bookings) {
    localStorage.setItem(bookingKey, JSON.stringify(bookings));
}

function getUserBookings() {
    const user = getCurrentUser();
    const bookings = getBookings();
    const userBookings = [];

    if (!user) {
        return [];
    }

    for (let i = 0; i < bookings.length; i += 1) {
        if (bookings[i].userEmail === user.email) {
            userBookings.push(bookings[i]);
        }
    }

    return userBookings;
}

function formatDate(dateText) {
    const date = new Date(dateText);
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

function setMinimumDate() {
    const dateInput = document.getElementById("bookingDate");

    if (!dateInput) {
        return;
    }

    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    dateInput.min = year + "-" + month + "-" + day;
}

function createTag(text) {
    return '<span class="tag">' + text + "</span>";
}

function setMessage(id, text, type) {
    const message = document.getElementById(id);

    if (!message) {
        return;
    }

    message.textContent = text;
    message.className = "message-box";

    if (type) {
        message.classList.add(type);
    }
}

function setText(id, text) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = text;
    }
}

function closeMenu() {
    const menu = document.getElementById("headerMenu");

    if (menu) {
        menu.classList.remove("is-open");
    }
}

function initHeaderMenu() {
    const toggle = document.getElementById("menuToggle");
    const menu = document.getElementById("headerMenu");

    if (!toggle || !menu || toggle.dataset.ready === "true") {
        return;
    }

    toggle.dataset.ready = "true";

    toggle.addEventListener("click", function () {
        menu.classList.toggle("is-open");
    });

    const menuLinks = menu.querySelectorAll("a, button");

    for (let i = 0; i < menuLinks.length; i += 1) {
        menuLinks[i].addEventListener("click", function () {
            if (window.innerWidth <= 820) {
                closeMenu();
            }
        });
    }
}

function openAuthModal(mode) {
    const modal = document.getElementById("authModal");

    if (!modal) {
        return;
    }

    setAuthTab(mode);
    modal.classList.add("is-open");
    document.body.classList.add("modal-open");
}

function closeAuthModal() {
    const modal = document.getElementById("authModal");

    if (!modal) {
        return;
    }

    modal.classList.remove("is-open");
    document.body.classList.remove("modal-open");
}

function setAuthTab(mode) {
    const loginPanel = document.getElementById("loginPanel");
    const signupPanel = document.getElementById("signupPanel");
    const tabs = document.querySelectorAll(".modal-tab");

    if (!loginPanel || !signupPanel || !tabs.length) {
        return;
    }

    for (let i = 0; i < tabs.length; i += 1) {
        tabs[i].classList.remove("active");

        if (tabs[i].getAttribute("data-auth-tab") === mode) {
            tabs[i].classList.add("active");
        }
    }

    if (mode === "signup") {
        signupPanel.classList.remove("hidden");
        loginPanel.classList.add("hidden");
        return;
    }

    loginPanel.classList.remove("hidden");
    signupPanel.classList.add("hidden");
}

function updateHeaderState() {
    const user = getCurrentUser();
    const authLinks = document.querySelectorAll(".auth-link");
    const userName = document.getElementById("headerUserName");
    const logoutButton = document.getElementById("headerLogoutButton");

    if (user) {
        for (let i = 0; i < authLinks.length; i += 1) {
            authLinks[i].classList.add("hidden");
        }

        if (userName) {
            userName.textContent = user.name;
            userName.classList.remove("hidden");
        }

        if (logoutButton) {
            logoutButton.classList.remove("hidden");
        }
    } else {
        for (let i = 0; i < authLinks.length; i += 1) {
            authLinks[i].classList.remove("hidden");
        }

        if (userName) {
            userName.textContent = "Guest";
            userName.classList.add("hidden");
        }

        if (logoutButton) {
            logoutButton.classList.add("hidden");
        }
    }
}

function refreshCurrentPage() {
    const page = getPage();

    updateHeaderState();

    if (page === "home") {
        renderHomePage();
    }

    if (page === "booking") {
        renderBookingPage();
    }

    if (page === "dashboard") {
        renderDashboardPage();
    }
}

function initHeaderActions() {
    const logoutButton = document.getElementById("headerLogoutButton");
    const authLinks = document.querySelectorAll("[data-auth-link]");

    if (logoutButton && logoutButton.dataset.ready !== "true") {
        logoutButton.dataset.ready = "true";
        logoutButton.addEventListener("click", function () {
            clearCurrentUser();
            selectedBookingId = "";
            selectedPaymentMethod = "";
            paymentStep = 1;
            closeAuthModal();
            refreshCurrentPage();
        });
    }

    if (getPage() === "home") {
        for (let i = 0; i < authLinks.length; i += 1) {
            if (authLinks[i].dataset.ready === "true") {
                continue;
            }

            authLinks[i].dataset.ready = "true";
            authLinks[i].addEventListener("click", function (event) {
                event.preventDefault();
                openAuthModal(this.getAttribute("data-auth-link"));
            });
        }
    }
}

function initAuthModal() {
    const modal = document.getElementById("authModal");
    const closeButton = document.getElementById("closeAuthModal");
    const tabs = document.querySelectorAll(".modal-tab");
    const params = new URLSearchParams(window.location.search);
    const authMode = params.get("auth");

    if (!modal) {
        return;
    }

    if (closeButton && closeButton.dataset.ready !== "true") {
        closeButton.dataset.ready = "true";
        closeButton.addEventListener("click", closeAuthModal);
    }

    if (modal.dataset.ready !== "true") {
        modal.dataset.ready = "true";

        modal.addEventListener("click", function (event) {
            if (event.target === modal) {
                closeAuthModal();
            }
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                closeAuthModal();
            }
        });
    }

    for (let i = 0; i < tabs.length; i += 1) {
        if (tabs[i].dataset.ready === "true") {
            continue;
        }

        tabs[i].dataset.ready = "true";
        tabs[i].addEventListener("click", function () {
            setAuthTab(this.getAttribute("data-auth-tab"));
        });
    }

    if (authMode && !getCurrentUser()) {
        openAuthModal(authMode);
        window.history.replaceState({}, "", "index.html");
    }
}

function createMentorCard(mentor) {
    let skills = "";

    for (let i = 0; i < mentor.skills.length; i += 1) {
        skills += createTag(mentor.skills[i]);
    }

    return (
        '<article class="mentor-card">' +
            '<img src="' + mentor.image + '" alt="' + mentor.name + '">' +
            "<div>" +
                "<h3>" + mentor.name + "</h3>" +
                '<p class="role-text">' + mentor.role + "</p>" +
            "</div>" +
            '<p class="body-text">' + mentor.about + "</p>" +
            '<div class="tag-list">' + skills + "</div>" +
            '<a class="primary-button" href="profile.html?mentor=' + mentor.id + '">View Profile</a>' +
        "</article>"
    );
}

function renderHomePage() {
    const user = getCurrentUser();
    const featuredGrid = document.getElementById("featuredMentorsGrid");
    const signupForm = document.getElementById("signupForm");
    const loginForm = document.getElementById("loginForm");

    if (user) {
        setText("heroStatus", "Welcome back, " + user.name + ". Your account is active and your dashboard is ready.");
    } else {
        setText("heroStatus", "Create an account to save your bookings and manage them from your dashboard.");
    }

    if (featuredGrid) {
        let cards = "";

        for (let i = 0; i < 3; i += 1) {
            cards += createMentorCard(mentors[i]);
        }

        featuredGrid.innerHTML = cards;
    }

    initAuthModal();

    if (signupForm && signupForm.dataset.ready !== "true") {
        signupForm.dataset.ready = "true";
        signupForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const name = document.getElementById("signupName").value.trim();
            const email = document.getElementById("signupEmail").value.trim().toLowerCase();
            const password = document.getElementById("signupPassword").value.trim();
            const users = getUsers();
            let exists = false;

            if (!name || !email || !password) {
                setMessage("signupMessage", "Please complete all sign up fields.", "warning");
                return;
            }

            for (let i = 0; i < users.length; i += 1) {
                if (users[i].email === email) {
                    exists = true;
                }
            }

            if (exists) {
                setMessage("signupMessage", "This email already has an account. Please log in.", "warning");
                return;
            }

            const newUser = {
                id: String(Date.now()),
                name: name,
                email: email,
                password: password
            };

            users.push(newUser);
            saveUsers(users);
            saveCurrentUser(newUser);
            signupForm.reset();
            setMessage("signupMessage", "Account created successfully.", "success");
            updateHeaderState();
            renderHomePage();
            closeAuthModal();
        });
    }

    if (loginForm && loginForm.dataset.ready !== "true") {
        loginForm.dataset.ready = "true";
        loginForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const email = document.getElementById("loginEmail").value.trim().toLowerCase();
            const password = document.getElementById("loginPassword").value.trim();
            const users = getUsers();
            let foundUser = null;

            if (!email || !password) {
                setMessage("loginMessage", "Please enter your email and password.", "warning");
                return;
            }

            for (let i = 0; i < users.length; i += 1) {
                if (users[i].email === email && users[i].password === password) {
                    foundUser = users[i];
                }
            }

            if (!foundUser) {
                setMessage("loginMessage", "Email or password is not correct.", "warning");
                return;
            }

            saveCurrentUser(foundUser);
            loginForm.reset();
            setMessage("loginMessage", "Login successful.", "success");
            updateHeaderState();
            renderHomePage();
            closeAuthModal();
        });
    }
}

function renderMentorsPage() {
    const grid = document.getElementById("mentorsGrid");

    if (!grid) {
        return;
    }

    let cards = "";

    for (let i = 0; i < mentors.length; i += 1) {
        cards += createMentorCard(mentors[i]);
    }

    grid.innerHTML = cards;
}

function renderProfilePage() {
    const mentor = getMentorById(getMentorIdFromUrl());
    const image = document.getElementById("profileImage");
    const name = document.getElementById("profileName");
    const role = document.getElementById("profileRole");
    const about = document.getElementById("profileAbout");
    const skills = document.getElementById("profileSkills");
    const times = document.getElementById("profileTimes");
    const button = document.getElementById("bookSessionButton");
    let skillsHtml = "";
    let timesHtml = "";

    if (!image || !name || !role || !about || !skills || !times || !button) {
        return;
    }

    image.src = mentor.image;
    image.alt = mentor.name;
    name.textContent = mentor.name;
    role.textContent = mentor.role;
    about.textContent = mentor.about;
    button.href = "booking.html?mentor=" + mentor.id;

    for (let i = 0; i < mentor.skills.length; i += 1) {
        skillsHtml += createTag(mentor.skills[i]);
    }

    for (let i = 0; i < mentor.times.length; i += 1) {
        timesHtml += createTag(mentor.times[i]);
    }

    skills.innerHTML = skillsHtml;
    times.innerHTML = timesHtml;
}

function renderTimeButtons(times) {
    const container = document.getElementById("timeOptions");

    if (!container) {
        return;
    }

    let html = "";

    for (let i = 0; i < times.length; i += 1) {
        html += '<button class="time-button" type="button" data-time="' + times[i] + '">' + times[i] + "</button>";
    }

    container.innerHTML = html;

    const buttons = container.querySelectorAll(".time-button");

    for (let i = 0; i < buttons.length; i += 1) {
        buttons[i].addEventListener("click", function () {
            selectedTime = this.getAttribute("data-time");

            for (let j = 0; j < buttons.length; j += 1) {
                buttons[j].classList.remove("active");
            }

            this.classList.add("active");
        });
    }
}

function renderBookingPage() {
    const mentor = getMentorById(getMentorIdFromUrl());
    const form = document.getElementById("bookingForm");
    const image = document.getElementById("bookingMentorImage");
    const name = document.getElementById("bookingMentorName");
    const role = document.getElementById("bookingMentorRole");
    const about = document.getElementById("bookingMentorAbout");
    const skills = document.getElementById("bookingMentorSkills");
    const user = getCurrentUser();
    let skillsHtml = "";

    if (!form || !image || !name || !role || !about || !skills) {
        return;
    }

    selectedTime = "";
    image.src = mentor.image;
    image.alt = mentor.name;
    name.textContent = mentor.name;
    role.textContent = mentor.role;
    about.textContent = mentor.about;

    for (let i = 0; i < mentor.skills.length; i += 1) {
        skillsHtml += createTag(mentor.skills[i]);
    }

    skills.innerHTML = skillsHtml;
    setMinimumDate();
    renderTimeButtons(mentor.times);

    if (user) {
        setMessage("bookingMessage", "Choose a date and time to save your session.", "");
    } else {
        setMessage("bookingMessage", "Please log in from the home page before booking a session.", "warning");
    }

    if (form.dataset.ready === "true") {
        return;
    }

    form.dataset.ready = "true";
    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const currentUser = getCurrentUser();
        const date = document.getElementById("bookingDate").value;
        const note = document.getElementById("bookingNote").value.trim();
        const bookings = getBookings();
        let alreadyBooked = false;

        if (!currentUser) {
            setMessage("bookingMessage", "Please log in from the home page before booking a session.", "warning");
            return;
        }

        if (!date || !selectedTime) {
            setMessage("bookingMessage", "Please select a date and time before confirming.", "warning");
            return;
        }

        for (let i = 0; i < bookings.length; i += 1) {
            if (
                bookings[i].mentorId === mentor.id &&
                bookings[i].date === date &&
                bookings[i].time === selectedTime &&
                bookings[i].userEmail === currentUser.email
            ) {
                alreadyBooked = true;
            }
        }

        if (alreadyBooked) {
            setMessage("bookingMessage", "You already booked this session time.", "warning");
            return;
        }

        bookings.push({
            id: String(Date.now()),
            userName: currentUser.name,
            userEmail: currentUser.email,
            mentorId: mentor.id,
            mentorName: mentor.name,
            mentorRole: mentor.role,
            mentorImage: mentor.image,
            date: date,
            time: selectedTime,
            note: note,
            paymentStatus: "Pending",
            paymentMethod: ""
        });

        saveBookings(bookings);
        form.reset();
        selectedTime = "";
        renderTimeButtons(mentor.times);
        setMessage("bookingMessage", "Booking confirmed for " + formatDate(date) + " at " + bookings[bookings.length - 1].time + ".", "success");
    });
}

function createSessionCard(booking) {
    let noteHtml = "";
    let paymentClass = "pending";
    let paymentText = booking.paymentStatus;

    if (booking.paymentStatus === "Paid") {
        paymentClass = "paid";
        paymentText = "Paid with " + booking.paymentMethod;
    }

    if (booking.note) {
        noteHtml = "<p>" + booking.note + "</p>";
    }

    return (
        '<article class="session-card">' +
            '<div class="session-top">' +
                '<img src="' + booking.mentorImage + '" alt="' + booking.mentorName + '">' +
                "<div>" +
                    "<h3>" + booking.mentorName + "</h3>" +
                    '<p class="role-text">' + booking.mentorRole + "</p>" +
                "</div>" +
            "</div>" +
            '<div class="session-meta">' +
                '<span class="status-tag">' + formatDate(booking.date) + "</span>" +
                '<span class="status-tag">' + booking.time + "</span>" +
                '<span class="status-tag ' + paymentClass + '">' + paymentText + "</span>" +
            "</div>" +
            noteHtml +
        "</article>"
    );
}

function renderSessions() {
    const list = document.getElementById("sessionsList");
    const bookings = getUserBookings();
    const total = document.getElementById("totalSessions");
    const pending = document.getElementById("pendingPayments");
    const user = getCurrentUser();
    let html = "";
    let pendingCount = 0;

    if (!list || !total || !pending) {
        return;
    }

    if (!user) {
        total.textContent = "0";
        pending.textContent = "0";
        list.innerHTML = '<div class="empty-state">Please log in from the home page to see your sessions.</div>';
        return;
    }

    for (let i = 0; i < bookings.length; i += 1) {
        html += createSessionCard(bookings[i]);

        if (bookings[i].paymentStatus === "Pending") {
            pendingCount += 1;
        }
    }

    total.textContent = String(bookings.length);
    pending.textContent = String(pendingCount);

    if (!bookings.length) {
        list.innerHTML = '<div class="empty-state">No sessions booked yet. Start from the mentors page to create your first booking.</div>';
        return;
    }

    list.innerHTML = html;
}

function updateStepTags() {
    const one = document.getElementById("stepOne");
    const two = document.getElementById("stepTwo");
    const three = document.getElementById("stepThree");

    if (!one || !two || !three) {
        return;
    }

    one.classList.remove("active");
    two.classList.remove("active");
    three.classList.remove("active");

    if (paymentStep === 1) {
        one.classList.add("active");
    }

    if (paymentStep === 2) {
        two.classList.add("active");
    }

    if (paymentStep === 3) {
        three.classList.add("active");
    }
}

function getPendingBookings() {
    const bookings = getUserBookings();
    const pendingBookings = [];

    for (let i = 0; i < bookings.length; i += 1) {
        if (bookings[i].paymentStatus === "Pending") {
            pendingBookings.push(bookings[i]);
        }
    }

    return pendingBookings;
}

function renderPaymentStepOne() {
    const content = document.getElementById("paymentContent");
    const pendingBookings = getPendingBookings();
    let html = '<div class="payment-option-list">';

    if (!content) {
        return;
    }

    if (!pendingBookings.length) {
        selectedBookingId = "";
        selectedPaymentMethod = "";
        content.innerHTML = '<div class="empty-state">All booked sessions are already paid.</div>';
        setMessage("paymentMessage", "There are no pending payments right now.", "success");
        return;
    }

    if (!selectedBookingId) {
        selectedBookingId = pendingBookings[0].id;
    }

    for (let i = 0; i < pendingBookings.length; i += 1) {
        const booking = pendingBookings[i];
        const activeClass = booking.id === selectedBookingId ? " active" : "";

        html +=
            '<button class="payment-option' + activeClass + '" type="button" data-booking="' + booking.id + '">' +
                "<strong>" + booking.mentorName + "</strong>" +
                "<p>" + formatDate(booking.date) + " at " + booking.time + "</p>" +
            "</button>";
    }

    html += '</div><button class="primary-button button-full" id="nextToMethod" type="button">Next</button>';
    content.innerHTML = html;

    const buttons = content.querySelectorAll(".payment-option");

    for (let i = 0; i < buttons.length; i += 1) {
        buttons[i].addEventListener("click", function () {
            selectedBookingId = this.getAttribute("data-booking");
            renderPaymentFlow();
        });
    }

    document.getElementById("nextToMethod").addEventListener("click", function () {
        paymentStep = 2;
        setMessage("paymentMessage", "Choose how you want to pay for this session.", "");
        renderPaymentFlow();
    });
}

function renderPaymentStepTwo() {
    const content = document.getElementById("paymentContent");
    const methods = ["Card", "Bank Transfer", "Cash"];
    let html = '<div class="payment-option-list">';

    if (!content) {
        return;
    }

    for (let i = 0; i < methods.length; i += 1) {
        const activeClass = methods[i] === selectedPaymentMethod ? " active" : "";

        html +=
            '<button class="payment-option' + activeClass + '" type="button" data-method="' + methods[i] + '">' +
                "<strong>" + methods[i] + "</strong>" +
                "<p>Use " + methods[i] + " for this session payment.</p>" +
            "</button>";
    }

    html += '</div><button class="primary-button button-full" id="nextToConfirm" type="button">Next</button>';
    content.innerHTML = html;

    const buttons = content.querySelectorAll(".payment-option");

    for (let i = 0; i < buttons.length; i += 1) {
        buttons[i].addEventListener("click", function () {
            selectedPaymentMethod = this.getAttribute("data-method");
            renderPaymentFlow();
        });
    }

    document.getElementById("nextToConfirm").addEventListener("click", function () {
        if (!selectedPaymentMethod) {
            setMessage("paymentMessage", "Please choose a payment method to continue.", "warning");
            return;
        }

        paymentStep = 3;
        setMessage("paymentMessage", "Review your payment details and confirm.", "");
        renderPaymentFlow();
    });
}

function renderPaymentStepThree() {
    const content = document.getElementById("paymentContent");
    const pendingBookings = getPendingBookings();
    let booking = null;
    let html = "";

    if (!content) {
        return;
    }

    for (let i = 0; i < pendingBookings.length; i += 1) {
        if (pendingBookings[i].id === selectedBookingId) {
            booking = pendingBookings[i];
        }
    }

    if (!booking) {
        paymentStep = 1;
        renderPaymentFlow();
        return;
    }

    html += '<div class="payment-summary">';
    html += '<div class="payment-summary-row"><span>Session</span><strong>' + booking.mentorName + "</strong></div>";
    html += '<div class="payment-summary-row"><span>Date</span><strong>' + formatDate(booking.date) + "</strong></div>";
    html += '<div class="payment-summary-row"><span>Time</span><strong>' + booking.time + "</strong></div>";
    html += '<div class="payment-summary-row"><span>Method</span><strong>' + selectedPaymentMethod + "</strong></div>";
    html += '</div><button class="primary-button button-full" id="confirmPayment" type="button">Confirm Payment</button>';
    content.innerHTML = html;

    document.getElementById("confirmPayment").addEventListener("click", function () {
        const bookings = getBookings();
        const user = getCurrentUser();

        for (let i = 0; i < bookings.length; i += 1) {
            if (bookings[i].id === selectedBookingId && user && bookings[i].userEmail === user.email) {
                bookings[i].paymentStatus = "Paid";
                bookings[i].paymentMethod = selectedPaymentMethod;
            }
        }

        saveBookings(bookings);
        paymentStep = 1;
        selectedBookingId = "";
        selectedPaymentMethod = "";
        setMessage("paymentMessage", "Payment confirmed successfully.", "success");
        renderSessions();
        renderPaymentFlow();
    });
}

function renderPaymentFlow() {
    const content = document.getElementById("paymentContent");
    const user = getCurrentUser();

    updateStepTags();

    if (!content) {
        return;
    }

    if (!user) {
        content.innerHTML = '<div class="empty-state">Please log in from the home page to use the payment section.</div>';
        setMessage("paymentMessage", "Choose a booked session to begin payment.", "");
        return;
    }

    if (paymentStep === 1) {
        renderPaymentStepOne();
    }

    if (paymentStep === 2) {
        renderPaymentStepTwo();
    }

    if (paymentStep === 3) {
        renderPaymentStepThree();
    }
}

function renderDashboardPage() {
    renderSessions();
    renderPaymentFlow();
}

function startPage() {
    initHeaderMenu();
    initHeaderActions();
    updateHeaderState();

    const page = getPage();

    if (page === "home") {
        renderHomePage();
    }

    if (page === "mentors") {
        renderMentorsPage();
    }

    if (page === "profile") {
        renderProfilePage();
    }

    if (page === "booking") {
        renderBookingPage();
    }

    if (page === "dashboard") {
        renderDashboardPage();
    }
}

startPage();
