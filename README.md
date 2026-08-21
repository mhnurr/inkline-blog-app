# Inkline — Blog Application

A frontend project for the **Codomax Internship — Module 1 (Frontend Development)**.
Built with plain HTML, CSS, and JavaScript (no framework, no backend) — data is stored locally in the browser's `localStorage`.

## Features

- **Home / Landing Page** — hero section with a custom SVG illustration, badge, stats, a features section, a "how it works" section (3 steps), a CTA banner, and a full footer, followed by a feed of recent posts.
- **Sign Up** — form with icons and a password-strength meter, plus a show/hide password toggle. After a successful sign-up the user is redirected to the **Log In** page (not signed in automatically), as requested.
- **Log In** — shows a success message automatically right after registration, with a show/hide password toggle.
- **Dashboard** — a welcome hero card, animated stat counters, category filter chips, hover-animated post cards, and a confirmation modal before deleting a post.
- **Write a New Post** — a **Write / Preview** tab so you can see how your post will look before publishing, plus a live character counter.
- Scroll-reveal animations across every page powered by **GSAP + ScrollTrigger**; icons by **Lucide** (the same icon set used by shadcn/ui).
- Fully responsive layout (mobile, tablet, desktop), including a collapsible hamburger menu, touch-friendly tap targets, and iOS zoom-safe form inputs.

## Project Structure

```
blog-app/
├── index.html          # Home
├── login.html
├── register.html
├── dashboard.html
├── create-blog.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── README.md
```

## Getting Started

1. Clone this repository.
2. Open the folder in VS Code.
3. Run it with the **Live Server** extension (right-click `index.html` → "Open with Live Server"), or just open `index.html` directly in your browser.
4. An internet connection is needed on first load, since fonts (Google Fonts) and libraries (GSAP, Lucide) are loaded from a CDN.

## Technical Notes

- Authentication (login/register) is simulated with `localStorage` — it isn't connected to a real backend/database yet (planned for a later module).
- The **Dashboard** and **Write a New Post** pages are protected via `requireAuth()`, automatically redirecting to Login if no session exists.
- A few sample posts appear on Home the first time the app is opened.

## Tech Stack

- HTML5 (semantic markup)
- CSS3 (custom properties, Grid, Flexbox, responsive design)
- JavaScript (ES6+, localStorage, DOM manipulation)
- [GSAP](https://gsap.com/) + ScrollTrigger — scroll-reveal animations
- [Lucide Icons](https://lucide.dev/) — icon set
- Google Fonts: Fraunces, Inter, IBM Plex Mono
