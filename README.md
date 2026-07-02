# Pearl Dental Clinic — Scroll Animation Website

A premium dental clinic website featuring a cinematic scroll-driven animation built with vanilla HTML, CSS, and JavaScript.

## ✨ Features

- **Cinematic Scroll Animation** — 210 frame-by-frame image sequence controlled by scroll position
- **Preloader** — Animated asset preloading screen with progress indicator
- **Autoplay Mode** — Toggleable autoplay that cycles through all animation frames
- **Frame Slider** — Interactive slider for direct frame control
- **Responsive Design** — Mobile-first layout using Tailwind CSS
- **Premium UI** — Glassmorphism, smooth transitions, and polished aesthetics

## 🗂️ Project Structure

```
scroll-animation-project/
├── index.html          # Main HTML page
├── styles.css          # Custom styles (Tailwind + custom animations)
├── app.js              # Scroll animation logic, preloader, autoplay
├── frames/             # 210 animation frame images (ezgif-frame-001.jpg → 210.jpg)
├── vercel.json         # Vercel deployment config
└── README.md           # This file
```

## 🚀 Deploy on Vercel

This project is pre-configured for Vercel static deployment.

1. Push to GitHub (already done)
2. Go to [vercel.com](https://vercel.com) → **New Project** → Import your GitHub repo
3. Vercel will auto-detect static files — click **Deploy**
4. Done! No build step required.

## 💻 Run Locally

Simply open `index.html` in any modern browser. For best results use a local HTTP server:

```bash
# Using Python
python -m http.server 8080

# Using Node.js
npx serve .
```

Then visit `http://localhost:8080`

## 🛠️ Tech Stack

- **HTML5** — Semantic structure
- **CSS3** — Custom animations, glassmorphism effects
- **Vanilla JavaScript** — Scroll-driven animation engine
- **Tailwind CSS** (CDN) — Utility-first styling
- **Google Fonts** — Inter, Outfit, Playfair Display
