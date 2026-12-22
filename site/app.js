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

function shell(content) {
  const session = state.session;
  app.innerHTML = `
    <div class="shell">
      <nav class="navbar">
        <div class="nav-inner">
          <a class="brand" href="#dashboard"><span class="brand-mark">P</span><span>PetCare</span></a>
          ${session ? `
            <button class="menu-toggle" type="button" onclick="toggleMenu()">Menu</button>
            <div class="nav-menu" id="navMenu">
              <a href="#dashboard" class="${location.hash === "#dashboard" ? "active" : ""}">Dashboard</a>
              <a href="#pets" class="${location.hash === "#pets" ? "active" : ""}">My Pets</a>
              <a href="#appointments" class="${location.hash === "#appointments" ? "active" : ""}">Appointments</a>
              <button class="signout" type="button" onclick="logout()">Sign out</button>
              <div class="account"><span class="avatar">${session.username[0].toUpperCase()}</span><span>${escapeHtml(session.username)}</span></div>
            </div>
          ` : ""}
        </div>
      </nav>
      <main class="container">${content}</main>
      <footer class="footer">&copy; 2026 PetCare Management System</footer>
    </div>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

function renderLogin() {
  app.innerHTML = `
    <div class="shell">
      <nav class="navbar"><div class="nav-inner"><a class="brand" href="#login"><span class="brand-mark">P</span><span>PetCare</span></a></div></nav>
      <main><form class="auth-wrap" id="loginForm">
        <p class="kicker">Member access</p>
        <h1>Welcome back</h1>
        <p class="auth-copy">Sign in to manage your pets and appointments.</p>
        <div class="form">
          <div class="field"><label for="username">Username</label><input id="username" name="username" required placeholder="Enter your username" /></div>
          <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" required placeholder="Enter your password" /></div>
          <button class="btn" type="submit">Sign in</button>
        </div>
        <p class="auth-footer">New to PetCare? <a href="#register">Create an account</a></p>
      </form></main>
      <footer class="footer">&copy; 2026 PetCare Management System</footer>
    </div>`;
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
  app.innerHTML = `
    <div class="shell">
      <nav class="navbar"><div class="nav-inner"><a class="brand" href="#login"><span class="brand-mark">P</span><span>PetCare</span></a></div></nav>
      <main><form class="auth-wrap" id="registerForm">
        <p class="kicker">Create account</p><h1>Join PetCare</h1>
        <p class="auth-copy">Create a private account for your pet records.</p>
        <div class="form">
          <div class="field"><label for="username">Username</label><input id="username" name="username" required minlength="3" /></div>
          <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" required /></div>
          <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" required minlength="6" /></div>
          <button class="btn" type="submit">Create account</button>
        </div>
        <p class="auth-footer">Already registered? <a href="#login">Sign in</a></p>
      </form></main>
      <footer class="footer">&copy; 2026 PetCare Management System</footer>
    </div>`;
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
    <header class="dashboard-header">
      <div><p class="kicker">Pet Care Dashboard</p><h1>Welcome back, ${escapeHtml(state.session.username)}</h1><p class="header-copy">Manage your pets, appointments, and care plans.</p></div>
      <a class="hero-action" href="#appointments">Book appointment</a>
    </header>
    <div class="overview-cards">
      ${stat("P", "Registered pets", pets.length)}
      ${stat("A", "Upcoming appointments", pending)}
      ${stat("✓", "Approved appointments", approved)}
    </div>
    ${petsSection(pets)}
    ${appointmentsSection(appointments)}
  `);
}

function stat(icon, label, value) {
  return `<article class="card"><span class="card-icon">${icon}</span><div><p class="card-label">${label}</p><p class="card-number">${value}</p></div></article>`;
}

function petsSection(pets) {
  return `<section class="section">
    <div class="section-header"><div><p class="section-kicker">Pet Profiles</p><h2>Your pets</h2></div><a class="btn teal" href="#add-pet">Add pet</a></div>
    ${pets.length ? `<div class="pets-grid">${pets.map(petCard).join("")}</div>` : `<div class="empty"><h3>No pets added yet</h3><p>Create a profile to start tracking care and appointments.</p><a class="btn teal" href="#add-pet">Add your first pet</a></div>`}
  </section>`;
}

function petCard(pet) {
  const initial = pet.species === "Dog" ? "D" : pet.species === "Cat" ? "C" : pet.species === "Bird" ? "B" : "P";
  return `<article class="pet-card">
    <div class="pet-header"><div class="pet-identity"><span class="pet-avatar">${initial}</span><div><h3>${escapeHtml(pet.name)}</h3><p>${escapeHtml(pet.breed)}</p></div></div><span class="species-badge">${escapeHtml(pet.species)}</span></div>
    <div class="pet-details">${pet.age ? `<div class="detail"><small>Age</small>${escapeHtml(pet.age)} years</div>` : ""}${pet.weight ? `<div class="detail"><small>Weight</small>${escapeHtml(pet.weight)} kg</div>` : ""}${pet.notes ? `<div class="detail" style="grid-column:1/-1"><small>Health notes</small>${escapeHtml(pet.notes)}</div>` : ""}</div>
    <div class="pet-actions"><button class="btn secondary" type="button" onclick="editPet('${pet.id}')">Edit</button><button class="btn danger" type="button" onclick="deletePet('${pet.id}')">Delete</button></div>
  </article>`;
}

