# User testing (Milestone 3)

- **Live app:** https://under-the-ghaf.vercel.app
- **Recording of the app in use:** https://youtube.com/shorts/Er_usNzOM7s
- **Date:** 15 December 2026

Under the Ghaf was tested by 2 real people outside the team. Both water date
palms at home on drip irrigation. **Neither is a farmer**, so this round tests
whether non-experts understand the app and how people water palms today. Testing
with Al Dhafra farm owners is the next step.

Testers are described by role only. Both agreed to share their answers and photos.

## Tester 1: university student, growing young date palms at home

- **Who:** a student who lives with her family in a villa and is growing young
  (half-grown) date palms in the backyard, on drip rings.
- **How she tested:** used the live app on her phone.
- **How she waters now:** "in the afternoon until the soil becomes moist, only
  once a day". She waters until the ground is very wet, with no measured amount.
- **Feedback:**
  - Recommended amount compared with her routine: "The app suggested less."
  - Easy to understand? "Yes."
  - Would she use it? "Yes, I would."

<img src="docs/testing/tester1-young-palms.jpeg" alt="Young date palms on drip rings in a villa backyard" width="300">

## Tester 2: villa resident with a fully grown date palm

- **Who:** a resident with one mature date palm in his villa backyard, on a drip ring.
- **How he tested:** used the live app.
- **How he waters now:** about 150 L a day, a bit less in winter and a bit more
  in summer.

<img src="docs/testing/tester2-mature-palm.jpeg" alt="A mature date palm with a drip ring in a villa backyard" width="300">

## What we learned

1. **Our testers were not farmers.** Both are home palm owners. This shows the
   app is understandable for non-experts, but it does not yet show how farmers
   react. Next we will test with farm owners in Al Dhafra.
2. **People water by feel or habit, not by the weather.** One waters until the
   soil is very wet; the other uses a fixed estimate of about 150 L a day,
   changed roughly by season. Neither knew how much water the palm needs that day.
3. **The app recommended less water than the tester's usual routine.** This is
   the over-watering gap the app is built to close, especially in winter.
4. **A single daily number works for non-experts.** The tester found it easy to
   understand and said she would use it.
5. **Not everyone knows their dripper flow.** People who water "until the soil
   is wet" may not know their minutes or litres, so we added a simple
   measuring guide (see below).

## What we changed

- **Added "Can't read it? Measure it"** to the setup screen (after Milestone 3).
  Our testers water "until the soil is wet" and did not know their dripper
  flow, so the app now shows a 1-minute cup test, with a short animation:
  catch the water from one dripper, type the millilitres, and the app picks
  the closest dripper size (2, 4 or 8 L/h).
