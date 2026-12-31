import { useMemo, useState } from 'react'
import { ChevronRight, ChevronLeft, User, MapPin, Star, Shield, Copy, Play, Shuffle, Flag, Zap, Check } from 'lucide-react'
import Scene3D from '../components/Scene3D.jsx'
import { Crest, PlayerAvatar, Panel, Btn, Bar, fa, valFmt } from '../components/ui.jsx'
import { LEAGUES, LEAGUE_INDEX, TEAM_INDEX, getLeagueTeams } from '../data/football.js'
import { NATIONS, getNation } from '../data/nations.js'
import { POS_FA, ATTR_FA } from '../data/tactics.js'
import { getCityProfile } from '../data/cities.js'
import { createUserPlayer } from '../engine/core.js'

const POSITIONS = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST']
const SKINS = ['#f6d5b8', '#eab68f', '#c98b62', '#8d5a3b', '#5f3b28']
const HAIRS = ['#1b1b1f', '#3b2a1e', '#6b4a2b', '#c9a35b', '#e9e4dc', '#20242e']
const BOOTS = ['#c7ff3e', '#ff5d8f', '#45d6ff', '#ffd166', '#ffffff', '#ff4d6d']
const START_TYPES = [
  { id: 'academy', name: 'آکادمی باشگاه', desc: 'جوان و خام؛ قرارداد ۳ ساله، دستمزد کمتر، فرصت رشد بالا. سخت‌ترین مسیر.' },
  { id: 'starter', name: 'استعداد آماده', desc: 'بازیکن جوان باکیفیت که برای ترکیب اصلی می‌جنگد. مسیر متعادل.' },
  { id: 'star', name: 'ستاره نوظهور', desc: 'توانایی بالاتر، دستمزد و ارزش بیشتر از همان ابتدا. مسیر سریع.' },
]

