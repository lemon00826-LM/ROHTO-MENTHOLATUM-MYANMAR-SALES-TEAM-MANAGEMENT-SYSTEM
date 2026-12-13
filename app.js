// ROHTO-MENTHOLATUN (MYANMAR) - Sales Team Management System Logic

const loginView = document.getElementById("loginView");
const dashboardView = document.getElementById("dashboardView");
const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const togglePasswordBtn = document.getElementById("togglePassword");
const eyeIcon = document.getElementById("eyeIcon");
const submitBtn = document.getElementById("submitBtn");
const statusMsg = document.getElementById("statusMsg");
const activeUserBadge = document.getElementById("activeUserBadge");
const logoutBtn = document.getElementById("logoutBtn");

const STORAGE_USER_KEY = "rmm_logged_in_user";
const STORAGE_RECORDS_KEY = "rmm_sales_records_v1";

const DEFAULT_RECORDS = [
  { id: 1, rep: "Aung Kyaw Moe", outlet: "City Care Pharmacy (Bahan)", region: "Yangon", brand: "V.Rohto Eye Drops", amount: 1450000, status: "Completed" },
  { id: 2, rep: "Su Myat Noe", outlet: "Shwe Mahar Mart", region: "Mandalay", brand: "Hada Labo", amount: 2380000, status: "Completed" },
  { id: 3, rep: "Min Thant Zin", outlet: "Capital Hypermarket", region: "Naypyidaw", brand: "Sunplay", amount: 1890000, status: "Pending" },
  { id: 4, rep: "Ei Phyu Sin", outlet: "Shan Yoma Medical Hall", region: "Taunggyi", brand: "Mentholatum", amount: 960000, status: "Completed" },
  { id: 5, rep: "Kyaw Zin Latt", outlet: "Ocean Supercenter (Tamwe)", region: "Yangon", brand: "Acnes", amount: 1720000, status: "Pending" }
];

let salesRecords = loadRecords();

function loadRecords() {
  try {
    const saved = localStorage.getItem(STORAGE_RECORDS_KEY);
    if (saved) return JSON.parse(saved);
  } catch (err) {
    console.warn("Storage unavailable:", err);
  }
  return [...DEFAULT_RECORDS];
}

function saveRecords() {
  try {
    localStorage.setItem(STORAGE_RECORDS_KEY, JSON.stringify(salesRecords));
  } catch (err) {
    console.warn("Could not save records:", err);
  }
}

// Toggle Password Visibility
togglePasswordBtn.addEventListener("click", () => {
  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";

  eyeIcon.innerHTML = isPassword
    ? '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path><line x1="1" y1="1" x2="23" y2="23"></line>'
    : '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>';
  eyeIcon.setAttribute("stroke", isPassword ? "#0066b2" : "#565656");
});

function setStatus(text, type) {
  statusMsg.textContent = text;
  statusMsg.className = "status-msg " + (type || "");
}

function showDashboard(username) {
  activeUserBadge.textContent = username;
  loginView.classList.add("hidden");
  dashboardView.classList.remove("hidden");
  renderTable();
}

function showLogin() {
  dashboardView.classList.add("hidden");
  loginView.classList.remove("hidden");
}

// Check existing session
const savedUser = sessionStorage.getItem(STORAGE_USER_KEY);
if (savedUser) {
  showDashboard(savedUser);
}

// Login Form Submit
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (!username && !password) {
    setStatus("Please enter your Username and Password.", "error");
    usernameInput.focus();
    return;
  }
  if (!username) {
    setStatus("Please enter your Username.", "error");
    usernameInput.focus();
    return;
  }
  if (!password) {
    setStatus("Please enter your Password.", "error");
    passwordInput.focus();
    return;
  }
  if (password.length < 4) {
    setStatus("Password must be at least 4 characters.", "error");
    passwordInput.focus();
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Signing In...";
  setStatus("Verifying credentials...", "info");

  setTimeout(() => {
    submitBtn.disabled = false;
    submitBtn.textContent = "Login To System";
    setStatus("", "");
    sessionStorage.setItem(STORAGE_USER_KEY, username);
    showDashboard(username);
  }, 350);
});

logoutBtn.addEventListener("click", () => {
  sessionStorage.removeItem(STORAGE_USER_KEY);
  loginForm.reset();
  passwordInput.type = "password";
  eyeIcon.setAttribute("stroke", "#565656");
  setStatus("You have signed out.", "info");
  showLogin();
});

// Dashboard Filtering & CRUD
const regionFilter = document.getElementById("regionFilter");
const searchInput = document.getElementById("searchInput");
const salesTableBody = document.getElementById("salesTableBody");
const addRecordForm = document.getElementById("addRecordForm");

function renderTable() {
  const region = regionFilter.value;
  const keyword = searchInput.value.trim().toLowerCase();

  const filtered = salesRecords.filter((item) => {
    const matchRegion = region === "ALL" || item.region === region;
    const matchKeyword =
      !keyword ||
      item.rep.toLowerCase().includes(keyword) ||
      item.outlet.toLowerCase().includes(keyword) ||
      item.brand.toLowerCase().includes(keyword);
    return matchRegion && matchKeyword;
  });

  salesTableBody.innerHTML = filtered
    .map(
      (item) => `
      <tr>
        <td><strong>${escapeHtml(item.rep)}</strong></td>
        <td>${escapeHtml(item.outlet)}</td>
        <td>${escapeHtml(item.region)}</td>
        <td>${escapeHtml(item.brand)}</td>
        <td>${Number(item.amount).toLocaleString()}</td>
        <td>
          <span
            class="badge-status ${item.status === "Completed" ? "badge-completed" : "badge-pending"}"
            onclick="toggleRecordStatus(${item.id})"
            title="Click to toggle status"
          >
            ${escapeHtml(item.status)}
          </span>
        </td>
        <td>
          <button type="button" class="delete-btn" onclick="deleteRecord(${item.id})">Delete</button>
        </td>
      </tr>
    `
    )
    .join("");

  updateKpis();
}

function updateKpis() {
  const pendingCount = salesRecords.filter((r) => r.status === "Pending").length;
  document.getElementById("kpiOrders").textContent = pendingCount;
  document.getElementById("kpiVisits").textContent = 121 + salesRecords.length;
}

window.toggleRecordStatus = function (id) {
  salesRecords = salesRecords.map((item) =>
    item.id === id
      ? { ...item, status: item.status === "Completed" ? "Pending" : "Completed" }
      : item
  );
  saveRecords();
  renderTable();
};

window.deleteRecord = function (id) {
  salesRecords = salesRecords.filter((item) => item.id !== id);
  saveRecords();
  renderTable();
};

addRecordForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const rep = document.getElementById("repName").value.trim();
  const outlet = document.getElementById("outletName").value.trim();
  const region = document.getElementById("regionName").value;
  const brand = document.getElementById("productLine").value;
  const amount = Number(document.getElementById("orderAmount").value);

  if (!rep || !outlet || isNaN(amount)) return;

  salesRecords.unshift({
    id: Date.now(),
    rep,
    outlet,
    region,
    brand,
    amount,
    status: "Pending"
  });

  saveRecords();
  addRecordForm.reset();
  renderTable();
});

regionFilter.addEventListener("change", renderTable);
searchInput.addEventListener("input", renderTable);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
