var PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,20}$/;
var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var PHONE_REGEX = /^09\d{8}$/;

window.onload = function () {
  showPage();
};

// AI 輔助：localStorage 讀寫與 JSON 序列化／反序列化、登入狀態切換邏輯
// localStorage 讀寫與 JSON 序列化／反序列化
function getUsers() {
  var data = localStorage.getItem("users");
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      return {};
    }
  }
  return {};
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function switchAuth(target) {
  var loginBox = document.getElementById("loginBox");
  var registerBox = document.getElementById("registerBox");
  var memberBox = document.getElementById("memberBox");

  if (loginBox) loginBox.classList.toggle("hidden", target !== "login");
  if (registerBox) registerBox.classList.toggle("hidden", target !== "register");
  if (memberBox) memberBox.classList.add("hidden");
}

function togglePassword(inputId, btn) {
  var input = document.getElementById(inputId);
  if (!input) return;
  var isPwd = input.type === "password";
  input.type = isPwd ? "text" : "password";
  if (btn) btn.innerText = isPwd ? "🙈" : "👁";
}

function validateLoginForm() {
  var emailEl = document.getElementById("loginEmail");
  var pwdEl = document.getElementById("loginPassword");
  var btn = document.getElementById("loginSubmitBtn");
  if (!emailEl || !pwdEl || !btn) return;

  var email = emailEl.value.trim();
  var pwd = pwdEl.value;
  btn.disabled = !(EMAIL_REGEX.test(email) && PASSWORD_REGEX.test(pwd));
}

function validateRegisterForm() {
  var email = (document.getElementById("regEmail")?.value || "").trim();
  var phone = (document.getElementById("regPhone")?.value || "").trim();
  var pwd = document.getElementById("regPassword")?.value || "";
  var confirmPwd = document.getElementById("regPasswordConfirm")?.value || "";
  var agreeSync = !!document.getElementById("agreeSync")?.checked;

  var isValid =
    EMAIL_REGEX.test(email) &&
    PHONE_REGEX.test(phone) &&
    PASSWORD_REGEX.test(pwd) &&
    pwd === confirmPwd &&
    agreeSync;

  var btn = document.getElementById("regSubmitBtn");
  if (btn) btn.disabled = !isValid;
}

function showPage() {
  if (typeof updateMemberLabel === "function") {
    updateMemberLabel();
  }

  var current = localStorage.getItem("currentUser");
  var users = getUsers();

  var loginBox = document.getElementById("loginBox");
  var registerBox = document.getElementById("registerBox");
  var memberBox = document.getElementById("memberBox");

  var loggedIn = Boolean(current && users[current]);
  document.body.classList.toggle("auth-page", !loggedIn);
  if (loggedIn) {
    if (loginBox) loginBox.classList.add("hidden");
    if (registerBox) registerBox.classList.add("hidden");
    if (memberBox) memberBox.classList.remove("hidden");

    var userNameEl = document.getElementById("userName");
    var emailEl = document.getElementById("email");
    if (userNameEl) userNameEl.innerText = current.split("@")[0];
    if (emailEl) emailEl.value = users[current].email || current;
  } else {
    if (loginBox) loginBox.classList.remove("hidden");
    if (registerBox) registerBox.classList.add("hidden");
    if (memberBox) memberBox.classList.add("hidden");
    validateLoginForm();
    validateRegisterForm();
  }
}

function register() {
  var email = (document.getElementById("regEmail")?.value || "").trim();
  var phone = (document.getElementById("regPhone")?.value || "").trim();
  var pwd = document.getElementById("regPassword")?.value || "";
  var confirmPwd = document.getElementById("regPasswordConfirm")?.value || "";
  var subNewsletter = !!document.getElementById("subNewsletter")?.checked;
  var agreeSync = !!document.getElementById("agreeSync")?.checked;

  if (!EMAIL_REGEX.test(email)) {
    alert("請輸入正確的電子郵件地址");
    return;
  }
  if (!PHONE_REGEX.test(phone)) {
    alert("請輸入正確的台灣手機號碼（09 開頭共 10 碼）");
    return;
  }
  if (!PASSWORD_REGEX.test(pwd)) {
    alert("密碼需為 8~20 位，且同時包含英文與數字");
    return;
  }
  if (pwd !== confirmPwd) {
    alert("兩次輸入的密碼不一致");
    return;
  }
  if (!agreeSync) {
    alert("請先勾選同意會員資料同時登入於網路商店");
    return;
  }

  var users = getUsers();
  if (users[email]) {
    alert("此電子郵件已經註冊過了，請直接登入");
    var loginEmailEl = document.getElementById("loginEmail");
    if (loginEmailEl) loginEmailEl.value = email;
    switchAuth("login");
    validateLoginForm();
    return;
  }

  users[email] = {
    password: pwd,
    email: email,
    phone: phone,
    subNewsletter: subNewsletter
  };
  saveUsers(users);
  localStorage.setItem("currentUser", email);
  alert("註冊成功");
  showPage();
}

function login() {
  var email = (document.getElementById("loginEmail")?.value || "").trim();
  var pwd = document.getElementById("loginPassword")?.value || "";
  var users = getUsers();

  if (!users[email]) {
    alert("找不到此電子郵件帳號，請先註冊");
    return;
  }

  if (users[email].password !== pwd) {
    alert("密碼錯誤");
    return;
  }

  localStorage.setItem("currentUser", email);
  showPage();
}

function logout() {
  localStorage.removeItem("currentUser");
  var loginEmailEl = document.getElementById("loginEmail");
  var loginPwdEl = document.getElementById("loginPassword");
  if (loginEmailEl) loginEmailEl.value = "";
  if (loginPwdEl) loginPwdEl.value = "";
  showPage();
}

function copyCode(code, btn) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).catch(function () {});
  }
  if (!btn) return;
  btn.innerText = "已複製";
  setTimeout(function () {
    btn.innerText = "複製代碼：" + code;
  }, 1500);
}

function saveProfile() {
  var current = localStorage.getItem("currentUser");
  var users = getUsers();
  if (!current || !users[current]) return;

  var emailEl = document.getElementById("email");
  var newPwdEl = document.getElementById("newPassword");
  var newEmail = emailEl ? emailEl.value.trim() : users[current].email || "";
  var newPwd = newPwdEl ? newPwdEl.value : "";

  if (newEmail && !EMAIL_REGEX.test(newEmail)) {
    alert("請輸入正確的電子郵件格式");
    return;
  }
  if (newPwd !== "" && !PASSWORD_REGEX.test(newPwd)) {
    alert("新密碼需為 8~20 位，且同時包含英文和數字");
    return;
  }

  users[current].email = newEmail;
  if (newPwd !== "") {
    users[current].password = newPwd;
    if (newPwdEl) newPwdEl.value = "";
  }

  saveUsers(users);
  alert("資料已更新");
}
