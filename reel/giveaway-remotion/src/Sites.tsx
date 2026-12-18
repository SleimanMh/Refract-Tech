// The websites the laptop flips through: three made-up businesses, then "yours". Drawn at 1440 × 900 and
// scaled into the screen.
import React from 'react';
import { ITALIC, SANS, SERIF } from './fonts';

const Bar: React.FC<{ url: string; dark?: boolean }> = ({ url, dark }) => (
  <div style={{ height: 64, display: 'flex', alignItems: 'center', gap: 14, padding: '0 26px', background: dark ? '#1b1b1d' : '#eceae6' }}>
    {['#ff5f57', '#febc2e', '#28c840'].map((c) => <i key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c, display: 'block' }} />)}
    <div style={{ marginLeft: 30, flex: 1, height: 38, borderRadius: 19, background: dark ? '#2a2a2d' : '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 22, color: dark ? '#c9c9c9' : '#6a675f' }}>🔒 {url}</div>
  </div>
);

const Nav: React.FC<{ logo: React.ReactNode; color: string; links: string[]; cta: string; ctaBg: string; ctaFg: string }> = ({ logo, color, links, cta, ctaBg, ctaFg }) => (
  <div style={{ display: 'flex', alignItems: 'center', padding: '34px 70px', color }}>
    <div style={{ flex: 1 }}>{logo}</div>
    <div style={{ display: 'flex', gap: 44, fontFamily: SANS, fontWeight: 600, fontSize: 22, opacity: 0.8 }}>{links.map((l) => <span key={l}>{l}</span>)}</div>
    <div style={{ marginLeft: 50, padding: '14px 30px', borderRadius: 40, background: ctaBg, color: ctaFg, fontFamily: SANS, fontWeight: 700, fontSize: 22 }}>{cta}</div>
  </div>
);

export const Bakery = () => (
  <div style={{ width: 1440, height: 900, background: '#f4ebdd', overflow: 'hidden' }}>
    <Bar url="maisoncrumb.com" />
    <Nav logo={<span style={{ fontFamily: SERIF, fontSize: 40, fontWeight: 700 }}>Maison Crumb</span>} color="#3b2618" links={['Menu', 'Our story', 'Visit']} cta="Order online" ctaBg="#7a4a2a" ctaFg="#fff" />
    <div style={{ display: 'flex', padding: '40px 70px', gap: 60 }}>
      <div style={{ flex: 1.1, paddingTop: 40 }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: '0.3em', color: '#a0714b' }}>ARTISAN BAKERY · SINCE 1998</div>
        <div style={{ fontFamily: SERIF, fontSize: 104, lineHeight: 1.02, color: '#3b2618', marginTop: 26 }}>Baked fresh,<br /><i style={{ fontFamily: ITALIC, fontWeight: 500 }}>every morning.</i></div>
        <div style={{ display: 'flex', gap: 20, marginTop: 50 }}>
          <div style={{ padding: '22px 40px', borderRadius: 50, background: '#3b2618', color: '#f4ebdd', fontFamily: SANS, fontWeight: 700, fontSize: 24 }}>See today’s bakes</div>
          <div style={{ padding: '22px 40px', borderRadius: 50, border: '3px solid #3b2618', color: '#3b2618', fontFamily: SANS, fontWeight: 700, fontSize: 24 }}>Book a table</div>
        </div>
      </div>
      <div style={{ flex: 1, height: 600, borderRadius: 40, position: 'relative', overflow: 'hidden', background: 'radial-gradient(circle at 30% 30%, #f3c98b, #c98a46 55%, #8e5728)' }}>
        <div style={{ position: 'absolute', left: 70, top: 90, width: 300, height: 190, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #ffe2ae, #d89a55 60%, #9c5f2c)', boxShadow: '0 30px 40px rgba(80,40,10,.35)', rotate: '-12deg' }} />
        <div style={{ position: 'absolute', right: 50, bottom: 70, width: 260, height: 260, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #fbe0b4, #e0a868 55%, #a9692f)', boxShadow: '0 30px 40px rgba(80,40,10,.35)' }} />
        <div style={{ position: 'absolute', left: 40, bottom: 40, padding: '16px 26px', borderRadius: 30, background: '#fff8ee', fontFamily: SANS, fontWeight: 700, fontSize: 22, color: '#7a4a2a' }}>★ 4.9 · 2,300 reviews</div>
      </div>
    </div>
  </div>
);

export const Studio = () => (
  <div style={{ width: 1440, height: 900, background: '#1f2a24', overflow: 'hidden', color: '#ece6d6' }}>
    <Bar url="ateliernord.com" dark />
    <Nav logo={<span style={{ fontFamily: SANS, fontSize: 30, fontWeight: 800, letterSpacing: '0.4em' }}>ATELIER NORD</span>} color="#ece6d6" links={['Projects', 'Studio', 'Journal']} cta="Start a project" ctaBg="#ece6d6" ctaFg="#1f2a24" />
    <div style={{ textAlign: 'center', marginTop: 40 }}>
      <div style={{ fontFamily: ITALIC, fontStyle: 'italic', fontSize: 120, lineHeight: 1 }}>Spaces that feel</div>
      <div style={{ fontFamily: SERIF, fontSize: 120, lineHeight: 1.05 }}>like home.</div>
    </div>
    <div style={{ display: 'flex', gap: 30, padding: '60px 70px 0' }}>
      {['linear-gradient(160deg,#d7cbb2,#8e8268)', 'linear-gradient(160deg,#6f7b5c,#3a4632)', 'linear-gradient(160deg,#c9b9a0,#a1886a)'].map((g, i) => (
        <div key={i} style={{ flex: 1, height: 300, borderRadius: 26, background: g, position: 'relative' }}>
          <div style={{ position: 'absolute', left: 26, bottom: 22, fontFamily: SANS, fontWeight: 700, fontSize: 22, color: '#1f2a24', background: 'rgba(236,230,214,.9)', padding: '8px 18px', borderRadius: 20 }}>{['Living room', 'Kitchen', 'Bedroom'][i]}</div>
        </div>
      ))}
    </div>
  </div>
);

export const Gym = () => (
  <div style={{ width: 1440, height: 900, background: '#0d0d0e', overflow: 'hidden', color: '#f2f2f2' }}>
    <Bar url="ironandoak.fit" dark />
    <Nav logo={<span style={{ fontFamily: SANS, fontSize: 34, fontWeight: 800 }}>IRON<span style={{ color: '#c8f25a' }}>&</span>OAK</span>} color="#f2f2f2" links={['Classes', 'Coaches', 'Pricing']} cta="Join now" ctaBg="#c8f25a" ctaFg="#0d0d0e" />
    <div style={{ padding: '30px 70px' }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 150, lineHeight: 0.92, letterSpacing: '-0.04em' }}>TRAIN LIKE<br />YOU <span style={{ color: '#c8f25a' }}>MEAN IT.</span></div>
      <div style={{ display: 'flex', gap: 70, marginTop: 60 }}>
        {[['24/7', 'open'], ['40+', 'classes a week'], ['1:1', 'coaching']].map(([a, b]) => (
          <div key={a}><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, color: '#c8f25a' }}>{a}</div><div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, opacity: 0.7 }}>{b}</div></div>
        ))}
      </div>
    </div>
  </div>
);

export const Yours: React.FC<{ shine: number }> = ({ shine }) => (
  <div style={{ width: 1440, height: 900, background: '#faf8f3', overflow: 'hidden', color: '#1d1c1a', position: 'relative' }}>
    <Bar url="your-business.com" />
    <Nav logo={<span style={{ fontFamily: SERIF, fontSize: 40, fontWeight: 700 }}>Your Business</span>} color="#1d1c1a" links={['About', 'Services', 'Contact']} cta="Get in touch" ctaBg="#1d1c1a" ctaFg="#faf8f3" />
    <div style={{ textAlign: 'center', marginTop: 70 }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: '0.4em', color: '#a07a3c' }}>THIS COULD BE YOU</div>
      <div style={{ fontFamily: SERIF, fontSize: 132, lineHeight: 1.02, marginTop: 30 }}>Your business,</div>
      <div style={{ fontFamily: ITALIC, fontStyle: 'italic', fontSize: 140, lineHeight: 1, color: '#a07a3c' }}>online.</div>
    </div>
    <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${shine * 140 - 40}%, rgba(255,255,255,.75) ${shine * 140 - 25}%, transparent ${shine * 140 - 10}%)` }} />
  </div>
);
