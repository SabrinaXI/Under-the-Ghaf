# Under the Ghaf 🌳💧

**Water smarter. Save Liwa's groundwater.**

A mobile-first water-saving assistant for small family date palm farms in
Liwa Oasis, Al Dhafra, UAE. It gives the farmer one simple daily answer:
**"Water each palm for X minutes today."**

Built for the **Tatweer Hackathon (Edition 2), Track 1: Environment:
protecting Al Dhafra's water and nature.**

---

## The problem

- Liwa's farms depend on **groundwater**, which research shows is being
  **depleted and becoming more saline**.
- **Date palms account for about one third** of the groundwater allocated to
  irrigating major crops in the UAE.
- Research found that common practice is to water palms **the same amount
  all year (around 275 L/day)**, while real palm water use ranges from about
  **50 L/day in mid-winter to about 150 L/day at summer peak**.
- The science to calculate daily water needs exists (the **FAO-56
  evapotranspiration method**), but it is too technical for most farmers to
  use day to day.

Under the Ghaf turns that science into one number a farmer can act on.

## What this build does

- **Welcome screen** with a hand-drawn ghaf tree, date palms, dunes and
  groundwater (inline SVG).
- **Farm setup** with a few big, touch-friendly fields: crop (date palm),
  number of palms, current watering (minutes/day), and dripper flow (L/h per
  palm). Location defaults to Liwa. You can type coordinates or use "Use my
  location". **Advanced settings** (Kc and effective area) are collapsed by
  default.
- **Today**: the hero card shows minutes per palm, litres per palm, litres
  for the whole farm, and a comparison with the current routine.
- **Why?** gives a plain-language reason, such as "Cooler and less windy
  today, so your palms need less water."
- **7 days**: minutes and litres per palm for each forecast day.
- **Savings**: current routine vs recommended, and water saved per day,
  week and year, for one palm and for the whole farm.
- **Ask about your palms**: a clearly marked **"Coming soon"** placeholder.
  It does not work yet and calls no API.
- **How it works**: the only place that explains evapotranspiration.
- Inputs are saved in `localStorage` (wrapped in try/catch).
- **Loading, error and offline states.** The last forecast is cached, so with
  no connection the app still shows the remaining days with a "showing the
  forecast from…" notice. It retries automatically when the connection
  comes back.
- No backend, no API keys.

## The model (FAO-56, single crop coefficient)

| Symbol | Meaning | Source |
|---|---|---|
| ET0 | Reference evapotranspiration (mm/day): how much water the weather "pulls" from a reference grass surface | Open-Meteo forecast |
| Kc | Crop coefficient: how a date palm compares with the reference | FAO-56 |
| area | Effective area per palm (m²) | assumption, see below |
| flow | Water delivered to one palm (L/hour) | farmer input |

```
litres per palm per day  = ET0 × Kc × area        (1 mm over 1 m² = 1 litre)
minutes per palm per day = litres ÷ (flow ÷ 60)
```

All calculation logic is in [`src/lib/waterEngine.js`](src/lib/waterEngine.js)
(pure functions, documented, unit-tested). Crop defaults are in
[`src/lib/crops.js`](src/lib/crops.js).

### Default values and why

- **Kc = 0.9.** FAO-56 (Allen et al., 1998, *Irrigation and Drainage Paper
  56*, Table 12) lists date palms at roughly 0.90 to 0.95. We use the lower
  end.
- **Effective area = 17 m² per palm.** This is the shaded canopy of a mature
  palm (a crown about 4.7 m across: π × 2.35² ≈ 17 m²), not the full spacing
  between trees.
- **Check:** inland Abu Dhabi ET0 typically runs from about 3 mm/day in
  winter to about 10 mm/day in summer.
  - Winter: 3.2 × 0.9 × 17 ≈ **49 L/day**
  - Summer: 9.8 × 0.9 × 17 ≈ **150 L/day**

  This matches the researched range of ~50 to ~150 L/day. A unit test
  guards it.
- **Example routine:** 165 min at 100 L/h = 275 L/day per palm, the common
  flat practice. Farmers replace it with their own numbers.

### Data source

