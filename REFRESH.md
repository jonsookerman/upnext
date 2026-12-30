# Weekly listings refresh

What the scheduled refresh does to `index.html`. Only the `UPDATED` date, the `SHOWS` list and, when needed, new entries in `ART` may change.

1. Remove listings whose date has passed (New York time).
2. Look for new shows, season premieres and specials for about the next 13 weeks on US broadcast, cable and streaming. Start from published premiere calendars (such as Metacritic, TVLine, Deadline, The Futon Critic), then network press sites.
3. Recheck every listing already in the file for a changed date, time, network or cancellation. Give the next four weeks the most care.
4. Add or change a listing only when a network announcement or two independent calendars support it, for the right year. When sources disagree, use the network's. Leave out anything without an exact date.
5. Leave out midseason returns, meaning a season that already started and is back from a break.
6. Times are Eastern, 24-hour. Use `""` for streaming and `"tba"` if the network hasn't given a time.
7. Write descriptions fresh, in one or two plain sentences. Don't copy them from a source or guess at plot or cast.
8. Every new show and every `big` special needs an `art` name. Reuse a drawing only if it suits the show and no other upcoming listing uses it. Otherwise add an original 400 by 300 SVG scene to `ART` in the same style, with no logos, real faces or poster copies.
9. Set `UPDATED` to today's date, even if nothing else changed.
10. Compare with the published version, and publish only if this passes:

   ```
   git show origin/main:index.html > /tmp/before.html
   node tools/check.mjs index.html /tmp/before.html
   ```

11. Open the page in a browser at phone and desktop widths and look for script errors and broken cards.
