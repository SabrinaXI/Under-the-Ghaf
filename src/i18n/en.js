/**
 * All English UI text lives here. To add Arabic later, create ar.js with the
 * same keys, register it in src/i18n/index.js and set dir="rtl".
 * Use {name} placeholders for values.
 */
const en = {
  appName: 'Under the Ghaf',
  tagline: "Water smarter. Save Al Dhafra's groundwater.",

  home: {
    intro:
      'One simple answer every day: how much to water your farm, based on the weather in Al Dhafra.',
    getStarted: 'Start now',
    continue: 'Start now',
  },

  nav: {
    today: 'Today',
    week: '7 days',
    savings: 'Savings',
    ask: 'Ask',
    farm: 'My farm',
    back: 'Back',
  },

  setup: {
    title: 'Your farm',
    subtitle: 'A few details so we can work out your watering. We keep them on this phone.',
    crop: 'Crop',
    palms: 'Number of palms',
    currentMinutes: 'How long you water now',
    currentMinutesHint: 'Minutes per day, for each palm',
    drippers: 'Drippers per palm',
    drippersHint: 'Count the drippers or bubblers around one palm.',
    dripperFlow: 'Flow of each dripper',
    dripperFlowHint:
      'The flow is printed on the dripper, usually on its side or top, e.g. "8 L/h" or just "8". Common sizes are 2, 4 and 8 L/h.',
    totalFlow: 'Total for each palm: {count} × {each} L/h = {total} L/h',
    minutes: 'min',
    lph: 'L/h',
    location: 'Farm location',
    locationLiwa: 'Liwa Oasis',
    locationCustom: 'Custom location',
    useMyLocation: 'Use my location',
    locating: 'Finding you…',
    resetLiwa: 'Use Liwa',
    lat: 'Latitude',
    lon: 'Longitude',
    geoError: 'Could not get your location. You can type the coordinates instead.',
    geoUnsupported: 'This phone or browser cannot share location.',
    advanced: 'Advanced settings',
    advancedHint: 'Only change these if you know your crop coefficient and palm area.',
    kc: 'Crop coefficient (Kc)',
    kcHint: 'Date palm default 0.9 (FAO-56)',
    area: 'Effective area per palm',
    areaHint: 'm², the shaded canopy area. Default 17 m² (crown about 4.7 m wide)',
    resetAdvanced: 'Reset to defaults',
    save: 'Save and see today',
    invalid: 'Please check the highlighted fields.',
    mustBePositive: 'Enter a number above 0',
    mustBeWhole: 'Enter a whole number, 1 or more',
    badLat: 'Between -90 and 90',
    badLon: 'Between -180 and 180',
  },

  crops: {
    datePalm: 'Date palm',
  },

  units: {
    palm: 'palm',
    palms: 'palms',
  },

  today: {
    label: 'Today',
    waterEach: 'Water each palm for',
    minutes: 'minutes',
    minute: 'minute',
    today: 'today',
    litres: 'That’s about {litres} litres per palm',
    farmTotal: '{litres} litres for all {palms} palms',
    vsNow: 'You water {minutes} min now',
    lessThanNow: '{minutes} min less than now',
    moreThanNow: '{minutes} min more than now',
    sameAsNow: 'Same as your current routine',
    buddy: {
      happy: 'Saving water today!',
      calm: 'Just right today',
      thirsty: 'I’m thirsty today',
    },
  },

  why: {
    title: 'Why?',
    rain: 'Rain is expected today. Check if the soil is still wet before you water.',
    lessWater: 'Your palms need less water than yesterday.',
    moreWater: 'Your palms need more water than yesterday.',
    sameWater: 'About the same water as yesterday.',
    drivers: {
      cooler: 'cooler',
      hotter: 'hotter',
      calmer: 'less windy',
      windier: 'windier',
    },
    lessWithDrivers: '{drivers} today, so your palms need less water.',
    moreWithDrivers: '{drivers} today, so your palms need more water.',
    weather: '{temp}°C max · wind up to {wind} km/h',
    and: 'and',
  },

  soon: {
    feature: 'Feature coming soon',
    week: 'Plan ahead with watering minutes for each of the next 7 days.',
    ask: 'Ask anything about your palms in Arabic or English, by text or voice.',
  },

  week: {
    title: 'Next 7 days',
    subtitle: 'Minutes for each palm, each day',
    today: 'Today',
    tomorrow: 'Tomorrow',
    litresShort: '{litres} L',
    weekTotal: 'This week: {litres} L per palm',
  },

  savings: {
    title: 'Your water savings',
    subtitle: 'Your current routine compared with today’s recommendation',
    now: 'Now',
    recommended: 'Recommended',
    perPalm: 'Per palm',
    wholeFarm: 'Whole farm ({palms} palms)',
    day: 'Day',
    week: 'Week',
    year: 'Year',
    saved: 'saved',
    yearNote:
      'Week and year assume every day is like today. Savings are bigger in winter and smaller in summer.',
    needMore:
      'Your palms need more water than you give them now. Consider watering a little longer today.',
    percentLess: 'That’s {percent}% less water',
    litres: '{n} L',
    millionLitres: '{n} million L',
    counterLabel: 'litres stay underground today, across your farm',
    planetCaption: 'Your oasis grows greener the more water you save. Every litre stays in Al Dhafra’s groundwater.',
    planetThirsty: 'Your palms need a little more water today. Your oasis will grow once they’re happy.',
    teaser: 'Today you save {litres} on the whole farm',
    seeSavings: 'See savings',
  },

  ask: {
    title: 'Ask about your palms',
    soon: 'Coming soon',
    line: 'Soon you’ll be able to ask questions about your palms in Arabic or English, by text or voice.',
    examples: [
      'My palm leaves are turning yellow, should I water more?',
      'It rained last night, should I skip watering?',
    ],
    placeholder: 'Type your question…',
    send: 'Send',
  },

  how: {
    title: 'How it works',
    p1: 'Every day the sun, heat, wind and dry air pull water out of the soil and the leaves. Scientists call this “evapotranspiration” (ET0). It is measured in millimetres per day.',
    p2: 'We get the ET0 forecast for your farm from Open-Meteo. Then we use the FAO-56 method, which is used by farmers and researchers around the world:',
    formula1: 'Litres per palm = ET0 × Kc × area',
    formula2: 'Minutes = litres ÷ (flow per hour ÷ 60)',
    p3: 'Kc tells us how thirsty a date palm is compared with grass (0.9). Area is the shaded ground under one palm (17 m²).',
    p4: 'This is a guide, not a rule. Very salty water, young palms or sandy soil may need more. Always check your palms and soil.',
    todayEt0: 'Today’s ET0: {et0} mm',
  },

  status: {
    loading: 'Checking the weather…',
    error: 'We could not get the weather forecast.',
    offline: 'You are offline.',
    retry: 'Try again',
    stale: 'Showing the forecast from {time}. Connect to the internet to update.',
    updated: 'Updated {time}',
    noData: 'Connect to the internet once to get your first forecast.',
  },
}

export default en
