const app = document.querySelector("#app");

const state = {
  session: JSON.parse(localStorage.getItem("petcare_session") || "null"),
  users: JSON.parse(localStorage.getItem("petcare_users") || "[]"),
  pets: JSON.parse(localStorage.getItem("petcare_pets") || "[]"),
  appointments: JSON.parse(localStorage.getItem("petcare_appointments") || "[]")
};

function save() {
  localStorage.setItem("petcare_session", JSON.stringify(state.session));
  localStorage.setItem("petcare_users", JSON.stringify(state.users));
  localStorage.setItem("petcare_pets", JSON.stringify(state.pets));
  localStorage.setItem("petcare_appointments", JSON.stringify(state.appointments));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

function navigate(page) {
  location.hash = page;
}

function route() {
  const page = location.hash.slice(1) || (state.session ? "dashboard" : "login");
  if (!state.session && !["login", "register"].includes(page)) {
    navigate("login");
    return;
  }
  if (page === "login") renderLogin();
  else if (page === "register") renderRegister();
  else if (page === "profile") renderProfile();
  else if (page === "pets") renderPets();
  else if (page === "add-pet") renderAddPet();
  else if (page === "appointments") renderAppointments();
  else renderDashboard();
}

function authLayout(type) {
  return `
    <div class="auth-page">
      <section class="auth-showcase">
        <a class="auth-brand" href="#login"><span class="brand-mark">P</span><span>PetCare</span></a>
        <div class="showcase-copy">
          <span class="eyebrow">Complete pet care</span>
          <h1>Every companion deserves thoughtful care.</h1>
          <p>Keep pet profiles, health details, and upcoming visits organized in one beautifully simple workspace.</p>
        </div>
        <div class="showcase-preview" aria-hidden="true">
          <div class="preview-grid">
            <div class="preview-stat"><span>My pets</span><strong>04</strong></div>
            <div class="preview-stat"><span>Appointments</span><strong>08</strong></div>
            <div class="preview-stat"><span>Care score</span><strong>96%</strong></div>
          </div>
        </div>
      </section>
      <main class="auth-panel">${type}</main>
    </div>`;
}

function renderLogin() {
  app.innerHTML = authLayout(`
    <div class="auth-card">
      <p class="auth-kicker">Welcome back</p>
      <h1>Sign in to PetCare</h1>
      <p class="auth-copy">Enter your details to access your pet care workspace.</p>
      <form class="form" id="loginForm">
        <div class="field"><label for="username">Username</label><input id="username" name="username" required autocomplete="username" placeholder="Enter your username" /></div>
        <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" required autocomplete="current-password" placeholder="Enter your password" /></div>
        <button class="primary-btn" type="submit">Sign in</button>
      </form>
      <button class="demo-btn" type="button" onclick="enterDemo()">Try the demo workspace</button>
      <p class="auth-footer">New to PetCare? <a href="#register">Create an account</a></p>
    </div>`);

  document.querySelector("#loginForm").addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const username = data.get("username").trim();
    const password = data.get("password");
    const user = state.users.find(item => item.username === username && item.password === password);
    if (!user) return toast("Invalid username or password.");
    state.session = { username };
    save();
    navigate("dashboard");
  });
}

