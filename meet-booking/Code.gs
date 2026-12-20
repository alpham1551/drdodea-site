/**
 * drdodea.com/meet — booking backend (Google Apps Script web app).
 *
 * Replicates the Google Calendar appointment schedule "[ME] Meeting slots":
 *   Mon–Fri, 60-minute slots starting 11:00, 12:30, 14:00, 15:30 (Europe/Bucharest),
 *   bookable up to 60 days ahead, hidden when the primary calendar is busy,
 *   Google Meet link added, invitation emailed to the guest.
 *
 * GET  ?action=slots           -> { ok, tz, duration, slots: [ISO start, ...] }
 * POST (text/plain JSON body)  -> { ok, start, end, meet } or { ok:false, error }
 *
 * Needs the advanced service "Google Calendar API" (Services → + → Calendar API, identifier "Calendar").
 * Deploy: Web app, Execute as: Me, Who has access: Anyone.
 */

const CFG = {
  TZ: 'Europe/Bucharest',
  CALENDAR_ID: 'primary',            // calendar checked for conflicts and where events are created
  WEEKDAYS: [1, 2, 3, 4, 5],         // 1 = Monday … 7 = Sunday
  STARTS: ['11:00', '12:30', '14:00', '15:30'],
  DURATION_MIN: 60,
  MAX_DAYS_AHEAD: 60,                // last bookable day = today + 60 days (matches the Google page)
  MIN_NOTICE_HOURS: 4,               // earliest bookable start = now + 4 h (confirm in Google settings)
  TITLE: (first, last) => `[ME] ${first} ${last} x Andrei Dodea`,
  NOTIFY_OWNER: true,                // email the calendar owner on each new booking
  MAX_PER_EMAIL_6H: 2,               // anti-spam: bookings per guest email per 6 hours
  SLOTS_CACHE_SEC: 30
};

