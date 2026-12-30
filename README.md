# upnext
UpNext is a magazine-style guide to upcoming new TV shows, season premieres and specials, updated weekly.

- `index.html`: the whole site. Settings and listings are at the top of its script.
- `server/update.sh`: run on a schedule by the web server to download the latest page.
- `REFRESH.md`: how the weekly listings refresh works.
- `tools/check.mjs`: checks the listings before they are published.

## Server setup

The site folder is `/home/docker/upnext`, with `html/` mounted into the Nginx container.

```
cd /home/docker/upnext
curl -fsSL -o update.sh https://raw.githubusercontent.com/jonsookerman/upnext/main/server/update.sh
sh update.sh
(crontab -l 2>/dev/null | grep -v upnext/update.sh; echo '17 * * * * sh /home/docker/upnext/update.sh >> /home/docker/upnext/update.log 2>&1') | crontab -
```

To stop the downloads, run `crontab -e` and delete the `upnext/update.sh` line.
