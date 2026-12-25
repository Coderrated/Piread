
function getUsers() {
    return JSON.parse(localStorage.getItem("pireadUsers")) || [];
}

function getCurrentUser() {
    let currentUser = JSON.parse(localStorage.getItem("pireadCurrentUser") || "null");

    if (!currentUser) {
        const previousUser = JSON.parse(localStorage.getItem("pireadUser") || "null");
        const previousSession = localStorage.getItem("pireadLoggedIn");
        const previousEmail = previousSession === "true" && previousUser
            ? previousUser.email
            : previousSession || (previousUser && previousUser.email);

        if (!previousEmail) {
            return null;
        }

        currentUser = { email: previousEmail };
    }

    const account = getUsers().find(function (user) {
        return user.email.trim().toLowerCase() === currentUser.email.trim().toLowerCase();
    });

    if (!account) {
        localStorage.removeItem("pireadCurrentUser");
        localStorage.removeItem("pireadUser");
        localStorage.removeItem("pireadLoggedIn");
        return null;
    }

    const authenticatedUser = {
        username: account.username,
        email: account.email
    };
    localStorage.setItem("pireadCurrentUser", JSON.stringify(authenticatedUser));
    localStorage.removeItem("pireadUser");
    localStorage.removeItem("pireadLoggedIn");

    return authenticatedUser;
}

function showMessage(text, type) {
    const message = document.getElementById("message");

    message.textContent = text;
    message.className = "alert alert-" + type;
}

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("registerEmail").value.trim().toLowerCase();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const users = getUsers();

        const existingUser = users.find(function (user) {
            return user.email === email;
        });

        if (existingUser) {
            showMessage("Email này đã được đăng ký. Vui lòng đăng nhập.", "danger");
            return;
        }

        if (password !== confirmPassword) {
            showMessage("Mật khẩu xác nhận không khớp.", "danger");
            return;
        }

        const newUser = {
            username: username,
            email: email,
            password: password
        };

        users.push(newUser);
        localStorage.setItem("pireadUsers", JSON.stringify(users));

        showMessage("Tạo tài khoản thành công! Đang chuyển đến trang đăng nhập...", "success");

        setTimeout(function () {
            window.location.href = "login.html";
        }, 1200);
    });
}

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;

        const users = getUsers();

        const account = users.find(function (user) {
            return user.email === email && user.password === password;
        });

        if (account) {
            const currentUser = {
                username: account.username,
                email: account.email
            };
            localStorage.setItem("pireadCurrentUser", JSON.stringify(currentUser));
            localStorage.removeItem("pireadUser");
            localStorage.removeItem("pireadLoggedIn");

            showMessage("Đăng nhập thành công! Đang chuyển trang...", "success");

            const nextPage = loginForm.getAttribute("data-redirect") || "home.html";

            setTimeout(function () {
                window.location.href = nextPage;
            }, 800);
        } else {
            showMessage("Email hoặc mật khẩu không chính xác. Vui lòng thử lại.", "danger");
        }
    });
}

const authActions = document.querySelectorAll(".auth-actions");
const currentPage = window.location.pathname.split("/").pop().toLowerCase();
const currentUser = getCurrentUser();
const isLoggedIn = currentUser !== null;

if (!isLoggedIn && currentPage === "create.html") {
    window.location.replace("login-create.html");
} else if (!isLoggedIn && currentPage === "bookmark.html") {
    window.location.replace("login.html");
}

if (isLoggedIn) {
    authActions.forEach(function (container) {
        const account = document.createElement("span");
        account.className = "navbar-username";
        account.textContent = currentUser.username;

        const logoutButton = document.createElement("button");
        logoutButton.type = "button";
        logoutButton.className = "btn btn-outline-light";
        logoutButton.textContent = "Đăng xuất";
        logoutButton.addEventListener("click", function () {
            localStorage.removeItem("pireadCurrentUser");
            localStorage.removeItem("pireadUser");
            localStorage.removeItem("pireadLoggedIn");

            if (currentPage === "create.html") {
                window.location.href = "login-create.html";
            } else {
                window.location.reload();
            }
        });

        container.replaceChildren(account, logoutButton);
    });
}
