# Train Radar India

Explore Indian rail routes in 2D and 3D, search 10,389 services and 8,550 stations, and follow a journey. The default view shows timetable estimates. Live reports require a compatible feed.

![Train Radar India overview](docs/preview.png)

[Preview a train in 3D](docs/3d.png) · [Build locally](#development)

## Using the map

- Search by name, train number, station name or station code. Select a train to see its stops, save it or follow it. The national overview hides overlapping markers. Zoom in or use the list to see more services.
- Select a train with an estimated or reported position, then select **3D**. The terrain tilts and an enlarged model shows the direction of travel. At street level the map draws buildings where data is available. A WebGL-capable browser and an internet connection are needed for full detail.
- Open **Timetable estimates** to replay another time or accelerate the clock. **Use IST** restores the current Indian clock time. Off the dates of the snapshot, it repeats the corresponding weekday in September 2026.
- **On board? Follow my GPS** uses browser geolocation with your permission. The device marker is labelled “You”. It is separate from the estimated train position. Stop GPS or leave the train details to stop tracking. Your coordinates aren't sent to this site's server. Tile providers see requests for the area being viewed. Location permission works most reliably over HTTPS or localhost.

## What the map knows

The site starts with **no live feed**. It cannot show the actual location of every train. The local catalogue includes 10,389 numbered services and 8,550 stations. It excludes some local, freight, special and other services. The [source GTFS snapshot](https://github.com/Neo2308/indianrailways-gtfs/tree/b340b7048e99c18330ad333e8210d61161ac7a43/gtfs) was compiled by P. Radha Krishna and covers 30 August through 30 September 2026. Train icons represent types. They do not identify the actual locomotive or livery.

The timetable engine uses the week pattern, start dates, overnight runs and station dwell times. It estimates position between stops, using intermediate stations inferred from other services when possible. Routes can cut across terrain, omit curves or follow an incorrect branch. Times, platform availability, cancellations and delays can change. Consult [Indian Railways NTES](https://enquiry.indianrail.gov.in/ntes/) before travel.

The timetable repository does not state a redistribution licence. Confirm permission or replace the snapshot with an authorized feed before public release. Check local map and boundary requirements for your intended publication. This independent project has no Indian Railways affiliation.

## Development

Install a current Node.js LTS version, npm and Python 3.10 or later. Run these commands in the repository root.

```sh
npm ci
npm run build
npm test
npm run dev
```

The first build downloads the pinned GTFS snapshot from the source repository, checks its SHA-256 digest, and runs the Python importer. Later builds reuse **assets/rail.gz**. Both the timetable and generated website stay out of Git.

Open **dist/index.html** to try the standalone map. The Worker exposes two same-origin API endpoints. Opening the file directly skips them. The development command permits a loopback address only in the local development process. Leave LOCAL_DEVELOPMENT unset in production.

The browser checks use a locally installed Chrome. Run `node test.cjs`, `node ride.cjs` and `node offline.cjs` from the project directory after building. The GPS check uses a simulated browser location. The API tests use synthetic responses.

## Publish exclusively at trainradarindia.com

Cloudflare Workers offers a [free plan with usage limits](https://developers.cloudflare.com/workers/platform/limits/). The custom hostname check runs on every request, so Worker request and CPU limits apply. Domain registration and renewal are separate expenses. No domain was purchased and no paid service was enabled.

1. Confirm ownership of **trainradarindia.com** or [register it](https://developers.cloudflare.com/registrar/get-started/register-domain/) if available. Check the registration and renewal price first. Add the domain to Cloudflare and activate its DNS zone. Review any existing website and DNS records before changing them. Keep any mail records you need.
2. Review the data permissions above. From the extracted directory, run `npx wrangler login` and select the account controlling the zone.
3. Run `npm run build` and `npx wrangler deploy --dry-run`. Confirm the configuration in **wrangler.jsonc** lists only the apex hostname. Run `npm run deploy` when ready to publish.
4. In the Cloudflare dashboard verify the [custom domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) and HTTPS certificate are active. Confirm the only production address is **https://trainradarindia.com**. Do not enable a www record, wildcard route, workers.dev route or public preview. Test in a fresh browser. This build rejects other hostnames with HTTP 421 even if traffic reaches the Worker.

The configuration disables [workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) and [preview URLs](https://developers.cloudflare.com/workers/previews/custom-domains/). The visible map credits are attribution links. They do not change the site address.

## Optional location providers

The site works without API credentials. Only enable sources that permit the intended display and traffic. Store credentials as Worker secrets. Never put secrets in the source code, HTML or a public repository.

**Nationwide or regional positions.** Supply an authorized HTTPS [GTFS Realtime vehicle positions](https://gtfs.org/documentation/realtime/feed-entities/vehicle-positions/) protobuf endpoint as `GTFS_RT_URL`. If needed, add `GTFS_RT_TOKEN` for bearer authentication. A feed must use the matching five- or six-digit train number as its trip ID. Other ID schemes need a mapping before use. The API keeps the newest valid observation per number, and the browser refreshes about once a minute. A provider covering multiple simultaneous runs of the same number needs a journey-date-aware ID mapping before rollout. Validate cache and CPU limits with the real feed.

**Individual checks.** The optional [RailRadar endpoint](https://railradar.in/docs/live-train-status) uses `RAILRADAR_KEY` to enable a manual lookup on a train detail panel. Review its [terms](https://railradar.in/terms) and [pricing](https://railradar.in/pricing) first. Its advertised free plan is for non-commercial use and allows 500 requests per month. Confirm permission for this use case. Set a rate limit or access rule before enabling public lookups so visitors cannot exhaust the quota. A current report requires provider-marked live tracking and coordinates or a recent observed station arrival with coordinates. This is not a nationwide GPS source. This integration has been tested against fixtures only.

Use only the commands corresponding to your available providers after creating the Worker. Wrangler prompts privately for each value.

```sh
npx wrangler secret put GTFS_RT_URL
npx wrangler secret put GTFS_RT_TOKEN
npx wrangler secret put RAILRADAR_KEY
```

Recent reports are marked with a green indicator. They expire after five minutes. Historical replay suppresses reports. If the provider is unavailable the map continues to display labelled timetable estimates.

## Project contents and credits

- **app.jsx**, **style.css** and **train.jsx** define the interface and original illustrations. **map.js** and **model.js** render maps and 3D symbols. **rail.js** calculates the timetable. **worker.mjs** handles hostname checks and external services.
- The map assets are included. To supply a local timetable instead of downloading it, run `python prepare.py path/to/gtfs.zip` before building. For different feed formats, dates or calendars, adapt the importer, date labels and tests before deploying.
- The overview combines [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) land, lakes, rivers, boundaries and railway data with [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) via AWS. See [terrain attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Detailed mapping uses [MapLibre](https://maplibre.org/), [OpenFreeMap](https://openfreemap.org/), [OpenMapTiles](https://openmaptiles.org/) and [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
- The two optional basemap preparation scripts expect Sharp, Mapzen terrarium data and the 10m [Natural Earth GeoJSON files](https://github.com/nvkelso/natural-earth-vector/tree/master/geojson) named in basemap.cjs with the ne_10m_ prefix removed. They are unnecessary for normal builds. The HTML includes library and font licence notices.
