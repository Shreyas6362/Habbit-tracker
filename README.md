# Cadence — Habit & Consistency Tracker

**Live App:** [https://cadence-habit-tracker-ruby.vercel.app](https://cadence-habit-tracker-ruby.vercel.app)

A responsive habit and consistency tracker built with **React**, **TypeScript**, **Tailwind CSS v4**, **Three.js** 3D WebGL backgrounds, **React Bits** micro-interactions, and **jsPDF**. Engineered for both desktop and **iPhone 15 (`393×852`)** with Dynamic Island / Home Indicator safe areas and `16px` mobile inputs.

## Features

- **3D WebGL Black Grid Login & Spatial Workspace**:
  - Obsidian **Black 3D Perspective Grid** background (`BlackGrid3DBackground`) on Sign In / Create Account with a 1-click Demo Account (`alex@cadence.app` / `demo1234`).
  - Subtle 3D wireframe wave and geometric lattice (`Ambient3DBackground`) behind the authenticated dashboard.
- **Interactive Tom & Jerry Brand Logo**:
  - Cartoon **Tommy** sits perched on the logo badge; completing a habit sends **Jerry** sprinting across to sit side-by-side with Tommy, with clickable speech quips.
- **Strict Daily Checkpoints & End-of-Day Reflection**:
  - Add habits with 1–6 daily checkpoints, accent colors, categories, and reminder times, or remove habits with 1-click Undo.
  - **Strict Daily Mode**: Previous and upcoming days are locked (no retroactive edits).
  - **Unable to Complete / After-Day Reason Modal**: Automatically pops up after a day ends with incomplete habits to record reasons, plus an `Unable?` option on each habit card.
- **Weekly Consistency Analysis Graph**:
  - Interactive Monday–Sunday SVG bar and trend-line chart measuring daily & weekly consistency %, target average line, and per-habit breakdown.
- **Monthly Complete-Week PDF Export**:
  - Reflects completed Monday–Sunday weeks of any month in a downloadable multi-section PDF report (`jsPDF` + `jspdf-autotable`), including a vector consistency chart and logged missed-reason table.
- **Friends Streak Arena**:
  - Connect with friends via invite codes, cheer streaks, and compete on a live leaderboard with a Trophy Cup backdrop.
- **Notification Reminders**:
  - Scheduled local-time alerts using browser `Notification` API, in-app toast banners, Web Audio API chime, and per-habit test triggers.

## Run Locally

```bash
npm install
npm run dev
```

## Build & Lint

```bash
npm run lint
npm run build
```
