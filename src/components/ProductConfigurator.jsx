import { useState } from 'react'
import ponchoBlue from '../assets/poncho/bommie-blue.png'
import ponchoDark from '../assets/poncho/bommie-dark.png'
import ponchoRed from '../assets/poncho/bommie-red.png'
import { Reveal, Topo } from './Art'
import InterestModal from './InterestModal'

const BASE_PRICE = 89 // AUD, must match the Stripe Payment Links (all sizes incl. Kids)
// Embroidered initials are built but hidden for now; flip to true to bring them back
const INITIALS_ENABLED = false
const INITIALS_PRICE = 10 // placeholder: confirm real personalisation price

const colours = [
  { id: 'ocean', name: 'Ocean Blue', img: ponchoBlue, swatch: 'bg-[#1d4a5c]', tint: 'bg-[#d6e6e0]', note: 'our first love' },
  { id: 'teal', name: 'Turtle Teal', img: ponchoDark, swatch: 'bg-[#1f6b66]', tint: 'bg-[#cfe4de]', note: 'dawn patrol pick' },
  { id: 'urchin', name: 'Urchin Red', img: ponchoRed, swatch: 'bg-[#c4161c]', tint: 'bg-[#f3d5c2]', note: 'sunset session' },
]

/*
  Stripe Payment Links, one per colour + size. The URLs live in .env
  (STRIPE_PAYMENT_LINK_<COLOUR>_<SIZE>) and must also be set on the host when deploying.
  A combination without a link falls back to the register-interest pop-up,
  so the page never shows a dead Buy button.
*/
const env = import.meta.env
const BUY_LINKS = {
  'ocean-kids': env.STRIPE_PAYMENT_LINK_OCEANBLUE_KIDS,
  'ocean-sm': env.STRIPE_PAYMENT_LINK_OCEANBLUE_SM,
  'ocean-lxl': env.STRIPE_PAYMENT_LINK_OCEANBLUE_XL,
  // Turtle Teal (the Stripe link variables still use its old name, MIDNIGHT)
  'teal-kids': env.STRIPE_PAYMENT_LINK_MIDNIGHT_KIDS,
  'teal-sm': env.STRIPE_PAYMENT_LINK_MIDNIGHT_SM,
  'teal-lxl': env.STRIPE_PAYMENT_LINK_MIDNIGHT_XL,
  // Sea Urchin (the Stripe link variables still use its old name, CRIMSON)
  'urchin-kids': env.STRIPE_PAYMENT_LINK_CRIMSON_KIDS,
  'urchin-sm': env.STRIPE_PAYMENT_LINK_CRIMSON_SM,
  'urchin-lxl': env.STRIPE_PAYMENT_LINK_CRIMSON_XL,
}

// Sizes match the Stripe links. The fit guides are placeholders: confirm before launch
const sizes = [
  { id: 'kids', label: 'Kids', fit: 'For the groms' },
  { id: 'sm', label: 'S / M', fit: 'Up to 175 cm' },
  { id: 'lxl', label: 'L / XL', fit: '175 cm and up' },
]

/*
  Two versions. Water-Resistant is on sale (Stripe links above); Waterproof is taking
  expressions of interest until it launches. Copy supplied by Bommie.
*/
const versions = [
  {
    id: 'resistant',
    name: 'Bommie Water-Resistant',
    short: 'Water-Resistant',
    status: 'Available now',
    available: true,
    blurb: 'Change anywhere, stay comfortable.',
    pitch:
      'A soft, lightweight change robe that’s waterproof, packs into a bag and works as a cover for cars and cafés. Built for the everyday.',
    perks: ['Soft & lightweight', 'Waterproof', 'Packs into a bag', 'Car & café seat cover'],
  },
  {
    id: 'waterproof',
    name: 'Bommie Waterproof',
    short: 'Waterproof',
    status: 'Coming soon',
    available: false,
    blurb: 'Beach to car, and your car stays dry.',
    pitch:
      'Fully waterproof, so you can walk straight from the surf to your seat without a drop on the upholstery. It’s a change robe, a seat protector, and a bag in one. Built for the storm.',
    perks: ['Fully waterproof', 'Car seat protector', 'Change robe, seat cover & bag', 'Built for the storm'],
  },
]

