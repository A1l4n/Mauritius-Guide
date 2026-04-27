import { useState, useEffect, useRef } from "react";
import {
  BUSINESSES_SEED,
  EXPLORE_CATS,
  PHRASES,
  PLANS
} from "./src/moris/data.js";
import {
  loadBusinesses,
  loadFavorites,
  saveBusinesses,
  saveFavorites
} from "./src/moris/storage.js";
import { supabase } from "./src/lib/supabase.js";
import { buildIcs, downloadIcs, googleCalendarUrl } from "./src/lib/calendar.js";

// ── Static Data ─────────────────────────────────────────────────────────────────
// (moved to src/moris/data.js)

// ── Global CSS ──────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --teal: #005F6B;
  --teal-dark: #003D47;
  --teal-mid: #007A8A;
  --teal-pale: #DCF2F5;
  --coral: #E8543A;
  --coral-hover: #D44428;
  --gold: #D4A843;
  --gold-pale: #FDF3DC;
  --cream: #FDF8EF;
  --dark: #1C2B35;
  --mid: #546E7A;
  --light: #90A4AE;
  --border: #E2D9CD;
  --white: #FFFFFF;
  --shadow-sm: 0 2px 8px rgba(0,63,71,0.08);
  --shadow-md: 0 4px 20px rgba(0,63,71,0.12);
  --shadow-lg: 0 12px 40px rgba(0,63,71,0.16);
}

body {
  background: radial-gradient(1200px 700px at 20% -10%, rgba(0,95,107,0.18), rgba(0,0,0,0)),
              radial-gradient(900px 560px at 100% 0%, rgba(232,84,58,0.16), rgba(0,0,0,0)),
              var(--cream);
}

button, input, textarea, select { font: inherit; }
button { -webkit-tap-highlight-color: transparent; }
button:disabled { cursor: not-allowed; }

:where(button, a, input, textarea, select, [tabindex]):focus-visible {
  outline: 3px solid rgba(212,168,67,0.55);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

.mg-app {
  font-family: 'DM Sans', sans-serif;
  min-height: 100vh;
  max-width: 430px;
  margin: 0 auto;
  background: var(--cream);
  position: relative;
  overflow-x: hidden;
}

@media (min-width: 720px) {
  .mg-app {
    min-height: calc(100vh - 48px);
    margin: 24px auto;
    border-radius: 28px;
    overflow: hidden;
    border: 1px solid rgba(226,217,205,0.9);
    box-shadow: var(--shadow-lg);
    background: linear-gradient(180deg, #ffffff 0%, var(--cream) 30%);
  }
  .bottom-nav {
    border-radius: 0 0 28px 28px;
  }
  .topbar {
    border-radius: 28px 28px 0 0;
  }
}

.serif { font-family: 'Playfair Display', serif; }

/* ─── SPLASH ─────────────────────────────────────────── */
.splash {
  position: fixed; inset: 0; z-index: 9999;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  background: linear-gradient(170deg, #003D47 0%, #005F6B 45%, #00897B 85%, #004E58 100%);
  transition: opacity 0.8s ease, transform 0.8s ease;
}
.splash.exit { opacity: 0; transform: scale(1.04); pointer-events: none; }

.splash-sun {
  width: 72px; height: 72px; border-radius: 50%;
  background: radial-gradient(circle at 40% 40%, #FFE066, #FFB300 60%, #FF8C00);
  box-shadow: 0 0 0 0 rgba(255,200,0,0.4);
  opacity: 0; transform: translateY(24px) scale(0.4);
  transition: all 1s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.splash-sun.show { opacity: 1; transform: translateY(0) scale(1); animation: sun-glow 2.5s ease-in-out infinite; }
@keyframes sun-glow {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255,200,0,0.4); }
  50% { box-shadow: 0 0 0 20px rgba(255,200,0,0); }
}
.splash-logo {
  font-family: 'Playfair Display', serif;
  font-size: 76px; font-weight: 700; color: white;
  letter-spacing: -3px; margin: 20px 0 6px;
  opacity: 0; transform: translateY(28px);
  transition: all 0.9s cubic-bezier(0.34, 1.56, 0.64, 1) 0.15s;
}
.splash-logo.show { opacity: 1; transform: translateY(0); }
.splash-logo span { color: var(--gold); }
.splash-tagline {
  font-size: 12px; letter-spacing: 5px; text-transform: uppercase;
  color: rgba(255,255,255,0.65); font-weight: 500;
  opacity: 0; transform: translateY(16px); transition: all 0.7s ease 0.35s;
}
.splash-tagline.show { opacity: 1; transform: translateY(0); }
.splash-dots { display: flex; gap: 8px; margin-top: 36px; opacity: 0; transition: opacity 0.5s ease 0.5s; }
.splash-dots.show { opacity: 1; }
.splash-dot { width: 7px; height: 7px; border-radius: 50%; background: rgba(255,255,255,0.3); animation: dot-pulse 1.4s ease-in-out infinite; }
.splash-dot:nth-child(2) { animation-delay: 0.2s; background: rgba(255,255,255,0.5); }
.splash-dot:nth-child(3) { animation-delay: 0.4s; }
@keyframes dot-pulse { 0%, 100% { transform: scale(1); opacity: 0.4; } 50% { transform: scale(1.4); opacity: 1; } }
.splash-wave { position: absolute; bottom: 0; left: 0; right: 0; }

/* ─── NAV ────────────────────────────────────────────── */
.topbar {
  position: sticky; top: 0; z-index: 200;
  background: white; border-bottom: 1px solid var(--border);
  padding: 0 18px; height: 58px;
  display: flex; align-items: center; justify-content: space-between;
  box-shadow: var(--shadow-sm);
}
.topbar-logo { font-family: 'Playfair Display', serif; font-size: 26px; font-weight: 700; color: var(--teal); letter-spacing: -0.5px; }
.topbar-logo span { color: var(--coral); }
.topbar-right { display: flex; align-items: center; gap: 8px; }
.topbar-flag { font-size: 13px; color: var(--mid); font-weight: 500; background: var(--teal-pale); border-radius: 20px; padding: 4px 10px; }
.topbar-biz-btn {
  font-size: 12px; font-weight: 600; color: white; background: var(--teal);
  border: none; border-radius: 20px; padding: 5px 12px; cursor: pointer;
  font-family: 'DM Sans', sans-serif; transition: background 0.2s;
}
.topbar-biz-btn:hover { background: var(--teal-mid); }

.bottom-nav {
  position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
  width: 100%; max-width: 430px; z-index: 200;
  background: white; border-top: 1px solid var(--border);
  display: flex; padding-bottom: env(safe-area-inset-bottom, 0px);
  box-shadow: 0 -4px 20px rgba(0,63,71,0.1);
}
.nav-tab {
  flex: 1; border: none; background: none; cursor: pointer;
  padding: 10px 4px 9px;
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  font-size: 10px; font-family: 'DM Sans', sans-serif; font-weight: 500;
  color: var(--light); transition: color 0.2s;
}
.nav-tab.active { color: var(--teal); }
.nav-icon { font-size: 19px; line-height: 1; }

/* ─── PAGE ───────────────────────────────────────────── */
.page { padding: 18px 16px 100px; animation: pageIn 0.35s ease both; }
@keyframes pageIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

/* ─── HERO ───────────────────────────────────────────── */
.hero-block {
  background: linear-gradient(145deg, var(--teal-dark) 0%, var(--teal) 55%, var(--teal-mid) 100%);
  border-radius: 22px; padding: 26px 22px 28px;
  margin-bottom: 22px; position: relative; overflow: hidden; color: white;
}
.hero-block::before { content: ''; position: absolute; top: -50px; right: -50px; width: 200px; height: 200px; border-radius: 50%; background: rgba(255,255,255,0.05); }
.hero-block::after { content: ''; position: absolute; bottom: -70px; left: -30px; width: 180px; height: 180px; border-radius: 50%; background: rgba(255,255,255,0.04); }
.hero-eyebrow { font-size: 10px; letter-spacing: 4px; text-transform: uppercase; color: var(--gold); font-weight: 600; margin-bottom: 8px; }
.hero-h1 { font-family: 'Playfair Display', serif; font-size: 30px; line-height: 1.18; font-weight: 700; margin-bottom: 6px; }
.hero-sub { font-size: 13px; opacity: 0.78; line-height: 1.5; margin-bottom: 20px; }

.hero-featured {
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(255,255,255,0.18);
  background: rgba(255,255,255,0.08);
  box-shadow: 0 14px 40px rgba(0,0,0,0.18);
}
.hero-featured-btn {
  width: 100%;
  border: none;
  padding: 0;
  background: none;
  cursor: pointer;
  text-align: left;
  display: block;
}
.hero-featured-meta {
  padding: 12px 14px 14px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}
.hero-featured-name {
  font-family: 'Playfair Display', serif;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.2px;
  margin-bottom: 2px;
}
.hero-featured-sub {
  font-size: 12px;
  opacity: 0.84;
}
.hero-featured-pill {
  background: rgba(255,255,255,0.18);
  border: 1px solid rgba(255,255,255,0.22);
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
}

.planner-box {
  background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.22);
  border-radius: 14px; padding: 14px; backdrop-filter: blur(8px);
}
.planner-label { font-size: 11px; color: rgba(255,255,255,0.65); margin-bottom: 8px; letter-spacing: 0.5px; }
.planner-ta {
  width: 100%; min-height: 78px; resize: none;
  background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.2);
  border-radius: 10px; padding: 11px 13px; color: white; font-size: 14px;
  font-family: 'DM Sans', sans-serif; outline: none; line-height: 1.5;
  transition: background 0.2s, border-color 0.2s;
}
.planner-ta::placeholder { color: rgba(255,255,255,0.42); }
.planner-ta:focus { background: rgba(255,255,255,0.2); border-color: rgba(255,255,255,0.45); }
.plan-btn {
  width: 100%; margin-top: 11px; padding: 13px;
  background: var(--gold); color: var(--dark); font-weight: 600; font-size: 14px;
  border: none; border-radius: 10px; cursor: pointer; font-family: 'DM Sans', sans-serif;
  display: flex; align-items: center; justify-content: center; gap: 8px;
  transition: transform 0.15s, opacity 0.15s;
}
.plan-btn:hover:not(:disabled) { transform: translateY(-1px); }
.plan-btn:disabled { opacity: 0.55; cursor: not-allowed; }

/* ─── SECTION ────────────────────────────────────────── */
.sec-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.sec-title { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: var(--dark); }
.sec-link { font-size: 13px; color: var(--teal); font-weight: 600; cursor: pointer; }

/* ─── BIZ CARDS ──────────────────────────────────────── */
.biz-scroll {
  display: flex; gap: 12px; overflow-x: auto; padding-bottom: 6px;
  margin: 0 -16px; padding-left: 16px; padding-right: 16px;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  overscroll-behavior-x: contain;
  touch-action: pan-x;
}
.biz-scroll::-webkit-scrollbar { display: none; }
.biz-scroll-wrap { position: relative; }
.slide-nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%) scale(0.95);
  z-index: 4;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 1px solid rgba(226,217,205,0.95);
  background: rgba(255,255,255,0.96);
  color: var(--teal);
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  font-weight: 900;
  opacity: 0;
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.biz-scroll-wrap:hover .slide-nav-btn { opacity: 1; transform: translateY(-50%) scale(1); }
.slide-nav-btn.left { left: -4px; }
.slide-nav-btn.right { right: -4px; }
.biz-card {
  min-width: 170px; background: white; border-radius: 18px; padding: 15px;
  box-shadow: var(--shadow-sm); flex-shrink: 0; border: 1px solid var(--border);
  cursor: pointer; transition: transform 0.2s, box-shadow 0.2s; position: relative;
  overflow: hidden;
  scroll-snap-align: start;
  animation: cardFadeIn 0.32s ease both;
}
.biz-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); }
.biz-card.featured-card { border-color: var(--gold); border-width: 2px; }
@keyframes cardFadeIn { from { opacity: 0; transform: translateY(7px); } to { opacity: 1; transform: translateY(0); } }
.featured-crown { position: absolute; top: -8px; left: 50%; transform: translateX(-50%); background: var(--gold); color: white; font-size: 9px; font-weight: 700; padding: 2px 10px; border-radius: 20px; letter-spacing: 1px; white-space: nowrap; }
.biz-thumb {
  height: 92px;
  border-radius: 14px;
  background: linear-gradient(145deg, var(--teal-pale), #ffffff);
  border: 1px solid var(--border);
  margin-bottom: 10px;
  overflow: hidden;
  position: relative;
}
.biz-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transform: scale(1.01);
  transition: transform 0.35s ease;
}
.biz-card:hover .biz-thumb img { transform: scale(1.07); }
.biz-thumb-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
  color: var(--light);
  background: linear-gradient(145deg, #eef8fa, #ffffff);
}
.biz-thumb-fade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.22) 100%);
}
.biz-emoji { font-size: 30px; margin-bottom: 8px; }
.biz-name { font-size: 14px; font-weight: 600; color: var(--dark); margin-bottom: 1px; line-height: 1.3; }
.biz-meta { font-size: 11px; color: var(--light); margin-bottom: 5px; }
.biz-price { font-size: 13px; font-weight: 600; color: var(--teal); margin-bottom: 7px; }
.biz-badge { font-size: 10px; background: var(--teal-pale); color: var(--teal); padding: 3px 8px; border-radius: 20px; font-weight: 600; display: inline-block; }
.star-row { display: flex; align-items: center; gap: 3px; font-size: 11px; color: var(--mid); margin-bottom: 5px; }
.stars { color: #FFB300; font-size: 11px; }

/* ─── IMAGE CAROUSEL ─────────────────────────────────── */
.carousel {
  position: relative;
  width: 100%;
  aspect-ratio: 16/10;
  background: linear-gradient(145deg, var(--teal-pale), #ffffff);
  overflow: hidden;
}
.carousel-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transform: scale(1.02);
  transition: opacity 0.55s ease, transform 0.9s ease;
}
.carousel-img.on {
  opacity: 1;
  transform: scale(1);
}
.carousel-grad {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.38) 100%);
  pointer-events: none;
}
.carousel-dots {
  position: absolute;
  left: 14px;
  bottom: 12px;
  display: flex;
  gap: 6px;
}
.carousel-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  border: none;
  background: rgba(255,255,255,0.45);
  cursor: pointer;
  transition: width 0.18s ease, background 0.18s ease;
}
.carousel-dot.on {
  width: 18px;
  background: rgba(255,255,255,0.92);
}
.carousel-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  background: rgba(255,255,255,0.92);
  border: 1px solid rgba(226,217,205,0.8);
  backdrop-filter: blur(8px);
  border-radius: 999px;
  padding: 6px 10px;
  font-size: 11px;
  font-weight: 700;
  color: var(--dark);
}

