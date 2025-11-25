# TrailMatrix – Static Website

Your Gateway to Malaybalay’s Mountain Trails. Explore multiple mountains, book your trail, choose a guide, and hike responsibly — all in one platform.

## Structure
```
trailmatrix/
  index.html            Home (Hero, How it Works, Featured, Benefits)
  explore.html          Explore Mountains – list from data/mountains.json
  mountain.html         Trail detail – uses ?id=<mountainId>
  booking.html          Booking form – pricing breakdown & confirmation
  about.html            Mission & Vision
  safety.html           Safety & guidelines
  contact.html          Contact info & basic mailto form
  assets/
    css/style.css       Shared styles
    js/main.js          Shared behavior + page-specific renders
    img/                Optional images (placeholders via gradients)
  data/
    mountains.json      Mountain metadata, pricing, features
```

## Run locally
Any static server is fine. Example with Python:
```bash
cd trailmatrix
python3 -m http.server 8080
# open http://localhost:8080
```

## Editing mountains & pricing
Update `data/mountains.json`. Fields per mountain:
- `id`: URL id (used by links)
- `name`, `difficulty`, `time`, `distanceKm`
- `entryFee`, `environmentalFee`: per-person
- `guideFees`: `{ standard, premium }` per group
- `ratio`: recommended guide ratio (display only)
- `features`: badges for list cards

## Booking totals logic
- Per-person: `entryFee + environmentalFee`, multiplied by number of visitors
- Per-group guide fee: add `guideFees.standard` or `guideFees.premium` if selected
- Displays human-readable breakdown and total

## Images
Cards use gradient placeholders via CSS class names (`.media.capistrano`, etc.). To use real photos:
```html
<div class="media"><img src="assets/img/capistrano.jpg" alt="Mt. Capistrano summit" loading="lazy"></div>
```
Remove the gradient class and ensure descriptive alt text.

## Notes
- No backend. Confirmation shows a local reference and message that email/QR will be sent.
- If you later add an API, connect the booking form submit to your endpoint.

## Deploy
- GitHub Pages, Netlify, Vercel, or Cloudflare Pages. No build step required.
- Consider shorter cache TTL for `data/mountains.json` if you update pricing or details often.

## Admin Dashboard
Access: `admin.html` — comprehensive booking & mountain management system

**Login Credentials:**
- Username: `admin`
- Password: `matrix123`

**Features:**

Mountain Management:
- View all mountains with pricing, difficulty, and booking counts
- Toggle open/closed status per trail (localStorage: `tm_closed_<id>`)
- Real-time status indicators

Booking Management:
- View all bookings with status tracking (pending/confirmed/cancelled)
- Search & filter by reference, mountain, date, or status
- Confirm or cancel bookings with one click
- Export bookings as JSON or CSV
- Statistics dashboard: total bookings, pending count, confirmed count, total revenue
- Bulk operations: clear all bookings

**Data Storage:**
- Bookings: `localStorage.tm_bookings` array
- Mountain status: `localStorage.tm_closed_<mountainId>` boolean flags
- Each booking contains: `ref`, `mountain`, `date`, `time`, `guide`, `visitors`, `total`, `status`, `createdAt`

**Security Note:**
- Static prototype with client-side auth only
- For production: implement backend API, database, and proper authentication/authorization
