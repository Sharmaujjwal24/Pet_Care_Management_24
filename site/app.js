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
      <p class="auth-copy">Create a private workspace for your pets and appointments.</p>
      <form class="form" id="registerForm">
        <div class="field"><label for="username">Username</label><input id="username" name="username" required minlength="3" placeholder="Choose a username" /></div>
        <div class="field"><label for="email">Email address</label><input id="email" name="email" type="email" required placeholder="you@example.com" /></div>
        <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" required minlength="6" placeholder="At least 6 characters" /></div>
        <button class="primary-btn" type="submit">Create account</button>
      </form>
      <p class="auth-footer">Already registered? <a href="#login">Sign in</a></p>
    </div>`);

  document.querySelector("#registerForm").addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const username = data.get("username").trim();
    if (state.users.some(user => user.username === username)) return toast("That username is already registered.");
    state.users.push({ username, email: data.get("email").trim(), password: data.get("password") });
    save();
    toast("Account created. Please sign in.");
    navigate("login");
  });
}

function enterDemo() {
  state.session = { username: "sheru_1" };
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
        </nav>
        <div class="sidebar-bottom">
          <div class="sidebar-account">
            <span class="sidebar-avatar">${escapeHtml(session.username[0].toUpperCase())}</span>
            <div><strong>${escapeHtml(session.username)}</strong><small>Pet owner</small></div>
          </div>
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