function renderRegister() {
  app.innerHTML = authLayout(`
    <div class="auth-card">
      <p class="auth-kicker">Create account</p>
      <h1>Join PetCare</h1>
      <p class="auth-copy">Create your owner profile and pet care workspace.</p>
      <form class="form" id="registerForm">
        <div class="form-row">
          <div class="field"><label for="fullName">Full name</label><input id="fullName" name="fullName" required placeholder="Your full name" /></div>
          <div class="field"><label for="username">Username</label><input id="username" name="username" required minlength="3" placeholder="Choose a username" /></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="email">Email address</label><input id="email" name="email" type="email" required placeholder="you@example.com" /></div>
          <div class="field"><label for="phone">Phone number</label><input id="phone" name="phone" type="tel" required placeholder="+91 98765 43210" /></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="gender">Gender</label><select id="gender" name="gender" required><option value="">Select gender</option><option>Female</option><option>Male</option><option>Non-binary</option><option>Prefer not to say</option></select></div>
          <div class="field"><label for="birthDate">Date of birth</label><input id="birthDate" name="birthDate" type="date" required /></div>
        </div>
        <div class="field"><label for="address">Address</label><textarea id="address" name="address" required rows="2" placeholder="House, street or apartment"></textarea></div>
        <div class="form-row">
          <div class="field"><label for="city">City</label><input id="city" name="city" required placeholder="City" /></div>
          <div class="field"><label for="state">State</label><input id="state" name="state" required placeholder="State" /></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="postalCode">Postal code</label><input id="postalCode" name="postalCode" required inputmode="numeric" placeholder="Postal code" /></div>
          <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" required minlength="6" placeholder="At least 6 characters" /></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="emergencyName">Emergency contact name</label><input id="emergencyName" name="emergencyName" required placeholder="Contact person" /></div>
          <div class="field"><label for="emergencyPhone">Emergency contact phone</label><input id="emergencyPhone" name="emergencyPhone" type="tel" required placeholder="+91 98765 43210" /></div>
        </div>
        <button class="primary-btn" type="submit">Create account</button>
      </form>
      <p class="auth-footer">Already registered? <a href="#login">Sign in</a></p>
    </div>`);

  document.querySelector("#registerForm").addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const username = data.get("username").trim();
    if (state.users.some(user => user.username === username)) return toast("That username is already registered.");
    state.users.push({
      username,
      email: data.get("email").trim(),
      password: data.get("password"),
      fullName: data.get("fullName").trim(),
      phone: data.get("phone").trim(),
      gender: data.get("gender"),
      birthDate: data.get("birthDate"),
      address: data.get("address").trim(),
      city: data.get("city").trim(),
      state: data.get("state").trim(),
      postalCode: data.get("postalCode").trim(),
      emergencyName: data.get("emergencyName").trim(),
      emergencyPhone: data.get("emergencyPhone").trim()
    });
    save();
    toast("Account created. Please sign in.");
    navigate("login");
  });
}

function enterDemo() {
  state.session = { username: "sheru_1" };
  const demoIndex = state.users.findIndex(user => user.username === "sheru_1");
  const demoUser = {
    username: "sheru_1",
    email: "sheru@example.com",
    password: "demo",
    fullName: "Sheru Sharma",
    phone: "+91 98765 43210",
    gender: "Prefer not to say",
    birthDate: "1999-08-24",
    address: "12 Lake View Road",
    city: "Vadodara",
    state: "Gujarat",
    postalCode: "390001",
    emergencyName: "Priya Sharma",
    emergencyPhone: "+91 98765 11010"
  };
  if (demoIndex >= 0) {
    state.users[demoIndex] = {
      ...demoUser,
      ...state.users[demoIndex],
      emergencyName: state.users[demoIndex].emergencyName || demoUser.emergencyName,
      emergencyPhone: state.users[demoIndex].emergencyPhone || demoUser.emergencyPhone
    };
  }
  else state.users.push(demoUser);
  if (!state.pets.some(pet => pet.owner === "sheru_1")) {
    state.pets = state.pets.concat([
      { id: "demo-bruno", owner: "sheru_1", name: "Bruno", species: "Dog", breed: "Golden Retriever", age: "3", weight: "28.4", notes: "Monthly vitamin and flea care." },
      { id: "demo-milo", owner: "sheru_1", name: "Milo", species: "Cat", breed: "British Shorthair", age: "2", weight: "5.2", notes: "Regular dental checkup." }
    ]);
  }
  if (!state.appointments.some(item => item.owner === "sheru_1")) {
    state.appointments = state.appointments.concat([
      { id: "demo-app-1", owner: "sheru_1", pet: "Bruno", service: "Annual wellness exam", date: "2026-12-28", time: "10:30", status: "pending" },
      { id: "demo-app-2", owner: "sheru_1", pet: "Milo", service: "Dental cleaning", date: "2027-01-05", time: "14:00", status: "approved" }
    ]);
  }
  save();
  navigate("dashboard");
}

