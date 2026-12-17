# Front Range Finds

A one-page dashboard of events, specials and deals within two hours of Superior, Colorado.

- `index.html` is the site, one file with its styles and scripts inline (including the Hairline engine behind the empty state). It reads `events.json` and doesn't change day to day.
- `fonts/` holds the two self-hosted fonts (Bricolage Grotesque and Source Serif 4, both SIL Open Font License).
- `events.json` is the calendar data. A scheduled Claude task updates it every night (see `TASK.md`).
- `validate.js` checks `events.json` before every commit: `node validate.js`.

## Run it locally

Browsers won't load `events.json` from a page opened straight from disk, so serve the folder:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Hosting

Any static host works: GitHub Pages, or a `git pull` on your own server (a cron job running `git -C /path/to/site pull` a few minutes after 2 AM Mountain time).