/* ---------- HTTP ---------- */

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'slots';
  if (action !== 'slots') return json_({ ok: false, error: 'unknown_action' });
  const cache = CacheService.getScriptCache();
  const hit = cache.get('slots');
  if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
  const out = JSON.stringify({ ok: true, tz: CFG.TZ, duration: CFG.DURATION_MIN, slots: freeSlots_().map(d => d.toISOString()) });
  cache.put('slots', out, CFG.SLOTS_CACHE_SEC);
  return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad_request' }); }

  // Honeypot: real visitors never fill the hidden "website" field.
  if (b.website) return json_({ ok: true, start: b.start, end: b.start, meet: '' });

  const first = clean_(b.first, 60), last = clean_(b.last, 60), topic = clean_(b.topic, 1000, true);
  const email = String(b.email || '').trim().toLowerCase().slice(0, 254);
  if (!first || !last) return json_({ ok: false, error: 'name_required' });
  if (!/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(email)) return json_({ ok: false, error: 'email_invalid' });

  const start = new Date(b.start);
  if (isNaN(start)) return json_({ ok: false, error: 'bad_slot' });

  const cache = CacheService.getScriptCache();
  const rateKey = 'n:' + email;
  const count = Number(cache.get(rateKey) || 0);
  if (count >= CFG.MAX_PER_EMAIL_6H) return json_({ ok: false, error: 'rate_limited' });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return json_({ ok: false, error: 'busy_try_again' });
  try {
    // Re-check against live calendar data inside the lock: prevents double booking.
    const ok = freeSlots_().some(d => d.getTime() === start.getTime());
    if (!ok) return json_({ ok: false, error: 'slot_taken' });

    const end = new Date(start.getTime() + CFG.DURATION_MIN * 60000);
    const ev = Calendar.Events.insert({
      summary: CFG.TITLE(first, last),
      description: (topic ? 'Topic: ' + topic + '\n\n' : '') + 'Booked by ' + first + ' ' + last + ' <' + email + '> via drdodea.com/meet',
      start: { dateTime: start.toISOString(), timeZone: CFG.TZ },
      end: { dateTime: end.toISOString(), timeZone: CFG.TZ },
      attendees: [{ email: email, displayName: first + ' ' + last }],
      conferenceData: { createRequest: { requestId: Utilities.getUuid(), conferenceSolutionKey: { type: 'hangoutsMeet' } } },
      guestsCanModify: false,
      guestsCanInviteOthers: false,
      reminders: { useDefault: true },
      extendedProperties: { private: { source: 'drdodea-meet' } }
    }, CFG.CALENDAR_ID, { conferenceDataVersion: 1, sendUpdates: 'all' });

    cache.put(rateKey, String(count + 1), 21600);
    cache.remove('slots');

    if (CFG.NOTIFY_OWNER) {
      const when = Utilities.formatDate(start, CFG.TZ, "EEE d MMM yyyy, HH:mm");
      MailApp.sendEmail(Session.getEffectiveUser().getEmail(),
        'New booking: ' + first + ' ' + last + ' — ' + when,
        first + ' ' + last + ' <' + email + '>\n' + when + ' (' + CFG.TZ + '), ' + CFG.DURATION_MIN + ' min\n' +
        (topic ? 'Topic: ' + topic + '\n' : '') + '\n' + (ev.htmlLink || ''));
    }
    return json_({ ok: true, start: start.toISOString(), end: end.toISOString(), meet: ev.hangoutLink || '' });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server_error' });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Slots ---------- */

function candidateSlots_() {
  const now = new Date();
  const earliest = now.getTime() + CFG.MIN_NOTICE_HOURS * 3600000;
  const today = Utilities.formatDate(now, CFG.TZ, 'yyyy-MM-dd');
  const lastDay = addDays_(today, CFG.MAX_DAYS_AHEAD);
  const out = [];
  for (let ymd = today; ymd <= lastDay; ymd = addDays_(ymd, 1)) {
    const noon = Utilities.parseDate(ymd + ' 12:00', CFG.TZ, 'yyyy-MM-dd HH:mm');
    const dow = Number(Utilities.formatDate(noon, CFG.TZ, 'u'));
    if (CFG.WEEKDAYS.indexOf(dow) < 0) continue;
    for (const hm of CFG.STARTS) {
      const d = Utilities.parseDate(ymd + ' ' + hm, CFG.TZ, 'yyyy-MM-dd HH:mm');
      if (d.getTime() >= earliest) out.push(d);
    }
  }
  return out;
}

function freeSlots_() {
  const cand = candidateSlots_();
  if (!cand.length) return [];
  const dur = CFG.DURATION_MIN * 60000;
  const fb = Calendar.Freebusy.query({
    timeMin: cand[0].toISOString(),
    timeMax: new Date(cand[cand.length - 1].getTime() + dur).toISOString(),
    timeZone: CFG.TZ,
    items: [{ id: CFG.CALENDAR_ID }]
  });
  const cal = fb.calendars[CFG.CALENDAR_ID] || fb.calendars[Object.keys(fb.calendars)[0]];
  if (cal.errors && cal.errors.length) throw new Error('freebusy: ' + JSON.stringify(cal.errors));
  const busy = (cal.busy || []).map(b => [new Date(b.start).getTime(), new Date(b.end).getTime()]);
  return cand.filter(d => {
    const s = d.getTime(), e = s + dur;
    return !busy.some(([bs, be]) => bs < e && be > s);
  });
}

/* ---------- Helpers ---------- */

function addDays_(ymd, n) {
  const [y, m, d] = ymd.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

function clean_(v, max, multiline) {
  let s = String(v || '').replace(/\r\n?/g, '\n');
  s = multiline ? s.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n')
                : s.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ');
  return s.trim().slice(0, max);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the editor to authorise and to see the next free slots in the log. */
function testSlots() {
  const s = freeSlots_();
  console.log(s.length + ' free slots. First 8:');
  s.slice(0, 8).forEach(d => console.log(Utilities.formatDate(d, CFG.TZ, 'EEE d MMM HH:mm')));
}