function appointmentsSection(appointments) {
  return `<section class="section"><div class="section-header"><div><p class="section-kicker">Schedule</p><h2>Appointments</h2></div><a class="btn teal" href="#appointments">Book appointment</a></div>
  ${appointments.length ? `<div class="table-wrap"><table><thead><tr><th>Pet</th><th>Date</th><th>Time</th><th>Service</th><th>Status</th><th>Action</th></tr></thead><tbody>${appointments.map(item => `<tr><td>${escapeHtml(item.pet)}</td><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.time)}</td><td>${escapeHtml(item.service)}</td><td><span class="status">${escapeHtml(item.status)}</span></td><td>${item.status === "pending" ? `<button class="btn danger" type="button" onclick="cancelAppointment('${item.id}')">Cancel</button>` : "—"}</td></tr>`).join("")}</tbody></table></div>` : `<div class="empty"><h3>No appointments yet</h3><p>Schedule the next checkup or care visit.</p><a class="btn teal" href="#appointments">Book appointment</a></div>`}
  </section>`;
}

function renderPets() {
  const pets = currentPets();
  shell(`<header class="dashboard-header"><div><p class="kicker">Pet profiles</p><h1>Your pets</h1></div><a class="hero-action" href="#add-pet">Add pet</a></header>${petsSection(pets)}`);
}

function renderAddPet() {
  shell(`<header class="dashboard-header"><div><p class="kicker">Pet profile</p><h1>Add a pet</h1></div></header>
    <section class="section"><form class="form" id="petForm">
      <div class="form-row"><div class="field"><label>Name</label><input name="name" required /></div><div class="field"><label>Species</label><select name="species" required><option value="">Select species</option><option>Dog</option><option>Cat</option><option>Bird</option><option>Rabbit</option><option>Hamster</option><option>Other</option></select></div></div>
      <div class="form-row"><div class="field"><label>Breed</label><input name="breed" required /></div><div class="field"><label>Age (years)</label><input name="age" type="number" min="0" /></div></div>
      <div class="form-row"><div class="field"><label>Weight (kg)</label><input name="weight" type="number" min="0" step="0.1" /></div><div class="field"><label>Health notes</label><textarea name="notes" rows="3"></textarea></div></div>
      <div><button class="btn teal" type="submit">Save pet</button> <a class="btn secondary" href="#dashboard">Cancel</a></div>
    </form></section>`);
  document.querySelector("#petForm").addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    state.pets.push({ id: crypto.randomUUID(), owner: state.session.username, name: data.get("name").trim(), species: data.get("species"), breed: data.get("breed").trim(), age: data.get("age"), weight: data.get("weight"), notes: data.get("notes").trim() });
    save();
    toast("Pet profile saved.");
    navigate("dashboard");
  });
}

function renderAppointments() {
  const pets = currentPets();
  shell(`<header class="dashboard-header"><div><p class="kicker">Appointments</p><h1>Book a visit</h1></div></header>
    <section class="section">${pets.length ? `<form class="form" id="appointmentForm">
      <div class="form-row"><div class="field"><label>Pet</label><select name="pet" required><option value="">Select pet</option>${pets.map(pet => `<option>${escapeHtml(pet.name)}</option>`).join("")}</select></div><div class="field"><label>Service</label><select name="service" required><option value="">Select service</option><option>Vaccination</option><option>Health Checkup</option><option>Grooming</option><option>Dental Cleaning</option><option>Surgery</option><option>Other</option></select></div></div>
      <div class="form-row"><div class="field"><label>Date</label><input name="date" type="date" required /></div><div class="field"><label>Time</label><input name="time" type="time" required /></div></div>
      <div><button class="btn teal" type="submit">Book appointment</button> <a class="btn secondary" href="#dashboard">Cancel</a></div>
    </form>` : `<div class="empty"><h3>Add a pet first</h3><p>You need a pet profile before booking an appointment.</p><a class="btn teal" href="#add-pet">Add a pet</a></div>`}</section>`);
  const form = document.querySelector("#appointmentForm");
  if (form) form.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    state.appointments.push({ id: crypto.randomUUID(), owner: state.session.username, pet: data.get("pet"), service: data.get("service"), date: data.get("date"), time: data.get("time"), status: "pending" });
    save();
    toast("Appointment booked.");
    navigate("dashboard");
  });
}

function editPet(id) {
  toast("Pet editing can be opened from the pet profile.");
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

function toggleMenu() {
  document.querySelector("#navMenu")?.classList.toggle("open");
}

function toast(message) {
  const node = document.createElement("div");
  node.className = "toast";
  node.textContent = message;
  document.body.appendChild(node);
  setTimeout(() => node.remove(), 3000);
}

window.toggleMenu = toggleMenu;
window.logout = logout;
window.deletePet = deletePet;
window.cancelAppointment = cancelAppointment;
window.editPet = editPet;
window.addEventListener("hashchange", route);
route();
