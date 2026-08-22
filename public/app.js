(function () {
  "use strict";

  /* =========================================================
     DATA
     ========================================================= */

  const SERVICES = [
    {
      id: "registration",
      name: "Registration",
      meta: "New & returning students",
      queuePrefix: "A",
      officeId: "admissions",
      documents: [
        { id: "id", name: "Certified ID document or passport", desc: "Certified within the last 3 months." },
        { id: "matric", name: "Matric certificate or prior qualification", desc: "Original or certified copy." },
        { id: "proof-pay", name: "Proof of registration fee payment", desc: "Bank receipt or online payment confirmation." },
        { id: "photo", name: "Recent passport-sized photo", desc: "For your student card." },
        { id: "noc", name: "Letter of acceptance", desc: "The offer letter emailed to you by Admissions." }
      ]
    },
    {
      id: "bursary",
      name: "Financial Aid & Bursary",
      meta: "NSFAS & university bursaries",
      queuePrefix: "B",
      officeId: "financial-aid",
      documents: [
        { id: "id", name: "Certified ID document", desc: "Certified within the last 3 months." },
        { id: "income", name: "Proof of household income", desc: "Payslips, affidavit of unemployment, or SASSA letter." },
        { id: "bank", name: "Bank confirmation letter", desc: "In the student's name, less than 3 months old." },
        { id: "academic", name: "Latest academic transcript", desc: "Downloaded from the student portal." },
        { id: "nsfas", name: "NSFAS application reference number", desc: "If you already applied online." }
      ]
    },
    {
      id: "accommodation",
      name: "Accommodation & Residence",
      meta: "Res placement & appeals",
      queuePrefix: "C",
      officeId: "residence",
      documents: [
        { id: "id", name: "Certified ID document", desc: "Certified within the last 3 months." },
        { id: "offer", name: "Residence offer letter", desc: "Emailed after your application was approved." },
        { id: "proof-pay", name: "Proof of residence fee payment", desc: "Deposit or first installment receipt." },
        { id: "medical", name: "Medical aid or emergency contact form", desc: "Completed and signed." },
        { id: "guardian", name: "Signed parent/guardian consent", desc: "Required if you're under 18." }
      ]
    },
    {
      id: "student-card",
      name: "Student Card & ICT Access",
      meta: "New card, replacement, or Wi-Fi login",
      queuePrefix: "D",
      officeId: "ict",
      documents: [
        { id: "id", name: "Certified ID document", desc: "Certified within the last 3 months." },
        { id: "proof-reg", name: "Proof of registration", desc: "Your registration confirmation email or slip." },
        { id: "photo", name: "Recent passport-sized photo", desc: "Only needed for a first-time card." },
        { id: "police", name: "Police affidavit", desc: "Only if you're replacing a lost or stolen card." }
      ]
    },
    {
      id: "appeals",
      name: "Appeals & Academic Advising",
      meta: "Exclusions, re-marks, extensions",
      queuePrefix: "E",
      officeId: "counselling",
      documents: [
        { id: "id", name: "Certified ID document", desc: "Certified within the last 3 months." },
        { id: "letter", name: "Signed appeal or extension letter", desc: "State your case and the outcome you're asking for." },
        { id: "evidence", name: "Supporting evidence", desc: "Medical certificate, affidavit, or other proof for your case." },
        { id: "academic", name: "Latest academic transcript", desc: "Downloaded from the student portal." }
      ]
    }
  ];

  const OFFICES = [
    {
      id: "admissions",
      name: "Registration & Admissions",
      tag: "Registration",
      building: "Solomon Mahlangu House, Ground Floor",
      hours: "Mon–Fri · 08:00–16:00",
      handles: "New registration, re-registration, course changes, offer letters.",
      x: 220, y: 130
    },
    {
      id: "financial-aid",
      name: "Financial Aid Office",
      tag: "Bursary",
      building: "Client Service Centre, 1st Floor",
      hours: "Mon–Fri · 08:30–15:30",
      handles: "NSFAS queries, bursary applications, funding appeals.",
      x: 390, y: 100
    },
    {
      id: "residence",
      name: "Student Housing & Residence Services",
      tag: "Accommodation",
      building: "Res Admin Block, near South Gate",
      hours: "Mon–Fri · 08:00–16:30",
      handles: "Res placement, room changes, accommodation appeals.",
      x: 500, y: 260
    },
    {
      id: "counselling",
      name: "Student Counselling & Advising",
      tag: "Wellbeing",
      building: "Health & Wellness Centre, 2nd Floor",
      hours: "Mon–Fri · 08:00–17:00",
      handles: "Academic advising, appeals support, personal counselling.",
      x: 300, y: 300
    },
    {
      id: "ict",
      name: "ICT Help Desk",
      tag: "IT & Student Card",
      building: "Library Building, Ground Floor",
      hours: "Mon–Fri · 08:00–18:00",
      handles: "Student cards, Wi-Fi and portal access, password resets.",
      x: 150, y: 340
    },
    {
      id: "library",
      name: "Library Help Desk",
      tag: "Library",
      building: "Main Library, Ground Floor",
      hours: "Mon–Sat · 08:00–20:00",
      handles: "Study space bookings, book loans, printing and research help.",
      x: 430, y: 380
    }
  ];

  const CAMPUS_BUILDINGS = [
    { x: 170, y: 90, w: 130, h: 90, r: 10 },
    { x: 340, y: 60, w: 120, h: 80, r: 10 },
    { x: 440, y: 220, w: 140, h: 100, r: 10 },
    { x: 240, y: 250, w: 130, h: 100, r: 10 },
    { x: 90, y: 290, w: 130, h: 100, r: 10 },
    { x: 370, y: 330, w: 130, h: 100, r: 10 }
  ];

  /* =========================================================
     BACKEND API
     Same-origin, so plain relative paths work both locally and once
     deployed (server.js serves this frontend and the /api/* routes
     from the same process/URL).
     ========================================================= */

  const api = (function () {
    function getDeviceId() {
      let id = localStorage.getItem("uniflow.deviceId");
      if (!id) {
        id = "dev-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
        localStorage.setItem("uniflow.deviceId", id);
      }
      return id;
    }

    function getToken() {
      return localStorage.getItem("uniflow.token");
    }

    function headers(extra) {
      const h = Object.assign({}, extra);
      const token = getToken();
      if (token) h.Authorization = `Bearer ${token}`;
      else h["X-Device-Id"] = getDeviceId();
      return h;
    }

    async function request(path, options) {
      options = options || {};
      const res = await fetch(path, Object.assign({}, options, {
        headers: Object.assign(
          options.body && !(options.body instanceof FormData) ? { "Content-Type": "application/json" } : {},
          headers(options.headers)
        )
      }));
      let body = null;
      try { body = await res.json(); } catch (e) { /* no body */ }
      if (!res.ok) {
        const message = (body && body.error) || `Request failed (${res.status})`;
        throw new Error(message);
      }
      return body;
    }

    return {
      getToken, getDeviceId,
      get: (path) => request(path, { method: "GET" }),
      post: (path, data) => request(path, { method: "POST", body: data instanceof FormData ? data : JSON.stringify(data || {}) }),
      put: (path, data) => request(path, { method: "PUT", body: JSON.stringify(data || {}) }),
      del: (path) => request(path, { method: "DELETE" })
    };
  })();

  /* =========================================================
     STATE (persisted)
     ========================================================= */

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
    },
    remove(key) { try { localStorage.removeItem(key); } catch (e) {} }
  };

  // { serviceId: { docId: { ready: bool, fileName, fileSize } } }
  let checklistState = store.get("uniflow.checklist.v2", {});
  const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB
  const ACCEPTED_FILE_TYPES = ".pdf,.jpg,.jpeg,.png,.doc,.docx";
  let selectedServiceId = store.get("uniflow.selectedService", null);
  let selectedOfficeId = null;
  let ticket = store.get("uniflow.ticket", null); // { serviceId, number, joinedAt, position }
  let queueTimer = null; // client-side ticking countdown between server updates
  let countdownSeconds = 0;

  /* =========================================================
     ROUTER
     ========================================================= */

  const views = document.querySelectorAll(".view");
  const navLinks = document.querySelectorAll(".primary-nav a, .auth-area a[data-route]");
  const navToggle = document.getElementById("navToggle");
  const primaryNav = document.getElementById("primaryNav");

  // Routes reachable without being logged in. Everything else (home, the
  // document checker, campus map, and queue) requires an authenticated
  // session — an unauthenticated visitor is bounced back to #login.
  const PUBLIC_ROUTES = ["login", "register"];

  function isAuthenticated() {
    return !!currentUser;
  }

  function currentRoute() {
    const hash = (location.hash || "#login").replace("#", "");
    const valid = ["home", "documents", "map", "queue", "login", "register"];
    let route = valid.includes(hash) ? hash : "login";
    if (!isAuthenticated() && !PUBLIC_ROUTES.includes(route)) {
      route = "login";
    }
    return route;
  }

  function render(route) {
    // Keep the address bar's hash in sync in case we overrode the
    // requested route (e.g. a logged-out visitor tried #home).
    const targetHash = `#${route}`;
    if (location.hash !== targetHash) {
      history.replaceState(null, "", targetHash);
    }
    views.forEach((v) => { v.hidden = v.dataset.view !== route; });
    navLinks.forEach((a) => {
      if (a.dataset.route === route) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    // Only show nav links to protected areas once the visitor is logged in.
    navLinks.forEach((a) => {
      const linkRoute = a.dataset.route;
      const isProtectedLink = !PUBLIC_ROUTES.includes(linkRoute);
      a.hidden = isProtectedLink && !isAuthenticated();
    });
    primaryNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    document.title = route === "home"
      ? "UniFlow — Find your way through campus, faster"
      : `UniFlow — ${route.charAt(0).toUpperCase() + route.slice(1)}`;
    // Move focus to the view heading for screen-reader / keyboard users.
    const heading = document.querySelector(`#view-${route} h1`);
    if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", () => render(currentRoute()));
  navToggle.addEventListener("click", () => {
    const open = primaryNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(open));
  });

  /* =========================================================
     DOCUMENT CHECKER
     ========================================================= */

  const servicePicker = document.getElementById("servicePicker");
  const checklistPanel = document.getElementById("checklistPanel");
  const checklistItems = document.getElementById("checklistItems");
  const checklistTitle = document.getElementById("checklistTitle");
  const checklistEyebrow = document.getElementById("checklistEyebrow");
  const progressFill = document.getElementById("progressFill");
  const progressLabel = document.getElementById("progressLabel");
  const checklistStatus = document.getElementById("checklistStatus");

  function buildServicePicker() {
    servicePicker.innerHTML = "";
    SERVICES.forEach((service) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "service-option";
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", String(service.id === selectedServiceId));
      btn.innerHTML = `<span class="s-name">${service.name}</span><span class="s-meta">${service.meta}</span>`;
      btn.addEventListener("click", () => selectService(service.id));
      servicePicker.appendChild(btn);
    });
  }

  function selectService(serviceId) {
    selectedServiceId = serviceId;
    store.set("uniflow.selectedService", serviceId);
    [...servicePicker.children].forEach((btn, i) => {
      btn.setAttribute("aria-selected", String(SERVICES[i].id === serviceId));
    });
    renderChecklist();
  }

  function renderChecklist() {
    const service = SERVICES.find((s) => s.id === selectedServiceId);
    if (!service) { checklistPanel.hidden = true; return; }
    checklistPanel.hidden = false;
    checklistEyebrow.textContent = service.name;
    checklistTitle.textContent = `Documents you'll need for ${service.name.toLowerCase()}`;

    checklistItems.innerHTML = "";
    service.documents.forEach((doc) => buildChecklistItem(service, doc));
    updateProgress(service);
  }

  function getDocState(serviceId, docId) {
    const s = checklistState[serviceId] || (checklistState[serviceId] = {});
    return s[docId] || (s[docId] = { ready: false, fileName: null, fileSize: null });
  }

  function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function buildChecklistItem(service, doc) {
    const state = getDocState(service.id, doc.id);
    const inputId = `doc-${service.id}-${doc.id}`;
    const fileInputId = `file-${service.id}-${doc.id}`;

    const li = document.createElement("li");
    li.className = "checklist-item" + (state.ready ? " is-done" : "");
    li.innerHTML = `
      <input type="checkbox" id="${inputId}" ${state.ready ? "checked" : ""}
             aria-describedby="${fileInputId}-status">
      <div class="item-body">
        <label for="${inputId}">${doc.name}</label>
        <p class="item-desc">${doc.desc}</p>

        <div class="item-upload">
          <label class="upload-btn" for="${fileInputId}">
            <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
              <path d="M10 3v10M10 3l-4 4M10 3l4 4M4 15h12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Upload a copy
          </label>
          <input class="upload-input" type="file" id="${fileInputId}"
                 accept="${ACCEPTED_FILE_TYPES}" aria-label="Upload ${doc.name}">
          <span class="upload-hint">PDF, JPG, PNG, DOC · up to 10MB</span>
        </div>

        <div class="file-chip" id="chip-${service.id}-${doc.id}" ${state.fileName ? "" : "hidden"}>
          <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M5 3h7l3 3v11H5z" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>
          <span class="file-chip-name"></span>
          <span class="file-chip-size"></span>
          <button type="button" class="file-chip-remove">Remove<span class="sr-only"> ${doc.name}</span></button>
        </div>

        <p class="upload-status" id="${fileInputId}-status" role="status"></p>
      </div>`;

    const checkbox = li.querySelector("input[type='checkbox']");
    const fileInput = li.querySelector(".upload-input");
    const chip = li.querySelector(".file-chip");
    const chipName = li.querySelector(".file-chip-name");
    const chipSize = li.querySelector(".file-chip-size");
    const chipRemove = li.querySelector(".file-chip-remove");
    const uploadStatus = li.querySelector(".upload-status");
    const uploadRow = li.querySelector(".item-upload");

    function paintFile() {
      if (state.fileName) {
        chip.hidden = false;
        uploadRow.hidden = true;
        chipName.textContent = state.fileName;
        chipSize.textContent = state.fileSize ? formatFileSize(state.fileSize) : "";
      } else {
        chip.hidden = true;
        uploadRow.hidden = false;
      }
    }

    function setReady(ready) {
      state.ready = ready;
      checkbox.checked = ready;
      li.classList.toggle("is-done", ready);
      store.set("uniflow.checklist.v2", checklistState);
      updateProgress(service);
    }

    checkbox.addEventListener("change", () => {
      const ready = checkbox.checked;
      // Manually ticking/unticking clears any attached file so state stays honest.
      if (!ready && state.fileName) {
        state.fileName = null;
        state.fileSize = null;
        paintFile();
      }
      setReady(ready);
      api.put(`/api/checklist/${service.id}/${doc.id}`, { ready }).catch((err) => {
        uploadStatus.textContent = `Couldn't save that to the server (${err.message}). It's still saved on this device.`;
      });
    });

    fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];
      uploadStatus.textContent = "";
      if (!file) return;

      if (file.size > MAX_FILE_BYTES) {
        uploadStatus.textContent = `"${file.name}" is over 10MB — try a smaller scan or photo.`;
        fileInput.value = "";
        return;
      }

      uploadStatus.textContent = `Uploading "${file.name}"…`;
      const formData = new FormData();
      formData.append("file", file);

      api.post(`/api/checklist/${service.id}/${doc.id}/upload`, formData)
        .then((result) => {
          state.fileName = result.fileName;
          state.fileSize = result.fileSize;
          paintFile();
          uploadStatus.textContent = `Attached "${result.fileName}" and uploaded to UniFlow.`;
          setReady(true);
        })
        .catch((err) => {
          uploadStatus.textContent = `Upload failed: ${err.message}`;
          fileInput.value = "";
        });
    });

    chipRemove.addEventListener("click", () => {
      state.fileName = null;
      state.fileSize = null;
      fileInput.value = "";
      paintFile();
      uploadStatus.textContent = "";
      setReady(false);
      api.del(`/api/checklist/${service.id}/${doc.id}`).catch(() => {});
    });

    paintFile();
    checklistItems.appendChild(li);
  }

  function updateProgress(service) {
    const stateForService = checklistState[service.id] || {};
    const total = service.documents.length;
    const done = service.documents.filter((d) => stateForService[d.id] && stateForService[d.id].ready).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    progressFill.style.width = pct + "%";
    progressLabel.textContent = `${done} of ${total} ready`;

    checklistStatus.classList.remove("ready", "pending");
    checklistStatus.classList.add("show");
    if (done === total) {
      checklistStatus.classList.add("ready");
      checklistStatus.textContent = "You're all set. Bring these and you shouldn't need a second trip.";
    } else {
      checklistStatus.classList.add("pending");
      checklistStatus.textContent = `${total - done} document${total - done === 1 ? "" : "s"} still to sort out before you head to campus.`;
    }
  }

  /* =========================================================
     CAMPUS MAP
     ========================================================= */

  const campusMapSvg = document.getElementById("campusMap");
  const mapDetail = document.getElementById("mapDetail");
  const officeList = document.getElementById("officeList");

  function buildCampusMap() {
    const ns = "http://www.w3.org/2000/svg";
    campusMapSvg.innerHTML = "";

    // ground
    const ground = document.createElementNS(ns, "rect");
    ground.setAttribute("x", 0); ground.setAttribute("y", 0);
    ground.setAttribute("width", 640); ground.setAttribute("height", 480);
    ground.setAttribute("fill", "#EFEAE0");
    campusMapSvg.appendChild(ground);

    // pathway
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M40,420 C160,380 200,260 280,240 C380,220 420,140 560,90");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#DCD5C4");
    path.setAttribute("stroke-width", "18");
    path.setAttribute("stroke-linecap", "round");
    campusMapSvg.appendChild(path);

    // buildings (abstract blocks for spatial context)
    CAMPUS_BUILDINGS.forEach((b) => {
      const rect = document.createElementNS(ns, "rect");
      rect.setAttribute("x", b.x); rect.setAttribute("y", b.y);
      rect.setAttribute("width", b.w); rect.setAttribute("height", b.h);
      rect.setAttribute("rx", b.r);
      rect.setAttribute("fill", "#E3DCC9");
      rect.setAttribute("stroke", "#D2C9AF");
      campusMapSvg.appendChild(rect);
    });

    OFFICES.forEach((office) => {
      const g = document.createElementNS(ns, "g");
      g.setAttribute("class", "map-pin");
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("data-office", office.id);
      g.setAttribute("aria-label", `${office.name} — ${office.tag}`);

      const halo = document.createElementNS(ns, "circle");
      halo.setAttribute("class", "pin-halo");
      halo.setAttribute("cx", office.x); halo.setAttribute("cy", office.y); halo.setAttribute("r", 26);
      g.appendChild(halo);

      const dot = document.createElementNS(ns, "circle");
      dot.setAttribute("class", "pin-dot");
      dot.setAttribute("cx", office.x); dot.setAttribute("cy", office.y); dot.setAttribute("r", 9);
      g.appendChild(dot);

      const label = document.createElementNS(ns, "text");
      label.textContent = office.tag;
      label.setAttribute("x", office.x);
      label.setAttribute("y", office.y - 16);
      label.setAttribute("text-anchor", "middle");
      g.appendChild(label);

      function activate() { selectOffice(office.id); }
      g.addEventListener("click", activate);
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); }
      });

      campusMapSvg.appendChild(g);
    });
  }

  function buildOfficeList() {
    officeList.innerHTML = "";
    OFFICES.forEach((office) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.innerHTML = `<span class="o-name">${office.name}</span><span class="o-meta">${office.tag} · ${office.hours}</span>`;
      btn.addEventListener("click", () => selectOffice(office.id));
      li.appendChild(btn);
      officeList.appendChild(li);
    });
  }

  function selectOffice(officeId) {
    selectedOfficeId = officeId;
    const office = OFFICES.find((o) => o.id === officeId);
    campusMapSvg.querySelectorAll(".map-pin").forEach((pin) => {
      pin.classList.toggle("is-active", pin.dataset.office === officeId);
    });
    if (!office) return;
    mapDetail.innerHTML = `
      <span class="office-tag">${office.tag}</span>
      <h3>${office.name}</h3>
      <dl>
        <dt>Location</dt><dd>${office.building}</dd>
        <dt>Hours</dt><dd>${office.hours}</dd>
        <dt>Handles</dt><dd>${office.handles}</dd>
      </dl>`;
  }

  /* =========================================================
     DIGITAL QUEUE
     ========================================================= */

  const queueServiceSelect = document.getElementById("queueServiceSelect");
  const joinQueueBtn = document.getElementById("joinQueueBtn");
  const leaveQueueBtn = document.getElementById("leaveQueueBtn");
  const queueJoinPanel = document.getElementById("queueJoinPanel");
  const queueTicketPanel = document.getElementById("queueTicketPanel");
  const ticketOffice = document.getElementById("ticketOffice");
  const ticketNumber = document.getElementById("ticketNumber");
  const ticketPosition = document.getElementById("ticketPosition");
  const ticketWait = document.getElementById("ticketWait");
  const ticketBanner = document.getElementById("ticketBanner");
  const headerQueuePill = document.getElementById("headerQueuePill");
  const headerQueueText = document.getElementById("headerQueueText");

  function buildQueueServiceSelect() {
    queueServiceSelect.innerHTML = "";
    SERVICES.forEach((service) => {
      const opt = document.createElement("option");
      opt.value = service.id;
      const office = OFFICES.find((o) => o.id === service.officeId);
      opt.textContent = `${service.name} — ${office ? office.name : ""}`;
      queueServiceSelect.appendChild(opt);
    });
  }

  // Real, server-authoritative queue: position comes from how many other
  // waiting tickets are ahead of yours in the backend's shared queue for
  // that service (see src/routes/queue.js + the pacer in server.js), not a
  // per-browser countdown. Live updates arrive over Socket.IO, with a
  // polling fallback in case the socket can't connect (e.g. some restrictive
  // network setups).
  const socket = (typeof io === "function") ? io({ autoConnect: true }) : null;
  let queuePollTimer = null;
  let currentQueueRoom = null;

  function subscribeToServiceQueue(serviceId) {
    if (currentQueueRoom && socket) socket.emit("unsubscribe", currentQueueRoom);
    currentQueueRoom = serviceId;
    if (socket) socket.emit("subscribe", serviceId);
  }

  if (socket) {
    socket.on("queue:update", (payload) => {
      if (!ticket || payload.serviceId !== ticket.serviceId) return;
      const mine = payload.waiting.find((t) => t.ticketId === ticket.ticketId);
      if (mine) {
        ticket.position = mine.position;
        store.set("uniflow.ticket", ticket);
        paintTicket();
      } else {
        // No longer in the waiting list — either served or cancelled elsewhere.
        ticket = null;
        store.remove("uniflow.ticket");
        if (queueTimer) { clearInterval(queueTimer); queueTimer = null; }
        renderQueue();
      }
    });
  }

  function joinQueue(serviceId) {
    api.post("/api/queue/join", { serviceId })
      .then((t) => {
        ticket = t; // { ticketId, serviceId, number, position, status, etaMinutes }
        store.set("uniflow.ticket", ticket);
        renderQueue();
      })
      .catch((err) => {
        alert(`Couldn't join the queue: ${err.message}`);
      });
  }

  function leaveQueue() {
    const leavingId = ticket && ticket.ticketId;
    ticket = null;
    store.remove("uniflow.ticket");
    if (queuePollTimer) { clearInterval(queuePollTimer); queuePollTimer = null; }
    if (queueTimer) { clearInterval(queueTimer); queueTimer = null; }
    renderQueue();
    if (leavingId) api.post(`/api/queue/${leavingId}/leave`).catch(() => {});
  }

  // Formats a whole-minute countdown, showing seconds only in the final
  // minute so it reads "12 min" ... "5 min" ... "1 min" ... "30s" ... "Now".
  function formatCountdown(totalSeconds) {
    if (totalSeconds <= 0) return "Now";
    const mins = Math.floor(totalSeconds / 60);
    if (mins >= 1) return `${mins} min`;
    return `${totalSeconds}s`;
  }

  // Starts (or restarts) a 1-second local ticker that counts the displayed
  // wait time down smoothly, rather than only updating when a fresh
  // position arrives from the server. Resyncs to the server's estimate
  // every time paintTicket() is called with new data.
  function startCountdown(totalSeconds) {
    countdownSeconds = Math.max(0, Math.round(totalSeconds));
    ticketWait.textContent = formatCountdown(countdownSeconds);
    if (queueTimer) { clearInterval(queueTimer); queueTimer = null; }
    queueTimer = setInterval(() => {
      countdownSeconds = Math.max(0, countdownSeconds - 1);
      ticketWait.textContent = formatCountdown(countdownSeconds);
      if (countdownSeconds <= 0) { clearInterval(queueTimer); queueTimer = null; }
    }, 1000);
  }

  function paintTicket() {
    if (!ticket) return;
    ticketPosition.textContent = ticket.position;
    const waitMins = ticket.etaMinutes || Math.max(1, ticket.position * 3);
    startCountdown(waitMins * 60);
    headerQueueText.textContent = `Queue ${ticket.number} · ${ticket.position === 0 ? "you're up" : ticket.position + " ahead"}`;

    ticketBanner.classList.remove("show", "urgent");
    if (ticket.position === 0) {
      ticketBanner.classList.add("show", "urgent");
      ticketBanner.textContent = "It's your turn — head to the desk now.";
    } else if (ticket.position <= 2) {
      ticketBanner.classList.add("show", "urgent");
      ticketBanner.textContent = "Almost there — please make your way to the office.";
    } else if (ticket.position <= 4) {
      ticketBanner.classList.add("show");
      ticketBanner.textContent = "You're close. A good time to start heading over.";
    }
  }

  function renderQueue() {
    if (queuePollTimer) { clearInterval(queuePollTimer); queuePollTimer = null; }

    if (!ticket) {
      queueJoinPanel.hidden = false;
      queueTicketPanel.hidden = true;
      headerQueuePill.hidden = true;
      return;
    }

    const service = SERVICES.find((s) => s.id === ticket.serviceId);
    const office = OFFICES.find((o) => o.id === (service && service.officeId));

    queueJoinPanel.hidden = true;
    queueTicketPanel.hidden = false;
    headerQueuePill.hidden = false;

    ticketOffice.textContent = office ? office.name : "Service desk";
    ticketNumber.textContent = ticket.number;

    paintTicket();
    subscribeToServiceQueue(ticket.serviceId);

    // Polling fallback keeps working even if the socket connection fails.
    queuePollTimer = setInterval(() => {
      if (!ticket) return;
      api.get(`/api/queue/${ticket.ticketId}`)
        .then((t) => {
          if (t.status !== "waiting") {
            ticket = null;
            store.remove("uniflow.ticket");
            renderQueue();
            return;
          }
          ticket = t;
          store.set("uniflow.ticket", ticket);
          paintTicket();
        })
        .catch(() => { /* ticket may have been served/cancelled; next poll or socket event will settle it */ });
    }, 5000);
  }

  joinQueueBtn.addEventListener("click", () => joinQueue(queueServiceSelect.value));
  leaveQueueBtn.addEventListener("click", leaveQueue);

  /* =========================================================
     ACCOUNTS — LOGIN / REGISTER
     Backed by the server now: passwords are hashed server-side and a
     JWT is issued on register/login and stored in localStorage. None
     of the Document Checker / Map / Queue tools above are gated
     behind login — this just lets a student put a name to their
     session in the header, and switches checklist/queue storage from
     "this device" to "this account".
     ========================================================= */

  let currentUser = store.get("uniflow.currentUserProfile", null); // { id, name, studentNo, email } or null

  const authLinks = document.getElementById("authLinks");
  const accountPill = document.getElementById("accountPill");
  const accountAvatar = document.getElementById("accountAvatar");
  const accountName = document.getElementById("accountName");
  const logoutBtn = document.getElementById("logoutBtn");

  const loginForm = document.getElementById("loginForm");
  const loginEmail = document.getElementById("loginEmail");
  const loginPassword = document.getElementById("loginPassword");
  const loginError = document.getElementById("loginError");
  const loginSuccess = document.getElementById("loginSuccess");

  const registerForm = document.getElementById("registerForm");
  const registerName = document.getElementById("registerName");
  const registerStudentNo = document.getElementById("registerStudentNo");
  const registerEmail = document.getElementById("registerEmail");
  const registerPassword = document.getElementById("registerPassword");
  const registerConfirm = document.getElementById("registerConfirm");
  const registerError = document.getElementById("registerError");
  const registerSuccess = document.getElementById("registerSuccess");

  function showFormMessage(el, message) {
    el.textContent = message;
    el.classList.add("show");
  }
  function clearFormMessages(...els) {
    els.forEach((el) => { el.textContent = ""; el.classList.remove("show"); });
  }

  function renderAuthUI() {
    if (currentUser) {
      authLinks.hidden = true;
      accountPill.classList.add("show");
      accountName.textContent = currentUser.name.split(" ")[0];
      accountAvatar.textContent = currentUser.name.trim().charAt(0).toUpperCase() || "S";
    } else {
      authLinks.hidden = false;
      accountPill.classList.remove("show");
    }
  }

  function goHome(delayMs) {
    setTimeout(() => { location.hash = "#home"; }, delayMs || 0);
  }

  function afterAuth(token, user) {
    localStorage.setItem("uniflow.token", token);
    currentUser = user;
    store.set("uniflow.currentUserProfile", currentUser);
    // Re-hydrate checklist for this now-identified account (it may already
    // have server-side history from a previous session).
    api.get("/api/checklist")
      .then((serverState) => {
        checklistState = Object.assign({}, checklistState, serverState);
        store.set("uniflow.checklist.v2", checklistState);
        if (selectedServiceId) renderChecklist();
      })
      .catch(() => {});
  }

  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    clearFormMessages(registerError, registerSuccess);

    const name = registerName.value.trim();
    const studentNo = registerStudentNo.value.trim();
    const email = registerEmail.value.trim();
    const password = registerPassword.value;
    const confirm = registerConfirm.value;

    if (!name || !studentNo || !email || !password || !confirm) {
      showFormMessage(registerError, "Please fill in every field to create your account.");
      return;
    }
    if (password.length < 8) {
      showFormMessage(registerError, "Your password needs to be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      showFormMessage(registerError, "Those passwords don't match — please try again.");
      return;
    }

    api.post("/api/auth/register", { name, studentNo, email, password })
      .then(({ token, user }) => {
        afterAuth(token, user);
        renderAuthUI();
        showFormMessage(registerSuccess, `Welcome, ${user.name.split(" ")[0]}! Taking you to UniFlow…`);
        registerForm.reset();
        goHome(900);
      })
      .catch((err) => showFormMessage(registerError, err.message));
  });

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    clearFormMessages(loginError, loginSuccess);

    const identifier = loginEmail.value.trim();
    const password = loginPassword.value;

    if (!identifier || !password) {
      showFormMessage(loginError, "Enter your email/student number and password.");
      return;
    }

    api.post("/api/auth/login", { identifier, password })
      .then(({ token, user }) => {
        afterAuth(token, user);
        renderAuthUI();
        showFormMessage(loginSuccess, `Welcome back, ${user.name.split(" ")[0]}! Taking you to UniFlow…`);
        loginForm.reset();
        goHome(700);
      })
      .catch((err) => showFormMessage(loginError, err.message));
  });

  logoutBtn.addEventListener("click", () => {
    currentUser = null;
    localStorage.removeItem("uniflow.token");
    store.remove("uniflow.currentUserProfile");
    renderAuthUI();
    location.hash = "#login";
    render(currentRoute());
  });

  /* =========================================================
     INIT
     ========================================================= */

  buildServicePicker();
  if (selectedServiceId) renderChecklist();

  // Pull server-saved checklist state (per logged-in user, or per device if
  // not logged in) and merge it in, then re-render if a service is open.
  api.get("/api/checklist")
    .then((serverState) => {
      checklistState = Object.assign({}, checklistState, serverState);
      store.set("uniflow.checklist.v2", checklistState);
      if (selectedServiceId) renderChecklist();
    })
    .catch(() => { /* offline / backend unreachable: keep local state */ });

  buildCampusMap();
  buildOfficeList();

  buildQueueServiceSelect();
  renderQueue();

  // Confirm the stored token is still valid and refresh the display name.
  if (api.getToken()) {
    api.get("/api/auth/me")
      .then(({ user }) => {
        currentUser = user;
        store.set("uniflow.currentUserProfile", currentUser);
        renderAuthUI();
      })
      .catch(() => {
        // Token was invalid/expired: drop any optimistic local session and,
        // if the visitor had landed on a protected view, bounce to login.
        localStorage.removeItem("uniflow.token");
        currentUser = null;
        store.remove("uniflow.currentUserProfile");
        renderAuthUI();
        render(currentRoute());
      });
  }

  renderAuthUI();
  render(currentRoute());
})();
