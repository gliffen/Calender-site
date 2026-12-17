# Daily update for Front Range Finds

A scheduled Claude task runs this every night at about 2 AM Mountain time. It changes **only `events.json`**. It never touches `index.html`.

## Each run

1. **Roll the window.** Set `window.from` to today and `window.to` to today + 28 days. Set `updated` to today (YYYY-MM-DD, Mountain time).
2. **Prune.**
   - Delete one-off events whose dates have all passed.
   - In `dates` arrays, remove past dates.
   - Delete events whose `to` date has passed.
   - Keep recurring weekly deals unless a source shows they ended.
3. **Re-check what's coming up.** Start with anything happening in the next 7 days that is marked `"trust":"tip"`, or that has no `checked` date or a `checked` date older than 14 days. Open its `src`. Fix the price, hours or dates if they changed, and set `checked` to today. Delete it if it was canceled or the venue closed.
4. **Photos.** For any event in the next 14 days without an `img`, open its `src`. If the page belongs to that event or its venue (not a roundup, a calendar list or an aggregator), take its `og:image` or the listing's own picture for that event. Use it only if it is a real photo or the event's own poster: never a logo, a wordmark or a generic site banner. Leave `img` out when in doubt.
5. **Find new events** for the whole window, within about a 2-hour drive of Superior, CO. Rotate through the sources below so every source gets visited at least once a week. Spend most of each run on the first two groups, because the small official calendars beat the tourism roundups.
   - Superior, Louisville, Lafayette, Erie, Broomfield and Longmont town calendars and rec guides
   - Library calendars (High Plains LibCal, Lafayette, Longmont, Broomfield, Arapahoe)
   - Boulder County Parks & Open Space, Chautauqua, the Colorado Parks & Wildlife events calendar, SCFD free days
   - Brewery and venue event pages (Odd13, Gravity, Avery, Left Hand, Oskar Blues, The Old Mine, Rocky Mountain Tap, Liquid Mechanics, Stanley Marketplace, The Werks)
   - Weekly-deal sources: Bowlero/AMF/Lucky Strike specials, Mile High on the Cheap (kids eat free, daily deals, Tuesday movies)
   - Regional guides: Denverite, Axios Denver and Boulder, Visit Denver, Visit Boulder, KUNC, Visit Estes Park, GoBreck, VisitCOS
6. **Validate.** Run `node validate.js`. Fix every error before committing.
7. **Commit and push** to `main` with a message like `Daily update 2026-12-17: +12 new, 5 removed, 9 re-checked`.
8. **Write a short summary** of what changed and any calendar that couldn't be read.

## Rules

- Never invent a price, date or detail. If a source doesn't say, leave the field out (cost shows as "Check price") and say so in `expect`.
- Set `"trust":"v"` only when the venue, the town or an established outlet lists it. Use `"tip"` for aggregators (allevents.in and similar), last year's info, or conflicting sources.
- Write ranges with “to” (`6 to 9 PM`, `Mon to Thu`, `$12 to $16`), never an en or em dash, and use curly quotes and apostrophes (’ “ ”). The page’s design rules ban dashes in copy.
- Each `expect` is one to three plain sentences on what it's really like: who goes, how busy, any catch. Base it on the sources. Don't make up a crowd.
- Write `id` in lowercase with hyphens. Ids must be unique and never reused for a different event.
- Keep the file under about 2 MB. If it grows past that, trim the weakest tips first.
- Social media (Instagram, Facebook) usually can't be read. Don't guess at specials posted only there.

## Event fields

Required: `id`, `name`, `venue`, `town`, `lat`, `lng`, `cats`, `hrs`, `deal`, `expect`, `src`.

| Field | Meaning |
|---|---|
| `cats` | One or more of `food family night holiday music active arts outdoors community` |
| `dates` | List of specific dates (YYYY-MM-DD). Use it for one-offs and short runs. |
| `days` | Weekdays it repeats, 0 = Sunday. Default: every day. Ignored when `dates` is set. |
| `from` / `to` | Season start and end for a recurring event |
| `closed` | Dates it's closed within its season |
| `when` | `day`, `evening` or `any` (default `any`) |
| `pa` / `pk` | Price per adult and per kid. Leave out if unknown; use 0 for free. |
| `flat` | Price per car or group instead of per person |
| `kids` | 0 if kids aren't welcome (default 1) |
| `minAge` | Youngest age allowed (default 0) |
| `crowd` | 1 small and quiet, 2 medium, 3 big and busy (default 2) |
| `energy` | 1 chill, 2 easygoing, 3 lively (default 2) |
| `indoor` | 1 indoors, 0 outdoors (default 1) |
| `trust` | `v` = listed by the venue or press, `tip` = confirm first (default `v`) |
| `checked` | Date this run last confirmed it against its source |
| `src` | An https link to the best source |
| `img` | An https link to the event’s or venue’s own photo, shown on the card (see step 4) |
