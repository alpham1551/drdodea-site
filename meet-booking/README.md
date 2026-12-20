# drdodea.com/meet — booking backend

`Code.gs` is a Google Apps Script web app that runs on the Google account that owns the calendar.
It recreates the "[ME] Meeting slots" appointment schedule: Mon–Fri, 60-minute slots at 11:00, 12:30, 14:00 and 15:30 (Bucharest time), up to 60 days ahead.
It hides any slot that clashes with an event on the main calendar, creates the event with a Google Meet link and emails the guest an invitation.

The page is `drdodea-site/meet/index.html`. Its line `const API = 'APPS_SCRIPT_WEB_APP_URL';` gets the web app URL.

## Deploy (about 5 minutes, signed in as the calendar owner)

1. Open https://script.google.com → **New project**. Name it `drdodea-meet`.
2. Delete the sample code and paste all of `Code.gs`. Save (Ctrl+S).
3. Left sidebar → **Services +** → **Google Calendar API** → Add (keep the identifier `Calendar`).
4. Function menu at the top → choose `testSlots` → **Run** → **Review permissions** → choose your account → Allow.
   The log should list your next free slots. Compare them with the Google booking page.
5. **Deploy → New deployment** → gear icon → **Web app**.
   - Description: `v1`
   - Execute as: **Me**
   - Who has access: **Anyone**
   → **Deploy** → copy the **Web app URL** (ends in `/exec`).
6. Give the URL to Claude. It goes into `meet/index.html`; then local test → "push".

## Changing rules later

Edit `CFG` at the top of `Code.gs` (hours, weekdays, days ahead, minimum notice), then
**Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy**. The URL stays the same.

## Notes

- Conflicts are checked on the primary calendar only, like the current Google schedule (verified 18.12.2026: the "Ideal" calendar's 09:00–17:00 "Work" block does not hide slots).
- Guests cancel by declining the invitation; you get Google's normal "declined" email.
- Anti-spam: hidden honeypot field, max 2 bookings per email per 6 hours, server-side re-check of every slot under a lock (no double booking).
- The Google booking link keeps working and is the page's fallback if the script is ever down. Both read the same calendar, so they never double-book each other.
