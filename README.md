# Under the Ghaf 

**Save Al Dhafra's groundwater.**

A React web app water-saving assistant for small family farms in
Al Dhafra, UAE. It gives the farmer one simple daily answer:
**"How much to water each crop today to prevent overwatering and depleting UAE's groundwater."**

Built for the **Tatweer Hackathon (Edition 2), Track 1: Environment:
protecting Al Dhafra's water and nature.**

---

## Screenshots

<p align="center">
  <img src="docs/home.jpeg" alt="Home screen" width="260" />
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <img src="docs/today.jpeg" alt="Today screen" width="260" />
</p>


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

Under the Ghaf turns that science into one number a farmer can act on. The only crop it supports so far is mature date palms.

## What this build does

- **Welcome screen** 
- **Farm setup** with a few fields: crop (date palm),
  number of palms, current watering (minutes/day), drippers per palm, and the
  flow of each dripper (L/h, printed on the dripper; quick buttons for 2, 4
  and 8). The app multiplies them to get the total flow per palm. Location defaults to Liwa. You can type coordinates or use "Use my
  location". **Advanced settings** (Kc and effective area) are collapsed by
  default.
- **Today**: shows minutes per palm, litres per palm, litres
  for the whole farm, and a comparison with the current routine.
- **Savings**: current routine vs recommended, and water saved per day,
  week and year, for one palm and for the whole farm.
- **Ask about your palms**: a **"Coming soon"** feature!
  It does not work yet.

## The model (FAO-56, single crop coefficient)

| Symbol | Meaning | Source |
|---|---|---|
| ET0 | Reference evapotranspiration (mm/day): how much water the weather "pulls" from a reference grass surface | Open-Meteo forecast |
| Kc | Crop coefficient: how a date palm compares with the reference | FAO-56 |
| area | Effective area per palm (m²) | assumption, see below |
| flow | Water delivered to one palm (L/hour) = drippers per palm × flow of each | farmer input |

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
- **Example routine:** 8 drippers × 8 L/h = 64 L/h, run for 170 min =
  about 181 L/day per palm. Research found the common practice is about
  275 L/day per palm all year, so a real farm may save even more than the
  example shows. Farmers replace it with their own numbers.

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

Requires Node.js

```bash
npm install
npm run dev        # open the URL it prints (http://localhost:5173)

```

To try it on your phone, run `npx vite --host` and open the "Network"
URL from a phone on the same Wi-Fi. 

