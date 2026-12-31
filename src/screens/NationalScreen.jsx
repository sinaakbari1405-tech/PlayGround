import { useState } from 'react'
import { Flag, Globe, Trophy, Calendar, Target, Star, Swords, Clock, Check, Lock, Medal, Play, Users } from 'lucide-react'
import { Crest, Panel, Btn, Tabs, Empty, RatingBadge, fa } from '../components/ui.jsx'
import { getNation, nationName, NATION_INDEX } from '../data/nations.js'
import { LEAGUE_INDEX, TEAM_INDEX } from '../data/football.js'
import {
  ensureNational, nationalTable, nextNationalFixture, playNationalMatch, isCalledUp,
  isWorldCupYear, confedName, faNum, teamLabel,
} from '../engine/career.js'
import { nationalSquad } from '../engine/core.js'

export default function NationalScreen({ game, act }) {
  const p = game.player
  const [tab, setTab] = useState('team')
  const [last, setLast] = useState(null)
  const nat = ensureNational(game)
  const q = nat.qualifiers
  const nation = getNation(p.nationality)
  const table = nationalTable(game)
  const next = nextNationalFixture(game)
  const called = isCalledUp(game)
  const squad = nationalSquad(game, p.nationality).slice(0, 23)
  const wc = game.national.worldCup

  const play = () => {
    const res = act(g => {
      const r = playNationalMatch(g)
      if (!r.ok) return r
      return { ...r, msg: `تیم ملی: ${r.home ? nationName(g.player.nationality) : r.oppName} ${fa(r.hg)} - ${fa(r.ag)} ${r.home ? r.oppName : nationName(g.player.nationality)} — ${r.userGoals ? fa(r.userGoals) + ' گل' : 'بدون گل'} از تو` }
    })
    if (res?.ok) setLast(res)
  }

  return (
    <div className="content">
      <Panel>
        <div className="nat-hero">
          <span className="flag-box" style={{ background: `linear-gradient(135deg, ${nation.code === 'IR' ? '#239f40' : '#1f4fa3'}, #0c1226)` }}>{nation.code}</span>
          <div className="grow">
            <div className="row wrap gap6">
              <h2 style={{ fontSize: 20 }}>تیم ملی {nation.name}</h2>
              <span className="chip chip-cyan">{confedName(nation.confed)}</span>
              <span className="chip">رتبه جهانی {fa(nation.rank)}</span>
              <span className="chip chip-lime">قدرت {fa(nation.rating)}</span>
            </div>
            <div className="row wrap gap6 mt6">
              <span className="chip"><Flag size={11} /> {fa(game.national.caps)} بازی ملی</span>
              <span className="chip chip-lime"><Target size={11} /> {fa(game.national.goals)} گل ملی</span>
              <span className="chip"><Star size={11} /> {fa(game.national.assists || 0)} پاس گل ملی</span>
              {called ? <span className="chip chip-green"><Check size={11} /> در فهرست دعوت‌شدگان</span> : <span className="chip chip-red"><Lock size={11} /> خارج از فهرست</span>}
            </div>
          </div>
        </div>
      </Panel>

      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'team', label: 'بازی‌های ملی', icon: <Flag size={14} /> },
        { id: 'qualifiers', label: 'مقدماتی جام جهانی', icon: <Globe size={14} /> },
        { id: 'squad', label: 'فهرست تیم ملی', icon: <Users size={14} /> },
        { id: 'worldcup', label: 'جام جهانی', icon: <Trophy size={14} /> },
      ]} />

      {tab === 'team' && (
        <div className="two-col">
          <div className="home-col">
            <Panel title="بازی بعدی تیم ملی" icon={<Calendar size={16} />}>
              {q.done && !next ? (
                <>
                  <div className="row wrap gap6 mb10">
                    <span className="chip chip-green"><Check size={11} /> مرحله مقدماتی به پایان رسید</span>
                    <span className="chip chip-gold">{q.qualified ? 'صعود به جام جهانی!' : 'عدم صعود'}</span>
                  </div>
                  <p className="muted small mb10">اکنون می‌توانی بازی‌های دوستانه تیم ملی را انجام دهی تا آمار ملی‌ات افزایش یابد.</p>
                </>
              ) : next ? (
                <div className="next-match-card mb10">
                  <div className="nm-top"><span className="chip chip-lime">{q.name || 'مقدماتی جام جهانی'}</span><span className="chip">هفته {fa(q.currentRound + 1)} از {fa(q.fixtures.length)}</span></div>
                  <div className="nm-teams">
                    <div className="nm-team"><span className="flag-box" style={{ width: 46, height: 34, fontSize: 11 }}>{next.h ? nation.code : next.opp}</span><b>{next.h ? nation.name : nationName(next.opp)}</b></div>
                    <div className="nm-vs">VS</div>
                    <div className="nm-team"><span className="flag-box" style={{ width: 46, height: 34, fontSize: 11 }}>{next.home ? next.opp : nation.code}</span><b>{next.home ? nationName(next.opp) : nation.name}</b></div>
                  </div>
                  <div className="nm-meta"><span className="chip">{next.home ? 'میزبانی' : 'خارج از خانه'}</span><span className="chip">قدرت حریف {fa(getNation(next.opp).rating)}</span></div>
                </div>
              ) : <Empty>بازی ملی پیش رو وجود ندارد.</Empty>}
              <Btn variant="primary" size="lg" className="btn-block" disabled={!called} onClick={play}><Play size={16} /> {q.done ? 'انجام بازی دوستانه ملی' : 'ورود به میدان ملی'}</Btn>
              {!called && <p className="muted small mt6">برای دعوت به تیم ملی باید توانایی یا شهرت بیشتری کسب کنی (حداقل توانایی {fa(Math.max(58, Math.round(nation.rating - 17)))} یا شهرت ۴۲).</p>}
            </Panel>
            {last && (
              <Panel title="نتیجه آخرین بازی ملی" icon={<Swords size={16} />}>
                <div className="post-score" style={{ padding: 4 }}>
                  <div className="team"><span className="flag-box" style={{ width: 46, height: 34, fontSize: 11 }}>{last.home ? p.nationality : last.opp}</span><b>{last.home ? nation.name : last.oppName}</b></div>
                  <b className="big" style={{ color: 'var(--lime)' }}>{fa(last.hg)} - {fa(last.ag)}</b>
                  <div className="team"><span className="flag-box" style={{ width: 46, height: 34, fontSize: 11 }}>{last.home ? last.opp : p.nationality}</span><b>{last.home ? last.oppName : nation.name}</b></div>
                </div>
                <div className="post-stats">
                  <div className="mini-stat"><b className="hl">{fa(last.userGoals)}</b><small>گل تو</small></div>
                  <div className="mini-stat"><b>{fa(last.userAssists)}</b><small>پاس گل</small></div>
                  <div className="mini-stat"><b>{fa(last.rating.toFixed(1))}</b><small>نمره</small></div>
                  <div className="mini-stat"><b>{last.won ? 'برد' : last.draw ? 'تساوی' : 'باخت'}</b><small>نتیجه</small></div>
                </div>
              </Panel>
            )}
          </div>
          <div className="home-col">
            <Panel title="وضعیت گروه مقدماتی" icon={<Globe size={16} />}>
              <div className="qual-table">
                {table.map((r, i) => (
                  <div key={r.code} className={`qual-row ${r.code === p.nationality ? 'me' : ''} ${i < 2 ? 'top' : ''}`}>
                    <span className="rank-cell">{fa(i + 1)}</span>
                    <span className="flag-box" style={{ width: 26, height: 20, fontSize: 8, textShadow: 'none' }}>{r.code}</span>
                    <span className="nm truncate">{r.name}</span>
                    <span className="muted tiny">{fa(r.p)} بازی</span>
                    <span className="tiny">{fa(r.gd > 0 ? '+' + r.gd : r.gd)}</span>
                    <span className="pts">{fa(r.pts)}</span>
                  </div>
                ))}
              </div>
              <p className="muted tiny mt10">دو تیم اول هر گروه مستقیماً صعود می‌کنند؛ تیم سوم شانس حضور در پلی‌آف را دارد.</p>
            </Panel>
            <Panel title="تاریخچه بازی‌های ملی" icon={<Clock size={16} />}>
              {(nat.history || []).length === 0 ? <Empty>هنوز بازی ملی انجام نداده‌ای.</Empty> : (
                <div className="player-list">
                  {nat.history.slice(0, 10).map((h, i) => (
                    <div key={i} className="player-row">
                      <span className="chip tiny">{h.type}</span>
                      <span className="nm truncate">{nationName(h.opp)}<small>فصل {h.season}</small></span>
                      <span className="chip" style={{ direction: 'ltr' }}>{fa(h.hg)} - {fa(h.ag)}</span>
                      <span className="muted tiny">{fa(h.userGoals)} گل</span>
                      <RatingBadge value={h.rating} />
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>
        </div>
      )}

      {tab === 'qualifiers' && (
        <div className="two-col">
          <Panel title={q.name || 'مرحله مقدماتی'} icon={<Globe size={16} />}>
            <div className="qual-table">
              {table.map((r, i) => (
                <div key={r.code} className={`qual-row ${r.code === p.nationality ? 'me' : ''} ${i < 2 ? 'top' : ''}`}>
                  <span className="rank-cell">{fa(i + 1)}</span>
                  <span className="flag-box" style={{ width: 26, height: 20, fontSize: 8, textShadow: 'none' }}>{r.code}</span>
                  <span className="nm truncate">{r.name}</span>
                  <span className="muted tiny">{fa(r.p)}</span><span className="muted tiny">{fa(r.w)}</span><span className="muted tiny">{fa(r.d)}</span><span className="muted tiny">{fa(r.l)}</span>
                  <span className="tiny">{fa(r.gf)}:{fa(r.ga)}</span>
                  <span className="pts">{fa(r.pts)}</span>
                </div>
              ))}
            </div>
            <div className="row wrap gap6 mt10">
              <span className="chip">وضعیت: {q.done ? (q.qualified ? 'صعود کرده' : 'حذف شده') : `هفته ${fa(q.currentRound + 1)} از ${fa(q.fixtures.length)}`}</span>
              <span className="chip">رتبه نهایی/فعلی: {fa((table.findIndex(r => r.code === p.nationality)) + 1)}</span>
            </div>
          </Panel>
          <Panel title="برنامه گروه" icon={<Calendar size={16} />}>
            {q.fixtures.map((round, ri) => (
              <div key={ri} className="mb10">
                <b className="small">هفته {fa(ri + 1)} {ri < q.currentRound && <span className="chip chip-green tiny">برگزار شد</span>}</b>
                <div className="player-list mt6">
                  {round.map((mt, mi) => {
                    const isUser = mt.h === p.nationality || mt.a === p.nationality
                    return (
                      <div key={mi} className={`player-row ${isUser ? 'me' : ''}`}>
                        <span className="flag-box" style={{ width: 22, height: 17, fontSize: 7, textShadow: 'none' }}>{mt.h}</span>
                        <span className="grow truncate">{nationName(mt.h)}</span>
                        <span className="chip" style={{ direction: 'ltr' }}>{mt.played ? `${fa(mt.hg)} - ${fa(mt.ag)}` : 'VS'}</span>
                        <span className="grow truncate" style={{ textAlign: 'left' }}>{nationName(mt.a)}</span>
                        <span className="flag-box" style={{ width: 22, height: 17, fontSize: 7, textShadow: 'none' }}>{mt.a}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </Panel>
        </div>
      )}

      {tab === 'squad' && (
        <Panel title={`فهرست تیم ملی ${nation.name}`} icon={<Users size={16} />} action={<span className="chip">{fa(squad.length)} بازیکن</span>}>
          <div className="two-col">
            {[squad.slice(0, 12), squad.slice(12)].map((part, pi) => (
              <div key={pi} className="player-list">
                {part.map(pl => {
                  const clubId = pl.isUser ? p.clubId : pl.teamId
                  return (
                    <div key={pl.id} className={`player-row ${pl.isUser ? 'me' : ''}`}>
                      <span className={`pos-tag pos-${pl.pos}`}>{pl.pos}</span>
                      <span className="nm">{pl.name}{pl.isUser && <small>(تو)</small>}<small>{clubId ? teamLabel(clubId) : ''}</small></span>
                      <span className="ovr">{fa(pl.ovr)}</span>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </Panel>
      )}

      {tab === 'worldcup' && (
        <div className="home-col">
          {wc ? (
            <>
              <div className="season-banner">
                <div className="row wrap gap6">
                  <span className="chip chip-gold"><Trophy size={12} /> جام جهانی {fa(game.seasonStart + 1)}</span>
                  <span className="chip chip-lime">قهرمان: {nationName(wc.champion)}</span>
                  <span className="chip">نایب‌قهرمان: {nationName(wc.runnerUp)}</span>
                  {wc.userNation && <span className="chip chip-cyan">مسیر {nation.name}: {wc.userStage}</span>}
                </div>
                <h2 style={{ fontSize: 20 }}>{wc.champion === p.nationality ? 'تیم ملی کشورت قهرمان جهان شد! 🏆' : `قهرمان جهان: ${nationName(wc.champion)}`}</h2>
                {wc.champion === p.nationality && <p className="muted small">تو بخشی از تاریخی‌ترین لحظه فوتبال کشورت بودی.</p>}
              </div>
              <div className="two-col">
                <Panel title="مرحله گروهی" icon={<Globe size={16} />}>
                  <div className="player-list">
                    {wc.groups.map(g => (
                      <div key={g.name} className="player-row" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 4 }}>
                        <b className="small">گروه {g.name}</b>
                        {g.order.map((r, i) => (
                          <div key={r.c} className="row-between" style={{ width: '100%', fontSize: 11 }}>
                            <span><span className="muted" style={{ marginLeft: 5 }}>{fa(i + 1)}</span>{nationName(r.c)}</span>
                            <span className="muted">{fa(r.pts)} امتیاز • {fa(r.gf)}:{fa(r.ga)}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </Panel>
                <Panel title="مرحله حذفی" icon={<Trophy size={16} />}>
                  {wc.rounds.map((rd, i) => (
                    <div key={i} className="mb10">
                      <span className="chip tiny">{rd.name}</span>
                      <div className="player-list mt6">
                        {rd.ties.map((t, j) => (
                          <div key={j} className="player-row">
                            <span className="grow truncate" style={{ fontWeight: t.winner === p.nationality ? 800 : 400 }}>{nationName(t.h)}</span>
                            <span className="chip" style={{ direction: 'ltr' }}>{fa(t.hg)} - {fa(t.ag)}</span>
                            <span className="grow truncate" style={{ textAlign: 'left', fontWeight: t.winner === p.nationality ? 800 : 400 }}>{nationName(t.a)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </Panel>
              </div>
            </>
          ) : (
            <Panel title={`جام جهانی ${fa(game.seasonStart + 1)}`} icon={<Trophy size={16} />}>
              {isWorldCupYear(game) ? (
                <>
                  <p className="muted small">جام جهانی در پایان همین فصل برگزار می‌شود. با صعود تیم ملی و عملکرد خوب، شانس حضور و درخشش در بزرگ‌ترین تورنمنت جهان را داری.</p>
                  <div className="row wrap gap6 mt10">
                    <span className="chip chip-gold"><Trophy size={11} /> ۴۸ تیم</span>
                    <span className="chip">میزبان‌ها: آمریکا، مکزیک، کانادا</span>
                    <span className="chip">{q.qualified ? 'تیم ملی کشورت صعود کرده!' : 'تیم ملی کشورت باید صعود کند'}</span>
                  </div>
                </>
              ) : (
                <>
                  <p className="muted small">جام جهانی بعدی در تابستان {fa(Math.ceil((game.seasonStart + 1 - 2026) / 4) * 4 + 2026)} برگزار می‌شود. در فصل‌های آینده با تیم ملی برای صعود تلاش کن.</p>
                  <div className="row wrap gap6 mt10">
                    <span className="chip"><Clock size={11} /> جام جهانی بعدی: {fa(Math.ceil((game.seasonStart + 1 - 2026) / 4) * 4 + 2026)}</span>
                    <span className="chip">۴۸ تیم • ۱۲ گروه</span>
                  </div>
                </>
              )}
            </Panel>
          )}
        </div>
      )}
    </div>
  )
}
