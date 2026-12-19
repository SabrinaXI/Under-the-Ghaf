import { useState } from 'react'
import { formatNumber, t } from '../i18n/index.js'
import { CROPS, getCrop } from '../lib/crops.js'
import { LIWA } from '../lib/forecast.js'
import { DRIPPER_SIZES, dripperSizeFromCupTest } from '../lib/waterEngine.js'
import NumberField from './NumberField.jsx'
import { PinIcon } from './Illustrations.jsx'

/** Say why location failed: 1 blocked, 2 not found, 3 too slow. */
function geoMessage(err) {
  if (err?.code === 1) return t('setup.geoDenied')
  if (err?.code === 2) return t('setup.geoUnavailable')
  if (err?.code === 3) return t('setup.geoTimeout')
  return t('setup.geoError')
}

/** Strings in the form, numbers in settings. */
function toForm(s) {
  return {
    cropId: s.cropId,
    palms: String(s.palms),
    currentMinutes: String(s.currentMinutes),
    drippersPerPalm: String(s.drippersPerPalm),
    dripperLph: String(s.dripperLph),
    kc: String(s.kc),
    areaM2: String(s.areaM2),
    lat: String(s.location.lat),
    lon: String(s.location.lon),
    isLiwa: Boolean(s.location.isLiwa),
  }
}

function validate(f) {
  const errors = {}
  const pos = (k) => {
    const n = Number(f[k])
    if (f[k].trim() === '' || !Number.isFinite(n) || n <= 0) errors[k] = t('setup.mustBePositive')
  }
  const palms = Number(f.palms)
  if (!Number.isInteger(palms) || palms < 1) errors.palms = t('setup.mustBeWhole')
  pos('currentMinutes')
  const drippers = Number(f.drippersPerPalm)
  if (!Number.isInteger(drippers) || drippers < 1) errors.drippersPerPalm = t('setup.mustBeWhole')
  pos('dripperLph')
  pos('kc')
  pos('areaM2')
  const lat = Number(f.lat)
  const lon = Number(f.lon)
  if (f.lat.trim() === '' || !Number.isFinite(lat) || Math.abs(lat) > 90) errors.lat = t('setup.badLat')
  if (f.lon.trim() === '' || !Number.isFinite(lon) || Math.abs(lon) > 180) errors.lon = t('setup.badLon')
  return errors
}

