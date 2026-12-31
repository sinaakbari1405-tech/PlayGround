import { useState } from 'react'
import { Dumbbell, Users, ClipboardList, Zap, Battery, Target, Shield, HeartPulse, Sparkles, Check, Lock, Coins, TrendingUp, BedDouble, Star } from 'lucide-react'
import { Panel, Btn, Tabs, Bar, Empty, fa, wageFmt, valFmt } from '../components/ui.jsx'
import { DRILLS, DRILL_INDEX, STAFF, ATTR_FA } from '../data/tactics.js'
import { doTraining, restPlayer, hireStaff } from '../engine/career.js'

const GROUPS = ['همه', 'مهاجم', 'هافبک', 'مدافع', 'دروازه‌بان', 'تاکتیکی', 'بدنسازی']
const GROUP_ICON = { 'مهاجم': Target, 'هافبک': Sparkles, 'مدافع': Shield, 'دروازه‌بان': Shield, 'تاکتیکی': ClipboardList, 'بدنسازی': HeartPulse }

export default function TrainingScreen({ game, act }) {
  const p = game.player
  const [tab, setTab] = useState('drills')
  const [group, setGroup] = useState('همه')
  const drills = DRILLS.filter(d => group === 'همه' || d.group === group)
  const staffCost = (p.staff || []).reduce((s, id) => s + (STAFF.find(x => x.id === id)?.wage || 0), 0)

  const train = id => act(g => doTraining(g, id))
  const rest = () => act(g => restPlayer(g))
  const hire = id => act(g => hireStaff(g, id))

  return (
    <div className="content">
      <div className="three-col">
        <Panel className="span2" title="وضعیت آمادگی" icon={<Battery size={16} />} action={<Btn size="sm" variant="cyan" onClick={rest}><BedDouble size={14} /> استراحت (+۳۵ انرژی)</Btn>}>
          <div className="attr-grid">
            <Bar label="انرژی" value={p.energy} color={p.energy > 55 ? 'lime' : p.energy > 25 ? 'gold' : 'red'} showVal />
            <Bar label="روحیه" value={p.morale} color="cyan" showVal />
          </div>
          <p className="muted small mt10">هر تمرین انرژی مصرف می‌کند و به پیشرفت ویژگی مربوطه اضافه می‌شود. با رسیدن به ۱۰۰٪، آن ویژگی یک درجه رشد می‌کند. مربیان شخصی سرعت رشد را بیشتر می‌کنند.</p>
        </Panel>
        <Panel title="خلاصه" icon={<TrendingUp size={16} />}>
          <div className="dash-player-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="mini-stat"><b>{fa(p.ovr)}</b><small>توانایی فعلی</small></div>
            <div className="mini-stat"><b>{fa(p.potential)}</b><small>سقف پتانسیل</small></div>
            <div className="mini-stat"><b>{fa(p.age)}</b><small>سن</small></div>
            <div className="mini-stat"><b>{valFmt(p.value)}</b><small>ارزش بازار</small></div>
          </div>
          <div className="muted tiny mt10">هزینه هفتگی مربیان: {wageFmt(staffCost)}</div>
        </Panel>
      </div>

      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'drills', label: 'تمرینات تخصصی', icon: <Dumbbell size={14} />, count: DRILLS.length },
        { id: 'staff', label: 'کادر شخصی', icon: <Users size={14} />, count: (p.staff || []).length },
        { id: 'log', label: 'تاریخچه تمرین', icon: <ClipboardList size={14} /> },
      ]} />

      {tab === 'drills' && (
        <>
          <div className="row wrap gap4">
            {GROUPS.map(g => <button key={g} className={`tab ${group === g ? 'active' : ''}`} onClick={() => setGroup(g)}>{g}</button>)}
          </div>
          <div className="drill-grid">
            {drills.map(d => {
              const Ic = GROUP_ICON[d.group] || Dumbbell
              const attrKey = { sho: 'shooting', pas: 'passing', dri: 'dribbling', def: 'defending', phy: 'physical', gk: 'goalkeeping', pac: 'pace' }[d.attr]
              const prog = p.attrProgress?.[attrKey] || 0
              const disabled = p.energy < d.energy
              return (
                <button key={d.id} className="drill" disabled={disabled} onClick={() => train(d.id)}>
                  <b><Ic size={15} /> {d.name}<span className="chip chip-lime tiny" style={{ marginRight: 'auto' }}>{ATTR_FA[attrKey]}</span></b>
                  <p>{d.desc}</p>
                  <div className="bar"><i style={{ width: prog + '%', background: 'var(--purple)' }} /></div>
                  <div className="drill-foot">
                    <span><Zap size={11} /> انرژی {fa(d.energy)}</span>
                    <span>پیشرفت +{fa(Math.round(d.xp))}</span>
                    <span>سطح {fa(p.attributes?.[attrKey] ?? 0)} ({fa(Math.round(prog))}٪)</span>
                  </div>
                </button>
              )
            })}
          </div>
          {p.energy < 8 && <div className="panel"><div className="panel-body muted small center">انرژی تو خیلی کم است. استراحت کن یا هفته را به پایان برسان تا انرژی بازیابی شود.</div></div>}
        </>
      )}

      {tab === 'staff' && (
        <div className="two-col">
          <Panel title="مربیان فعلی من" icon={<Users size={16} />}>
            {(p.staff || []).length === 0 ? <Empty>هنوز مربی شخصی نداری. با استخدام مربی، تمریناتت سریع‌تر پیشرفت می‌کنند.</Empty> : (
              <div className="player-list">
                {(p.staff || []).map(id => {
                  const st = STAFF.find(x => x.id === id); if (!st) return null
                  return (
                    <div key={id} className="player-row">
                      <span className="chip chip-lime">{fa(st.rating)}</span>
                      <span className="nm">{st.name}<small>{st.role}</small></span>
                      <span className="muted tiny">{st.desc}</span>
                      <span className="chip">{wageFmt(st.wage)} / هفته</span>
                    </div>
                  )
                })}
              </div>
            )}
            <p className="muted small mt10">حداکثر ۳ مربی شخصی. دستمزد هفتگی آن‌ها در پایان هر هفته از موجودی‌ات کسر می‌شود.</p>
          </Panel>
          <Panel title="بازار مربیان" icon={<Star size={16} />} action={<span className="chip"><Coins size={11} /> موجودی: {valFmt(p.balance)}</span>}>
            <div className="offer-grid" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {STAFF.map(st => {
                const owned = (p.staff || []).includes(st.id)
                const can = p.balance >= st.cost && !owned && (p.staff || []).length < 3
                return (
                  <div key={st.id} className="offer-card" style={{ opacity: owned ? .65 : 1 }}>
                    <span className="club-badge-big" style={{ width: 42, height: 42, fontSize: 13, background: 'linear-gradient(135deg,#7a5cf0,#45d6ff)' }}>{fa(st.rating)}</span>
                    <div className="offer-info">
                      <b>{st.name} <span className="chip tiny">{st.role}</span></b>
                      <small>{st.desc}</small>
                      <small>تخصص: {ATTR_FA[{ sho: 'shooting', pas: 'passing', dri: 'dribbling', def: 'defending', phy: 'physical', gk: 'goalkeeping', pac: 'pace' }[st.specialty]] || 'همه موارد'} • دستمزد {wageFmt(st.wage)} در هفته</small>
                    </div>
                    <div className="offer-terms">
                      <span className="chip chip-gold">قرارداد: {valFmt(st.cost)}</span>
                      <Btn size="sm" variant={owned ? 'ghost' : 'primary'} disabled={!can} onClick={() => hire(st.id)}>{owned ? <><Check size={13} /> استخدام شده</> : <><Users size={13} /> استخدام</>}</Btn>
                    </div>
                  </div>
                )
              })}
            </div>
          </Panel>
        </div>
      )}

      {tab === 'log' && (
        <Panel title="آخرین جلسات تمرینی" icon={<ClipboardList size={16} />}>
          {(game.trainingLog || []).length === 0 ? <Empty>هنوز تمرینی انجام نداده‌ای.</Empty> : (
            <div className="player-list">
              {(game.trainingLog || []).map((l, i) => (
                <div key={i} className="player-row">
                  <Dumbbell size={14} />
                  <span className="nm">{l.drill}</span>
                  <span className="chip">{l.attr}</span>
                  {l.levels > 0 && <span className="chip chip-lime">+{fa(l.levels)} درجه!</span>}
                  {l.ovrUp > 0 && <span className="chip chip-gold">+{fa(l.ovrUp)} OVR</span>}
                  {l.rest > 0 && <span className="chip chip-cyan">+{fa(l.rest)} انرژی</span>}
                  <span className="muted tiny">هفته {fa((l.week ?? 0) + 1)}</span>
                </div>
              ))}
            </div>
          )}
        </Panel>
      )}
    </div>
  )
}
