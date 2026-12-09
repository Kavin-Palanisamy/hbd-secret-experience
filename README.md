# 🎂 THE BIRTHDAY EXPERIENCE

> *"Transform a simple birthday greeting into an unforgettable, cinematic journey of starlight, voice, memories, music, and interactive celebration."*

**The Birthday Experience** is an interactive full-stack birthday surprise creation and presentation platform built with **React 19, TypeScript, Three.js, HTML5 Canvas, Motion, Tailwind CSS, and Node.js / Express**.

It unites the complete **RECEIVE → EXPERIENCE → CREATE → SHARE** cycle inside a single application: recipients experience a personalized movie-style opening and six interactive chapters, then can immediately build and share their own custom birthday surprise for someone else.

---

## 📸 Screenshots

### 1. Landing & Invitation Gateway (`/`)
![Landing Gateway](docs/screenshots/01-landing-gateway.png)

### 2. Star Portrait Introduction — Bubble Star-Particle Reconstruction
![Star Portrait Introduction](docs/screenshots/02-star-portrait-intro.jpg)

### 3. Chapter 01 — Interactive 3D WebGL Gift Vault & Wish Stars
![Chapter 01 3D Gift Vault](docs/screenshots/03-chapter1-3d-vault.jpg)

### 4. Chapter 06 — Cinematic Rolling Credits with Scroll-Driven Background Video
![Chapter 06 Rolling Credits](docs/screenshots/04-chapter6-rolling-credits.jpg)

---

## ✨ Key Features

### 🌌 Recipient Experience (`/birthday/:id`)
- **Star Portrait Opening Sequence:** Reconstructs the birthday person's cropped portrait from thousands of animated Canvas star-bubbles before unveiling their name in metallic cinema typography (with optional intro music, reveal SFX, Replay, and Skip controls).
- **Chapter 01 — Interactive 3D Birthday Vault:** Real-time Three.js WebGL gift box with drag-to-orbit 3D controls, clickable orbiting Node.js constellation Wish Stars (`+20%` charge per star), press-and-hold unboxing, and ascending 3D wish crystal finale.
- **Chapter 02 — Make a Wish:** Interactive birthday cake with Web Audio API microphone blow detection and manual fallback button.
- **Chapter 03 — Surprise Video:** Custom uploaded video player with optional separate background audio and caption.
- **Chapter 04 — Voice From the Heart:** Personal voice note player with animated acoustic waveform.
- **Chapter 05 — Six Memories:** One-by-one 6-photo memory showcase with swipe gestures, keyboard/button navigation, and fullscreen viewer.
- **Chapter 06 — Movie Post-Credit Finale:** Scroll-driven background MP4 video behind automatic rolling movie credits with instant manual scroll override, plus Replay and **Create a Birthday Surprise for Someone Else** CTA.
- **Global Audio & Effects:** Sender-uploaded scroll, tap, transition, and celebration sounds (`AudioManager`), Web Audio procedural synthesis fallback, and tap-to-celebrate canvas confetti.

### 🎨 Sender Creation Studio (`/create`)
- **Birthday Star Intro Studio:** Upload (`JPG`, `PNG`, `WebP`), pan, zoom, and crop the recipient's portrait photograph (`720×900`) plus live full-screen preview before publishing.
- **Complete Media Uploader:** Upload custom interaction sounds, surprise video, personal voice recording, finale music, and 6 memory photographs with titles, descriptions, and optional dates.
- **Live Preview & Shareable Links:** Interactive preview (`/create/preview` and quick modal) and persistent server-backed share URLs (`/birthday/:id` via `/create/success/:id`).

---

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Three.js, Motion, GSAP, Lucide React, `canvas-confetti`
- **Backend:** Node.js, Express.js, TypeScript, Multer
- **Storage:** Server-side persistent JSON + file storage abstraction (`server/services/storage/localStorage.ts`), ready to swap for cloud storage (S3, Cloudinary, Supabase) in production

---

## 🚀 Running Locally

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the Express backend** (Port `5000`)
   ```bash
   npm run server
   ```

3. **Start the Vite frontend** (Port `3000`, proxies `/api` to `http://127.0.0.1:5000`)
   ```bash
   npm run dev
   ```

4. Open **http://localhost:3000/** in your browser.

### Useful Scripts
- `npm run lint` — Run TypeScript type checking (`tsc --noEmit`)
- `npm run build` — Build production frontend bundle (`dist/`)
- `npm run server` — Run Express API & media storage server
- `npm run dev` — Run Vite development server
