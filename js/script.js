  /* =========================================================
    Inkline — shared logic (localStorage-backed, frontend-only)
    ========================================================= */

  const DB = {
    users: "inkline_users",
    session: "inkline_session",
    posts: "inkline_posts",
  };

  /* ---------- helpers ---------- */
  function getJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
  function setJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function formatDate(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  }
  function excerpt(text, n = 130) {
    return text.length > n ? text.slice(0, n).trim() + "…" : text;
  }

  /* ---------- toast ---------- */
  function showToast(msg) {
    let el = document.querySelector(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2200);
  }

  /* ---------- navbar toggle (mobile) ---------- */
  function initNavbar() {
    const toggle = document.querySelector(".nav-toggle");
    const links = document.querySelector(".nav-links");
    if (!toggle || !links) return;
    toggle.addEventListener("click", () => links.classList.toggle("open"));
    links.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => links.classList.remove("open"))
    );
  }

  /* ---------- session / auth ---------- */
  function getSession() {
    return getJSON(DB.session, null);
  }
  function setSession(user) {
    setJSON(DB.session, { id: user.id, name: user.name, email: user.email });
  }
  function logout() {
    localStorage.removeItem(DB.session);
    window.location.href = "login.html";
  }
  function registerUser({ name, email, password }) {
    const users = getJSON(DB.users, []);
    if (users.some((u) => u.email === email)) {
      return { ok: false, error: "This email is already registered. Please log in instead." };
    }
    const user = { id: uid(), name, email, password };
    users.push(user);
    setJSON(DB.users, users);
    // Note: no session is created here — the user is redirected to the
    // Login page after a successful registration (see register.html).
    return { ok: true };
  }
  function loginUser({ email, password }) {
    const users = getJSON(DB.users, []);
    const user = users.find((u) => u.email === email && u.password === password);
    if (!user) return { ok: false, error: "email address or password is incorrect." };
    setSession(user);
    return { ok: true };
  }
  function requireAuth() {
    const session = getSession();
    if (!session) {
      window.location.href = "login.html";
    }
    return session;
  }
  function reflectAuthInNav() {
    const session = getSession();
    const authArea = document.querySelector("[data-auth-area]");
    if (!authArea) return;
    if (session) {
      authArea.innerHTML = `
        <a href="dashboard.html">Dashboard</a>
        <button class="btn btn-outline" id="logoutBtn" style="padding:8px 16px;">Log out</button>
      `;
      document.getElementById("logoutBtn").addEventListener("click", logout);
    } else {
      authArea.innerHTML = `
        <a href="login.html">Log In</a>
        <a href="register.html" class="nav-cta">Sign Up</a>
      `;
    }
  }

  /* ---------- posts ---------- */
  function getPosts() {
    return getJSON(DB.posts, []);
  }
  function getPostsByUser(userId) {
    return getPosts().filter((p) => p.authorId === userId);
  }
  function createPost({ authorId, authorName, title, content, tag }) {
    const posts = getPosts();
    posts.unshift({
      id: uid(),
      authorId,
      authorName,
      title,
      content,
      tag: tag || "Umum",
      createdAt: new Date().toISOString(),
    });
    setJSON(DB.posts, posts);
  }
  function deletePost(id) {
    const posts = getPosts().filter((p) => p.id !== id);
    setJSON(DB.posts, posts);
  }

  /* ---------- seed demo data (first load only) ---------- */
  function seedDemoData() {
    if (getJSON(DB.posts, null)) return;
    const demoAuthor = "The Inkline Team";
    setJSON(DB.posts, [
      {
        id: uid(),
        authorId: "demo",
        authorName: demoAuthor,
        title: "Building a Daily Writing Habit",
        content:
          "Writing regularly isn't about talent — it's about consistency. Start with five minutes a day, and let your ideas grow with every paragraph you write.",
        tag: "Productivity",
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: uid(),
        authorId: "demo",
        authorName: demoAuthor,
        title: "Learning HTML, CSS, and JavaScript from Scratch",
        content:
          "These three languages are the foundation of the web. HTML shapes the structure, CSS gives it style, and JavaScript brings the page to life.",
        tag: "Technology",
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      },
      {
        id: uid(),
        authorId: "demo",
        authorName: demoAuthor,
        title: "Notes from a Coffee Shop Writing Session",
        content:
          "There's something calming about writing in the middle of a busy coffee shop — the hum of the espresso machine becomes a soothing backdrop for your thoughts.",
        tag: "Stories",
        createdAt: new Date(Date.now() - 86400000 * 9).toISOString(),
      },
    ]);
  }

  document.addEventListener("DOMContentLoaded", () => {
    seedDemoData();
    initNavbar();
    reflectAuthInNav();
  });

  /* ---------- animated number counter ---------- */
  function animateCount(el, target, duration = 700) {
    if (!el) return;
    const start = 0;
    const startTime = performance.now();
    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(start + (target - start) * eased);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- confirm modal (used for delete actions) ---------- */
  function confirmModal({ title, message, confirmLabel = "Delete", onConfirm }) {
    let overlay = document.querySelector(".modal-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.className = "modal-overlay";
      overlay.innerHTML = `
        <div class="modal-box">
          <h3 id="modalTitle"></h3>
          <p id="modalMsg"></p>
          <div class="modal-actions">
            <button class="btn btn-outline" id="modalCancel">Cancel</button>
            <button class="btn btn-danger" id="modalConfirm"></button>
          </div>
        </div>`;
      document.body.appendChild(overlay);
    }
    overlay.querySelector("#modalTitle").textContent = title;
    overlay.querySelector("#modalMsg").textContent = message;
    overlay.querySelector("#modalConfirm").textContent = confirmLabel;
    overlay.classList.add("show");

    const close = () => overlay.classList.remove("show");
    overlay.querySelector("#modalCancel").onclick = close;
    overlay.onclick = (e) => { if (e.target === overlay) close(); };
    overlay.querySelector("#modalConfirm").onclick = () => {
      close();
      onConfirm();
    };
  }

  /* ---------- init third-party libs (GSAP scroll animation, Lucide icons) ---------- */
  function initScrollReveal() {
    if (!window.gsap) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = gsap.utils.toArray(".reveal");
    if (items.length === 0) return;

    if (reduceMotion) {
      gsap.set(items, { opacity: 1, y: 0 });
      return;
    }

    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    items.forEach((el, i) => {
      gsap.set(el, { opacity: 0, y: 24 });
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        delay: (i % 3) * 0.08,
        ease: "power2.out",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
      });
    });
  }

  function playHeroTimeline() {
    if (!window.gsap) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = gsap.utils.toArray(".hero-anim");
    if (targets.length === 0) return;
    if (reduceMotion) {
      gsap.set(targets, { opacity: 1, y: 0, scale: 1 });
      return;
    }
    gsap.set(targets, { opacity: 0, y: 20 });
    gsap.to(targets, {
      opacity: 1,
      y: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: "power3.out",
    });
  }

  function initLibs() {
    if (window.lucide) lucide.createIcons();
    playHeroTimeline();
    initScrollReveal();
  }
  document.addEventListener("DOMContentLoaded", initLibs);

