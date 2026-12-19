# Under the Ghaf 

**Save Al Dhafra's groundwater.**

A React web app water-saving assistant for small family farms in
Al Dhafra, UAE. It gives the farmer one simple daily answer:
**"How long to water each date palm today"**, so farms stop overwatering
and pump less of Al Dhafra's groundwater.

Built for the **Tatweer Hackathon (Edition 2), Track 1: Environment:
protecting Al Dhafra's water and nature.**

### 👉 Try it: **https://under-the-ghaf.vercel.app**

Open it on your phone. Tap **Start now**, keep the example farm (or enter
your own) and tap **Save and see today**. No sign-up, nothing is collected.

- **Demo video:** https://youtube.com/shorts/Er_usNzOM7s
- **User testing:** [TESTING.md](TESTING.md)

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
- **Farm setup** with a few fields: crop (date palm), number of palms,
  current watering (minutes/day), drippers per palm, and the flow of each
  dripper (L/h, printed on the dripper; quick buttons for 2, 4 and 8). The
  app multiplies them to get the total flow per palm.
  - **Can't read the dripper? Measure it:** a short animation shows the cup
    test. The farmer catches the water from one dripper for 1 minute and
    types the millilitres. The app works out the flow (ml × 60 ÷ 1000 = L/h)
    and picks the closest common size: 2, 4 or 8 L/h.
  - Location defaults to Liwa. You can type coordinates or use "Use my
    location". **Advanced settings** (Kc and effective area) are collapsed
    by default.
- **Today**: minutes per palm, litres per palm and for the whole farm, a
  "Why?" explanation (hotter, windier, rain...) and, when the advice is less
  than the usual routine, the water saved on the whole farm today.
- **Savings**: usual routine vs recommended for the whole farm, and water
  saved per day, week and year.
- **Arabic and English:** a switch at the top right of the welcome screen
  (and on My farm). Arabic flips the whole layout right-to-left and the
  choice is remembered on the phone.
- **Works offline** with the last forecast, and shows when it was updated.
- **Next 7 days** and **Ask about your palms** (Arabic or English, text or
  voice) are marked **"Coming soon"**. They do not work yet.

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

## Tested with real people

We tested the app with 2 people outside the team, both home date palm owners
in the UAE (not farmers). Full notes and photos (shared with consent):
[TESTING.md](TESTING.md).

- A **university student** growing young palms in her family's backyard
  waters "until the soil becomes moist, once a day". The app suggested **less
  water** than she gives; she found it **easy to understand** and **would use
  it**.
- A **villa resident** with one mature palm waters about **150 L a day**, a
  bit less in winter and more in summer.

**What we learned:** people water by feel or habit, not by the weather, and
don't know their palm's daily need. Not everyone knows their dripper flow.
Our testers were not farmers, so the next step is testing with farm owners
in Al Dhafra.

## Changes since Milestone 3

- **Added "Can't read it? Measure it"** on the setup screen. Testers water
  "until the soil is wet" and did not know their dripper flow, so the app now
  shows a 1-minute cup test (with an animation) and turns the result into
  the closest dripper size: 2, 4 or 8 L/h.
- **Added Arabic.** Most farm owners and workers in Al Dhafra read Arabic
  first, so the whole app can now switch between Arabic and English.
- **README:** added the live link, demo video, user testing, what already
  exists, and who runs it / what it costs.

## What already exists, and how this is different

- **ADAFSA's Electronic Irrigation Calculator** is an official web form. It
  works out irrigation minutes from a weather station's previous-day data and
  about a dozen technical inputs (planting date, shading percent, dripper and
  line spacing, leaching fraction, system efficiency), filled in each time.
- **Smart irrigation controllers and soil-moisture sensors** adjust watering
  automatically, but cost money, need installation and upkeep, and are rare
  on small family farms.
- **Research** (FAO-56, studies on UAE date palms) already gives the science,
  but in papers and tables that farmers don't use day to day.

**Under the Ghaf is different because it:**
1. asks only **a few simple questions, once** (palms, drippers, usual
   routine), then gives **one answer in minutes** every day;
2. uses **today's weather forecast**, not yesterday's measurement, and
   updates **automatically**, with no form to fill in again;
3. **explains why** today's answer changed, and **shows the water saved**
   against the farmer's usual routine, which motivates them to follow it;
4. needs **no hardware, no sign-up and no cost**, just a phone, and works
   offline.

## Who runs it, what it costs, who benefits

- **Cost:** almost nothing to run. It is a static website with no server or
  database: weather comes free from Open-Meteo, hosting is on Vercel's free
  plan. For official or commercial use, both have paid plans (Vercel Pro and
  the Open-Meteo API subscription, each tens of dollars a month), or the app
  can be hosted on any government web server.
- **Who runs it:** today, our team. Long term it fits with **ADAFSA's farmer
  extension services** or a **farmers' cooperative** in Al Dhafra, which
  could share it with farms and add local data (Kc values, salinity).
- **Who benefits:** family farm owners and farm workers (less pumping, lower
  energy and fuel cost for pumps, less salt build-up from overwatering), and
  everyone in Al Dhafra who depends on its groundwater.
- **Next steps:** test with Al Dhafra farm owners, a 7-day
  plan, salinity (leaching) and system efficiency settings, and WhatsApp or
  SMS reminders.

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
   This overstates the yearly saving in winter and understates it in summer.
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
    settings.test.js
    storage.js            safe localStorage wrapper
  i18n/
    en.js, ar.js          ALL UI text, in English and Arabic
    index.js              t(), language switch, number/date formatting, text direction
  hooks/
    useForecast.js        fetching, caching, offline handling
  components/
    Home, Setup, Today, Savings, ComingSoon, TopBar, BottomNav, LanguageSwitch,
    NumberField, Status, Illustrations, Scenes (inline SVG)
    Forecast, AskAboutPalms, HowItWorks   kept for later, not shown yet
  App.jsx                 screens and tabs
  index.css               Liwa palette, mobile-first styles
```

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # open the URL it prints (http://localhost:5173)
npm test           # run the unit tests
```

To try it on your phone, run `npx vite --host` and open the "Network"
URL from a phone on the same Wi-Fi.

## AI tools used

- **Claude Code** (Anthropic): helped write and review the code, the
  README and the science guide.
- **ChatGPT** (OpenAI): helped research the date palm water-use studies.

All features, wording and design decisions were directed and checked by our
team.