export default function Setup({ settings, onSave }) {
  const [form, setForm] = useState(() => toForm(settings))
  const [errors, setErrors] = useState({})
  const [geo, setGeo] = useState({ status: 'idle', message: '' })
  const [showAdvanced, setShowAdvanced] = useState(false)

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))

  const useMyLocation = () => {
    if (!('geolocation' in navigator)) {
      setGeo({ status: 'error', message: t('setup.geoUnsupported') })
      return
    }
    setGeo({ status: 'busy', message: '' })
    const found = (pos) => {
      setForm((f) => ({
        ...f,
        lat: pos.coords.latitude.toFixed(3),
        lon: pos.coords.longitude.toFixed(3),
        isLiwa: false,
      }))
      setGeo({ status: 'idle', message: '' })
    }
    const failed = (err) => setGeo({ status: 'error', message: geoMessage(err) })
    // A quick rough fix first. iPhones sometimes can't give one, so if that
    // fails for any reason other than "blocked", try again with GPS.
    navigator.geolocation.getCurrentPosition(
      found,
      (err) => {
        if (err?.code === 1) return failed(err)
        navigator.geolocation.getCurrentPosition(found, failed, {
          enableHighAccuracy: true,
          timeout: 20000,
          maximumAge: 0,
        })
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    )
  }

  const useLiwa = () => {
    setForm((f) => ({ ...f, lat: String(LIWA.lat), lon: String(LIWA.lon), isLiwa: true }))
    setGeo({ status: 'idle', message: '' })
  }

  const resetAdvanced = () => {
    const crop = getCrop(form.cropId)
    setForm((f) => ({ ...f, kc: String(crop.kc), areaM2: String(crop.areaM2) }))
  }

  const submit = (e) => {
    e.preventDefault()
    const errs = validate(form)
    setErrors(errs)
    if (Object.keys(errs).length > 0) {
      if (errs.kc || errs.areaM2) setShowAdvanced(true)
      return
    }
    const lat = Number(form.lat)
    const lon = Number(form.lon)
    onSave({
      cropId: form.cropId,
      palms: Number(form.palms),
      currentMinutes: Number(form.currentMinutes),
      drippersPerPalm: Number(form.drippersPerPalm),
      dripperLph: Number(form.dripperLph),
      kc: Number(form.kc),
      areaM2: Number(form.areaM2),
      location: { lat, lon, isLiwa: form.isLiwa && lat === LIWA.lat && lon === LIWA.lon },
    })
  }

  const hasErrors = Object.keys(errors).length > 0

  return (
    <form className="screen setup" onSubmit={submit} noValidate>
      <div className="content">
        <p className="lead">{t('setup.subtitle')}</p>

        <section className="card">
          <fieldset className="field">
            <legend className="field-label">{t('setup.crop')}</legend>
            <div className="choice-row">
              {Object.values(CROPS).map((crop) => (
                <label key={crop.id} className={`choice${form.cropId === crop.id ? ' selected' : ''}`}>
                  <input
                    type="radio"
                    name="crop"
                    value={crop.id}
                    checked={form.cropId === crop.id}
                    onChange={() => {
                      set('cropId')(crop.id)
                    }}
                  />
                  🌴 {t(`crops.${crop.id}`)}
                </label>
              ))}
            </div>
          </fieldset>

          <NumberField
            label={t('setup.palms')}
            value={form.palms}
            onChange={set('palms')}
            step={1}
            min={1}
            error={errors.palms}
          />
          <NumberField
            label={t('setup.currentMinutes')}
            hint={t('setup.currentMinutesHint')}
            value={form.currentMinutes}
            onChange={set('currentMinutes')}
            unit={t('setup.minutes')}
            step={5}
            error={errors.currentMinutes}
          />
          <NumberField
            label={t('setup.drippers')}
            hint={t('setup.drippersHint')}
            value={form.drippersPerPalm}
            onChange={set('drippersPerPalm')}
            step={1}
            min={1}
            error={errors.drippersPerPalm}
          />
          <NumberField
            label={t('setup.dripperFlow')}
            hint={t('setup.dripperFlowHint')}
            value={form.dripperLph}
            onChange={set('dripperLph')}
            unit={t('setup.lph')}
            step={1}
            decimal
            error={errors.dripperLph}
          />
          <div className="choice-row quick-flow" role="group" aria-label={t('setup.dripperFlow')}>
            {DRIPPER_SIZES.map((lph) => (
              <button
                key={lph}
                type="button"
                className={`chip-btn${Number(form.dripperLph) === lph ? ' selected' : ''}`}
                aria-pressed={Number(form.dripperLph) === lph}
                onClick={() => set('dripperLph')(String(lph))}
              >
                {formatNumber(lph)} {t('setup.lph')}
              </button>
            ))}
          </div>
          <MeasureFlow onUse={(lph) => set('dripperLph')(String(lph))} />
        </section>

        <section className="card">
          <div className="field">
            <span className="field-label">{t('setup.location')}</span>
            <p className="location-now">
              <PinIcon className="icon icon-sm" />
              {form.isLiwa ? t('setup.locationLiwa') : t('setup.locationCustom')}
              <span className="muted">
                {' '}
                · <bdi dir="ltr">{form.lat}, {form.lon}</bdi>
              </span>
            </p>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={useMyLocation}
                disabled={geo.status === 'busy'}
              >
                {geo.status === 'busy' ? t('setup.locating') : t('setup.useMyLocation')}
              </button>
              {!form.isLiwa && (
                <button type="button" className="btn btn-ghost" onClick={useLiwa}>
                  {t('setup.resetLiwa')}
                </button>
              )}
            </div>
            {geo.message && (
              <p className="field-error" role="alert">
                {geo.message}
              </p>
            )}
          </div>
          <div className="two-col">
            <NumberField
              label={t('setup.lat')}
              value={form.lat}
              onChange={(v) => setForm((f) => ({ ...f, lat: v, isLiwa: false }))}
              decimal
              stepper={false}
              error={errors.lat}
            />
            <NumberField
              label={t('setup.lon')}
              value={form.lon}
              onChange={(v) => setForm((f) => ({ ...f, lon: v, isLiwa: false }))}
              decimal
              stepper={false}
              error={errors.lon}
            />
          </div>
        </section>

        <details
          className="card advanced"
          open={showAdvanced}
          onToggle={(e) => setShowAdvanced(e.currentTarget.open)}
        >
          <summary>{t('setup.advanced')}</summary>
          <p className="field-hint">{t('setup.advancedHint')}</p>
          <NumberField
            label={t('setup.kc')}
            hint={t('setup.kcHint')}
            value={form.kc}
            onChange={set('kc')}
            step={0.05}
            decimal
            error={errors.kc}
          />
          <NumberField
            label={t('setup.area')}
            hint={t('setup.areaHint')}
            value={form.areaM2}
            onChange={set('areaM2')}
            unit={t('setup.areaUnit')}
            step={1}
            decimal
            error={errors.areaM2}
          />
          <button type="button" className="btn btn-ghost" onClick={resetAdvanced}>
            {t('setup.resetAdvanced')}
          </button>
        </details>
      </div>

      <div className="bottom-bar">
        {hasErrors && (
          <p className="field-error center" role="alert">
            {t('setup.invalid')}
          </p>
        )}
        <button type="submit" className="btn btn-primary btn-block">
          {t('setup.save')}
        </button>
      </div>
    </form>
  )
}