[Open-Meteo Forecast API](https://open-meteo.com/en/docs) (free, no key):
`daily=et0_fao_evapotranspiration,temperature_2m_max,wind_speed_10m_max,precipitation_sum`,
`timezone=Asia/Dubai`, `forecast_days=7`, `past_days=1`. Yesterday is used
only to explain today's change. Open-Meteo calculates ET0 with the FAO-56
Penman-Monteith equation from its weather models.

## Assumptions and limitations

This is a **guide, not a prescription**. Known limitations:

1. **Mature palms only.** Young palms and offshoots need less water, and the
   single area value doesn't scale with palm size.
2. **No salinity leaching.** Saline groundwater often needs an extra
   leaching fraction (commonly 10–20%) to stop salt building up at the
   roots. This is not added.
3. **No system losses.** We assume the drippers deliver exactly the rated
   flow, evenly. Clogged or leaking lines change this, so the farmer should
   measure the real flow.
4. **No rain credit.** Rain is rare in Liwa and drip-irrigated palms gain
   little from it. On a rainy day the app shows a "check the soil" note
   instead of reducing the amount.
5. **Soil, groundwater depth and microclimate** (shelter belts, intercrops)
   are not modelled.
6. **Forecast uncertainty.** ET0 comes from a weather model forecast, not an
   on-farm sensor.
7. **"Year" savings** assume every day is like today (today's saving × 365).
   This overstates the yearly saving in winter and understates it in summer,
   and the UI says so.
8. **Kc for date palms** varies across studies and growth stages.
   Region-specific values (e.g. from ICBA) should replace the default when
   available.

## Project structure

```
src/
  lib/
    waterEngine.js        all calculations (pure, documented)
    waterEngine.test.js   Vitest unit tests
    crops.js              crop catalogue: add crops here
    forecast.js           Open-Meteo client and parsing
    forecast.test.js
    settings.js           default farm settings and validation
    storage.js            safe localStorage wrapper
  i18n/
    en.js                 ALL UI text (translate this for Arabic)
    index.js              t(), number/date formatting, text direction
  hooks/
    useForecast.js        fetching, caching, offline handling
  components/
    Home, Setup, Today, Forecast, Savings, AskAboutPalms, HowItWorks,
    TopBar, BottomNav, NumberField, Status, Illustrations (inline SVG)
  App.jsx                 screens and tabs
  index.css               Liwa palette, mobile-first styles
```

## Run it locally

Requires Node.js 20+.

```bash
npm install
npm run dev        # open the URL it prints (http://localhost:5173)
npm test           # run the unit tests once
npm run lint
npm run build      # production build in dist/
npm run preview    # serve the production build
```

To try it on your phone, run `npm run dev -- --host` and open the "Network"
URL from a phone on the same Wi-Fi. "Use my location" needs HTTPS or
localhost, so on a phone over plain HTTP type the coordinates instead.

## Roadmap

The code is structured so each of these slots in cleanly:

- **Backend (Node.js/Express) with farmer accounts.** `waterEngine.js` has no
  browser dependencies and can run on the server as-is.
- **Daily WhatsApp/SMS messages** in Arabic and English from simple,
  reliable templates. No LLM is needed for the core advice; the engine
  provides the numbers and `explainToday()` provides the reason as keys.
- **A working "Ask about your palms" AI chat.** `AskAboutPalms` already
  accepts a `chat` adapter (`messages`, `send`, `busy`). Farmers will ask by
  text or voice, and an LLM will answer using the engine's numbers and
  published UAE date palm research.
- **Full Arabic with right-to-left layout.** All text is in
  `src/i18n/en.js`. Add `ar.js`, and the CSS already uses logical properties
  (`margin-inline`, `inset-inline-end`…).
- **"Done" replies and real savings tracking** over time.
- **A three.js 3D scene**: a ghaf tree above ground, groundwater below, and
  saved water raising the water level back towards its roots.
- **More crops** (vegetables, fodder) with published UAE crop coefficients
  from ICBA research, added through `src/lib/crops.js`.
- A seasonal yearly estimate using historical ET0 (Open-Meteo archive API),
  replacing the "today × 365" projection.
