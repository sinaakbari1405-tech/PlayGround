import { useMemo, useState } from 'react'
import { Users, Shield, User, MapPin, Star, Coins, TrendingUp, Activity, Building2, ArrowLeftRight, Check, Dumbbell, Calendar, Trophy } from 'lucide-react'
import Scene3D from '../components/Scene3D.jsx'
import { Crest, PlayerAvatar, Panel, Btn, Bar, Tabs, Modal, Empty, fa, valFmt, wageFmt, fmtMoney } from '../components/ui.jsx'
import { LEAGUE_INDEX, TEAM_INDEX, effectiveValue } from '../data/football.js'
import { getNation } from '../data/nations.js'
import { POS_FA, ATTR_FA, STAFF_INDEX } from '../data/tactics.js'
import { getCityProfile } from '../data/cities.js'
import { getSquad, avgRating, calcOverall } from '../engine/core.js'
import { userSquad, getLeagueTable, teamLabel, faNum } from '../engine/career.js'

const POS_ORDER = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST']

export default function SquadScreen({ game, act }) {
  const p = game.player
  const [tab, setTab] = useState('squad')
  const [selectedId, setSelectedId] = useState(null)
  const club = TEAM_INDEX[p.clubId]
  const league = LEAGUE_INDEX[p.leagueId]
  const profile = getCityProfile(club?.city, { style: league?.confed === 'UEFA' ? 'europe' : league?.id === 'saudi' ? 'desert' : league?.id === 'mls' ? 'america' : 'iran' }, league?.country)
  const squad = useMemo(() => getSquad(game, p.clubId).map(x => ({ ...x, value: effectiveValue(x) })), [game])
  const sorted = useMemo(() => [...squad].sort((a, b) => POS_ORDER.indexOf(a.pos) - POS_ORDER.indexOf(b.pos) || b.ovr - a.ovr), [squad])
  const selected = selectedId === 'USER' ? { ...p, isUser: true, value: effectiveValue(p) } : squad.find(x => x.id === selectedId) || null
  const table = getLeagueTable(game, p.leagueId)
  const rank = table.findIndex(r => r.teamId === p.clubId) + 1
  const rating = avgRating(p.seasonStats)
  const avgAge = squad.length ? (squad.reduce((s, x) => s + x.age, 0) / squad.length).toFixed(1) : '0'
  const avgOvr = squad.length ? (squad.reduce((s, x) => s + x.ovr, 0) / squad.length).toFixed(1) : '0'

  return (
    <div className="content">
      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'squad', label: 'فهرست بازیکنان', icon: <Users size={14} />, count: squad.length },
        { id: 'club', label: 'باشگاه و ورزشگاه', icon: <Building2 size={14} /> },
        { id: 'profile', label: 'پروفایل من', icon: <User size={14} /> },
      ]} />

      {tab === 'squad' && (
        <div className="two-col">
          <Panel title={`فهرست ${club?.nameFa}`} icon={<Users size={16} />} action={<span className="chip">{league.name}</span>}>
            <div className="player-list">
              {sorted.map(pl => (
                <button key={pl.id} className={`player-row ${pl.isUser ? 'me' : ''}`} onClick={() => setSelectedId(pl.id)} style={{ textAlign: 'right', border: pl.isUser ? undefined : '1px solid #1d2b55' }}>
                  <span className="num">{fa(pl.number ?? '—')}</span>
                  <span className={`pos-tag pos-${pl.pos}`}>{pl.pos}</span>
                  <span className="nm">{pl.name}{pl.isUser && <small>(تو)</small>}<small>• {fa(pl.age)} ساله</small></span>
                  {pl.isUser && <span className="chip chip-lime tiny">تو</span>}
                  <span className="ovr">{fa(pl.ovr)}</span>
                  <span className="val">{valFmt(pl.value)}</span>
                </button>
              ))}
            </div>
          </Panel>
          <div className="home-col">
            <Panel title="خلاصه ترکیب" icon={<Activity size={16} />}>
              <div className="dash-player-grid">
                <div className="mini-stat"><b>{fa(squad.length)}</b><small>بازیکن</small></div>
                <div className="mini-stat"><b>{fa(avgOvr)}</b><small>میانگین توانایی</small></div>
                <div className="mini-stat"><b>{fa(avgAge)}</b><small>میانگین سن</small></div>
                <div className="mini-stat"><b>{fa(rank)}</b><small>رتبه لیگ</small></div>
              </div>
              <p className="muted small mt10">برای مشاهده جزئیات هر بازیکن روی نام او بزن. ترکیب اصلی را می‌توانی در صفحه «تاکتیک» ببینی و تغییر دهی.</p>
            </Panel>
            <Panel title="ستاره‌های تیم" icon={<Star size={16} />}>
              <div className="player-list">
                {[...squad].sort((a, b) => b.ovr - a.ovr).slice(0, 5).map(pl => (
                  <div key={pl.id} className="player-row">
                    <span className={`pos-tag pos-${pl.pos}`}>{pl.pos}</span>
                    <span className="nm">{pl.name}</span>
                    <span className="ovr">{fa(pl.ovr)}</span>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel title="باشگاه" icon={<Building2 size={16} />}>
              <div className="row gap14">
                <span className="club-badge-big" style={{ background: `linear-gradient(135deg, ${club?.colors?.[0]} 0 55%, ${club?.colors?.[1]} 55% 100%)` }}>{club?.short}</span>
                <div className="grow">
                  <b style={{ fontSize: 16 }}>{club?.nameFa}</b>
                  <div className="muted small">{club?.name} • {profile.fa}</div>
                  <div className="row wrap gap6 mt6">
                    <span className="chip"><MapPin size={11} /> {club?.stadium}</span>
                    <span className="chip">{fa(club?.capacity?.toLocaleString('en-US') || '—')} نفر</span>
                  </div>
                </div>
              </div>
            </Panel>
          </div>
        </div>
      )}

      {tab === 'club' && (
        <div className="home-col">
          <div className="hero-scene">
            <Scene3D variant="stadium" profile={profile} colors={club?.colors} awayColors={['#334155', '#e2e8f0']} />
            <div className="scene-overlay">
              <span className="chip chip-cyan"><Building2 size={11} /> {profile.fa}</span>
              <h2>{club?.nameFa} — {club?.stadium}</h2>
              <div className="row wrap gap6">
                <span className="chip chip-lime">{league.name}</span>
                <span className="chip">ظرفیت {fa(club?.capacity?.toLocaleString('en-US') || '—')}</span>
                <span className="chip">رتبه فعلی {fa(rank)}</span>
              </div>
            </div>
          </div>
          <div className="three-col">
            <Panel title="مشخصات باشگاه" icon={<Shield size={16} />}>
              <div className="player-list">
                <div className="row-between"><span className="muted small">نام کامل</span><b className="small">{club?.name}</b></div>
                <div className="row-between"><span className="muted small">نام فارسی</span><b className="small">{club?.nameFa}</b></div>
                <div className="row-between"><span className="muted small">شهر</span><b className="small">{profile.fa}</b></div>
                <div className="row-between"><span className="muted small">ورزشگاه</span><b className="small">{club?.stadium}</b></div>
                <div className="row-between"><span className="muted small">ظرفیت</span><b className="small">{fa(club?.capacity?.toLocaleString('en-US') || '—')}</b></div>
                <div className="row-between"><span className="muted small">لیگ</span><b className="small">{league.name}</b></div>
                <div className="row-between"><span className="muted small">کنفدراسیون</span><b className="small">{league.confed}</b></div>
                <div className="row-between"><span className="muted small">جام حذفی</span><b className="small">{league.cup}</b></div>
                <div className="row-between"><span className="muted small">قدرت تیم</span><b className="small lime">{fa(club?.rating || avgOvr)}</b></div>
              </div>
            </Panel>
            <Panel title="جایگاه در لیگ" icon={<Trophy size={16} />}>
              <div className="mini-table">
                {table.slice(0, 8).map((r, i) => (
                  <div key={r.teamId} className={`mini-row ${r.teamId === p.clubId ? 'me' : ''}`}>
                    <span className={`rank ${i < 3 ? 'rank-' + (i + 1) : ''}`}>{fa(i + 1)}</span>
                    <Crest id={r.teamId} size={19} />
                    <span className="truncate">{teamLabel(r.teamId)}</span>
                    <b>{fa(r.p)} بازی</b>
                    <span className="pts">{fa(r.pts)}</span>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel title="نکات باشگاه" icon={<Star size={16} />}>
              <div className="news-list">
                <div className="news-item"><span className="news-icon"><Coins size={14} /></span><div><b>دستمزد تو</b><p>{wageFmt(p.contract.wage)} در هفته • {fa(p.contract.years)} فصل باقی‌مانده</p></div></div>
                <div className="news-item"><span className="news-icon"><TrendingUp size={14} /></span><div><b>سهم از لیگ</b><p>باشگاه در {league.confed === 'UEFA' ? 'رقابت‌های اروپایی' : league.confed === 'AFC' ? 'لیگ نخبگان آسیا' : 'رقابت‌های قاره‌ای'} حضور دارد.</p></div></div>
                <div className="news-item"><span className="news-icon"><Users size={14} /></span><div><b>هواداران</b><p>محبوبیت تو نزد هواداران: {fa(Math.round(p.fanRating))}٪</p></div></div>
              </div>
            </Panel>
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div className="two-col">
          <Panel title="کارت بازیکن" icon={<User size={16} />}>
            <div className="row wrap gap14" style={{ alignItems: 'flex-start' }}>
              <PlayerAvatar skin={p.skin} hair={p.hair} boot={p.boot} size={86} pos={p.pos} />
              <div className="grow">
                <div className="row wrap gap6">
                  <b style={{ fontSize: 20 }}>{p.name}</b>
                  <span className={`pos-tag pos-${p.pos}`}>{p.pos}</span>
                  <span className="chip chip-lime">OVR {fa(p.ovr)}</span>
                  <span className="chip">پتانسیل {fa(p.potential)}</span>
                </div>
                <p className="muted small mt6">{POS_FA[p.pos]} • {fa(p.age)} ساله • {getNation(p.nationality).name} • شماره {fa(p.number)} • {p.foot === 'L' ? 'چپ‌پا' : 'راست‌پا'} • {fa(p.height)} سانتی‌متر</p>
                <div className="dash-player-grid mt10">
                  <div className="mini-stat"><b>{valFmt(effectiveValue(p))}</b><small>ارزش بازار</small></div>
                  <div className="mini-stat"><b>{wageFmt(p.contract.wage)}</b><small>دستمزد هفتگی</small></div>
                  <div className="mini-stat"><b>{fa(avgRating(p.seasonStats).toFixed(2))}</b><small>میانگین نمره</small></div>
                  <div className="mini-stat"><b>{fa(p.fame.toFixed(0))}</b><small>شهرت</small></div>
                </div>
              </div>
            </div>
            <h4 className="mt14 mb10 small">ویژگی‌های فنی</h4>
            <div className="attr-grid">
              {Object.entries(ATTR_FA).map(([key, label]) => {
                const val = p.attributes?.[key] ?? 50
                return <div key={key} className="attr-item"><span>{label}</span><b>{fa(val)}</b><div className="bar"><i style={{ width: val + '%', background: val >= 80 ? 'var(--lime)' : val >= 65 ? 'var(--cyan)' : 'var(--gold)' }} /></div></div>
              })}
            </div>
            <h4 className="mt14 mb10 small">پیشرفت تمرینی تا ویژگی بعدی</h4>
            <div className="attr-grid">
              {Object.entries(ATTR_FA).map(([key, label]) => {
                const pr = p.attrProgress?.[key] || 0
                return <div key={key} className="attr-item"><span>{label}</span><b>{fa(Math.round(pr))}٪</b><div className="bar"><i style={{ width: pr + '%', background: 'var(--purple)' }} /></div></div>
              })}
            </div>
          </Panel>
          <div className="home-col">
            <Panel title="قرارداد و زندگی" icon={<Coins size={16} />}>
              <div className="player-list">
                <div className="row-between"><span className="muted small">باشگاه</span><b className="small">{p.teamName}</b></div>
                <div className="row-between"><span className="muted small">دستمزد هفتگی</span><b className="small">{wageFmt(p.contract.wage)}</b></div>
                <div className="row-between"><span className="muted small">مدت قرارداد</span><b className="small">{fa(p.contract.years)} فصل</b></div>
                <div className="row-between"><span className="muted small">موجودی نقدی</span><b className="small lime">{fmtMoney(p.balance)}</b></div>
                <div className="row-between"><span className="muted small">خانه</span><b className="small">سطح {fa(p.houseLevel || 1)}</b></div>
                <div className="row-between"><span className="muted small">اسپانسرها</span><b className="small">{fa((p.sponsors || []).length)} قرارداد</b></div>
                <div className="row-between"><span className="muted small">مربیان شخصی</span><b className="small">{(p.staff || []).map(id => STAFF_INDEX[id]?.name).join('، ') || '—'}</b></div>
              </div>
            </Panel>
            <Panel title="شخصیت" icon={<Activity size={16} />}>
              <div className="attr-grid">
                {Object.entries({ ambition: 'جاه‌طلبی', loyalty: 'وفاداری', professionalism: 'حرفه‌ای‌گری', leadership: 'رهبری', pressure: 'تحمل فشار' }).map(([k, label]) => (
                  <div key={k} className="attr-item"><span>{label}</span><b>{fa(p.personality?.[k] ?? 60)}</b><div className="bar"><i style={{ width: (p.personality?.[k] ?? 60) + '%', background: 'var(--cyan)' }} /></div></div>
                ))}
              </div>
            </Panel>
            <Panel title="پیشینه فصل‌ها" icon={<Calendar size={16} />}>
              {(p.seasonHistory || []).length === 0 ? <Empty>هنوز فصلی کامل نکرده‌ای.</Empty> : (
                <div className="player-list">
                  {[...p.seasonHistory].reverse().map((h, i) => (
                    <div key={i} className="player-row">
                      <span className="chip">{h.season}</span>
                      <span className="nm">{h.club}<small>رتبه {fa(h.rank)}</small></span>
                      <span className="muted tiny">{fa(h.stats.goals)} گل • {fa(h.stats.assists)} پاس گل</span>
                      <span className="ovr">{fa((h.avgRating || 0).toFixed(1))}</span>
                    </div>
                  ))}
                </div>
              )}
            </Panel>
            <Panel title="افتخارات" icon={<Trophy size={16} />}>
              {(p.trophies || []).length === 0 ? <Empty>هنوز جامی نبرده‌ای. فصل را با قهرمانی تمام کن!</Empty> : (
                <div className="row wrap gap6">{p.trophies.map((t, i) => <span key={i} className="chip chip-gold"><Trophy size={11} /> {t.name} — {t.season}</span>)}</div>
              )}
            </Panel>
          </div>
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelectedId(null)} title={selected ? `پروفایل ${selected.name}` : ''}>
        {selected && (
          <div className="home-col">
            <div className="row gap14" style={{ alignItems: 'flex-start' }}>
              {selected.isUser ? <PlayerAvatar skin={p.skin} hair={p.hair} boot={p.boot} size={68} pos={selected.pos} /> : <span className="club-badge-big" style={{ width: 56, height: 56, fontSize: 17, background: `linear-gradient(135deg, ${selected.teamColors?.[0]} 0 55%, ${selected.teamColors?.[1]} 55% 100%)` }}>{selected.pos}</span>}
              <div className="grow">
                <div className="row wrap gap6">
                  <b style={{ fontSize: 17 }}>{selected.name}</b>
                  <span className={`pos-tag pos-${selected.pos}`}>{selected.pos}</span>
                  <span className="chip chip-lime">OVR {fa(selected.ovr)}</span>
                  {selected.pot && <span className="chip">پتانسیل {fa(selected.pot)}</span>}
                </div>
                <p className="muted small mt6">{POS_FA[selected.pos]} • {fa(selected.age)} ساله • {getNation(selected.nat || selected.nationality)?.name || selected.natName || '—'} • {selected.foot === 'L' ? 'چپ‌پا' : 'راست‌پا'}</p>
                <div className="row wrap gap6 mt10">
                  <span className="chip"><Coins size={11} /> ارزش: {valFmt(selected.value)}</span>
                  {selected.wage != null && <span className="chip">دستمزد: {wageFmt(selected.wage)}</span>}
                  {selected.clubId && selected.clubId !== p.clubId && <span className="chip">{teamLabel(selected.clubId)}</span>}
                </div>
              </div>
            </div>
            <div className="attr-grid">
              {Object.entries(ATTR_FA).map(([key, label]) => {
                const val = selected.attributes?.[key] ?? selected[key === 'goalkeeping' ? 'gk' : key.slice(0, 3)] ?? 50
                return <div key={key} className="attr-item"><span>{label}</span><b>{fa(Math.round(val))}</b><div className="bar"><i style={{ width: Math.min(100, val) + '%', background: val >= 80 ? 'var(--lime)' : val >= 65 ? 'var(--cyan)' : 'var(--gold)' }} /></div></div>
              })}
            </div>
            {selected.isUser && <Btn variant="cyan" onClick={() => { setSelectedId(null); setTab('profile') }}>مشاهده پروفایل کامل من</Btn>}
          </div>
        )}
      </Modal>
    </div>
  )
}