/**
 * Cup test for farmers who can't read the dripper: water caught from one
 * dripper in 1 minute, rounded to the closest common size (2, 4 or 8 L/h).
 */
function MeasureFlow({ onUse }) {
  const [ml, setMl] = useState('')
  const lph = ml.trim() === '' ? null : dripperSizeFromCupTest(Number(ml))
  return (
    <details className="measure">
      <summary>{t('setup.measure.title')}</summary>
      <CupTestAnimation />
      <p className="field-hint">{t('setup.measure.steps')}</p>
      <NumberField
        label={t('setup.measure.ml')}
        value={ml}
        onChange={setMl}
        unit={t('setup.measure.mlUnit')}
        step={10}
        stepper={false}
        decimal
      />
      {lph !== null && (
        <div className="measure-result">
          <span>{t('setup.measure.result', { lph: formatNumber(lph) })}</span>
          <button type="button" className="btn btn-secondary" onClick={() => onUse(lph)}>
            {t('setup.measure.use', { lph: formatNumber(lph) })}
          </button>
        </div>
      )}
    </details>
  )
}

/** A dripper filling a cup while a 1-minute timer goes round. */
function CupTestAnimation() {
  return (
    <svg className="cup-test" viewBox="0 0 220 130" aria-hidden="true">
      {/* drip line and dripper */}
      <rect x="10" y="14" width="150" height="10" rx="5" fill="#2b2a3f" />
      <rect x="78" y="22" width="14" height="10" rx="3" fill="#7c3f3f" />
      {/* falling drops */}
      <g fill="#7dd3fc">
        <path className="cup-drop" d="M85 36 q-4 6 0 9 q4 -3 0 -9z" />
        <path className="cup-drop d2" d="M85 36 q-4 6 0 9 q4 -3 0 -9z" />
        <path className="cup-drop d3" d="M85 36 q-4 6 0 9 q4 -3 0 -9z" />
      </g>
      {/* cup with rising water */}
      <defs>
        <clipPath id="cup-inside">
          <path d="M62 72 L108 72 L103 118 L67 118 Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#cup-inside)">
        <rect className="cup-water" x="60" y="72" width="50" height="46" fill="#38bdf8" opacity="0.8" />
      </g>
      <path d="M60 70 L110 70 L104 120 L66 120 Z" fill="none" stroke="#f7f2ea" strokeWidth="3" strokeLinejoin="round" />
      <path d="M71 80 L71 110" stroke="#f7f2ea" strokeWidth="1.5" opacity="0.4" />
      {/* 1-minute timer */}
      <circle cx="175" cy="88" r="24" fill="#16162b" stroke="rgba(134, 239, 172, 0.2)" strokeWidth="3" />
      <circle className="cup-timer-ring" cx="175" cy="88" r="24" fill="none" stroke="#4ade80" strokeWidth="3" pathLength="100" strokeDasharray="100" transform="rotate(-90 175 88)" />
      <line className="cup-timer-hand" x1="175" y1="88" x2="175" y2="70" stroke="#f7f2ea" strokeWidth="3" strokeLinecap="round" />
      <circle cx="175" cy="88" r="3" fill="#f7f2ea" />
      <text x="175" y="126" textAnchor="middle" fill="#f7f2ea" fontSize="12" fontWeight="800">
        {t('setup.measure.timer')}
      </text>
    </svg>
  )
}