/* ─── PROMO BANNER ───────────────────────────────────── */
.promo-banner {
  background: linear-gradient(135deg, var(--coral) 0%, #FF6B52 100%);
  border-radius: 18px; padding: 18px 20px; margin-bottom: 22px;
  display: flex; align-items: center; justify-content: space-between;
  color: white; cursor: pointer; transition: transform 0.15s;
}
.promo-banner:hover { transform: translateY(-2px); }
.promo-h { font-family: 'Playfair Display', serif; font-size: 19px; font-weight: 700; margin-bottom: 3px; }
.promo-p { font-size: 13px; opacity: 0.85; }
.promo-arr { font-size: 26px; opacity: 0.8; }

/* ─── EXPLORE GRID ───────────────────────────────────── */
.explore-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.explore-card {
  background: white; border-radius: 14px; padding: 13px 12px;
  border: 1px solid var(--border); cursor: pointer; display: flex;
  align-items: center; gap: 10px; box-shadow: var(--shadow-sm);
  transition: transform 0.15s;
}
.explore-card:hover { transform: translateY(-2px); }
.explore-emoji { font-size: 22px; flex-shrink: 0; }
.explore-label { font-size: 13px; font-weight: 600; color: var(--dark); }
.explore-desc { font-size: 11px; color: var(--light); }

/* ─── BUSINESS DETAIL MODAL ──────────────────────────── */
.modal-overlay {
  position: fixed; inset: 0; z-index: 500;
  background: rgba(0,0,0,0.55); backdrop-filter: blur(4px);
  display: flex; align-items: flex-end; justify-content: center;
}
.modal-sheet {
  width: 100%; max-width: 430px; background: white;
  border-radius: 24px 24px 0 0; max-height: 88vh; overflow-y: auto;
  padding: 0 0 40px; animation: slideUp 0.35s cubic-bezier(0.34, 1.4, 0.64, 1);
}
@keyframes slideUp { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
.modal-handle { width: 40px; height: 4px; background: var(--border); border-radius: 2px; margin: 14px auto 0; }
.modal-head { padding: 18px 20px 14px; border-bottom: 1px solid var(--border); }
.modal-emoji { font-size: 44px; margin-bottom: 10px; }
.modal-name { font-family: 'Playfair Display', serif; font-size: 22px; font-weight: 700; color: var(--dark); margin-bottom: 4px; }
.modal-meta { font-size: 13px; color: var(--mid); margin-bottom: 8px; }
.modal-rating-row { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.modal-price { font-size: 16px; font-weight: 700; color: var(--teal); }
.modal-desc { font-size: 14px; color: var(--mid); line-height: 1.6; margin-bottom: 14px; }
.modal-tags { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 16px; }
.modal-tag { font-size: 11px; background: var(--cream); border: 1px solid var(--border); color: var(--mid); padding: 3px 10px; border-radius: 20px; }

.affiliate-box {
  background: var(--gold-pale); border: 1px solid rgba(212,168,67,0.3);
  border-radius: 14px; padding: 14px 16px; margin: 0 20px 16px;
}
.affiliate-label { font-size: 10px; font-weight: 700; color: var(--gold); letter-spacing: 1px; text-transform: uppercase; margin-bottom: 4px; }
.affiliate-code-row { display: flex; align-items: center; justify-content: space-between; }
.affiliate-code { font-size: 18px; font-weight: 700; color: var(--dark); letter-spacing: 1.5px; }
.affiliate-copy { font-size: 11px; background: var(--gold); color: white; border: none; border-radius: 8px; padding: 5px 10px; cursor: pointer; font-weight: 600; font-family: 'DM Sans', sans-serif; }
.affiliate-sub { font-size: 11px; color: var(--mid); margin-top: 5px; }

.book-btn {
  display: block; width: calc(100% - 40px); margin: 0 20px 10px;
  background: var(--teal); color: white; padding: 15px; border: none;
  border-radius: 14px; font-size: 15px; font-weight: 600;
  cursor: pointer; font-family: 'DM Sans', sans-serif; text-align: center;
  transition: background 0.2s, transform 0.15s;
}
.book-btn:hover { background: var(--teal-mid); transform: translateY(-1px); }

/* ─── REVIEWS ────────────────────────────────────────── */
.reviews-section { padding: 0 20px; }
.reviews-head { font-family: 'Playfair Display', serif; font-size: 18px; font-weight: 700; color: var(--dark); margin-bottom: 14px; }
.review-card { background: var(--cream); border-radius: 14px; padding: 14px; margin-bottom: 10px; border: 1px solid var(--border); }
.review-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.reviewer-name { font-size: 14px; font-weight: 600; color: var(--dark); }
.reviewer-country { font-size: 14px; }
.review-date { font-size: 11px; color: var(--light); }
.review-stars { color: #FFB300; font-size: 13px; margin-bottom: 6px; }
.review-text { font-size: 13px; color: var(--mid); line-height: 1.55; }
.review-helpful { margin-top: 8px; font-size: 11px; color: var(--light); }
.add-review-btn {
  width: 100%; padding: 13px; background: white; border: 1.5px solid var(--border);
  border-radius: 12px; font-size: 14px; font-weight: 600; color: var(--teal);
  cursor: pointer; font-family: 'DM Sans', sans-serif; margin-bottom: 10px;
  transition: border-color 0.2s, background 0.2s;
}
.add-review-btn:hover { border-color: var(--teal); background: var(--teal-pale); }
.review-form { background: var(--cream); border-radius: 14px; padding: 14px; border: 1px solid var(--border); margin-bottom: 10px; }
.star-select { display: flex; gap: 6px; margin-bottom: 10px; }
.star-btn { font-size: 22px; background: none; border: none; cursor: pointer; opacity: 0.4; transition: opacity 0.15s, transform 0.15s; }
.star-btn.active { opacity: 1; transform: scale(1.1); }

/* ─── ITINERARY ──────────────────────────────────────── */
.itin-empty { text-align: center; padding: 50px 20px; }
.itin-empty-icon { font-size: 56px; margin-bottom: 14px; }
.itin-empty-h { font-family: 'Playfair Display', serif; font-size: 22px; margin-bottom: 8px; color: var(--dark); }
.itin-empty-p { font-size: 13px; color: var(--mid); line-height: 1.6; }
.itin-banner {
  background: linear-gradient(145deg, var(--teal-dark) 0%, var(--teal) 60%, #007A8A 100%);
  border-radius: 20px; padding: 22px; margin-bottom: 18px; color: white;
}
.itin-title { font-family: 'Playfair Display', serif; font-size: 22px; font-weight: 700; margin-bottom: 10px; }
.itin-chips { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
.itin-chip { background: rgba(255,255,255,0.15); border-radius: 20px; padding: 4px 12px; font-size: 12px; font-weight: 500; }
.itin-highlights { font-size: 12px; opacity: 0.82; margin-bottom: 10px; line-height: 1.5; }
.itin-secret { background: rgba(212,168,67,0.2); border: 1px solid rgba(212,168,67,0.35); border-radius: 10px; padding: 11px; font-size: 12px; line-height: 1.5; }
.itin-secret-lbl { color: var(--gold); font-weight: 700; }
.day-card { background: white; border-radius: 18px; margin-bottom: 14px; box-shadow: var(--shadow-sm); overflow: hidden; border: 1px solid var(--border); }
.day-header { background: var(--teal-pale); padding: 13px 16px; display: flex; align-items: center; gap: 12px; }
.day-num { width: 34px; height: 34px; border-radius: 50%; background: var(--teal); color: white; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; }
.day-theme { font-size: 15px; font-weight: 700; color: var(--teal); }
.act-item { padding: 13px 16px; border-bottom: 1px solid var(--border); display: flex; gap: 11px; }
.act-item:last-child { border-bottom: none; }
.act-time { font-size: 11px; font-weight: 700; color: var(--coral); min-width: 52px; padding-top: 2px; }
.act-name { font-size: 14px; font-weight: 600; color: var(--dark); margin-bottom: 3px; }
.act-desc { font-size: 12px; color: var(--mid); margin-bottom: 7px; line-height: 1.45; }
.act-chips { display: flex; gap: 6px; flex-wrap: wrap; }
.act-chip { font-size: 10px; padding: 2px 8px; border-radius: 20px; font-weight: 600; }
.chip-loc { background: #F0EFED; color: var(--mid); }
.chip-price { background: #E8F5E9; color: #2E7D32; }
.chip-beach { background: #E3F2FD; color: #1565C0; }
.chip-food { background: #FFF3E0; color: #E65100; }
.chip-culture { background: #F3E5F5; color: #6A1B9A; }
.chip-nature { background: #E8F5E9; color: #2E7D32; }
.chip-adventure { background: #FCE4EC; color: #AD1457; }
.act-tip { margin-top: 7px; font-size: 11px; color: var(--gold); font-style: italic; }

/* ─── TRANSLATOR ─────────────────────────────────────── */
.xlat-header { margin-bottom: 18px; }
.xlat-h { font-family: 'Playfair Display', serif; font-size: 26px; margin-bottom: 3px; color: var(--dark); }
.xlat-p { font-size: 13px; color: var(--mid); }
.search-wrap { display: flex; align-items: center; gap: 10px; background: white; border-radius: 12px; padding: 12px 15px; box-shadow: var(--shadow-sm); margin-bottom: 16px; border: 1px solid var(--border); }
.search-wrap input { flex: 1; border: none; outline: none; font-size: 14px; font-family: 'DM Sans', sans-serif; color: var(--dark); background: none; }
.search-clear { border: none; background: none; cursor: pointer; color: var(--light); font-size: 14px; }
.cat-strip { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 8px; margin-bottom: 16px; scrollbar-width: none; }
.cat-strip::-webkit-scrollbar { display: none; }
.cat-pill { padding: 5px 14px; border-radius: 20px; font-size: 12px; font-weight: 600; border: 1.5px solid var(--border); background: white; cursor: pointer; white-space: nowrap; transition: all 0.18s; font-family: 'DM Sans', sans-serif; color: var(--mid); }
.cat-pill.on { background: var(--teal); border-color: var(--teal); color: white; }
.phrase-row { background: white; border-radius: 14px; padding: 13px 15px; margin-bottom: 9px; border: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; box-shadow: var(--shadow-sm); }
.phrase-en { font-size: 12px; color: var(--mid); margin-bottom: 2px; }
.phrase-cr { font-size: 18px; font-weight: 700; color: var(--dark); margin-bottom: 1px; }
.phrase-pron { font-size: 11px; color: var(--coral); font-style: italic; }
.speak-btn { width: 38px; height: 38px; border-radius: 50%; flex-shrink: 0; background: var(--teal-pale); border: none; cursor: pointer; font-size: 16px; display: flex; align-items: center; justify-content: center; transition: background 0.18s, transform 0.15s; }
.speak-btn:hover { background: var(--teal); transform: scale(1.08); }

/* ─── DEALS ──────────────────────────────────────────── */
.deals-top-banner { background: linear-gradient(135deg, var(--coral) 0%, #FF6B52 100%); border-radius: 18px; padding: 16px 18px; margin-bottom: 18px; color: white; }
.deals-top-eyebrow { font-size: 11px; opacity: 0.8; margin-bottom: 3px; }
.deals-top-h { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; }
.deals-top-p { font-size: 12px; opacity: 0.82; margin-top: 3px; }
.deal-card { background: white; border-radius: 16px; margin-bottom: 12px; box-shadow: var(--shadow-sm); border: 1px solid var(--border); overflow: hidden; }
.deal-head { display: flex; align-items: center; justify-content: space-between; padding: 13px 15px 8px; }
.deal-cat { font-size: 12px; color: var(--mid); font-weight: 500; }
.deal-live { font-size: 10px; background: #E8F5E9; color: #2E7D32; padding: 3px 8px; border-radius: 20px; font-weight: 600; }
.deal-biz { font-size: 17px; font-weight: 700; padding: 0 15px; margin-bottom: 4px; color: var(--dark); }
.deal-offer { font-size: 13px; color: var(--mid); padding: 0 15px; margin-bottom: 12px; }
.deal-footer { background: var(--cream); padding: 10px 15px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
.deal-when { font-size: 11px; color: var(--mid); }
.deal-code { font-size: 12px; font-weight: 700; color: var(--teal); background: var(--teal-pale); padding: 4px 10px; border-radius: 8px; letter-spacing: 1px; }
.deal-affiliate { font-size: 10px; color: var(--gold); padding: 0 15px 10px; font-weight: 600; }

/* ─── BUSINESS PORTAL ────────────────────────────────── */
.biz-portal-overlay {
  position: fixed; inset: 0; z-index: 600;
  background: rgba(0,0,0,0.6); backdrop-filter: blur(6px);
  display: flex; align-items: flex-end; justify-content: center;
}
.biz-portal-sheet {
  width: 100%; max-width: 430px; background: white;
  border-radius: 24px 24px 0 0; max-height: 92vh; overflow-y: auto;
  animation: slideUp 0.35s cubic-bezier(0.34, 1.4, 0.64, 1);
}
.portal-header {
  background: linear-gradient(145deg, var(--teal-dark) 0%, var(--teal) 100%);
  padding: 28px 24px 24px; color: white;
}
.portal-close { position: absolute; top: 16px; right: 16px; background: rgba(255,255,255,0.15); border: none; color: white; width: 30px; height: 30px; border-radius: 50%; cursor: pointer; font-size: 16px; display: flex; align-items: center; justify-content: center; }
.portal-title { font-family: 'Playfair Display', serif; font-size: 24px; font-weight: 700; margin-bottom: 4px; }
.portal-sub { font-size: 13px; opacity: 0.75; }

/* Plans */
.plans-grid { display: flex; flex-direction: column; gap: 12px; padding: 20px; }
.plan-card {
  border-radius: 16px; border: 2px solid var(--border); padding: 18px;
  background: white; cursor: pointer; transition: transform 0.15s, box-shadow 0.2s, border-color 0.2s;
  position: relative; overflow: hidden;
}
.plan-card.selected { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(0,95,107,0.12); }
.plan-card.highlighted { border-color: var(--gold); }
.plan-badge-strip { position: absolute; top: 0; right: 0; background: var(--gold); color: var(--dark); font-size: 9px; font-weight: 700; padding: 3px 10px; border-radius: 0 14px 0 10px; letter-spacing: 1px; }
.plan-name { font-size: 12px; font-weight: 700; color: var(--mid); text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 4px; }
.plan-price { font-family: 'Playfair Display', serif; font-size: 26px; font-weight: 700; color: var(--dark); }
.plan-period { font-size: 13px; color: var(--light); font-family: 'DM Sans', sans-serif; font-weight: 400; }
.plan-features { margin-top: 12px; display: flex; flex-direction: column; gap: 6px; }
.plan-feat { font-size: 12px; color: var(--mid); display: flex; align-items: center; gap: 7px; }
.plan-feat.has { color: var(--dark); }
.feat-check { color: #2E7D32; font-size: 14px; }
.feat-x { color: var(--light); font-size: 12px; }

/* Auth form */
.auth-form { padding: 20px; }
.auth-tabs { display: flex; background: var(--cream); border-radius: 12px; padding: 4px; margin-bottom: 20px; }
.auth-tab { flex: 1; padding: 8px; border: none; background: none; border-radius: 9px; font-size: 13px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; color: var(--mid); transition: all 0.2s; }
.auth-tab.active { background: white; color: var(--teal); box-shadow: var(--shadow-sm); }

/* Dashboard */
.dash-header { padding: 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 12px; }
.dash-avatar { width: 48px; height: 48px; border-radius: 50%; background: var(--teal); color: white; display: flex; align-items: center; justify-content: center; font-size: 20px; font-family: 'Playfair Display', serif; font-weight: 700; flex-shrink: 0; }
.dash-name { font-size: 16px; font-weight: 700; color: var(--dark); }
.dash-plan-badge { display: inline-flex; align-items: center; gap: 4px; background: var(--gold); color: var(--dark); font-size: 10px; font-weight: 700; padding: 2px 8px; border-radius: 20px; margin-top: 2px; }
.stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 16px 20px; }
.stat-card { background: var(--cream); border-radius: 14px; padding: 14px; border: 1px solid var(--border); }
.stat-label { font-size: 10px; font-weight: 700; color: var(--light); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }
.stat-value { font-family: 'Playfair Display', serif; font-size: 26px; font-weight: 700; color: var(--dark); }
.stat-change { font-size: 11px; color: #2E7D32; font-weight: 600; margin-top: 2px; }
.chart-bar-wrap { padding: 0 20px 16px; }
.chart-label { font-size: 12px; font-weight: 600; color: var(--mid); margin-bottom: 10px; }
.chart-bars { display: flex; align-items: flex-end; gap: 5px; height: 60px; }
.chart-bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; height: 100%; justify-content: flex-end; }
.chart-bar { width: 100%; background: var(--teal-pale); border-radius: 4px 4px 0 0; transition: height 0.5s ease; min-height: 4px; }
.chart-bar.active { background: var(--teal); }
.chart-bar-day { font-size: 9px; color: var(--light); }
.affiliate-info { margin: 0 20px 16px; background: var(--gold-pale); border: 1px solid rgba(212,168,67,0.3); border-radius: 14px; padding: 14px; }
.aff-title { font-size: 11px; font-weight: 700; color: var(--gold); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px; }
.aff-code-big { font-size: 20px; font-weight: 700; color: var(--dark); letter-spacing: 2px; }
.aff-earning { font-size: 12px; color: var(--mid); margin-top: 4px; }
.dash-actions { padding: 0 20px; display: flex; flex-direction: column; gap: 10px; }
.dash-action-btn { padding: 13px 16px; border-radius: 12px; border: 1.5px solid var(--border); background: white; font-size: 14px; font-weight: 600; color: var(--dark); cursor: pointer; font-family: 'DM Sans', sans-serif; text-align: left; display: flex; align-items: center; gap: 10px; transition: border-color 0.2s, background 0.2s; }
.dash-action-btn:hover { border-color: var(--teal); background: var(--teal-pale); }

/* ─── LIST BIZ ───────────────────────────────────────── */
.list-hero { background: linear-gradient(145deg, var(--dark) 0%, #2C3E50 100%); border-radius: 20px; padding: 26px 22px; margin-bottom: 22px; color: white; }
.list-free-badge { display: inline-block; background: var(--gold); color: var(--dark); font-size: 10px; font-weight: 700; padding: 3px 10px; border-radius: 20px; margin-bottom: 10px; letter-spacing: 1px; }
.list-h { font-family: 'Playfair Display', serif; font-size: 26px; font-weight: 700; margin-bottom: 8px; }
.list-p { font-size: 13px; opacity: 0.72; line-height: 1.6; }
.perks-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 22px; }
.perk-card { background: white; border-radius: 12px; padding: 14px 12px; border: 1px solid var(--border); text-align: center; }
.perk-icon { font-size: 22px; margin-bottom: 5px; }
.perk-text { font-size: 12px; color: var(--mid); line-height: 1.4; }
.form-grp { margin-bottom: 15px; }
.form-lbl { font-size: 12px; font-weight: 600; color: var(--mid); margin-bottom: 5px; display: block; text-transform: uppercase; letter-spacing: 0.5px; }
.form-inp, .form-sel, .form-ta { width: 100%; padding: 12px 14px; border: 1.5px solid var(--border); border-radius: 10px; font-size: 14px; font-family: 'DM Sans', sans-serif; color: var(--dark); background: white; outline: none; transition: border-color 0.2s; appearance: none; }
.form-inp:focus, .form-sel:focus, .form-ta:focus { border-color: var(--teal); }
.form-ta { min-height: 80px; resize: none; line-height: 1.5; }
.submit-btn { width: 100%; padding: 15px; background: var(--teal); color: white; font-size: 15px; font-weight: 600; border: none; border-radius: 12px; cursor: pointer; font-family: 'DM Sans', sans-serif; letter-spacing: 0.3px; transition: background 0.2s, transform 0.15s; }
.submit-btn:hover { background: var(--teal-mid); transform: translateY(-1px); }
.submit-btn:active { transform: translateY(0); }
.submit-btn:active:not(:disabled) { transform: translateY(0) scale(0.99); }
.upgrade-cta { background: linear-gradient(135deg, var(--gold) 0%, #E8A020 100%); border-radius: 16px; padding: 18px; margin-top: 18px; color: var(--dark); cursor: pointer; transition: transform 0.15s; }
.upgrade-cta:hover { transform: translateY(-2px); }
.upgrade-h { font-family: 'Playfair Display', serif; font-size: 18px; font-weight: 700; margin-bottom: 4px; }
.upgrade-p { font-size: 12px; opacity: 0.75; }

/* ─── SPINNER ────────────────────────────────────────── */
.spinner { width: 18px; height: 18px; border-radius: 50%; border: 2px solid rgba(28,43,53,0.2); border-top-color: var(--dark); animation: spin 0.7s linear infinite; flex-shrink: 0; }
.spinner-white { border-color: rgba(255,255,255,0.3); border-top-color: white; }
@keyframes spin { to { transform: rotate(360deg); } }

/* ─── QUICK PLANNER ──────────────────────────────────── */
.quick-plan-box { background: white; border-radius: 18px; padding: 18px; border: 1px solid var(--border); box-shadow: var(--shadow-sm); margin-top: 16px; }
.quick-plan-box h3 { font-family: 'Playfair Display', serif; font-size: 18px; margin-bottom: 10px; color: var(--dark); }
.success-screen { text-align: center; padding: 50px 20px; }
.success-icon { font-size: 64px; margin-bottom: 16px; }
.success-h { font-family: 'Playfair Display', serif; font-size: 26px; margin-bottom: 8px; color: var(--dark); }
.success-p { font-size: 14px; color: var(--mid); line-height: 1.6; margin-bottom: 24px; }

/* ─── TOAST ──────────────────────────────────────────── */
.toast {
  position: fixed; bottom: 90px; left: 50%; transform: translateX(-50%) translateY(20px);
  background: var(--dark); color: white; font-size: 13px; font-weight: 500;
  padding: 10px 20px; border-radius: 30px; z-index: 9000; opacity: 0;
  transition: all 0.3s ease; pointer-events: none; white-space: nowrap;
}
.toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

/* ─── AI KEY SETUP ───────────────────────────────────── */
.spinner-white { border-color: rgba(255,255,255,0.3) !important; border-top-color: white !important; }
`;

// ── Helpers ─────────────────────────────────────────────────────────────────────
function Stars({ rating }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <span className="stars">
      {"★".repeat(full)}{half ? "½" : ""}{"☆".repeat(5 - full - (half ? 1 : 0))}
    </span>
  );
}

function Toast({ message, visible }) {
  return <div className={`toast${visible ? " show" : ""}`}>{message}</div>;
}

function ImageCarousel({ images = [], intervalMs = 3200, badge }) {
  const list = Array.isArray(images) ? images.filter(Boolean) : [];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (list.length <= 1) return;
    const id = window.setInterval(() => setIdx((i) => (i + 1) % list.length), intervalMs);
    return () => window.clearInterval(id);
  }, [list.length, intervalMs]);

  if (list.length === 0) {
    return (
      <div className="carousel">
        <div className="carousel-grad" />
        {badge && <div className="carousel-badge">{badge}</div>}
      </div>
    );
  }

  return (
    <div className="carousel" role="group" aria-label="Image gallery">
      {list.map((src, i) => (
        <img
          key={src + i}
          src={src}
          alt=""
          className={`carousel-img${i === idx ? " on" : ""}`}
          loading={i === 0 ? "eager" : "lazy"}
          draggable={false}
        />
      ))}
      <div className="carousel-grad" />
      {badge && <div className="carousel-badge">{badge}</div>}
      {list.length > 1 && (
        <div className="carousel-dots" aria-label="Gallery navigation">
          {list.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`carousel-dot${i === idx ? " on" : ""}`}
              onClick={() => setIdx(i)}
              aria-label={`Show image ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FeaturedShowcase({ featured = [], onOpenBiz, formatPrice }) {
  const list = Array.isArray(featured) ? featured : [];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (list.length <= 1) return;
    const id = window.setInterval(() => setIdx((i) => (i + 1) % list.length), 4200);
    return () => window.clearInterval(id);
  }, [list.length]);

  const active = list[idx];
  if (!active) return null;

  return (
    <div className="hero-featured">
      <button
        type="button"
        className="hero-featured-btn"
        onClick={() => onOpenBiz?.(active)}
        aria-label={`Open featured business: ${active.name}`}
      >
        <ImageCarousel
          images={active.images}
          intervalMs={3200}
          badge="⭐ Featured"
        />
        <div className="hero-featured-meta">
          <div style={{ minWidth: 0 }}>
            <div className="hero-featured-name">{active.name}</div>
            <div className="hero-featured-sub">
              {active.emoji} {active.type} · 📍 {active.location} ·{" "}
              <span style={{ color: "rgba(255,255,255,0.95)", fontWeight: 800 }}>{formatPrice?.(active.price) ?? active.price}</span>
            </div>
          </div>
          <div className="hero-featured-pill">
            ★ {active.rating}
          </div>
        </div>
      </button>

      {list.length > 1 && (
        <div className="carousel-dots" style={{ position: "relative", left: 14, bottom: 10, marginTop: -6, paddingBottom: 12 }}>
          {list.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`carousel-dot${i === idx ? " on" : ""}`}
              onClick={() => setIdx(i)}
              aria-label={`Show featured business ${i + 1}`}
              style={{ background: i === idx ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.4)" }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function BizThumb({ biz, eager = false }) {
  const [failed, setFailed] = useState(false);
  const first = biz?.images?.[0] || "";

  if (!first || failed) {
    return (
      <div className="biz-thumb" aria-hidden="true">
        <div className="biz-thumb-fallback">{biz?.emoji || "📍"}</div>
      </div>
    );
  }

  return (
    <div className="biz-thumb" aria-hidden="true">
      <img
        src={first}
        alt=""
        loading={eager ? "eager" : "lazy"}
        onError={() => setFailed(true)}
      />
      <div className="biz-thumb-fade" />
    </div>
  );
}

function SlidingBizRow({ items = [], renderCard, autoMs = 3800 }) {
  const rowRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const slide = (dir) => {
    const el = rowRef.current;
    if (!el) return;
    const card = el.querySelector(".biz-card");
    const step = (card?.clientWidth || 182) + 12;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  useEffect(() => {
    const el = rowRef.current;
    if (!el || hovered || items.length < 2) return;
    const id = window.setInterval(() => {
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
      if (atEnd) el.scrollTo({ left: 0, behavior: "smooth" });
      else slide(1);
    }, autoMs);
    return () => window.clearInterval(id);
  }, [hovered, items.length, autoMs]);

  return (
    <div className="biz-scroll-wrap" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <button type="button" className="slide-nav-btn left" onClick={() => slide(-1)} aria-label="Previous">
        ‹
      </button>
      <div className="biz-scroll" ref={rowRef}>
        {items.map(renderCard)}
      </div>
      <button type="button" className="slide-nav-btn right" onClick={() => slide(1)} aria-label="Next">
        ›
      </button>
    </div>
  );
}

function useEscapeToClose(enabled, onClose) {
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, onClose]);
}

function useLockBodyScroll(locked) {
  useEffect(() => {
    if (!locked) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [locked]);
}

async function copyToClipboard(text) {
  const value = String(text ?? "");
  if (!value) return false;
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

function openMaps({ name, location }) {
  const q = encodeURIComponent([name, location].filter(Boolean).join(" "));
  window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, "_blank", "noopener,noreferrer");
}

const CURRENCY_CONFIG = {
  MUR: { symbol: "MUR ", murPerUnit: 1 },
  USD: { symbol: "$", murPerUnit: 45 },
  EUR: { symbol: "EUR ", murPerUnit: 49 },
  GBP: { symbol: "GBP ", murPerUnit: 57 }
};

function formatCurrencyAmount(amount, code) {
  const cfg = CURRENCY_CONFIG[code] || CURRENCY_CONFIG.MUR;
  const rounded = amount >= 100 ? Math.round(amount) : Number(amount.toFixed(2));
  return `${cfg.symbol}${rounded}`;
}

function convertPriceText(priceText, targetCurrency) {
  const raw = String(priceText ?? "").trim();
  if (!raw || raw === "—" || !targetCurrency || targetCurrency === "MUR") return raw;

  const sourceCurrency = raw.includes("$")
    ? "USD"
    : (/\bMUR\b|Rs/i.test(raw) ? "MUR" : null);
  if (!sourceCurrency) return raw;

  const numbers = [...raw.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
  if (numbers.length === 0) return raw;

  const sourceCfg = CURRENCY_CONFIG[sourceCurrency];
  const targetCfg = CURRENCY_CONFIG[targetCurrency] || CURRENCY_CONFIG.MUR;
  const converted = numbers.map((n) => (n * sourceCfg.murPerUnit) / targetCfg.murPerUnit);

  let idx = 0;
  let text = raw.replace(/\d+(?:\.\d+)?/g, () => {
    const value = converted[idx++];
    return String(value >= 100 ? Math.round(value) : Number(value.toFixed(2)));
  });
  text = text.replace(/\bMUR\b|Rs/gi, "").replace(/\$/g, "").trim();
  return `${targetCfg.symbol}${text}`.replace(/\s{2,}/g, " ").trim();
}

function parsePriceToMur(priceText) {
  const raw = String(priceText ?? "");
  const nums = [...raw.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
  if (!nums.length) return 0;
  const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
  if (/\$/i.test(raw)) return avg * 45;
  return avg;
}

function deriveTags(category) {
  const c = String(category || "").toLowerCase();
  const tags = [];
  if (/hike|adventure|trail|quad|outdoor|walk|nature/.test(c)) tags.push("outdoor", "hiking");
  if (/beach|swim|boat|dive|snorkel|ocean/.test(c)) tags.push("beach", "water");
  if (/spa|wellness/.test(c)) tags.push("spa");
  if (/food|restaurant|dining|cafe/.test(c)) tags.push("food", "fine dining");
  if (/culture|museum|temple|history/.test(c)) tags.push("culture");
  if (!tags.length) tags.push("general");
  return Array.from(new Set(tags));
}

function scoreActivity(activity, profile) {
  let score = 0;
  const interests = profile?.interests || [];
  const tags = activity.tags || [];
  for (const i of interests) {
    if (tags.includes(i)) score += 18;
    if (String(activity.category || "").toLowerCase().includes(i)) score += 10;
  }
  const budget = profile?.budget || "medium";
  const price = Number(activity.basePriceMur || 0);
  if (budget === "low") score += price <= 2500 ? 18 : -14;
  if (budget === "medium") score += price <= 4500 ? 12 : -6;
  if (budget === "premium") score += price >= 2000 ? 10 : 4;

  const pace = profile?.pace || "mixed";
  const dur = Number(activity.durationHours || 2);
  if (pace === "relaxed") score += dur <= 3 ? 10 : -6;
  if (pace === "mixed") score += dur <= 5 ? 8 : 0;
  if (pace === "packed") score += dur >= 1 ? 8 : 0;

  if (profile?.withKids && activity.childFriendly) score += 8;
  if (profile?.weatherSafe && activity.indoor) score += 7;
  if ((activity.dealDiscountPct || 0) > 0) score += 5;
  return score;
}

function generateRecommendations(activities, profile) {
  return (activities || [])
    .map((a) => ({ ...a, score: scoreActivity(a, profile) }))
    .sort((a, b) => b.score - a.score);
}

function buildPackingList(selected) {
  const map = {
    water: ["outdoor", "hiking", "walking"],
    sunscreen: ["outdoor", "beach", "water"],
    towel: ["beach", "water", "spa"],
    "trail shoes": ["hiking", "outdoor"],
    hat: ["outdoor", "beach"],
    "light jacket": ["boat", "water", "night"],
    "smart-casual outfit": ["fine dining"],
    swimsuit: ["beach", "water"]
  };
  const matched = new Set();
  const tags = new Set((selected || []).flatMap((a) => a.tags || []));
  Object.entries(map).forEach(([item, req]) => {
    if (req.some((r) => tags.has(r))) matched.add(item);
  });
  matched.add("phone charger");
  matched.add("ID / passport copy");
  return Array.from(matched);
}

function calculatePricing(selected) {
  const subtotal = (selected || []).reduce((sum, a) => sum + (a.basePriceMur || 0), 0);
  const savings = (selected || []).reduce(
    (sum, a) => sum + ((a.basePriceMur || 0) * (a.dealDiscountPct || 0)) / 100,
    0
  );
  return { subtotal, savings, total: Math.max(0, subtotal - savings) };
}

function buildDraftItinerary(selected, profile) {
  const days = Math.max(1, Number(profile?.days || 3));
  const byScore = [...(selected || [])].sort((a, b) => (b.score || 0) - (a.score || 0));
  const out = Array.from({ length: days }, (_, i) => ({ day: i + 1, items: [] }));
  let idx = 0;
  for (const item of byScore) {
    out[idx % days].items.push(item);
    idx += 1;
  }
  return out;
}

function emojiForType(type) {
  const t = String(type || "").toLowerCase();
  if (t.includes("hotel") || t.includes("villa")) return "🏨";
  if (t.includes("restaurant") || t.includes("café") || t.includes("cafe")) return "🍽️";
  if (t.includes("activity") || t.includes("tour")) return "🏄";
  if (t.includes("spa") || t.includes("wellness")) return "💆";
  if (t.includes("dive")) return "🤿";
  if (t.includes("transport")) return "🚗";
  if (t.includes("shop") || t.includes("market")) return "🛍️";
  return "📍";
}

function fallbackImagesForBusiness(name) {
  // Keep a nice default when Storage photos aren't available yet.
  const seed = BUSINESSES_SEED.find((b) => b.name === name);
  return seed?.images?.length ? seed.images : [];
}

function toDisplayBusiness(row, photos = [], reviewStats) {
  const stats = reviewStats?.get?.(row.id) || { count: 0, avg: null };
  const rating = stats.avg ? Number(stats.avg.toFixed(1)) : 4.7;
  const reviews = stats.count || 0;
  const images = photos.length ? photos : fallbackImagesForBusiness(row.name);

  return {
    id: row.id,
    owner_id: row.owner_id ?? null,
    name: row.name,
    type: row.type,
    location: row.location,
    desc: row.description ?? "",
    price: row.price_range ?? "—",
    contact: row.contact ?? "",
    website: row.website ?? "",
    badge: row.badge ?? "Local pick",
    featured: !!row.featured,
    emoji: emojiForType(row.type),
    rating,
    reviews,
    tags: ["moris"],
    affiliate: row.affiliate_code ?? `MORIS-${String(row.name || "BIZ").replace(/\s/g, "").slice(0, 4).toUpperCase()}10`,
    affiliatePct: row.affiliate_pct ?? 10,
    images
  };
}

// (moved to src/moris/storage.js)

// ── Business Detail Modal ────────────────────────────────────────────────────────
function BizDetailModal({ biz, onClose, isSaved, onToggleSaved, session, onRequireAuth, formatPrice }) {
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [localReviews, setLocalReviews] = useState([]);
  const [copied, setCopied] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const [bookDate, setBookDate] = useState("");
  const [bookStart, setBookStart] = useState("10:00");
  const [bookEnd, setBookEnd] = useState("11:00");
  const [bookNotes, setBookNotes] = useState("");
  const [savingBooking, setSavingBooking] = useState(false);
  const sheetRef = useRef(null);

  useEscapeToClose(true, onClose);
  useLockBodyScroll(true);

  useEffect(() => {
    sheetRef.current?.focus?.();
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("id,rating,text,created_at")
        .eq("business_id", biz.id)
        .order("created_at", { ascending: false })
        .limit(30);
      if (cancelled) return;
      if (error) {
        setLocalReviews([]);
        return;
      }
      setLocalReviews(
        (data || []).map((r) => ({
          id: r.id,
          author: "Traveler",
          country: "🌍",
          rating: r.rating,
          date: new Date(r.created_at).toLocaleDateString(),
          text: r.text,
          helpful: 0
        }))
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [biz.id]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2200);
  };

  const copyCode = () => {
    copyToClipboard(biz.affiliate).then((ok) => {
      if (!ok) showToast("Copy failed — please select & copy manually.");
      else {
        setCopied(true);
        showToast("Affiliate code copied!");
        setTimeout(() => setCopied(false), 2000);
      }
    });
  };

  const submitReview = async () => {
    if (!reviewRating || !reviewText.trim()) return;
    if (!session?.user?.id) {
      onRequireAuth?.();
      showToast("Please sign in to post a review.");
      return;
    }
    const { error } = await supabase.from("reviews").insert({
      business_id: biz.id,
      author_id: session.user.id,
      rating: reviewRating,
      text: reviewText.trim()
    });
    if (error) {
      showToast("Could not post review. Try again.");
      return;
    }
    setShowReviewForm(false);
    setReviewRating(0);
    setReviewText("");
    showToast("Review posted — mersi! 🙏");
    const { data } = await supabase
      .from("reviews")
      .select("id,rating,text,created_at")
      .eq("business_id", biz.id)
      .order("created_at", { ascending: false })
      .limit(30);
    setLocalReviews(
      (data || []).map((r) => ({
        id: r.id,
        author: "Traveler",
        country: "🌍",
        rating: r.rating,
        date: new Date(r.created_at).toLocaleDateString(),
        text: r.text,
        helpful: 0
      }))
    );
  };

  const buildBookingTimes = () => {
    if (!bookDate) return null;
    const [sh, sm] = String(bookStart || "10:00").split(":").map(Number);
    const [eh, em] = String(bookEnd || "11:00").split(":").map(Number);
    const start = new Date(`${bookDate}T00:00:00`);
    start.setHours(sh || 0, sm || 0, 0, 0);
    const end = new Date(`${bookDate}T00:00:00`);
    end.setHours(eh || 0, em || 0, 0, 0);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
    return { start, end };
  };

  const saveBooking = async () => {
    const times = buildBookingTimes();
    if (!times) return;
    if (!session?.user?.id) {
      onRequireAuth?.();
      showToast("Please sign in to save a booking.");
      return;
    }
    setSavingBooking(true);
    const title = `Booking: ${biz.name}`;
    const { error } = await supabase.from("bookings").insert({
      user_id: session.user.id,
      business_id: biz.id,
      title,
      start_at: times.start.toISOString(),
      end_at: times.end.toISOString(),
      notes: bookNotes.trim() || null
    });
    setSavingBooking(false);
    if (error) {
      showToast("Could not save booking. Try again.");
      return;
    }
    showToast("Booking saved.");
  };

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        className="modal-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`biz-title-${biz.id}`}
        tabIndex={-1}
        ref={sheetRef}
      >
        <ImageCarousel
          images={biz.images}
          badge={biz.featured ? "⭐ Featured" : biz.badge}
        />
        <div className="modal-handle" />
        <div className="modal-head">
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
            <div>
              <div className="modal-emoji">{biz.emoji}</div>
              {biz.featured && <span style={{ background: "var(--gold)", color: "var(--dark)", fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 20, letterSpacing: 1, marginBottom: 6, display: "inline-block" }}>⭐ FEATURED</span>}
              <div className="modal-name" id={`biz-title-${biz.id}`}>{biz.name}</div>
            </div>
            <button
              type="button"
              onClick={onToggleSaved}
              aria-label={isSaved ? "Remove from saved" : "Save business"}
              style={{
                background: isSaved ? "var(--gold-pale)" : "white",
                border: `1.5px solid ${isSaved ? "rgba(212,168,67,0.55)" : "var(--border)"}`,
                borderRadius: 999,
                padding: "8px 12px",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 700,
                color: isSaved ? "var(--gold)" : "var(--mid)",
                fontFamily: "DM Sans, sans-serif",
                display: "inline-flex",
                alignItems: "center",
                gap: 6
              }}
            >
              <span style={{ fontSize: 16, lineHeight: 1 }}>{isSaved ? "★" : "☆"}</span>
              {isSaved ? "Saved" : "Save"}
            </button>
          </div>
          <div className="modal-meta">{biz.type} · 📍 {biz.location}</div>
          <div className="modal-rating-row">
            <Stars rating={biz.rating} />
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--dark)" }}>{biz.rating}</span>
            <span style={{ fontSize: 12, color: "var(--light)" }}>({biz.reviews} reviews)</span>
          </div>
          <div className="modal-price">{formatPrice?.(biz.price) ?? biz.price}</div>
          <div className="modal-desc">{biz.desc}</div>
          <div className="modal-tags">
            {biz.tags.map(t => <span key={t} className="modal-tag">#{t}</span>)}
          </div>
        </div>

        {/* Quick actions */}
        <div style={{ padding: "0 20px 14px", display: "flex", gap: 10 }}>
          <button
            type="button"
            onClick={() => openMaps(biz)}
            style={{
              flex: 1,
              background: "white",
              border: "1.5px solid var(--border)",
              borderRadius: 14,
              padding: "12px 12px",
              cursor: "pointer",
              fontWeight: 800,
              color: "var(--dark)",
              fontFamily: "DM Sans, sans-serif"
            }}
          >
            🗺️ Maps
          </button>
          {biz.website ? (
            <button
              type="button"
              onClick={() => window.open(biz.website, "_blank", "noopener,noreferrer")}
              style={{
                flex: 1,
                background: "var(--teal-pale)",
                border: "1.5px solid rgba(0,95,107,0.22)",
                borderRadius: 14,
                padding: "12px 12px",
                cursor: "pointer",
                fontWeight: 800,
                color: "var(--teal)",
                fontFamily: "DM Sans, sans-serif"
              }}
            >
              🌐 Website
            </button>
          ) : null}
        </div>

        {/* Affiliate Code */}
        <div className="affiliate-box">
          <div className="affiliate-label">🔗 Affiliate Code — Earn {biz.affiliatePct}%</div>
          <div className="affiliate-code-row">
            <span className="affiliate-code">{biz.affiliate}</span>
            <button type="button" className="affiliate-copy" onClick={copyCode}>{copied ? "Copied!" : "Copy"}</button>
          </div>
          <div className="affiliate-sub">Share this code — earn {biz.affiliatePct}% on every booking made through Moris</div>
        </div>

        <button type="button" className="book-btn" onClick={() => setShowBooking(true)}>
          Book & add to calendar →
        </button>

        {showBooking && (
          <div className="review-form" style={{ margin: "12px 20px 0" }}>
            <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 10, color: "var(--dark)" }}>Booking details</div>
            <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
              <input className="form-inp" type="date" value={bookDate} onChange={(e) => setBookDate(e.target.value)} />
              <input className="form-inp" type="time" value={bookStart} onChange={(e) => setBookStart(e.target.value)} />
              <input className="form-inp" type="time" value={bookEnd} onChange={(e) => setBookEnd(e.target.value)} />
            </div>
            <textarea className="form-ta" placeholder="Notes (optional)" value={bookNotes} onChange={(e) => setBookNotes(e.target.value)} style={{ marginBottom: 10 }} />
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="submit-btn"
                style={{ flex: 1, minWidth: 140 }}
                onClick={saveBooking}
                disabled={!buildBookingTimes() || savingBooking}
              >
                {savingBooking ? "Saving..." : "Save booking"}
              </button>
              <button
                type="button"
                style={{ flex: 1, minWidth: 160, padding: "13px 16px", border: "1.5px solid var(--border)", borderRadius: 12, background: "white", cursor: "pointer", fontSize: 13, fontWeight: 700, color: "var(--teal)", fontFamily: "DM Sans, sans-serif" }}
                onClick={() => {
                  const times = buildBookingTimes();
                  if (!times) return;
                  const title = `Booking: ${biz.name}`;
                  const ics = buildIcs({
                    title,
                    description: bookNotes.trim(),
                    location: `${biz.location || ""}`.trim(),
                    startAt: times.start,
                    endAt: times.end
                  });
                  downloadIcs(`moris-${biz.name}.ics`, ics);
                }}
                disabled={!buildBookingTimes()}
              >
                ⬇️ Download .ics
              </button>
              <button
                type="button"
                style={{ flex: 1, minWidth: 160, padding: "13px 16px", border: "1.5px solid rgba(0,95,107,0.22)", borderRadius: 12, background: "var(--teal-pale)", cursor: "pointer", fontSize: 13, fontWeight: 800, color: "var(--teal)", fontFamily: "DM Sans, sans-serif" }}
                onClick={() => {
                  const times = buildBookingTimes();
                  if (!times) return;
                  const url = googleCalendarUrl({
                    title: `Booking: ${biz.name}`,
                    details: bookNotes.trim(),
                    location: `${biz.location || ""}`.trim(),
                    startAt: times.start,
                    endAt: times.end
                  });
                  window.open(url, "_blank", "noopener,noreferrer");
                }}
                disabled={!buildBookingTimes()}
              >
                📅 Google Calendar
              </button>
              <button
                type="button"
                onClick={() => setShowBooking(false)}
                style={{ width: "100%", padding: "11px 16px", border: "1.5px solid var(--border)", borderRadius: 12, background: "white", cursor: "pointer", fontSize: 13, fontWeight: 600, color: "var(--mid)", fontFamily: "DM Sans, sans-serif" }}
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Reviews */}
        <div className="reviews-section">
          <div className="reviews-head">Reviews ({localReviews.length})</div>

          {!showReviewForm ? (
            <button type="button" className="add-review-btn" onClick={() => setShowReviewForm(true)}>
              ✍️ Write a review
            </button>
          ) : (
            <div className="review-form">
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--dark)", marginBottom: 8 }}>Your rating</div>
              <div className="star-select">
                {[1, 2, 3, 4, 5].map(n => (
                  <button type="button" key={n} className={`star-btn${reviewRating >= n ? " active" : ""}`} onClick={() => setReviewRating(n)} aria-label={`${n} star${n > 1 ? "s" : ""}`}>★</button>
                ))}
              </div>
              <textarea className="form-ta" placeholder="Share your experience..." value={reviewText} onChange={e => setReviewText(e.target.value)} style={{ marginBottom: 10 }} />
              <div style={{ display: "flex", gap: 8 }}>
                <button type="button" className="submit-btn" style={{ flex: 1 }} onClick={submitReview} disabled={!reviewRating || !reviewText.trim()}>Post Review</button>
                <button type="button" onClick={() => setShowReviewForm(false)} style={{ padding: "13px 16px", border: "1.5px solid var(--border)", borderRadius: 12, background: "white", cursor: "pointer", fontSize: 13, fontWeight: 600, color: "var(--mid)", fontFamily: "DM Sans, sans-serif" }}>Cancel</button>
              </div>
            </div>
          )}

          {localReviews.map(r => (
            <div key={r.id} className="review-card">
              <div className="review-top">
                <div>
                  <span className="reviewer-name">{r.author}</span>
                  <span style={{ marginLeft: 6, fontSize: 14 }}>{r.country}</span>
                </div>
                <span className="review-date">{r.date}</span>
              </div>
              <div className="review-stars">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</div>
              <div className="review-text">{r.text}</div>
              {r.helpful > 0 && <div className="review-helpful">👍 {r.helpful} found this helpful</div>}
            </div>
          ))}

          {localReviews.length === 0 && (
            <div style={{ textAlign: "center", padding: "20px 0", color: "var(--light)", fontSize: 13 }}>No reviews yet — be the first!</div>
          )}
        </div>

        <Toast message={toastMsg} visible={toastVisible} />
      </div>
    </div>
  );
}

// ── Business Portal (Login + Plans + Dashboard) ───────────────────────────────
function BusinessPortal({ onClose }) {
  const [step, setStep] = useState("plans"); // plans | auth | dashboard
  const [authMode, setAuthMode] = useState("login");
  const [selectedPlan, setSelectedPlan] = useState("pro");
  const [form, setForm] = useState({ email: "", password: "", biz: "" });
  const [loggedIn, setLoggedIn] = useState(false);
  const sheetRef = useRef(null);

  useEscapeToClose(true, onClose);
  useLockBodyScroll(true);

  useEffect(() => {
    sheetRef.current?.focus?.();
  }, []);

  const handleAuth = () => {
    if (form.email && form.password) {
      setLoggedIn(true);
      setStep("dashboard");
    }
  };

  const WEEK_VISITS = [42, 67, 38, 91, 55, 120, 88];
  const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
  const maxV = Math.max(...WEEK_VISITS);

  if (step === "dashboard") {
    const plan = PLANS.find(p => p.id === selectedPlan);
    return (
      <div className="biz-portal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
        <div className="biz-portal-sheet" role="dialog" aria-modal="true" aria-label="Business Portal" tabIndex={-1} ref={sheetRef}>
          <div className="modal-handle" />
          <div className="dash-header">
            <div className="dash-avatar">{form.biz ? form.biz[0].toUpperCase() : "B"}</div>
            <div>
              <div className="dash-name">{form.biz || "My Business"}</div>
              <div className="dash-plan-badge">⭐ {plan.name} Plan</div>
            </div>
            <button type="button" onClick={onClose} style={{ marginLeft: "auto", background: "none", border: "1.5px solid var(--border)", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 12, fontWeight: 600, color: "var(--mid)", fontFamily: "DM Sans, sans-serif" }}>Close</button>
          </div>

          <div style={{ padding: "14px 20px 6px", fontSize: 12, fontWeight: 700, color: "var(--mid)", textTransform: "uppercase", letterSpacing: 1 }}>Analytics — Last 7 Days</div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Profile Views</div>
              <div className="stat-value">501</div>
              <div className="stat-change">↑ 23% this week</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Plan to Visit</div>
              <div className="stat-value">134</div>
              <div className="stat-change">↑ 11% this week</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Affiliate Clicks</div>
              <div className="stat-value">67</div>
              <div className="stat-change" style={{ color: "var(--gold)" }}>↑ MUR 2,680 earned</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Avg. Rating</div>
              <div className="stat-value">4.8</div>
              <div className="stat-change">From 47 reviews</div>
            </div>
          </div>

          <div className="chart-bar-wrap">
            <div className="chart-label">Daily visits this week</div>
            <div className="chart-bars">
              {WEEK_VISITS.map((v, i) => (
                <div key={i} className="chart-bar-col">
                  <div className={`chart-bar${i === 5 ? " active" : ""}`} style={{ height: `${(v / maxV) * 52}px` }} />
                  <div className="chart-bar-day">{DAYS[i]}</div>
                </div>
              ))}
            </div>
          </div>

          {selectedPlan !== "free" && (
            <div className="affiliate-info">
              <div className="aff-title">🔗 Your Affiliate Code</div>
              <div className="aff-code-big">MORIS-{(form.biz || "BIZ").replace(/\s/g, "").substring(0, 4).toUpperCase()}20</div>
              <div className="aff-earning">You earn {selectedPlan === "elite" ? "20%" : "12%"} on every booking — share it everywhere.</div>
            </div>
          )}

          <div className="dash-actions">
            <button type="button" className="dash-action-btn">✏️ Edit Business Profile</button>
            <button type="button" className="dash-action-btn">🏷️ Add a Deal or Promotion</button>
            <button type="button" className="dash-action-btn">📸 Upload Photos</button>
            {selectedPlan === "free" && (
              <button type="button" className="dash-action-btn" style={{ background: "var(--gold-pale)", borderColor: "var(--gold)", color: "var(--dark)" }} onClick={() => setStep("plans")}>
                ⬆️ Upgrade to Pro — unlock analytics & features
              </button>
            )}
            <button type="button" className="dash-action-btn" style={{ color: "var(--coral)" }} onClick={() => { setLoggedIn(false); setStep("plans"); }}>
              → Sign Out
            </button>
          </div>
          <div style={{ height: 20 }} />
        </div>
      </div>
    );
  }

  if (step === "auth") {
    return (
      <div className="biz-portal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
        <div className="biz-portal-sheet" role="dialog" aria-modal="true" aria-label="Business Portal" tabIndex={-1} ref={sheetRef}>
          <div className="modal-handle" />
          <div className="portal-header" style={{ position: "relative" }}>
            <button type="button" className="portal-close" onClick={onClose} aria-label="Close">✕</button>
            <div style={{ fontSize: 28, marginBottom: 8 }}>🏢</div>
            <div className="portal-title">Business Portal</div>
            <div className="portal-sub">{PLANS.find(p => p.id === selectedPlan)?.name} Plan selected</div>
          </div>

          <div className="auth-form">
            <div className="auth-tabs">
              <button type="button" className={`auth-tab${authMode === "login" ? " active" : ""}`} onClick={() => setAuthMode("login")}>Log In</button>
              <button type="button" className={`auth-tab${authMode === "signup" ? " active" : ""}`} onClick={() => setAuthMode("signup")}>Sign Up</button>
            </div>

            {authMode === "signup" && (
              <div className="form-grp">
                <label className="form-lbl">Business Name</label>
                <input className="form-inp" placeholder="e.g. Blue Lagoon Hotel" value={form.biz} onChange={e => setForm(f => ({ ...f, biz: e.target.value }))} />
              </div>
            )}

            <div className="form-grp">
              <label className="form-lbl">Email Address</label>
              <input className="form-inp" type="email" placeholder="you@yourbusiness.mu" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>

            <div className="form-grp">
              <label className="form-lbl">Password</label>
              <input className="form-inp" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
            </div>

            <button type="button" className="submit-btn" onClick={handleAuth} disabled={!form.email || !form.password} style={{ opacity: form.email && form.password ? 1 : 0.5 }}>
              {authMode === "login" ? "Log In →" : "Create Account →"}
            </button>

            <div style={{ textAlign: "center", marginTop: 12, fontSize: 12, color: "var(--light)" }}>
              No commitment. Cancel anytime.
            </div>

            <button type="button" onClick={() => setStep("plans")} style={{ width: "100%", marginTop: 10, background: "none", border: "none", color: "var(--mid)", fontSize: 13, cursor: "pointer", fontFamily: "DM Sans, sans-serif" }}>
              ← Back to plans
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Plans step
  return (
    <div className="biz-portal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="biz-portal-sheet" role="dialog" aria-modal="true" aria-label="Business Portal" tabIndex={-1} ref={sheetRef}>
        <div className="modal-handle" />
        <div className="portal-header" style={{ position: "relative" }}>
          <button type="button" className="portal-close" onClick={onClose} aria-label="Close">✕</button>
          <div style={{ fontSize: 28, marginBottom: 8 }}>🚀</div>
          <div className="portal-title">Grow Your Business</div>
          <div className="portal-sub">Join Mauritius' #1 local guide platform</div>
        </div>

        <div className="plans-grid">
          {PLANS.map(plan => (
            <div
              key={plan.id}
              className={`plan-card${selectedPlan === plan.id ? " selected" : ""}${plan.id === "pro" ? " highlighted" : ""}`}
              onClick={() => setSelectedPlan(plan.id)}
            >
              {plan.badge && <div className="plan-badge-strip">{plan.badge}</div>}
              <div className="plan-name">{plan.name}</div>
              <div>
                <span className="plan-price">{plan.price}</span>
                <span className="plan-period">{plan.period}</span>
              </div>
              <div className="plan-features">
                {plan.features.map(f => (
                  <div key={f} className="plan-feat has"><span className="feat-check">✓</span> {f}</div>
                ))}
                {plan.missing.map(f => (
                  <div key={f} className="plan-feat"><span className="feat-x">—</span> {f}</div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: "0 20px 20px" }}>
          <button type="button" className="submit-btn" onClick={() => setStep("auth")}>
            Get Started with {PLANS.find(p => p.id === selectedPlan)?.name} →
          </button>
          <div style={{ textAlign: "center", marginTop: 10, fontSize: 12, color: "var(--light)" }}>
            No setup fees · Cancel anytime · 14-day free trial on Pro & Elite
          </div>
        </div>
      </div>
    </div>
  );
}

// ── SplashScreen ─────────────────────────────────────────────────────────────
function SplashScreen({ phase, exiting }) {
  return (
    <div className={`splash${exiting ? " exit" : ""}`}>
      <style>{CSS}</style>
      <div className={`splash-sun${phase >= 1 ? " show" : ""}`} />
      <div className={`splash-logo${phase >= 1 ? " show" : ""}`}>Moris<span>.</span></div>
      <div className={`splash-tagline${phase >= 2 ? " show" : ""}`}>Your Mauritius Guide</div>
      <div className={`splash-dots${phase >= 2 ? " show" : ""}`}>
        <div className="splash-dot" /><div className="splash-dot" /><div className="splash-dot" />
      </div>
      <svg className="splash-wave" viewBox="0 0 430 120" xmlns="http://www.w3.org/2000/svg">
        <path d="M0 60C70 30 140 90 210 60S350 30 430 60V120H0Z" fill="rgba(255,255,255,0.07)" />
        <path d="M0 80C80 55 160 105 240 80S360 55 430 80V120H0Z" fill="rgba(255,255,255,0.06)" />
        <path d="M0 100C90 80 180 120 270 100S380 80 430 100V120H0Z" fill="rgba(255,255,255,0.05)" />
      </svg>
    </div>
  );
}

function TopBar({ onBizClick, session, onAuthClick, onSignOut, currency, onCurrencyChange }) {
  return (
    <nav className="topbar">
      <div className="topbar-logo">Moris<span>.</span></div>
      <div className="topbar-right">
        <div className="topbar-flag">🇲🇺 Mauritius</div>
        <select
          value={currency}
          onChange={(e) => onCurrencyChange?.(e.target.value)}
          aria-label="Choose currency"
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: "var(--teal)",
            background: "white",
            border: "1px solid var(--border)",
            borderRadius: 16,
            padding: "4px 8px",
            fontFamily: "DM Sans, sans-serif"
          }}
        >
          {Object.keys(CURRENCY_CONFIG).map((code) => (
            <option key={code} value={code}>{code}</option>
          ))}
        </select>
        {session ? (
          <button type="button" className="topbar-biz-btn" style={{ background: "var(--coral)" }} onClick={onSignOut}>
            Sign out
          </button>
        ) : (
          <button type="button" className="topbar-biz-btn" style={{ background: "var(--coral)" }} onClick={onAuthClick}>
            Sign in
          </button>
        )}
        <button type="button" className="topbar-biz-btn" onClick={onBizClick}>For Business</button>
      </div>
    </nav>
  );
}

function BottomNav({ active, setActive }) {
  const tabs = [
    { id: "home", icon: "🏠", label: "Home" },
    { id: "planner", icon: "✨", label: "Planner" },
    { id: "discover", icon: "🔎", label: "Discover" },
    { id: "saved", icon: "★", label: "Saved" },
    { id: "translate", icon: "💬", label: "Creole" },
    { id: "deals", icon: "🏷️", label: "Deals" },
    { id: "guides", icon: "🥾", label: "Guides" },
    { id: "list", icon: "➕", label: "List Biz" },
  ];
  return (
    <div className="bottom-nav">
      {tabs.map(t => (
        <button type="button" key={t.id} className={`nav-tab${active === t.id ? " active" : ""}`} onClick={() => setActive(t.id)}>
          <span className="nav-icon">{t.icon}</span>
          {t.label}
        </button>
      ))}
    </div>
  );
}

// ── HOME TAB ──────────────────────────────────────────────────────────────────
function HomeTab({ setActive, onBizClick, savedIds, onToggleSaved, onOpenBiz, businesses, formatPrice, onExploreCategory }) {
  const featured = businesses.filter(b => b.featured);
  const others = businesses.filter(b => !b.featured);

  return (
    <div className="page">
      <div className="hero-block">
        <div className="hero-eyebrow">🌴 Island Paradise Awaits</div>
        <h1 className="hero-h1 serif">Discover Mauritius</h1>
        <p className="hero-sub">Save places you love, find deals, and explore like a local — all in one simple guide.</p>

        {/* Featured showcase (auto-rotating, clickable) */}
        <div style={{ marginBottom: 14 }}>
          <FeaturedShowcase featured={featured} onOpenBiz={onOpenBiz} formatPrice={formatPrice} />
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
          <button
            type="button"
            className="plan-btn"
            style={{ marginTop: 0, width: "auto", flex: 1, background: "white", color: "var(--teal)", fontWeight: 700 }}
            onClick={() => setActive("discover")}
          >
            🔎 Explore all
          </button>
          <button
            type="button"
            className="plan-btn"
            style={{ marginTop: 0, width: "auto", flex: 1 }}
            onClick={() => setActive("saved")}
          >
            ★ Saved ({savedIds.length})
          </button>
        </div>
      </div>

      {/* Featured */}
      <div style={{ marginBottom: 22 }}>
        <div className="sec-row">
          <div className="sec-title">⭐ Featured</div>
          <div className="sec-link" onClick={() => setActive("list")}>Add yours →</div>
        </div>
        <SlidingBizRow
          items={featured}
          autoMs={4200}
          renderCard={(b) => (
            <div key={b.id} className="biz-card featured-card" onClick={() => onOpenBiz?.(b)}>
              <div className="featured-crown">FEATURED</div>
              <BizThumb biz={b} />
              <div className="biz-emoji" style={{ marginTop: 8 }}>{b.emoji}</div>
              <div className="biz-name">{b.name}</div>
              <div className="star-row"><Stars rating={b.rating} /><span>{b.rating}</span><span style={{ fontSize: 10 }}>({b.reviews})</span></div>
              <div className="biz-meta">📍 {b.location}</div>
              <div className="biz-price">{formatPrice?.(b.price) ?? b.price}</div>
              <span className="biz-badge">{b.badge}</span>
            </div>
          )}
        />
      </div>

      {/* All businesses */}
      <div style={{ marginBottom: 22 }}>
        <div className="sec-row">
          <div className="sec-title">Discover</div>
          <div className="sec-link">See all →</div>
        </div>
        <SlidingBizRow
          items={others}
          autoMs={3600}
          renderCard={(b) => (
            <div key={b.id} className="biz-card" onClick={() => onOpenBiz?.(b)}>
              <BizThumb biz={b} />
              <div className="biz-emoji">{b.emoji}</div>
              <div className="biz-name">{b.name}</div>
              <div className="star-row"><Stars rating={b.rating} /><span>{b.rating}</span><span style={{ fontSize: 10 }}>({b.reviews})</span></div>
              <div className="biz-meta">📍 {b.location}</div>
              <div className="biz-price">{formatPrice?.(b.price) ?? b.price}</div>
              <span className="biz-badge">{b.badge}</span>
            </div>
          )}
        />
      </div>

      <div className="promo-banner" onClick={() => setActive("deals")}>
        <div>
          <div className="promo-h">Local Deals 🏷️</div>
          <div className="promo-p">Exclusive discounts — residents & visitors</div>
        </div>
        <div className="promo-arr">→</div>
      </div>

      <div>
        <div className="sec-row"><div className="sec-title">Explore</div></div>
        <div className="explore-grid">
          {EXPLORE_CATS.map(c => (
            <button
              key={c.label}
              type="button"
              className="explore-card"
              onClick={() => onExploreCategory?.(c.label)}
              style={{ border: "1px solid var(--border)", background: "white", width: "100%", textAlign: "left" }}
            >
              <span className="explore-emoji">{c.emoji}</span>
              <div>
                <div className="explore-label">{c.label}</div>
                <div className="explore-desc">{c.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Upgrade CTA for businesses */}
      <div className="upgrade-cta" onClick={onBizClick} style={{ marginTop: 22 }}>
        <div className="upgrade-h">Own a Business? 🏢</div>
        <div className="upgrade-p">Get featured, track analytics & earn affiliate revenue. Plans from MUR 1,500/mo.</div>
      </div>

    </div>
  );
}

// ── DISCOVER TAB (stub — will be expanded) ──────────────────────────────────────
function DiscoverTab({ onOpenBiz, businesses, formatPrice, presetQuery }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All");
  const [sort, setSort] = useState("featured");

  useEffect(() => {
    if (!presetQuery) return;
    setQuery(String(presetQuery));
    setType("All");
    setSort("featured");
  }, [presetQuery]);

  const types = ["All", ...Array.from(new Set(businesses.map((b) => b.type))).sort()];

  const filtered = businesses
    .filter((b) => (type === "All" ? true : b.type === type))
    .filter((b) => {
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        b.name.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        b.type.toLowerCase().includes(q) ||
        b.tags?.some((t) => String(t).toLowerCase().includes(q))
      );
    })
    .slice()
    .sort((a, b) => {
      if (sort === "rating") return (b.rating || 0) - (a.rating || 0);
      if (sort === "popular") return (b.visits || 0) - (a.visits || 0);
      if (sort === "newest") return (b.id || 0) - (a.id || 0);
      // featured
      if (!!b.featured !== !!a.featured) return b.featured ? 1 : -1;
      return (b.rating || 0) - (a.rating || 0);
    })
    .reverse();

  return (
    <div className="page">
      <div className="xlat-header">
        <div className="xlat-h">Discover 🔎</div>
        <div className="xlat-p">Search, filter, and explore all listings</div>
      </div>

      <div className="search-wrap" style={{ marginBottom: 12 }}>
        <span style={{ fontSize: 16 }}>🔍</span>
        <input placeholder="Search name, type, location…" value={query} onChange={(e) => setQuery(e.target.value)} />
        {query && <button type="button" className="search-clear" onClick={() => setQuery("")}>✕</button>}
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <select className="form-sel" value={sort} onChange={(e) => setSort(e.target.value)} style={{ flex: 1 }}>
          <option value="featured">Sort: Featured</option>
          <option value="rating">Sort: Rating</option>
          <option value="popular">Sort: Popular</option>
          <option value="newest">Sort: Newest</option>
        </select>
        <button
          type="button"
          className="submit-btn"
          style={{ width: "auto", padding: "12px 14px", borderRadius: 12, background: "white", color: "var(--teal)", border: "1.5px solid var(--border)" }}
          onClick={() => { setQuery(""); setType("All"); setSort("featured"); }}
        >
          Reset
        </button>
      </div>

      <div className="cat-strip" style={{ marginBottom: 14 }}>
        {types.map((t) => (
          <button
            key={t}
            type="button"
            className={`cat-pill${type === t ? " on" : ""}`}
            onClick={() => setType(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "26px 0", color: "var(--light)", fontSize: 14 }}>
          No listings match your search.
        </div>
      ) : (
        filtered.map((b) => (
          <div
            key={b.id}
            className="deal-card"
            style={{ cursor: "pointer" }}
            onClick={() => onOpenBiz(b)}
          >
            <div style={{ padding: 12, paddingBottom: 8 }}>
              <div style={{ borderRadius: 14, overflow: "hidden", border: "1px solid var(--border)", background: "white", aspectRatio: "16/9" }}>
                {b.images?.[0] ? (
                  <>
                    <img
                      src={b.images[0]}
                      alt=""
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        const fallback = e.currentTarget.parentElement?.querySelector(".img-fallback");
                        if (fallback) fallback.style.display = "flex";
                      }}
                    />
                    <div className="img-fallback" style={{ width: "100%", height: "100%", display: "none", alignItems: "center", justifyContent: "center", color: "var(--light)", fontWeight: 700 }}>
                      {b.emoji} No photo
                    </div>
                  </>
                ) : (
                  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--light)", fontWeight: 700 }}>
                    {b.emoji} No photo
                  </div>
                )}
              </div>
            </div>
            <div className="deal-head" style={{ paddingTop: 6 }}>
              <span className="deal-cat">{b.emoji} {b.type}</span>
              {b.featured ? <span className="deal-live" style={{ background: "var(--gold-pale)", color: "var(--gold)" }}>Featured</span> : <span className="deal-live">Live ✓</span>}
            </div>
            <div className="deal-biz">{b.name}</div>
            <div className="deal-offer">📍 {b.location} · <span style={{ color: "var(--teal)", fontWeight: 700 }}>{formatPrice?.(b.price) ?? b.price}</span></div>
            <div className="deal-footer">
              <span className="deal-when">
                <span style={{ color: "#FFB300" }}>★</span> {b.rating} <span style={{ color: "var(--light)" }}>({b.reviews})</span>
              </span>
              <span className="deal-code">{b.badge}</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

// ── SAVED TAB ─────────────────────────────────────────────────────────────────
function SavedTab({ savedIds, onOpenBiz, onClear, businesses, formatPrice }) {
  const saved = businesses.filter(b => savedIds.includes(String(b.id)));
  return (
    <div className="page">
      <div className="xlat-header">
        <div className="xlat-h">Saved ★</div>
        <div className="xlat-p">Your shortlist for this trip</div>
      </div>

      {saved.length === 0 ? (
        <div className="itin-empty">
          <div className="itin-empty-icon">★</div>
          <h2 className="itin-empty-h">Nothing saved yet</h2>
          <p className="itin-empty-p">Tap “Save” on any listing to keep it here. Great for planning and sharing with friends.</p>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--mid)", textTransform: "uppercase", letterSpacing: 1 }}>
              {saved.length} place{saved.length > 1 ? "s" : ""}
            </div>
            <button type="button" onClick={onClear} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700, color: "var(--coral)", fontFamily: "DM Sans, sans-serif" }}>
              Clear all
            </button>
          </div>
          {saved.map(b => (
            <div
              key={b.id}
              className="deal-card"
              style={{ cursor: "pointer" }}
              onClick={() => onOpenBiz(b)}
            >
              <div className="deal-head">
                <span className="deal-cat">{b.emoji} {b.type}</span>
                <span className="deal-live">Saved ★</span>
              </div>
              <div className="deal-biz">{b.name}</div>
              <div className="deal-offer" style={{ marginBottom: 10 }}>{b.desc}</div>
              <div className="deal-footer">
                <span className="deal-when">📍 {b.location}</span>
                <span className="deal-code">{formatPrice?.(b.price) ?? b.price}</span>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

// ── TRANSLATOR TAB ────────────────────────────────────────────────────────────
function TranslatorTab() {
  const [activeCat, setActiveCat] = useState("All");
  const [search, setSearch] = useState("");
  const categories = ["All", ...Array.from(new Set(PHRASES.map(p => p.cat)))];
  const filtered = PHRASES.filter(p => {
    const matchCat = activeCat === "All" || p.cat === activeCat;
    const q = search.toLowerCase();
    return matchCat && (!search || p.en.toLowerCase().includes(q) || p.cr.toLowerCase().includes(q));
  });
  const speak = (text) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "fr-FR"; u.rate = 0.85;
      window.speechSynthesis.speak(u);
    }
  };
  return (
    <div className="page">
      <div className="xlat-header">
        <div className="xlat-h">Moris Creole 💬</div>
        <div className="xlat-p">Essential phrases for your trip to Mauritius</div>
      </div>
      <div className="search-wrap">
        <span style={{ fontSize: 16 }}>🔍</span>
        <input placeholder="Search phrases…" value={search} onChange={e => setSearch(e.target.value)} />
        {search && <button className="search-clear" onClick={() => setSearch("")}>✕</button>}
      </div>
      <div className="cat-strip">
        {categories.map(c => (
          <button type="button" key={c} className={`cat-pill${activeCat === c ? " on" : ""}`} onClick={() => setActiveCat(c)}>{c}</button>
        ))}
      </div>
      {filtered.length === 0 && <div style={{ textAlign: "center", padding: "30px 0", color: "var(--light)", fontSize: 14 }}>No phrases found</div>}
      {filtered.map((p, i) => (
        <div key={i} className="phrase-row">
          <div>
            <div className="phrase-en">{p.en}</div>
            <div className="phrase-cr">{p.cr}</div>
            <div className="phrase-pron">/{p.pron}/</div>
          </div>
          <button type="button" className="speak-btn" onClick={() => speak(p.cr)} title="Pronounce">🔊</button>
        </div>
      ))}
    </div>
  );
}

// ── DEALS TAB ─────────────────────────────────────────────────────────────────
function DealsTab({ setActive, deals }) {
  const [copied, setCopied] = useState(null);
  const copyCode = (code, id) => {
    copyToClipboard(code).then((ok) => {
      if (!ok) return;
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  const list = Array.isArray(deals) && deals.length > 0 ? deals : [];

  return (
    <div className="page">
      <div className="deals-top-banner">
        <div className="deals-top-eyebrow">🔥 Updated every Monday</div>
        <div className="deals-top-h">Local Deals</div>
        <div className="deals-top-p">Exclusive discounts for residents & visitors</div>
      </div>

      {list.map(d => (
        <div key={d.id} className="deal-card">
          <div className="deal-head">
            <span className="deal-cat">{d.cat}</span>
            <span className="deal-live">Active ✓</span>
          </div>
          <div className="deal-biz">{d.biz}</div>
          <div className="deal-offer">{d.offer}</div>
          {d.affiliateCode && (
            <div className="deal-affiliate">🔗 Affiliate: {d.affiliateCode} — earn on every booking</div>
          )}
          <div className="deal-footer">
            <span className="deal-when">📅 {d.when}</span>
            <span className="deal-code" style={{ cursor: "pointer" }} onClick={() => copyCode(d.code, d.id)}>
              {copied === d.id ? "Copied! ✓" : d.code}
            </span>
          </div>
        </div>
      ))}

      {list.length === 0 && (
        <div style={{ textAlign: "center", padding: "26px 0", color: "var(--light)", fontSize: 13 }}>
          No active deals yet.
        </div>
      )}

      <div style={{ textAlign: "center", padding: "16px 0", fontSize: 13, color: "var(--mid)" }}>
        Own a business?{" "}
        <span style={{ color: "var(--teal)", fontWeight: 700, cursor: "pointer" }} onClick={() => setActive("list")}>
          List your deal for free →
        </span>
      </div>
    </div>
  );
}

function DreamPlannerTab({ session, businesses, deals, guides, onRequireAuth, formatPrice }) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({
    days: 4,
    interests: ["food", "culture"],
    pace: "mixed",
    budget: "medium",
    withKids: false,
    weatherSafe: false,
    mode: "reference"
  });
  const [pool, setPool] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [selected, setSelected] = useState([]);
  const [itinerary, setItinerary] = useState([]);
  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);

  const showToast = (msg) => {
    setToastMsg(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2200);
  };

  useEffect(() => {
    const fromBiz = (businesses || []).map((b) => ({
      id: `biz-${b.id}`,
      sourceId: b.id,
      source: "business",
      title: b.name,
      category: b.type,
      location: b.location,
      durationHours: 2,
      basePriceMur: parsePriceToMur(b.price),
      dealDiscountPct: 0,
      promoCode: b.affiliate || null,
      tags: deriveTags(b.type),
      wear: /beach|water/i.test(b.type) ? "Light wear + sandals" : "Comfortable casual wear",
      bring: /beach|water/i.test(b.type) ? "Towel, water, sunscreen" : "Water, phone, light cash",
      childFriendly: true,
      indoor: /spa|restaurant|museum|culture/i.test(b.type)
    }));
    const fromDeals = (deals || []).map((d) => ({
      id: `deal-${d.id}`,
      sourceId: d.id,
      source: "deal",
      title: d.biz,
      category: d.cat || "deal",
      location: "Mauritius",
      durationHours: 1.5,
      basePriceMur: 1200,
      dealDiscountPct: 15,
      promoCode: d.code || null,
      tags: deriveTags(d.cat),
      wear: "Casual wear",
      bring: "Phone, wallet",
      childFriendly: true,
      indoor: /food|dining|wellness/i.test(d.cat || "")
    }));
    const fromGuides = (guides || []).map((g) => ({
      id: `guide-${g.id}`,
      sourceId: g.id,
      source: "guide",
      title: g.title,
      category: "hiking / activity",
      location: g.location || "Mauritius",
      durationHours: 3,
      basePriceMur: parsePriceToMur(g.price_text || "MUR 1800"),
      dealDiscountPct: 0,
      promoCode: null,
      tags: deriveTags(g.title),
      wear: "Sport outfit + good shoes",
      bring: "Water, hat, sunscreen",
      childFriendly: false,
      indoor: false
    }));
    setPool([...fromGuides, ...fromBiz, ...fromDeals].filter((a) => a.basePriceMur > 0));
  }, [businesses, deals, guides]);

  useEffect(() => {
    setRecommended(generateRecommendations(pool, profile).slice(0, 18));
  }, [pool, profile]);

  const togglePick = (a) => {
    setSelected((prev) => (prev.some((x) => x.id === a.id) ? prev.filter((x) => x.id !== a.id) : [...prev, a]));
  };

  const pricing = calculatePricing(selected);
  const packing = buildPackingList(selected);

  const finalize = async () => {
    if (!selected.length) return;
    const plan = buildDraftItinerary(selected, profile);
    setItinerary(plan);
    if (profile.mode === "reference") {
      showToast("Saved as references in this session.");
      return;
    }
    if (!session?.user?.id) {
      onRequireAuth?.();
      showToast("Sign in to save itinerary to calendar.");
      return;
    }
    setSaving(true);
    try {
      for (const day of plan) {
        for (let i = 0; i < day.items.length; i += 1) {
          const a = day.items[i];
          const date = new Date();
          date.setDate(date.getDate() + (day.day - 1));
          const start = new Date(date);
          start.setHours(9 + i * 3, 0, 0, 0);
          const end = new Date(start.getTime() + (a.durationHours || 2) * 60 * 60 * 1000);
          await supabase.from("bookings").insert({
            user_id: session.user.id,
            business_id: a.source === "business" ? a.sourceId : null,
            guide_listing_id: a.source === "guide" ? a.sourceId : null,
            title: a.title,
            start_at: start.toISOString(),
            end_at: end.toISOString(),
            notes: `Auto-plan (${profile.mode})`
          });
        }
      }
      const first = plan[0]?.items?.[0];
      if (first) {
        const now = new Date();
        const end = new Date(now.getTime() + 2 * 60 * 60 * 1000);
        const ics = buildIcs({
          title: `Moris Planner - Day 1`,
          description: `Trip plan (${selected.length} activities).`,
          location: first.location || "Mauritius",
          startAt: now,
          endAt: end
        });
        downloadIcs("moris-trip-plan.ics", ics);
      }
      showToast("Itinerary saved + ICS exported.");
    } finally {
      setSaving(false);
    }
  };

  const interestOptions = ["food", "culture", "beach", "adventure", "nature", "wellness"];

  return (
    <div className="page">
      <div className="xlat-header">
        <div className="xlat-h">Dream Trip Planner ✨</div>
        <div className="xlat-p">Adaptive planning with prices, deals, and optional calendar logging.</div>
      </div>

      {step === 0 && (
        <div className="hero-block" style={{ marginBottom: 16 }}>
          <div className="hero-eyebrow">Dream Mode</div>
          <h2 className="hero-h1 serif" style={{ fontSize: 26 }}>Ready to build your dream trip?</h2>
          <p className="hero-sub">Answer a few quick questions and we generate a personalized plan.</p>
          <button type="button" className="plan-btn" onClick={() => setStep(1)}>Start planning</button>
        </div>
      )}

      {step === 1 && (
        <div className="deal-card" style={{ padding: 14 }}>
          <div className="form-grp">
            <label className="form-lbl">How many days?</label>
            <input className="form-inp" type="number" min={1} max={14} value={profile.days} onChange={(e) => setProfile((p) => ({ ...p, days: Number(e.target.value || 1) }))} />
          </div>
          <div className="form-grp">
            <label className="form-lbl">Interests</label>
            <div className="cat-strip" style={{ marginBottom: 0 }}>
              {interestOptions.map((i) => (
                <button
                  key={i}
                  type="button"
                  className={`cat-pill${profile.interests.includes(i) ? " on" : ""}`}
                  onClick={() =>
                    setProfile((p) => ({
                      ...p,
                      interests: p.interests.includes(i) ? p.interests.filter((x) => x !== i) : [...p.interests, i]
                    }))
                  }
                >
                  {i}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <div className="form-grp" style={{ flex: 1 }}>
              <label className="form-lbl">Pace</label>
              <select className="form-sel" value={profile.pace} onChange={(e) => setProfile((p) => ({ ...p, pace: e.target.value }))}>
                <option value="relaxed">Relaxed</option>
                <option value="mixed">Mixed</option>
                <option value="packed">Packed</option>
              </select>
            </div>
            <div className="form-grp" style={{ flex: 1 }}>
              <label className="form-lbl">Budget</label>
              <select className="form-sel" value={profile.budget} onChange={(e) => setProfile((p) => ({ ...p, budget: e.target.value }))}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="premium">Premium</option>
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
            <label style={{ fontSize: 13, color: "var(--mid)" }}>
              <input type="checkbox" checked={profile.withKids} onChange={(e) => setProfile((p) => ({ ...p, withKids: e.target.checked }))} /> With kids
            </label>
            <label style={{ fontSize: 13, color: "var(--mid)" }}>
              <input type="checkbox" checked={profile.weatherSafe} onChange={(e) => setProfile((p) => ({ ...p, weatherSafe: e.target.checked }))} /> Weather-safe options
            </label>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="submit-btn" style={{ flex: 1 }} onClick={() => setStep(2)}>Generate plan</button>
            <button
              type="button"
              style={{ flex: 1, padding: "13px 16px", border: "1.5px solid var(--border)", borderRadius: 12, background: "white", cursor: "pointer", fontSize: 13, fontWeight: 700, color: "var(--teal)", fontFamily: "DM Sans, sans-serif" }}
              onClick={() => setProfile((p) => ({ ...p, mode: p.mode === "reference" ? "calendar" : "reference" }))}
            >
              Mode: {profile.mode}
            </button>
          </div>
        </div>
      )}

      {step >= 2 && (
        <>
          <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
            <button type="button" className="cat-pill on" onClick={() => setProfile((p) => ({ ...p, pace: "relaxed" }))}>Too busy</button>
            <button type="button" className="cat-pill on" onClick={() => setProfile((p) => ({ ...p, budget: "low" }))}>Too expensive</button>
            <button type="button" className="cat-pill on" onClick={() => setProfile((p) => ({ ...p, interests: ["adventure", ...p.interests.filter((x) => x !== "adventure")] }))}>More adventure</button>
            <button type="button" className="cat-pill on" onClick={() => setProfile((p) => ({ ...p, interests: ["culture", ...p.interests.filter((x) => x !== "culture")] }))}>More culture</button>
            <button type="button" className="cat-pill on" onClick={() => setProfile((p) => ({ ...p, weatherSafe: true }))}>Weather-safe</button>
          </div>

          <div className="sec-row">
            <div className="sec-title">Recommended for you</div>
            <div className="sec-link">{recommended.length} results</div>
          </div>
          {recommended.map((a) => {
            const picked = selected.some((x) => x.id === a.id);
            const discounted = a.basePriceMur - (a.basePriceMur * (a.dealDiscountPct || 0)) / 100;
            return (
              <div key={a.id} className="deal-card">
                <div className="deal-head">
                  <span className="deal-cat">{a.category} · ⏱ {a.durationHours}h</span>
                  <span className="deal-live">Score {Math.round(a.score || 0)}</span>
                </div>
                <div className="deal-biz">{a.title}</div>
                <div className="deal-offer">📍 {a.location} · Wear: {a.wear} · Bring: {a.bring}</div>
                <div className="deal-footer">
                  <span className="deal-when">
                    {formatPrice(formatCurrencyAmount(a.basePriceMur, "MUR"))}
                    {(a.dealDiscountPct || 0) > 0 ? ` -> ${formatPrice(formatCurrencyAmount(discounted, "MUR"))}` : ""}
                  </span>
                  <button type="button" className="deal-code" onClick={() => togglePick(a)}>{picked ? "Remove" : "Select"}</button>
                </div>
                {a.promoCode ? <div className="deal-affiliate">Promo: {a.promoCode}</div> : null}
              </div>
            );
          })}

          <div className="quick-plan-box">
            <h3>Selected ({selected.length})</h3>
            {selected.length === 0 ? <div style={{ color: "var(--light)", fontSize: 13 }}>Pick activities to build your trip.</div> : null}
            {selected.map((s) => (
              <div key={s.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 8, fontSize: 13 }}>
                <span>{s.title}</span>
                <span style={{ color: "var(--teal)", fontWeight: 700 }}>{formatPrice(formatCurrencyAmount(s.basePriceMur, "MUR"))}</span>
              </div>
            ))}
            <div style={{ marginTop: 10, borderTop: "1px solid var(--border)", paddingTop: 10, fontSize: 13 }}>
              <div>Subtotal: <b>{formatPrice(formatCurrencyAmount(pricing.subtotal, "MUR"))}</b></div>
              <div>Savings: <b>{formatPrice(formatCurrencyAmount(pricing.savings, "MUR"))}</b></div>
              <div>Total: <b>{formatPrice(formatCurrencyAmount(pricing.total, "MUR"))}</b></div>
            </div>
            <div style={{ marginTop: 10, fontSize: 13 }}>
              <b>Pack list:</b> {packing.join(", ")}
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button type="button" className="submit-btn" style={{ flex: 1 }} onClick={finalize} disabled={!selected.length || saving}>
                {saving ? "Saving..." : profile.mode === "calendar" ? "Finalize + save calendar" : "Save as references"}
              </button>
              <button type="button" className="submit-btn" style={{ flex: 1, background: "white", color: "var(--teal)", border: "1.5px solid var(--border)" }} onClick={() => setStep(1)}>
                Edit answers
              </button>
            </div>
          </div>

          {itinerary.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <div className="sec-title" style={{ marginBottom: 10 }}>Draft itinerary</div>
              {itinerary.map((day) => (
                <div key={day.day} className="day-card">
                  <div className="day-header">
                    <div className="day-num">{day.day}</div>
                    <div className="day-theme">Day {day.day}</div>
                  </div>
                  {day.items.length === 0 ? <div className="act-item"><div className="act-desc">Free day</div></div> : null}
                  {day.items.map((i, idx) => (
                    <div key={i.id} className="act-item">
                      <div className="act-time">{9 + idx * 3}:00</div>
                      <div>
                        <div className="act-name">{i.title}</div>
                        <div className="act-desc">{i.location} · {i.durationHours}h · {formatPrice(formatCurrencyAmount(i.basePriceMur, "MUR"))}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </>
      )}
      <Toast message={toastMsg} visible={toastVisible} />
    </div>
  );
}

// ── GUIDES TAB ────────────────────────────────────────────────────────────────
function GuidesTab({ guides, session, onRequireAuth, onGuidesUpdated }) {
  const [showRegister, setShowRegister] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const [form, setForm] = useState({
    name: "",
    title: "",
    description: "",
    location: "",
    phone: "",
    whatsapp: "",
    website: "",
    instagram: "",
    price_text: ""
  });

  const [bookingGuide, setBookingGuide] = useState(null);
  const [bookDate, setBookDate] = useState("");
  const [bookStart, setBookStart] = useState("08:00");
  const [bookEnd, setBookEnd] = useState("11:00");
  const [bookNotes, setBookNotes] = useState("");
  const [savingBooking, setSavingBooking] = useState(false);

  const showToast = (msg) => {
    setToastMsg(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2200);
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const canRegister = form.name.trim() && form.title.trim() && form.description.trim();

  const submit = async () => {
    if (!session?.user?.id) {
      onRequireAuth?.();
      showToast("Please sign in to register as a guide.");
      return;
    }
    if (!canRegister) return;
    setRegistering(true);
    const { error } = await supabase.from("guide_listings").insert({
      owner_id: session.user.id,
      name: form.name.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      location: form.location.trim() || null,
      phone: form.phone.trim() || null,
      whatsapp: form.whatsapp.trim() || null,
      website: form.website.trim() || null,
      instagram: form.instagram.trim() || null,
      price_text: form.price_text.trim() || null
    });
    setRegistering(false);
    if (error) {
      showToast("Could not register. Check your fields and try again.");
      return;
    }
    setShowRegister(false);
    setForm({ name: "", title: "", description: "", location: "", phone: "", whatsapp: "", website: "", instagram: "", price_text: "" });
    await onGuidesUpdated?.();
    showToast("Guide listing created!");
  };

  const buildTimes = () => {
    if (!bookDate) return null;
    const [sh, sm] = String(bookStart || "08:00").split(":").map(Number);
    const [eh, em] = String(bookEnd || "11:00").split(":").map(Number);
    const start = new Date(`${bookDate}T00:00:00`);
    start.setHours(sh || 0, sm || 0, 0, 0);
    const end = new Date(`${bookDate}T00:00:00`);
    end.setHours(eh || 0, em || 0, 0, 0);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
    return { start, end };
  };

  const saveBooking = async () => {
    const times = buildTimes();
    if (!times || !bookingGuide) return;
    if (!session?.user?.id) {
      onRequireAuth?.();
      showToast("Please sign in to save a booking.");
      return;
    }
    setSavingBooking(true);
    const title = `Guide: ${bookingGuide.title}`;
    const { error } = await supabase.from("bookings").insert({
      user_id: session.user.id,
      guide_listing_id: bookingGuide.id,
      title,
      start_at: times.start.toISOString(),
      end_at: times.end.toISOString(),
      notes: bookNotes.trim() || null
    });
    setSavingBooking(false);
    if (error) {
      showToast("Could not save booking. Try again.");
      return;
    }
    showToast("Booking saved.");
  };

  const list = Array.isArray(guides) ? guides : [];

  return (
    <div className="page">
      <div className="xlat-header">
        <div className="xlat-h">Guides 🥾</div>
        <div className="xlat-p">Hike guides & activity hosts — book and add to your calendar</div>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
        <button
          type="button"
          className="submit-btn"
          style={{ flex: 1 }}
          onClick={() => {
            if (!session?.user?.id) onRequireAuth?.();
            else setShowRegister(true);
          }}
        >
          + Register as a guide
        </button>
        <button
          type="button"
          className="submit-btn"
          style={{ flex: 1, background: "white", color: "var(--teal)", border: "1.5px solid var(--border)" }}
          onClick={() => onGuidesUpdated?.()}
        >
          Refresh
        </button>
      </div>

      {showRegister && (
        <div className="deal-card" style={{ padding: 14 }}>
          <div style={{ fontWeight: 900, marginBottom: 10, color: "var(--dark)" }}>Create your listing</div>
          <div className="form-grp">
            <label className="form-lbl">Your name *</label>
            <input className="form-inp" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Aisha P." />
          </div>
          <div className="form-grp">
            <label className="form-lbl">Activity title *</label>
            <input className="form-inp" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Le Morne Sunrise Hike" />
          </div>
          <div className="form-grp">
            <label className="form-lbl">Description *</label>
            <textarea className="form-ta" value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="What people get, duration, difficulty, what's included..." />
          </div>
          <div className="form-grp">
            <label className="form-lbl">Location</label>
            <input className="form-inp" value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="e.g. Le Morne, South West" />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <div className="form-grp" style={{ flex: 1 }}>
              <label className="form-lbl">Phone</label>
              <input className="form-inp" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+230..." />
            </div>
            <div className="form-grp" style={{ flex: 1 }}>
              <label className="form-lbl">WhatsApp</label>
              <input className="form-inp" value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} placeholder="+230..." />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <div className="form-grp" style={{ flex: 1 }}>
              <label className="form-lbl">Website</label>
              <input className="form-inp" value={form.website} onChange={(e) => set("website", e.target.value)} placeholder="https://..." />
            </div>
            <div className="form-grp" style={{ flex: 1 }}>
              <label className="form-lbl">Instagram</label>
              <input className="form-inp" value={form.instagram} onChange={(e) => set("instagram", e.target.value)} placeholder="@handle" />
            </div>
          </div>
          <div className="form-grp">
            <label className="form-lbl">Price</label>
            <input className="form-inp" value={form.price_text} onChange={(e) => set("price_text", e.target.value)} placeholder="e.g. MUR 1200 / person" />
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="submit-btn" style={{ flex: 1 }} onClick={submit} disabled={!canRegister || registering}>
              {registering ? "Creating..." : "Create listing"}
            </button>
            <button
              type="button"
              style={{ padding: "13px 16px", border: "1.5px solid var(--border)", borderRadius: 12, background: "white", cursor: "pointer", fontSize: 13, fontWeight: 600, color: "var(--mid)", fontFamily: "DM Sans, sans-serif" }}
              onClick={() => setShowRegister(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {list.length === 0 ? (
        <div style={{ textAlign: "center", padding: "26px 0", color: "var(--light)", fontSize: 13 }}>
          No guides yet — be the first to register.
        </div>
      ) : (
        list.map((g) => (
          <div key={g.id} className="deal-card" style={{ cursor: "pointer" }} onClick={() => setBookingGuide(g)}>
            <div className="deal-head">
              <span className="deal-cat">🥾 {g.location || "Mauritius"}</span>
              <span className="deal-live">Active ✓</span>
            </div>
            <div className="deal-biz">{g.title}</div>
            <div className="deal-offer">{g.description}</div>
            <div className="deal-footer">
              <span className="deal-when">👤 {g.name}</span>
              <span className="deal-code">{g.price_text || "Contact for price"}</span>
            </div>
          </div>
        ))
      )}

      {bookingGuide && (
        <div className="modal-overlay" role="presentation" onClick={(e) => e.target === e.currentTarget && setBookingGuide(null)}>
          <div className="modal-sheet" role="dialog" aria-modal="true" tabIndex={-1}>
            <div className="modal-handle" />
            <div className="modal-head">
              <div className="modal-name">{bookingGuide.title}</div>
              <div className="modal-meta">👤 {bookingGuide.name} · 📍 {bookingGuide.location || "Mauritius"}</div>
              <div className="modal-desc" style={{ marginTop: 10 }}>{bookingGuide.description}</div>
              <div className="modal-tags" style={{ marginTop: 10 }}>
                {bookingGuide.phone ? <span className="modal-tag">📞 {bookingGuide.phone}</span> : null}
                {bookingGuide.whatsapp ? <span className="modal-tag">💬 {bookingGuide.whatsapp}</span> : null}
                {bookingGuide.instagram ? <span className="modal-tag">📷 {bookingGuide.instagram}</span> : null}
              </div>
            </div>

            <div style={{ padding: "0 20px 16px" }}>
              <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 10, color: "var(--dark)" }}>Book + add to calendar</div>
              <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                <input className="form-inp" type="date" value={bookDate} onChange={(e) => setBookDate(e.target.value)} />
                <input className="form-inp" type="time" value={bookStart} onChange={(e) => setBookStart(e.target.value)} />
                <input className="form-inp" type="time" value={bookEnd} onChange={(e) => setBookEnd(e.target.value)} />
              </div>
              <textarea className="form-ta" placeholder="Notes (meeting point, number of people, etc.)" value={bookNotes} onChange={(e) => setBookNotes(e.target.value)} style={{ marginBottom: 10 }} />

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button type="button" className="submit-btn" style={{ flex: 1, minWidth: 140 }} onClick={saveBooking} disabled={!buildTimes() || savingBooking}>
                  {savingBooking ? "Saving..." : "Save booking"}
                </button>
                <button
                  type="button"
                  style={{ flex: 1, minWidth: 160, padding: "13px 16px", border: "1.5px solid var(--border)", borderRadius: 12, background: "white", cursor: "pointer", fontSize: 13, fontWeight: 700, color: "var(--teal)", fontFamily: "DM Sans, sans-serif" }}
                  onClick={() => {
                    const times = buildTimes();
                    if (!times) return;
                    const title = `Guide: ${bookingGuide.title}`;
                    const ics = buildIcs({
                      title,
                      description: bookNotes.trim(),
                      location: `${bookingGuide.location || ""}`.trim(),
                      startAt: times.start,
                      endAt: times.end
                    });
                    downloadIcs(`moris-${bookingGuide.title}.ics`, ics);
                  }}
                  disabled={!buildTimes()}
                >
                  ⬇️ Download .ics
                </button>
                <button
                  type="button"
                  style={{ flex: 1, minWidth: 160, padding: "13px 16px", border: "1.5px solid rgba(0,95,107,0.22)", borderRadius: 12, background: "var(--teal-pale)", cursor: "pointer", fontSize: 13, fontWeight: 800, color: "var(--teal)", fontFamily: "DM Sans, sans-serif" }}
                  onClick={() => {
                    const times = buildTimes();
                    if (!times) return;
                    const url = googleCalendarUrl({
                      title: `Guide: ${bookingGuide.title}`,
                      details: bookNotes.trim(),
                      location: `${bookingGuide.location || ""}`.trim(),
                      startAt: times.start,
                      endAt: times.end
                    });
                    window.open(url, "_blank", "noopener,noreferrer");
                  }}
                  disabled={!buildTimes()}
                >
                  📅 Google Calendar
                </button>
                <button
                  type="button"
                  onClick={() => setBookingGuide(null)}
                  style={{ width: "100%", padding: "11px 16px", border: "1.5px solid var(--border)", borderRadius: 12, background: "white", cursor: "pointer", fontSize: 13, fontWeight: 600, color: "var(--mid)", fontFamily: "DM Sans, sans-serif" }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Toast message={toastMsg} visible={toastVisible} />
    </div>
  );
}

// ── LIST BUSINESS TAB ─────────────────────────────────────────────────────────
function ListBizTab({ onBizPortal, onAddBusiness }) {
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({ name: "", type: "", location: "", desc: "", contact: "", website: "" });
  const [photos, setPhotos] = useState([]); // data URLs
  const [photoErr, setPhotoErr] = useState("");
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const canSubmit = form.name && form.type && form.location && form.contact;

  const onPickPhotos = async (files) => {
    setPhotoErr("");
    const list = Array.from(files || []);
    const MAX = 6;
    const MAX_BYTES = 900_000; // ~0.9MB each for localStorage friendliness
    const allowed = list.slice(0, MAX);

    const toDataUrl = (file) => new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ""));
      r.onerror = () => reject(new Error("read failed"));
      r.readAsDataURL(file);
    });

    const next = [];
    for (const f of allowed) {
      if (!f.type?.startsWith("image/")) continue;
      if (f.size > MAX_BYTES) {
        setPhotoErr("Some images were too large. Try smaller photos (under ~1MB each).");
        continue;
      }
      try {
        const url = await toDataUrl(f);
        if (url) next.push(url);
      } catch {
        // ignore
      }
    }
    setPhotos(next);
  };

  if (done) {
    return (
      <div className="page">
        <div className="success-screen">
          <div className="success-icon">🎉</div>
          <h2 className="success-h">You're on the list!</h2>
          <p className="success-p">We'll review your submission and add you to Moris within 24 hours. Welcome to the family!</p>
          <button type="button" className="submit-btn" style={{ maxWidth: 220, margin: "0 auto 16px", display: "block" }} onClick={() => { setDone(false); setForm({ name: "", type: "", location: "", desc: "", contact: "", website: "" }); setPhotos([]); setPhotoErr(""); }}>
            Add Another Business
          </button>
          <div className="upgrade-cta" onClick={onBizPortal} style={{ textAlign: "left" }}>
            <div className="upgrade-h">Want to be Featured? ⭐</div>
            <div className="upgrade-p">Get top placement, analytics & affiliate tracking. From MUR 1,500/mo.</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="list-hero">
        <span className="list-free-badge">100% FREE — ALWAYS</span>
        <h2 className="list-h">List Your Business</h2>
        <p className="list-p">Reach thousands of tourists every month. No commission, no monthly fees, no catch — just more customers discovering you.</p>
      </div>

      <div className="perks-grid">
        {[
          { icon: "🗺️", text: "Appear on our map & AI itineraries" },
          { icon: "📱", text: "Mobile-first visibility to tourists" },
          { icon: "🏷️", text: "Promote deals & specials" },
          { icon: "⭐", text: "Collect real visitor reviews" },
        ].map(p => (
          <div key={p.text} className="perk-card">
            <div className="perk-icon">{p.icon}</div>
            <div className="perk-text">{p.text}</div>
          </div>
        ))}
      </div>

      <div className="form-grp">
        <label className="form-lbl">Business Name *</label>
        <input className="form-inp" placeholder="e.g. Blue Lagoon Diving Centre" value={form.name} onChange={e => set("name", e.target.value)} />
      </div>
      <div className="form-grp">
        <label className="form-lbl">Business Type *</label>
        <select className="form-sel" value={form.type} onChange={e => set("type", e.target.value)}>
          <option value="">Select type…</option>
          {["Hotel / Villa", "Restaurant / Café", "Activity / Tour", "Spa / Wellness", "Shop / Market", "Transport", "Other"].map(o => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </div>
      <div className="form-grp">
        <label className="form-lbl">Location *</label>
        <input className="form-inp" placeholder="e.g. Grand Baie, North Mauritius" value={form.location} onChange={e => set("location", e.target.value)} />
      </div>
      <div className="form-grp">
        <label className="form-lbl">Description</label>
        <textarea className="form-ta" placeholder="What makes your business special?" value={form.desc} onChange={e => set("desc", e.target.value)} />
      </div>
      <div className="form-grp">
        <label className="form-lbl">Contact (Phone or Email) *</label>
        <input className="form-inp" placeholder="+230 XXX XXXX or email@example.com" value={form.contact} onChange={e => set("contact", e.target.value)} />
      </div>
      <div className="form-grp">
        <label className="form-lbl">Website (Optional)</label>
        <input className="form-inp" placeholder="https://yourbusiness.mu" value={form.website} onChange={e => set("website", e.target.value)} />
      </div>

      <div className="form-grp">
        <label className="form-lbl">Photos (Optional)</label>
        <input
          className="form-inp"
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => onPickPhotos(e.target.files)}
          style={{ padding: "10px 12px" }}
        />
        {photoErr && <div style={{ fontSize: 12, color: "var(--coral)", marginTop: 6, fontWeight: 600 }}>{photoErr}</div>}
        {photos.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 10 }}>
            {photos.slice(0, 6).map((src, i) => (
              <div key={i} style={{ borderRadius: 12, overflow: "hidden", border: "1px solid var(--border)", background: "white", aspectRatio: "1/1" }}>
                <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        className="submit-btn"
        style={{ marginTop: 6, opacity: canSubmit ? 1 : 0.5 }}
        onClick={() => {
          if (!canSubmit) return;
          onAddBusiness?.({
            id: Date.now(),
            name: form.name,
            type: form.type,
            rating: 4.8,
            reviews: 0,
            price: form.type.includes("Restaurant") ? "MUR 200–800" : "Contact",
            location: form.location,
            emoji: "📍",
            badge: "New",
            featured: false,
            affiliate: `MORIS-${form.name.replace(/\s/g, "").substring(0, 4).toUpperCase()}10`,
            affiliatePct: 10,
            desc: form.desc || "New listing submitted via Moris.",
            contact: form.contact,
            website: form.website,
            tags: ["new"],
            visits: 0,
            bookings: 0,
            images: photos
          });
          setDone(true);
        }}
        disabled={!canSubmit}
      >
        Submit for Free →
      </button>
      <div style={{ textAlign: "center", fontSize: 12, color: "var(--light)", marginTop: 10, marginBottom: 18 }}>
        No payment required. We'll be in touch within 24 hours.
      </div>

      {/* Upgrade CTA */}
      <div className="upgrade-cta" onClick={onBizPortal}>
        <div className="upgrade-h">Want More? Upgrade to Pro ⭐</div>
        <div className="upgrade-p">Featured placement · Analytics dashboard · Affiliate revenue tracking. 14-day free trial.</div>
      </div>
    </div>
  );
}

// ── AUTH MODAL (Supabase) ─────────────────────────────────────────────────────
function AuthModal({ onClose }) {
  const [mode, setMode] = useState("login"); // login | signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const sheetRef = useRef(null);

  useEscapeToClose(true, onClose);
  useLockBodyScroll(true);

  useEffect(() => {
    sheetRef.current?.focus?.();
  }, []);

  const submit = async () => {
    setErr("");
    if (!email.trim() || !password) return;
    setBusy(true);
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      setBusy(false);
      if (error) {
        setErr(error.message || "Login failed.");
        return;
      }
      onClose?.();
      return;
    }
    const { error } = await supabase.auth.signUp({ email: email.trim(), password });
    setBusy(false);
    if (error) {
      setErr(error.message || "Signup failed.");
      return;
    }
    onClose?.();
  };

  return (
    <div className="modal-overlay" role="presentation" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="modal-sheet" role="dialog" aria-modal="true" tabIndex={-1} ref={sheetRef}>
        <div className="modal-handle" />
        <div className="modal-head">
          <div className="modal-name">{mode === "login" ? "Sign in" : "Create account"}</div>
          <div className="modal-desc" style={{ marginTop: 6 }}>
            Sign in to like, book, save to calendar, and register as a guide.
          </div>
        </div>

        <div style={{ padding: "0 20px 20px" }}>
          <div className="form-grp">
            <label className="form-lbl">Email</label>
            <input className="form-inp" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
          </div>
          <div className="form-grp">
            <label className="form-lbl">Password</label>
            <input className="form-inp" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          {err ? <div style={{ color: "var(--coral)", fontSize: 13, fontWeight: 600, marginBottom: 10 }}>{err}</div> : null}

          <button type="button" className="submit-btn" onClick={submit} disabled={busy || !email.trim() || !password}>
            {busy ? "Please wait..." : mode === "login" ? "Sign in" : "Sign up"}
          </button>

          <div style={{ textAlign: "center", marginTop: 10, fontSize: 13, color: "var(--mid)" }}>
            {mode === "login" ? (
              <>
                New here?{" "}
                <span style={{ color: "var(--teal)", fontWeight: 800, cursor: "pointer" }} onClick={() => setMode("signup")}>
                  Create an account
                </span>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <span style={{ color: "var(--teal)", fontWeight: 800, cursor: "pointer" }} onClick={() => setMode("login")}>
                  Sign in
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function MorisGuide() {
  const [phase, setPhase] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [appReady, setAppReady] = useState(false);
  const [activeTab, setActiveTab] = useState("home");
  const [showBizPortal, setShowBizPortal] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [currency, setCurrency] = useState(() => {
    try {
      return localStorage.getItem("moris_currency") || "MUR";
    } catch {
      return "MUR";
    }
  });
  const [session, setSession] = useState(null);
  const [savedIds, setSavedIds] = useState(() => loadFavorites().map(String));
  const [selectedBiz, setSelectedBiz] = useState(null);
  const [businesses, setBusinesses] = useState(() => loadBusinesses(BUSINESSES_SEED));
  const [deals, setDeals] = useState([]);
  const [guides, setGuides] = useState([]);
  const [discoverPresetQuery, setDiscoverPresetQuery] = useState("");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 300);
    const t2 = setTimeout(() => setPhase(2), 1300);
    const t3 = setTimeout(() => setExiting(true), 3000);
    const t4 = setTimeout(() => setAppReady(true), 3700);
    return () => [t1, t2, t3, t4].forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (!session?.user?.id) saveFavorites(savedIds);
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem("moris_currency", currency);
    } catch {}
  }, [currency]);

  useEffect(() => {
    saveBusinesses(businesses);
  }, [businesses]);

  useEffect(() => {
    let unsub = null;
    (async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data?.session ?? null);
      const { data: sub } = supabase.auth.onAuthStateChange((_evt, next) => {
        setSession(next);
      });
      unsub = () => sub?.subscription?.unsubscribe?.();
    })();
    return () => unsub?.();
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Load businesses (+photos + review stats)
      const { data: bizRows, error: bizErr } = await supabase
        .from("businesses")
        .select("id,owner_id,name,type,location,description,price_range,contact,website,badge,featured,created_at")
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false });

      if (!cancelled && !bizErr && Array.isArray(bizRows) && bizRows.length > 0) {
        const ids = bizRows.map((b) => b.id);
        const [{ data: photoRows }, { data: reviewRows }] = await Promise.all([
          supabase
            .from("business_photos")
            .select("business_id,storage_path,sort_order")
            .in("business_id", ids)
            .order("sort_order", { ascending: true }),
          supabase.from("reviews").select("business_id,rating").in("business_id", ids)
        ]);

        const photosByBiz = new Map();
        for (const p of photoRows || []) {
          const arr = photosByBiz.get(p.business_id) || [];
          const publicUrl = supabase.storage.from("business-images").getPublicUrl(p.storage_path).data?.publicUrl;
          if (publicUrl) arr.push(publicUrl);
          photosByBiz.set(p.business_id, arr);
        }

        const stats = new Map();
        for (const r of reviewRows || []) {
          const cur = stats.get(r.business_id) || { count: 0, sum: 0 };
          cur.count += 1;
          cur.sum += Number(r.rating || 0);
          stats.set(r.business_id, cur);
        }
        const reviewStats = new Map();
        for (const [bizId, s] of stats.entries()) {
          reviewStats.set(bizId, { count: s.count, avg: s.count ? s.sum / s.count : null });
        }

        const display = bizRows.map((b) => toDisplayBusiness(b, photosByBiz.get(b.id) || [], reviewStats));
        setBusinesses(display);
      }

      // Deals (active)
      const { data: dealRows } = await supabase
        .from("deals")
        .select("id,title,offer,when_text,code,category,affiliate_code,is_active")
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      if (!cancelled) {
        setDeals(
          (dealRows || []).map((d) => ({
            id: d.id,
            biz: d.title || "Local deal",
            offer: d.offer,
            when: d.when_text || "This week",
            code: d.code || "MORIS",
            cat: d.category || "🏷️ Deal",
            affiliateCode: d.affiliate_code || null
          }))
        );
      }

      // Guides
      const { data: guideRows } = await supabase
        .from("guide_listings")
        .select("id,owner_id,name,title,description,location,phone,whatsapp,website,instagram,price_text,is_active,created_at")
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      if (!cancelled) setGuides(guideRows || []);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!session?.user?.id) return;
      const { data } = await supabase
        .from("favorites")
        .select("business_id")
        .eq("user_id", session.user.id);
      if (cancelled) return;
      setSavedIds((data || []).map((r) => String(r.business_id)));
    })();
    return () => {
      cancelled = true;
    };
  }, [session?.user?.id]);

  const toggleSaved = async (bizId) => {
    const id = String(bizId);
    if (!session?.user?.id) {
      setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
      return;
    }
    const already = savedIds.includes(id);
    setSavedIds((prev) => (already ? prev.filter((x) => x !== id) : [...prev, id]));
    if (already) {
      await supabase.from("favorites").delete().eq("user_id", session.user.id).eq("business_id", id);
    } else {
      await supabase
        .from("favorites")
        .upsert({ user_id: session.user.id, business_id: id }, { onConflict: "user_id,business_id" });
    }
  };

  const formatPrice = (value) => convertPriceText(value, currency);

  return (
    <>
      <style>{CSS}</style>
      {!appReady && <SplashScreen phase={phase} exiting={exiting} />}
      {appReady && (
        <div className="mg-app">
          <TopBar
            onBizClick={() => setShowBizPortal(true)}
            session={session}
            onAuthClick={() => setShowAuth(true)}
            onSignOut={() => supabase.auth.signOut()}
            currency={currency}
            onCurrencyChange={setCurrency}
          />
          {activeTab === "home" && (
            <HomeTab
              setActive={setActiveTab}
              onBizClick={() => setShowBizPortal(true)}
              savedIds={savedIds}
              onToggleSaved={toggleSaved}
              onOpenBiz={(b) => setSelectedBiz(b)}
              businesses={businesses}
              formatPrice={formatPrice}
              onExploreCategory={(label) => {
                const map = {
                  Beaches: "beach",
                  "Food & Dining": "food",
                  "Water Sports": "dive",
                  Wildlife: "nature",
                  Culture: "culture",
                  Shopping: "market"
                };
                setDiscoverPresetQuery(map[label] || label);
                setActiveTab("discover");
              }}
            />
          )}
          {activeTab === "planner" && (
            <DreamPlannerTab
              session={session}
              businesses={businesses}
              deals={deals}
              guides={guides}
              onRequireAuth={() => setShowAuth(true)}
              formatPrice={formatPrice}
            />
          )}
          {activeTab === "discover" && (
            <DiscoverTab
              onOpenBiz={(b) => setSelectedBiz(b)}
              businesses={businesses}
              formatPrice={formatPrice}
              presetQuery={discoverPresetQuery}
            />
          )}
          {activeTab === "saved" && (
            <SavedTab
              savedIds={savedIds}
              onOpenBiz={(b) => setSelectedBiz(b)}
              onClear={() => setSavedIds([])}
              businesses={businesses}
              formatPrice={formatPrice}
            />
          )}
          {activeTab === "translate" && <TranslatorTab />}
          {activeTab === "deals" && <DealsTab setActive={setActiveTab} deals={deals} />}
          {activeTab === "guides" && (
            <GuidesTab
              guides={guides}
              session={session}
              onRequireAuth={() => setShowAuth(true)}
              onGuidesUpdated={async () => {
                const { data: guideRows } = await supabase
                  .from("guide_listings")
                  .select("id,owner_id,name,title,description,location,phone,whatsapp,website,instagram,price_text,is_active,created_at")
                  .eq("is_active", true)
                  .order("created_at", { ascending: false });
                setGuides(guideRows || []);
              }}
            />
          )}
          {activeTab === "list" && (
            <ListBizTab
              onBizPortal={() => setShowBizPortal(true)}
              onAddBusiness={(b) => setBusinesses((prev) => [b, ...prev])}
            />
          )}
          <BottomNav active={activeTab} setActive={setActiveTab} />
          {showBizPortal && <BusinessPortal onClose={() => setShowBizPortal(false)} />}
          {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
          {selectedBiz && (
            <BizDetailModal
              biz={selectedBiz}
              onClose={() => setSelectedBiz(null)}
              isSaved={savedIds.includes(String(selectedBiz.id))}
              onToggleSaved={() => toggleSaved(selectedBiz.id)}
              session={session}
              onRequireAuth={() => setShowAuth(true)}
              formatPrice={formatPrice}
            />
          )}
        </div>
      )}
    </>
  );
}