export default function CreateScreen({ onBack, onCreate }) {
  const [setup, setSetup] = useState({
    name: 'آرشا راد', nationality: 'IR', position: 'ST', age: 18, potential: 88, foot: 'R',
    skin: 2, hair: 0, boot: '#c7ff3e', number: 10, height: 178, startType: 'starter',
  })
  const [leagueId, setLeagueId] = useState('iran')
  const [clubId, setClubId] = useState('iran-persepolis')
  const set = (k, v) => setSetup(s => ({ ...s, [k]: v }))
  const teams = useMemo(() => [...getLeagueTeams(leagueId)].sort((a, b) => (b.rating || 0) - (a.rating || 0)), [leagueId])
  const club = TEAM_INDEX[clubId] || teams[0]
  const league = LEAGUE_INDEX[leagueId]
  const nation = getNation(setup.nationality)
  const preview = useMemo(() => {
    try { return createUserPlayer(setup, club || { id: 'x', nameFa: 'تیم', colors: ['#22c55e', '#fff'] }) } catch { return null }
  }, [setup, club])
  const profile = useMemo(() => {
    const lg = LEAGUE_INDEX[club?.leagueId]
    const style = lg?.confed === 'UEFA' ? 'europe' : club?.leagueId === 'saudi' ? 'desert' : club?.leagueId === 'mls' ? 'america' : 'iran'
    return getCityProfile(club?.city, { style }, lg?.country)
  }, [club])
  const chooseLeague = id => { setLeagueId(id); const first = getLeagueTeams(id)[0]; if (first) setClubId(first.id) }
  const randomize = () => {
    const names = ['آرشا راد', 'کیان مهر', 'سامان آریا', 'دانیال پارس', 'نوید ستاره', 'آرمان پیکسل', 'یاسین فلک', 'هومن راد', 'بردیا نوا', 'کیانوش آذر']
    const pos = POSITIONS[Math.floor(Math.random() * POSITIONS.length)]
    setSetup(s => ({ ...s, name: names[Math.floor(Math.random() * names.length)], position: pos, age: 16 + Math.floor(Math.random() * 6), potential: 78 + Math.floor(Math.random() * 18), number: 1 + Math.floor(Math.random() * 30), skin: Math.floor(Math.random() * SKINS.length), hair: Math.floor(Math.random() * HAIRS.length), boot: BOOTS[Math.floor(Math.random() * BOOTS.length)] }))
  }
  const submit = () => {
    const name = (setup.name || '').trim() || 'ستاره پیکسلی'
    onCreate({ ...setup, name }, club.id)
  }

  return (
    <div className="app-bg" style={{ minHeight: '100vh' }}>
      <div className="create-wrap">
        <div className="row-between wrap">
          <Btn variant="ghost" size="sm" onClick={onBack}><ChevronRight size={15} /> بازگشت به منو</Btn>
          <div className="row gap6">
            <span className="chip chip-lime"><User size={11} /> ساخت بازیکن جدید</span>
            <span className="chip">فصل ۲۰۲۵/۲۶</span>
          </div>
        </div>
        <h1 style={{ fontSize: 'clamp(22px, 4vw, 32px)' }}>حرفه‌ات را از کجا شروع می‌کنی؟</h1>
        <div className="create-grid">
          <div className="create-preview">
            <div className="player-hero-card">
              <span className="card-glow" />
              <div className="php-top">
                <div className="row gap6">
                  <Crest id={club?.id} size={30} />
                  <div><b className="small">{club?.nameFa}</b><small className="muted tiny" style={{ display: 'block' }}>{league?.name}</small></div>
                </div>
                <span className="chip chip-gold"><Star size={11} /> {START_TYPES.find(s => s.id === setup.startType)?.name}</span>
              </div>
              <div className="php-main">
                <div className="php-ovr">{fa(preview?.ovr || '—')}</div>
                <div className="grow">
                  <div className="php-name">{setup.name || 'بی‌نام'}</div>
                  <div className="row wrap gap4 mt6">
                    <span className={`pos-tag pos-${setup.position}`}>{setup.position}</span>
                    <span className="chip tiny">{POS_FA[setup.position]}</span>
                    <span className="chip tiny">{fa(setup.age)} ساله</span>
                    <span className="chip tiny">{nation.name}</span>
                  </div>
                  <div className="row wrap gap4 mt6">
                    <span className="chip chip-lime tiny">پتانسیل {fa(setup.potential)}</span>
                    <span className="chip tiny">{setup.foot === 'L' ? 'چپ‌پا' : 'راست‌پا'}</span>
                    <span className="chip tiny">#{fa(setup.number)}</span>
                  </div>
                </div>
              </div>
              <div className="php-attrs">
                {Object.entries(ATTR_FA).map(([k, label]) => (
                  <div key={k} className="bar-wrap">
                    <div className="bar-head"><span>{label}</span><b>{fa(preview?.attributes?.[k] ?? 0)}</b></div>
                    <div className="bar"><i style={{ width: `${preview?.attributes?.[k] ?? 0}%`, background: 'var(--lime)' }} /></div>
                  </div>
                ))}
              </div>
            </div>
            <Panel title="باشگاه انتخابی" icon={<Shield size={15} />}>
              <div className="house-scene" style={{ height: 130 }}>
                <Scene3D variant="city" profile={profile} />
              </div>
              <div className="row wrap gap6 mt10">
                <Crest id={club?.id} size={34} />
                <div className="grow">
                  <b style={{ fontSize: 14 }}>{club?.nameFa}</b>
                  <div className="muted tiny">{club?.name} • {profile.fa} • {club?.stadium}</div>
                </div>
                <span className="chip chip-lime">قدرت {fa(club?.rating || '—')}</span>
              </div>
              <p className="muted small mt10">{START_TYPES.find(s => s.id === setup.startType)?.desc}</p>
            </Panel>
          </div>

          <div className="home-col">
            <Panel title="هویت بازیکن" icon={<User size={16} />} action={<Btn size="xs" variant="ghost" onClick={randomize}><Shuffle size={12} /> تصادفی</Btn>}>
              <div className="form-grid">
                <div className="field span2">
                  <label>نام و نام خانوادگی</label>
                  <input className="input" maxLength={28} value={setup.name} onChange={e => set('name', e.target.value)} placeholder="مثلاً آرشا راد" />
                </div>
                <div className="field">
                  <label>ملیت</label>
                  <select className="input" value={setup.nationality} onChange={e => set('nationality', e.target.value)}>
                    {NATIONS.map(n => <option key={n.code} value={n.code}>{n.name} ({n.confed})</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>پست تخصصی</label>
                  <select className="input" value={setup.position} onChange={e => set('position', e.target.value)}>
                    {POSITIONS.map(p => <option key={p} value={p}>{p} — {POS_FA[p]}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>سن: {fa(setup.age)} سال</label>
                  <input type="range" min="15" max="28" value={setup.age} onChange={e => set('age', Number(e.target.value))} />
                </div>
                <div className="field">
                  <label>پتانسیل: {fa(setup.potential)}</label>
                  <input type="range" min="68" max="99" value={setup.potential} onChange={e => set('potential', Number(e.target.value))} />
                </div>
                <div className="field">
                  <label>پای تخصصی</label>
                  <div className="seg">
                    <button className={setup.foot === 'R' ? 'active' : ''} onClick={() => set('foot', 'R')}>راست‌پا</button>
                    <button className={setup.foot === 'L' ? 'active' : ''} onClick={() => set('foot', 'L')}>چپ‌پا</button>
                  </div>
                </div>
                <div className="field">
                  <label>شماره پیراهن و قد</label>
                  <div className="row gap6">
                    <input className="input" type="number" min="1" max="99" value={setup.number} onChange={e => set('number', Math.max(1, Math.min(99, Number(e.target.value) || 1)))} style={{ width: 80 }} />
                    <input className="input" type="number" min="160" max="200" value={setup.height} onChange={e => set('height', Math.max(160, Math.min(200, Number(e.target.value) || 178)))} style={{ width: 90 }} />
                    <span className="muted tiny">سانتی‌متر</span>
                  </div>
                </div>
                <div className="field">
                  <label>رنگ پوست</label>
                  <div className="swatch-row">{SKINS.map((c, i) => <button key={i} className={`swatch ${setup.skin === i ? 'active' : ''}`} style={{ background: c }} onClick={() => set('skin', i)} aria-label={`پوست ${i + 1}`} />)}</div>
                </div>
                <div className="field">
                  <label>مدل مو</label>
                  <div className="swatch-row">{HAIRS.map((c, i) => <button key={i} className={`swatch ${setup.hair === i ? 'active' : ''}`} style={{ background: c }} onClick={() => set('hair', i)} aria-label={`مو ${i + 1}`} />)}</div>
                </div>
                <div className="field span2">
                  <label>رنگ کفش ورزشی</label>
                  <div className="swatch-row">{BOOTS.map(c => <button key={c} className={`swatch ${setup.boot === c ? 'active' : ''}`} style={{ background: c }} onClick={() => set('boot', c)} aria-label={`کفش ${c}`} />)}</div>
                </div>
              </div>
            </Panel>

            <Panel title="نقطه شروع حرفه" icon={<Zap size={16} />}>
              <div className="start-types">
                {START_TYPES.map(s => (
                  <button key={s.id} className={`start-type ${setup.startType === s.id ? 'active' : ''}`} onClick={() => set('startType', s.id)}>
                    <b>{s.name}</b><span>{s.desc}</span>
                  </button>
                ))}
              </div>
            </Panel>

            <Panel title="انتخاب لیگ و باشگاه" icon={<Shield size={16} />}>
              <label className="muted small" style={{ display: 'block', marginBottom: 6 }}>لیگ</label>
              <div className="league-pills">
                {LEAGUES.map(l => (
                  <button key={l.id} className={`tab ${leagueId === l.id ? 'active' : ''}`} onClick={() => chooseLeague(l.id)}>
                    <span className="crest" style={{ width: 15, height: 15, background: l.color, boxShadow: 'none' }} />{l.name}
                  </button>
                ))}
              </div>
              <div className="row-between mt10 mb10">
                <label className="muted small">باشگاه — {fa(teams.length)} تیم</label>
                <span className="muted tiny">{league?.country} • {league?.confed === 'UEFA' ? 'اروپا' : league?.confed === 'AFC' ? 'آسیا' : 'آمریکای شمالی'}</span>
              </div>
              <div className="club-grid">
                {teams.map(t => (
                  <button key={t.id} className={`club-pick ${clubId === t.id ? 'active' : ''}`} onClick={() => setClubId(t.id)}>
                    <Crest id={t.id} size={32} />
                    <div className="grow">
                      <b>{t.nameFa}</b>
                      <small>{fa(t.rating || 70)} قدرت • {fa(t.players.length)} بازیکن</small>
                    </div>
                    {clubId === t.id && <Check size={15} color="var(--lime)" />}
                  </button>
                ))}
              </div>
              <p className="muted tiny mt10">باشگاه‌های قوی‌تر رقابت بیشتری برای ترکیب اصلی دارند؛ باشگاه‌های کوچک‌تر فرصت بازی زودتری می‌دهند.</p>
            </Panel>

            <div className="row wrap gap6" style={{ justifyContent: 'flex-end' }}>
              <Btn variant="ghost" onClick={onBack}>انصراف</Btn>
              <Btn variant="primary" size="lg" onClick={submit} disabled={!club}><Play size={17} /> شروع حرفه با {club?.nameFa}</Btn>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