function shell(content, title) {
  const session = state.session;
  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar" id="sidebar">
        <a class="brand" href="#dashboard"><span class="brand-mark">P</span><span>PetCare</span></a>
        <nav class="side-nav">
          ${sideLink("dashboard", "D", "Dashboard")}
          ${sideLink("pets", "P", "My pets")}
          ${sideLink("appointments", "A", "Appointments")}
          ${sideLink("add-pet", "+", "Add pet")}
          ${sideLink("profile", "U", "My profile")}
        </nav>
        <div class="sidebar-bottom">
          <a class="sidebar-account" href="#profile" style="text-decoration:none">
            <span class="sidebar-avatar">${escapeHtml(session.username[0].toUpperCase())}</span>
            <div><strong>${escapeHtml(session.username)}</strong><small>Pet owner</small></div>
          </a>
          <button class="signout-side" type="button" onclick="logout()">Sign out</button>
        </div>
      </aside>
      <section class="main-area">
        <header class="topbar">
          <button class="icon-button mobile-menu" type="button" onclick="toggleSidebar()" aria-label="Open menu">☰</button>
          <h1>${escapeHtml(title)}</h1>
          <div class="top-actions">
            <button class="icon-button" type="button" aria-label="Notifications">◦</button>
            <span class="top-avatar">${escapeHtml(session.username[0].toUpperCase())}</span>
          </div>
        </header>
        <main class="content">${content}</main>
      </section>
    </div>`;
}

function sideLink(page, icon, label) {
  const current = location.hash.slice(1) || "dashboard";
  return `<a class="side-link ${current === page ? "active" : ""}" href="#${page}"><span class="side-icon">${icon}</span><span>${label}</span></a>`;
}

function currentPets() {
  return state.pets.filter(pet => pet.owner === state.session.username);
}

function currentAppointments() {
  return state.appointments.filter(item => item.owner === state.session.username);
}

function currentUser() {
  return state.users.find(user => user.username === state.session.username) || {
    username: state.session.username,
    email: "",
    fullName: state.session.username,
    phone: "",
    gender: "",
    birthDate: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    emergencyName: "",
    emergencyPhone: ""
  };
}

function renderDashboard() {
  const pets = currentPets();
  const appointments = currentAppointments();
  const pending = appointments.filter(item => item.status === "pending").length;
  const approved = appointments.filter(item => item.status === "approved").length;

  shell(`
    <div class="welcome-row">
      <div><p>Monday overview</p><h2>Welcome back, ${escapeHtml(state.session.username)}</h2><p class="subtitle">Here is what is happening with your pets today.</p></div>
      <a class="btn" href="#add-pet">+ Add pet</a>
    </div>
    <div class="metric-grid">
      ${metric("P", "Registered pets", pets.length, "#5b66d7", "#eff1ff")}
      ${metric("A", "Upcoming visits", pending, "#cf7d61", "#fff1ea")}
      ${metric("✓", "Approved visits", approved, "#4d9b8d", "#ecf7f4")}
    </div>
    <div class="dashboard-grid">
      ${petsPanel(pets)}
      ${appointmentsPanel(appointments)}
    </div>
  `, "Overview");
}

function metric(icon, label, value, accent, tint) {
  return `<article class="metric-card" style="--accent:${accent};--tint:${tint}"><div class="metric-head"><span>${label}</span><span class="metric-icon">${icon}</span></div><div class="metric-value">${value}</div></article>`;
}

function petsPanel(pets) {
  return `<section class="panel"><div class="panel-header"><h3>My pets</h3><a href="#pets">View all</a></div>
    ${pets.length ? `<div class="pet-list">${pets.slice(0, 4).map(pet => `
      <article class="pet-row">
        <span class="pet-avatar">${pet.species === "Dog" ? "D" : pet.species === "Cat" ? "C" : "P"}</span>
        <div><h4>${escapeHtml(pet.name)}</h4><p>${escapeHtml(pet.breed)} · ${escapeHtml(pet.species)}</p></div>
        <div class="pet-tags">${pet.age ? `<span class="tag">${escapeHtml(pet.age)} yrs</span>` : ""}${pet.weight ? `<span class="tag">${escapeHtml(pet.weight)} kg</span>` : ""}</div>
      </article>`).join("")}</div>` : `<div class="empty-state"><div><span class="empty-icon">P</span><h3>No pets yet</h3><p>Add your first companion to start a care profile.</p><a class="btn" href="#add-pet">Add pet</a></div></div>`}
  </section>`;
}

function appointmentsPanel(appointments) {
  const sorted = appointments.slice().sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)).slice(0, 4);
  return `<section class="panel"><div class="panel-header"><h3>Upcoming care</h3><a href="#appointments">Schedule</a></div>
    ${sorted.length ? `<div class="timeline">${sorted.map(item => {
      const date = item.date ? new Date(`${item.date}T00:00:00`) : null;
      const day = date ? date.getDate() : "—";
      const month = date ? date.toLocaleDateString("en-US", { month: "short" }).toUpperCase() : "";
      return `<article class="timeline-item"><div class="date-box"><div><strong>${day}</strong>${month}</div></div><div><h4>${escapeHtml(item.pet)}</h4><p>${escapeHtml(item.service)} · ${escapeHtml(item.time)}</p><span class="status-pill">${escapeHtml(item.status)}</span></div></article>`;
    }).join("")}</div>` : `<div class="empty-state"><div><span class="empty-icon">A</span><h3>No visits scheduled</h3><p>Plan a checkup or care appointment.</p><a class="btn" href="#appointments">Book visit</a></div></div>`}
  </section>`;
}

function renderProfile() {
  const user = currentUser();
  const initials = (user.fullName || user.username)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join("");

  shell(`
    <div class="welcome-row">
      <div><p>Account settings</p><h2>My profile</h2><p class="subtitle">Keep your personal and contact details up to date.</p></div>
    </div>
    <div class="profile-layout">
      <aside class="profile-summary">
        <div class="profile-cover"></div>
        <div class="profile-summary-body">
          <span class="profile-large-avatar">${escapeHtml(initials)}</span>
          <h3>${escapeHtml(user.fullName || user.username)}</h3>
          <p>@${escapeHtml(user.username)}</p>
          <div class="profile-summary-meta">
            <span><small>Email</small>${escapeHtml(user.email || "Not provided")}</span>
            <span><small>Phone</small>${escapeHtml(user.phone || "Not provided")}</span>
            <span><small>Location</small>${escapeHtml([user.city, user.state].filter(Boolean).join(", ") || "Not provided")}</span>
            <span><small>Emergency contact</small>${escapeHtml(user.emergencyName || "Not provided")} · ${escapeHtml(user.emergencyPhone || "")}</span>
          </div>
        </div>
      </aside>
      <section class="page-panel">
        <div class="page-panel-header"><h3>Personal information</h3><span class="saved-label">Owner profile</span></div>
        <div class="page-panel-body">
          <form class="form" id="profileForm">
            <div class="form-row">
              <div class="field"><label>Full name</label><input name="fullName" required value="${escapeHtml(user.fullName || "")}" /></div>
              <div class="field"><label>Username</label><input name="username" required minlength="3" value="${escapeHtml(user.username || "")}" /></div>
            </div>
            <div class="form-row">
              <div class="field"><label>Email address</label><input name="email" type="email" required value="${escapeHtml(user.email || "")}" /></div>
              <div class="field"><label>Phone number</label><input name="phone" type="tel" required value="${escapeHtml(user.phone || "")}" /></div>
            </div>
            <div class="form-row">
              <div class="field"><label>Gender</label><select name="gender" required>
                ${["Female", "Male", "Non-binary", "Prefer not to say"].map(option => `<option ${user.gender === option ? "selected" : ""}>${option}</option>`).join("")}
              </select></div>
              <div class="field"><label>Date of birth</label><input name="birthDate" type="date" required value="${escapeHtml(user.birthDate || "")}" /></div>
            </div>
            <div class="field"><label>Address</label><textarea name="address" required rows="3">${escapeHtml(user.address || "")}</textarea></div>
            <div class="form-row">
              <div class="field"><label>City</label><input name="city" required value="${escapeHtml(user.city || "")}" /></div>
              <div class="field"><label>State</label><input name="state" required value="${escapeHtml(user.state || "")}" /></div>
            </div>
            <div class="form-row">
              <div class="field"><label>Postal code</label><input name="postalCode" required inputmode="numeric" value="${escapeHtml(user.postalCode || "")}" /></div>
              <div class="field"><label>Emergency contact name</label><input name="emergencyName" required value="${escapeHtml(user.emergencyName || "")}" /></div>
            </div>
            <div class="field"><label>Emergency contact phone</label><input name="emergencyPhone" type="tel" required value="${escapeHtml(user.emergencyPhone || "")}" /></div>
            <div style="display:flex;gap:10px"><button class="btn" type="submit">Save changes</button><a class="btn secondary" href="#dashboard">Cancel</a></div>
          </form>
        </div>
      </section>
    </div>
  `, "My profile");

  document.querySelector("#profileForm").addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const oldUsername = user.username;
    const newUsername = data.get("username").trim();
    if (newUsername !== oldUsername && state.users.some(item => item.username === newUsername)) {
      toast("That username is already in use.");
      return;
    }

    const updated = {
      ...user,
      fullName: data.get("fullName").trim(),
      username: newUsername,
      email: data.get("email").trim(),
      phone: data.get("phone").trim(),
      gender: data.get("gender"),
      birthDate: data.get("birthDate"),
      address: data.get("address").trim(),
      city: data.get("city").trim(),
      state: data.get("state").trim(),
      postalCode: data.get("postalCode").trim(),
      emergencyName: data.get("emergencyName").trim(),
      emergencyPhone: data.get("emergencyPhone").trim()
    };
    state.users = state.users.map(item => item.username === oldUsername ? updated : item);
    state.pets = state.pets.map(item => item.owner === oldUsername ? { ...item, owner: newUsername } : item);
    state.appointments = state.appointments.map(item => item.owner === oldUsername ? { ...item, owner: newUsername } : item);
    state.session = { username: newUsername };
    save();
    toast("Profile changes saved.");
    route();
  });
}

function renderPets() {
  const pets = currentPets();
  shell(`
    <div class="welcome-row"><div><p>Pet profiles</p><h2>My pets</h2><p class="subtitle">Personal records for every companion.</p></div><a class="btn" href="#add-pet">+ Add pet</a></div>
    <section class="page-panel"><div class="page-panel-header"><h3>All companions</h3><span style="color:#8792a1;font-size:12px">${pets.length} total</span></div>
      <div class="page-panel-body">${pets.length ? `<div class="pets-grid">${pets.map(petCard).join("")}</div>` : `<div class="empty-state"><div><span class="empty-icon">P</span><h3>No pets yet</h3><p>Add a profile to get started.</p><a class="btn" href="#add-pet">Add pet</a></div></div>`}</div>
    </section>
  `, "My pets");
}

function petCard(pet) {
  const initial = pet.species === "Dog" ? "D" : pet.species === "Cat" ? "C" : pet.species === "Bird" ? "B" : "P";
  return `<article class="pet-card"><div class="pet-card-cover"></div><div class="pet-card-body">
    <span class="pet-card-avatar">${initial}</span><h3>${escapeHtml(pet.name)}</h3><p>${escapeHtml(pet.breed)} · ${escapeHtml(pet.species)}</p>
    <div class="pet-card-stats"><div><small>Age</small><strong>${escapeHtml(pet.age || "—")} yrs</strong></div><div><small>Weight</small><strong>${escapeHtml(pet.weight || "—")} kg</strong></div></div>
    <div class="card-actions"><button class="btn secondary" type="button" onclick="editPet('${pet.id}')">Edit</button><button class="btn danger" type="button" onclick="deletePet('${pet.id}')">Delete</button></div>
  </div></article>`;
}

function renderAddPet() {
  shell(`
    <div class="welcome-row"><div><p>Pet profile</p><h2>Add a companion</h2><p class="subtitle">Create a complete profile with care details.</p></div></div>
    <section class="page-panel"><div class="page-panel-header"><h3>Pet information</h3></div><div class="page-panel-body">
      <form class="form" id="petForm">
        <div class="form-row"><div class="field"><label>Pet name</label><input name="name" required placeholder="e.g. Bruno" /></div><div class="field"><label>Species</label><select name="species" required><option value="">Select species</option><option>Dog</option><option>Cat</option><option>Bird</option><option>Rabbit</option><option>Hamster</option><option>Other</option></select></div></div>
        <div class="form-row"><div class="field"><label>Breed</label><input name="breed" required placeholder="e.g. Golden Retriever" /></div><div class="field"><label>Age</label><input name="age" type="number" min="0" step="0.1" placeholder="Years" /></div></div>
        <div class="form-row"><div class="field"><label>Weight</label><input name="weight" type="number" min="0" step="0.1" placeholder="Kilograms" /></div><div class="field"><label>Health notes</label><textarea name="notes" placeholder="Allergies, medication, or special care"></textarea></div></div>
        <div style="display:flex;gap:10px"><button class="btn" type="submit">Save profile</button><a class="btn secondary" href="#pets">Cancel</a></div>
      </form>
    </div></section>
  `, "Add pet");

  document.querySelector("#petForm").addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    state.pets.push({ id: crypto.randomUUID(), owner: state.session.username, name: data.get("name").trim(), species: data.get("species"), breed: data.get("breed").trim(), age: data.get("age"), weight: data.get("weight"), notes: data.get("notes").trim() });
    save();
    toast("Pet profile saved.");
    navigate("pets");
  });
}

function renderAppointments() {
  const pets = currentPets();
  const appointments = currentAppointments();
  shell(`
    <div class="welcome-row"><div><p>Care schedule</p><h2>Appointments</h2><p class="subtitle">Plan visits and keep every checkup on track.</p></div></div>
    <div class="dashboard-grid" style="grid-template-columns:minmax(0,.9fr) minmax(300px,1.1fr)">
      <section class="page-panel"><div class="page-panel-header"><h3>Book a visit</h3></div><div class="page-panel-body">
        ${pets.length ? `<form class="form" id="appointmentForm">
          <div class="field"><label>Pet</label><select name="pet" required><option value="">Select pet</option>${pets.map(pet => `<option>${escapeHtml(pet.name)}</option>`).join("")}</select></div>
          <div class="field"><label>Service</label><select name="service" required><option value="">Select service</option><option>Annual wellness exam</option><option>Vaccination</option><option>Health Checkup</option><option>Grooming</option><option>Dental Cleaning</option><option>Surgery</option><option>Other</option></select></div>
          <div class="form-row"><div class="field"><label>Date</label><input name="date" type="date" required /></div><div class="field"><label>Time</label><input name="time" type="time" required /></div></div>
          <button class="primary-btn" type="submit">Schedule appointment</button>
        </form>` : `<div class="empty-state"><div><span class="empty-icon">P</span><h3>Add a pet first</h3><p>A pet profile is required before scheduling.</p><a class="btn" href="#add-pet">Add pet</a></div></div>`}
      </div></section>
      <section class="page-panel"><div class="page-panel-header"><h3>Appointment schedule</h3><span style="color:#8792a1;font-size:12px">${appointments.length} total</span></div>
        ${appointments.length ? `<div class="table-wrap"><table><thead><tr><th>Pet</th><th>Date</th><th>Time</th><th>Service</th><th>Status</th><th></th></tr></thead><tbody>${appointments.map(item => `<tr><td><strong>${escapeHtml(item.pet)}</strong></td><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.time)}</td><td>${escapeHtml(item.service)}</td><td><span class="status-pill">${escapeHtml(item.status)}</span></td><td>${item.status === "pending" ? `<button class="btn danger" type="button" onclick="cancelAppointment('${item.id}')">Cancel</button>` : "—"}</td></tr>`).join("")}</tbody></table></div>` : `<div class="empty-state"><div><span class="empty-icon">A</span><h3>No appointments yet</h3><p>Your scheduled care visits will appear here.</p></div></div>`}
      </section>
    </div>
  `, "Appointments");

  const form = document.querySelector("#appointmentForm");
  if (form) form.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    state.appointments.push({ id: crypto.randomUUID(), owner: state.session.username, pet: data.get("pet"), service: data.get("service"), date: data.get("date"), time: data.get("time"), status: "pending" });
    save();
    toast("Appointment scheduled.");
    route();
  });
}

function editPet(id) {
  const pet = state.pets.find(item => item.id === id);
  if (!pet) return;
  const name = prompt("Pet name", pet.name);
  if (!name) return;
  pet.name = name.trim();
  save();
  toast("Pet profile updated.");
  route();
}

function deletePet(id) {
  if (!confirm("Delete this pet profile?")) return;
  state.pets = state.pets.filter(pet => pet.id !== id);
  save();
  toast("Pet profile deleted.");
  route();
}

function cancelAppointment(id) {
  if (!confirm("Cancel this appointment?")) return;
  state.appointments = state.appointments.filter(item => item.id !== id);
  save();
  toast("Appointment cancelled.");
  route();
}

function logout() {
  state.session = null;
  save();
  navigate("login");
}

function toggleSidebar() {
  document.querySelector("#sidebar")?.classList.toggle("open");
}

function toast(message) {
  const node = document.createElement("div");
  node.className = "toast";
  node.textContent = message;
  document.body.appendChild(node);
  setTimeout(() => node.remove(), 3000);
}

window.enterDemo = enterDemo;
window.logout = logout;
window.toggleSidebar = toggleSidebar;
window.deletePet = deletePet;
window.cancelAppointment = cancelAppointment;
window.editPet = editPet;
window.addEventListener("hashchange", route);
route();
