import { useState } from 'react'
import { ClipboardList, Users, SlidersHorizontal, RefreshCw, Shield, Zap, Target, ChevronRight } from 'lucide-react'
import { Panel, Btn, Tabs, Bar, Empty, fa } from '../components/ui.jsx'
import { PLAYER_INDEX, TEAM_INDEX } from '../data/football.js'
import { FORMATIONS, FORMATION_INDEX, PLAY_STYLES } from '../data/tactics.js'
import { setFormation, setTactic, refreshLineup, teamLabel, getNextFixture } from '../engine/career.js'
import { teamStrength, autoLineup } from '../engine/core.js'

export default function TacticsScreen({ game, act }) {
  const p = game.player
  const [tab, setTab] = useState('formation')
  const formation = FORMATION_INDEX[game.tactics.formation] || FORMATIONS[0]
  const lineupIds = game.lineup?.length ? game.lineup : autoLineup(game, p.clubId)
  const lineup = formation.slots.map((s, i) => {
    const id = lineupIds[i]
    const pl = id === 'USER' ? p : PLAYER_INDEX[id]
    return { slot: s, player: pl }
  })
  const strength = teamStrength(game, p.clubId)

  const chooseFormation = id => act(g => { setFormation(g, id) })
  const chooseStyle = id => act(g => { g.tactics.style = id })
  const slide = (key, value) => act(g => { g.tactics[key] = Number(value) })

  return (
    <div className="content">
      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'formation', label: 'ترکیب و آرایش', icon: <ClipboardList size={14} /> },
        { id: 'style', label: 'سبک بازی', icon: <SlidersHorizontal size={14} /> },
        { id: 'tacticguide', label: 'راهنمای تاکتیکی', icon: <Shield size={14} /> },
      ]} />

      {tab === 'formation' && (
        <div className="two-col">
          <Panel title={`آرایش ${formation.name} — ${formation.id}`} icon={<ClipboardList size={16} />} action={<Btn size="xs" variant="cyan" onClick={() => act(g => { refreshLineup(g); return { ok: true, msg: 'ترکیب اصلی به‌صورت خودکار انتخاب شد.' } })}><RefreshCw size={12} /> ترکیب خودکار</Btn>}>
            <div className="pitch-view">
              {lineup.map((x, i) => (
                <div key={i} className={`pitch-slot ${x.player?.isUser ? 'user' : ''}`} style={{ left: `${x.slot.x * 100}%`, bottom: `${x.slot.y * 100}%` }}>
                  <span className="dot">{x.slot.pos}</span>
                  <span className="nm">{x.player?.name || '—'}</span>
                </div>
              ))}
            </div>
            <p className="muted small mt10 center">جهت حمله به سمت بالا • ترکیب اصلی برای بازی بعدی</p>
          </Panel>
          <div className="home-col">
            <Panel title="ترکیب اصلی" icon={<Users size={16} />}>
              <div className="player-list">
                {lineup.map((x, i) => (
                  <div key={i} className={`player-row ${x.player?.isUser ? 'me' : ''}`}>
                    <span className={`pos-tag pos-${x.slot.pos}`}>{x.slot.pos}</span>
                    <span className="nm">{x.player?.name || '—'} {x.player && x.player.pos !== x.slot.pos && <small className="gold">(تخصص: {x.player.pos})</small>}</span>
                    <span className="ovr">{fa(x.player?.ovr || 0)}</span>
                  </div>
                ))}
              </div>
              <div className="row wrap gap6 mt10">
                <span className="chip chip-lime">قدرت ترکیب: {fa(strength.toFixed(1))}</span>
                <span className="chip">روش: {PLAY_STYLES.find(s => s.id === game.tactics.style)?.name}</span>
                <span className="chip">فشار: {fa(game.tactics.pressing)}٪</span>
              </div>
            </Panel>
            <Panel title="انتخاب آرایش" icon={<ClipboardList size={16} />}>
              <div className="formation-grid">
                {FORMATIONS.map(f => (
                  <button key={f.id} className={`formation-card ${game.tactics.formation === f.id ? 'active' : ''}`} onClick={() => chooseFormation(f.id)}>
                    <b>{f.name}</b>
                    <small>{f.desc.split('؛')[0]}</small>
                  </button>
                ))}
              </div>
            </Panel>
          </div>
        </div>
      )}

      {tab === 'style' && (
        <div className="two-col">
          <Panel title="سبک بازی تیم" icon={<SlidersHorizontal size={16} />}>
            <div className="player-list">
              {PLAY_STYLES.map(s => (
                <button key={s.id} className={`player-row ${game.tactics.style === s.id ? 'me' : ''}`} onClick={() => chooseStyle(s.id)} style={{ textAlign: 'right' }}>
                  <span className={`chip ${game.tactics.style === s.id ? 'chip-lime' : ''}`}>{s.name}</span>
                  <span className="nm">{s.desc}</span>
                  {game.tactics.style === s.id && <span className="chip chip-lime tiny">فعال</span>}
                </button>
              ))}
            </div>
          </Panel>
          <Panel title="تنظیمات تاکتیکی" icon={<Target size={16} />}>
            <div className="home-col" style={{ gap: 14 }}>
              <div>
                <div className="row-between"><b className="small">فشار تیمی (پرسینگ)</b><span className="chip">{fa(game.tactics.pressing)}٪</span></div>
                <input type="range" min="20" max="95" value={game.tactics.pressing} onChange={e => slide('pressing', e.target.value)} />
                <p className="muted tiny">فشار بیشتر شانس گلزنی را کمی بالا می‌برد اما انرژی مصرفی را افزایش می‌دهد.</p>
              </div>
              <div>
                <div className="row-between"><b className="small">سرعت بازی (تمپو)</b><span className="chip">{fa(game.tactics.tempo)}٪</span></div>
                <input type="range" min="20" max="95" value={game.tactics.tempo} onChange={e => slide('tempo', e.target.value)} />
                <p className="muted tiny">بازی سریع‌تر برای ضدحمله و تیم‌های پرانرژی مناسب‌تر است.</p>
              </div>
              <div>
                <div className="row-between"><b className="small">عرض بازی</b><span className="chip">{fa(game.tactics.width)}٪</span></div>
                <input type="range" min="20" max="95" value={game.tactics.width} onChange={e => slide('width', e.target.value)} />
                <p className="muted tiny">عرض بیشتر یعنی استفاده از جناحین و سانتر از کناره‌ها.</p>
              </div>
            </div>
          </Panel>
        </div>
      )}

      {tab === 'tacticguide' && (
        <div className="three-col">
          {FORMATIONS.map(f => (
            <Panel key={f.id} title={`${f.name} (${f.id})`} icon={<ClipboardList size={15} />}>
              <p className="muted small">{f.desc}</p>
              <div className="row wrap gap4 mt10">
                {[...new Set(f.slots.map(s => s.pos))].map(pos => <span key={pos} className={`pos-tag pos-${pos}`}>{pos}</span>)}
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  )
}