function OptionLabel({ children, value }) {
  return (
    <div className="flex items-baseline justify-between mb-3">
      <p className="text-sm font-semibold text-driftwood">{children}</p>
      {value && <p className="text-sm text-driftwood-light">{value}</p>}
    </div>
  )
}

export default function ProductConfigurator() {
  const [versionId, setVersionId] = useState('resistant')
  const [colourId, setColourId] = useState(colours[0].id)
  const [sizeId, setSizeId] = useState('lxl')
  const [addInitials, setAddInitials] = useState(false)
  const [initials, setInitials] = useState('')
  const [interestOpen, setInterestOpen] = useState(false)

  const version = versions.find((v) => v.id === versionId)
  const colour = colours.find((c) => c.id === colourId)
  const size = sizes.find((s) => s.id === sizeId)
  const showInitials = addInitials && initials.length > 0
  const price = BASE_PRICE + (addInitials ? INITIALS_PRICE : 0)

  const summary = [version.short, colour.name, size.label, showInitials ? `initials “${initials}”` : null].filter(Boolean).join(' · ')
  // Only the Water-Resistant version is on sale; Waterproof always takes expressions of interest
  const buyLink = version.available ? BUY_LINKS[`${colour.id}-${size.id}`] : null
  const interestDetails = version.available ? `${summary} · $${price}` : `${summary} (expression of interest)`

  return (
    <section id="collection" className="pt-24 md:pt-28 pb-28 px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-20 items-start">
        {/* Live preview */}
        <Reveal className="lg:sticky lg:top-24">
          <div className={`relative aspect-[4/5] ${colour.tint} rounded-t-full rounded-b-[2.5rem] overflow-hidden flex items-end justify-center transition-colors duration-700`}>
            <Topo className="absolute inset-0 w-full h-full opacity-25" color="#3b2f26" variant={colours.indexOf(colour)} zoom={2} />

            <div className="relative h-[92%] aspect-[992/1586]">
              {colours.map((c) => (
                <img
                  key={c.id}
                  src={c.img}
                  alt={c.id === colourId ? `${version.name} in ${c.name}` : ''}
                  aria-hidden={c.id !== colourId}
                  className={`absolute inset-0 w-full h-full object-contain mix-blend-multiply brightness-[1.07] contrast-[1.04] [mask-image:linear-gradient(to_right,transparent,black_16%,black_84%,transparent)] transition-all duration-700 ease-out ${
                    c.id === colourId ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'
                  }`}
                />
              ))}
              {/* Embroidered initials preview, on the left chest */}
              <span
                className={`absolute left-[37%] top-[30%] -translate-x-1/2 font-display font-semibold italic text-sand-light text-lg sm:text-2xl tracking-wide [text-shadow:0_1px_0_rgba(0,0,0,0.35)] transition-all duration-500 ${
                  showInitials ? 'opacity-90 scale-100' : 'opacity-0 scale-75'
                }`}
                aria-hidden="true"
              >
                {initials}
              </span>
            </div>

            {/* <span key={colour.id} className="absolute top-[20%] left-6 font-hand text-2xl md:text-3xl text-driftwood/80 animate-[bob_5s_ease-in-out_infinite]">
              {colour.note}
            </span> */}
          </div>

          {/* Colour thumbnails */}
          <div className="mt-5 grid grid-cols-3 gap-3" aria-hidden="true">
            {colours.map((c) => (
              <button
                key={c.id}
                type="button"
                tabIndex={-1}
                onClick={() => setColourId(c.id)}
                className={`${c.tint} rounded-2xl h-24 overflow-hidden flex items-end justify-center transition-all ${
                  c.id === colourId ? 'ring-2 ring-driftwood ring-offset-2 ring-offset-sand' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <img src={c.img} alt="" className="h-[90%] object-contain mix-blend-multiply brightness-[1.07] contrast-[1.04] [mask-image:linear-gradient(to_right,transparent,black_20%,black_80%,transparent)]" />
              </button>
            ))}
          </div>
        </Reveal>

        {/* Options */}
        <Reveal delay={120}>
          <p className="font-hand text-sunset-dark text-2xl md:text-[1.7rem] mb-2">two ways to change</p>
          <h2 className="font-display text-5xl md:text-6xl text-driftwood font-medium leading-[1.05] mb-7">The Bommie</h2>

          {/* Version picker */}
          <div className="grid grid-cols-2 gap-3 max-w-lg mb-8" role="radiogroup" aria-label="Version">
            {versions.map((v) => {
              const selected = v.id === versionId
              return (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setVersionId(v.id)}
                  className={`text-left rounded-2xl border-2 p-4 transition-colors ${
                    selected ? 'border-driftwood bg-sand-light' : 'border-driftwood/15 hover:border-driftwood/40'
                  }`}
                >
                  <span
                    className={`inline-block mb-2 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.15em] ${
                      v.available ? 'bg-seaglass/30 text-seaglass-dark' : 'bg-driftwood/10 text-driftwood-light'
                    }`}
                  >
                    {v.status}
                  </span>
                  <span className="block font-display text-xl text-driftwood font-medium leading-tight">{v.short}</span>
                  <span className="block mt-1 text-sm text-driftwood-light">{v.available ? `$${BASE_PRICE}` : 'Register interest'}</span>
                </button>
              )
            })}
          </div>

          <p className="font-display text-2xl md:text-[1.7rem] text-driftwood leading-snug mb-3">{version.blurb}</p>
          <p className="text-driftwood-light leading-[1.8] mb-6 max-w-lg">{version.pitch}</p>
          <div className="flex items-baseline gap-3 mb-10">
            {version.available ? (
              <>
                <p className="font-display text-3xl font-semibold text-driftwood tabular-nums">${price}</p>
                {addInitials && <p className="text-sm text-driftwood-light">includes initials +${INITIALS_PRICE}</p>}
              </>
            ) : (
              <p className="font-display text-2xl font-medium text-driftwood-light">Coming soon</p>
            )}
          </div>

          <div className="space-y-9">
            {/* Colour */}
            <fieldset>
              <legend className="sr-only">Colour</legend>
              <OptionLabel value={colour.name}>{version.available ? 'Colour' : 'Preferred colour'}</OptionLabel>
              <div className="flex gap-4" role="radiogroup" aria-label="Colour">
                {colours.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={c.id === colourId}
                    aria-label={c.name}
                    onClick={() => setColourId(c.id)}
                    className={`w-11 h-11 rounded-full ${c.swatch} transition-all ring-offset-[3px] ring-offset-sand ${
                      c.id === colourId ? 'ring-2 ring-driftwood scale-110' : 'hover:scale-105'
                    }`}
                  />
                ))}
              </div>
            </fieldset>

            {/* Size */}
            <fieldset>
              <legend className="sr-only">Size</legend>
              <OptionLabel value={size.fit}>{version.available ? 'Size' : 'Preferred size'}</OptionLabel>
              <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-md" role="radiogroup" aria-label="Size">
                {sizes.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={s.id === sizeId}
                    onClick={() => setSizeId(s.id)}
                    className={`py-3 rounded-full border-2 text-sm font-semibold transition-colors ${
                      s.id === sizeId ? 'bg-driftwood border-driftwood text-sand' : 'border-driftwood/25 text-driftwood hover:border-driftwood'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Initials (hidden until INITIALS_ENABLED is true) */}
            {INITIALS_ENABLED && (
            <fieldset>
              <legend className="sr-only">Personalise</legend>
              <OptionLabel value={`+$${INITIALS_PRICE}`}>Embroidered initials</OptionLabel>
              <label className="flex items-center gap-3 cursor-pointer w-fit mb-4">
                <span className="relative inline-flex">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={addInitials}
                    onChange={(e) => setAddInitials(e.target.checked)}
                  />
                  <span className="w-12 h-7 rounded-full bg-driftwood/20 peer-checked:bg-seaglass-dark transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-driftwood peer-focus-visible:ring-offset-2"></span>
                  <span className="absolute top-1 left-1 w-5 h-5 rounded-full bg-sand-light shadow transition-transform peer-checked:translate-x-5"></span>
                </span>
                <span className="text-sm text-driftwood">Add initials to the chest</span>
              </label>
              <div className={`grid transition-all duration-500 ${addInitials ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                  <div className="flex items-center gap-4 pt-1">
                    <input
                      type="text"
                      inputMode="text"
                      maxLength={3}
                      value={initials}
                      onChange={(e) => setInitials(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
                      placeholder="ABC"
                      aria-label="Initials, up to 3 letters"
                      tabIndex={addInitials ? 0 : -1}
                      className="w-32 px-5 py-3 rounded-full bg-sand-light border-2 border-driftwood/20 focus:border-driftwood focus:outline-none font-display text-xl tracking-[0.3em] text-driftwood placeholder-driftwood/30 uppercase"
                    />
                    <p className="font-hand text-xl text-driftwood-light">← up to 3 letters, see it on the left</p>
                  </div>
                </div>
              </div>
            </fieldset>
            )}
          </div>

          {/* Summary + CTA */}
          <div className="mt-10 pt-8 border-t border-driftwood/15">
            <p className="text-sm text-driftwood-light mb-4">
              Your pick: <span className="text-driftwood font-semibold">{summary}</span>
            </p>
            {buyLink ? (
              <>
                <a
                  href={buyLink}
                  className="w-full flex items-center justify-between gap-3 bg-driftwood text-sand pl-8 pr-3 py-3 rounded-full text-base font-semibold hover:bg-ocean transition-colors group max-w-md"
                >
                  Buy now · ${price}
                  <span className="w-10 h-10 rounded-full bg-sand text-driftwood flex items-center justify-center group-hover:-rotate-45 transition-transform duration-300">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                  </span>
                </a>
                <p className="mt-3 flex items-center gap-2 text-sm text-driftwood-light">
                  <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 10-8 0v4M5 11h14v10H5z" /></svg>
                  Secure checkout with Stripe · Apple Pay &amp; Google Pay
                </p>
              </>
            ) : (
            <button
              type="button"
              onClick={() => setInterestOpen(true)}
              aria-haspopup="dialog"
              className="w-full flex items-center justify-between gap-3 bg-driftwood text-sand pl-8 pr-3 py-3 rounded-full text-base font-semibold hover:bg-sunset-dark transition-colors group max-w-md"
            >
              {version.available ? `Register interest · $${price}` : 'Register interest'}
              <span className="w-10 h-10 rounded-full bg-sand text-driftwood flex items-center justify-center group-hover:-rotate-45 transition-transform duration-300">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </span>
            </button>
            )}
            {!buyLink && (
              <>
                <InterestModal
                  open={interestOpen}
                  onClose={() => setInterestOpen(false)}
                  details={interestDetails}
                  productName={version.name}
                />
                <p className="font-hand text-xl text-sunset-dark mt-3">
                  {version.available ? 'early sign-ups get 10% off' : 'be first in line when it drops'}
                </p>
              </>
            )}
          </div>

          <ul className="mt-10 grid sm:grid-cols-2 gap-x-6 gap-y-3">
            {version.perks.map((perk) => (
              <li key={perk} className="flex items-center gap-3 text-sm text-driftwood">
                <svg className="w-5 h-5 shrink-0 text-seaglass-dark" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M2 10 Q5 6 8 10 T14 10 T20 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                {perk}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
