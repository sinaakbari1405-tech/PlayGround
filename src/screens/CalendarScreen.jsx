import { useState } from 'react'
import { Calendar, Trophy, Globe, Play, FastForward, Clock, ChevronLeft, CircleDot } from 'lucide-react'
import { Crest, Panel, Btn, Tabs, Empty, FormDots, fa } from '../components/ui.jsx'
import { LEAGUE_INDEX, TEAM_INDEX } from '../data/football.js'
import {
  getFixturesForClub, getWeekFixtures, teamLabel, getLeagueTable, CUP_WEEKS, CONT_WEEKS, faNum,
} from '../engine/career.js'
import { continentalTable } from '../engine/world.js'

export default function CalendarScreen({ game, openMatch, quickSim }) {
  const p = game.player
  const [tab, setTab] = useState('fixtures')
  const fixtures = getFixturesForClub(game)
  const weekFixtures = getWeekFixtures(game)
  const league = LEAGUE_INDEX[p.leagueId]
  const cup = game.world.cups[p.leagueId]
  const confed = league?.confed
  const comp = game.world.continental[confed]
  const contTable = comp ? continentalTable(game, confed) : []

  return (
    <div className="content">
      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'fixtures', label: 'برنامه لیگ', icon: <Calendar size={14} /> },
        { id: 'cup', label: league.cup, icon: <Trophy size={14} /> },
        { id: 'continental', label: comp?.name || 'رقابت قاره‌ای', icon: <Globe size={14} /> },
      ]} />

      {tab === 'fixtures' && (
        <Panel title={`برنامه کامل ${p.teamName} — ${league.name}`} icon={<Calendar size={16} />} action={<span className="chip">فصل {game.seasonLabel} • هفته {fa(Math.min(game.week + 1, 38))}</span>}>
          {weekFixtures.length > 0 && (
            <div className="next-match-card mb10">
              <div className="nm-top"><span className="chip chip-lime"><Clock size={11} /> بازی در انتظار این هفته</span></div>
              {weekFixtures.map(f => (
                <div key={f.id} className="row-between wrap">
                  <div className="row gap6"><Crest id={f.homeId} size={24} /><b className="small">{teamLabel(f.homeId)}</b><span className="muted tiny">VS</span><b className="small">{teamLabel(f.awayId)}</b><Crest id={f.awayId} size={24} /></div>
                  <div className="row gap4">
                    <span className="chip chip-cyan">{f.title} • {f.sub}</span>
                    <Btn size="xs" variant="primary" onClick={() => openMatch(f)}><Play size={12} /> بازی</Btn>
                    <Btn size="xs" onClick={() => quickSim(f)}><FastForward size={12} /> سریع</Btn>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="cal-list">
            {fixtures.map(f => {
              let res = null
              if (f.played) {
                const us = f.home ? f.hg : f.ag, them = f.home ? f.ag : f.hg
                res = us > them ? 'W' : us === them ? 'D' : 'L'
              }
              const isCurrent = f.week === game.week && !f.played
              return (
                <div key={f.week} className={`cal-row ${isCurrent ? 'current' : ''}`}>
                  <span className="wk">هفته {fa(f.week + 1)}</span>
                  <span className="opp">
                    <Crest id={f.oppId} size={22} />
                    <span className="truncate">{f.home ? 'میزبانی' : 'خارج از خانه'} — {teamLabel(f.oppId)}</span>
                    {isCurrent && <span className="chip chip-lime tiny">بازی بعدی</span>}
                  </span>
                  {f.played ? <span className={`res ${res}`} style={{ direction: 'ltr' }}>{fa(f.home ? f.hg : f.ag)} - {fa(f.home ? f.ag : f.hg)}</span> : <span className="muted tiny">—</span>}
                </div>
              )
            })}
            {!fixtures.length && <Empty>برنامه‌ای موجود نیست.</Empty>}
          </div>
        </Panel>
      )}

      {tab === 'cup' && (
        <div className="two-col">
          <Panel title={league.cup} icon={<Trophy size={16} />} action={<span className="chip chip-gold">جام حذفی {league.country}</span>}>
            {!cup ? <Empty>در این جام شرکت نداری.</Empty> : (
              <>
                <div className="row wrap gap6 mb10">
                  <span className="chip">مرحله فعلی: {cup.rounds[cup.currentRound]?.name || (cup.champion ? 'پایان‌یافته' : '—')}</span>
                  {cup.champion && <span className="chip chip-gold"><Trophy size={11} /> قهرمان: {teamLabel(cup.champion)}</span>}
                  {cup.champion === p.clubId && <span className="chip chip-lime">تو قهرمان شدی!</span>}
                </div>
                {cup.rounds.map((round, ri) => (
                  <div key={ri} className="mb10">
                    <b className="small">{round.name}</b>
                    <div className="player-list mt6">
                      {round.ties.map((t, i) => {
                        const isUser = t.h === p.clubId || t.a === p.clubId
                        return (
                          <div key={i} className={`player-row ${isUser ? 'me' : ''}`}>
                            <Crest id={t.h} size={20} /><span className="grow truncate">{teamLabel(t.h)}</span>
                            <span className="chip" style={{ direction: 'ltr' }}>{t.hg != null ? `${fa(t.hg)} - ${fa(t.ag)}` : 'VS'}</span>
                            <span className="grow truncate" style={{ textAlign: 'left' }}>{teamLabel(t.a)}</span><Crest id={t.a} size={20} />
                            {t.winner && <span className="chip chip-green tiny">صعود: {teamLabel(t.winner)}</span>}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </>
            )}
          </Panel>
          <Panel title="تقویم جام حذفی" icon={<CircleDot size={16} />}>
            <div className="player-list">
              {CUP_WEEKS.map((w, i) => (
                <div key={w} className={`cal-row ${game.week === w ? 'current' : ''}`}>
                  <span className="wk">هفته {fa(w + 1)}</span>
                  <span className="opp">{i === 0 ? 'یک‌هشتم نهایی' : i === 1 ? 'یک‌چهارم نهایی' : i === 2 ? 'نیمه‌نهایی' : 'فینال'}</span>
                  {game.week > w ? <span className="chip chip-green tiny">برگزار شد</span> : <span className="chip tiny">پیش رو</span>}
                </div>
              ))}
            </div>
            <p className="muted small mt10">در صورت صعود، بازی‌های جام در هفته‌های مشخص‌شده در کنار لیگ برگزار می‌شود.</p>
          </Panel>
        </div>
      )}

      {tab === 'continental' && (
        <Panel title={comp ? comp.name : 'رقابت قاره‌ای'} icon={<Globe size={16} />} action={comp ? <span className="chip" style={{ color: comp.color }}>{comp.short}</span> : null}>
          {!comp ? <Empty>لیگ تو رقابت قاره‌ای ندارد.</Empty> : (
            <>
              <div className="row wrap gap6 mb10">
                <span className="chip">مرحله لیگ • هفته {fa(Math.min(comp.currentRound + 1, comp.rounds))} از {fa(comp.rounds)}</span>
                <span className="chip">{fa(comp.teams.length)} تیم</span>
                {comp.champion && <span className="chip chip-gold"><Trophy size={11} /> قهرمان: {teamLabel(comp.champion)}</span>}
                {comp.userTeam === p.clubId ? <span className="chip chip-lime">باشگاه تو در رقابت است</span> : <span className="chip chip-red">باشگاه تو حاضر نیست</span>}
              </div>
              <p className="muted small mb10">{comp.format}</p>
              <div className="table-wrap">
                <table className="tbl">
                  <thead><tr><th>رتبه</th><th>تیم</th><th>بازی</th><th>برد</th><th>تساوی</th><th>باخت</th><th>تفاضل</th><th>امتیاز</th></tr></thead>
                  <tbody>
                    {(comp.finalTable || contTable).slice(0, 36).map((r, i) => (
                      <tr key={r.teamId} className={r.teamId === p.clubId ? 'me' : ''}>
                        <td className={`rank-cell ${i < 3 ? 'rank-' + (i + 1) : ''}`}>{fa(i + 1)}</td>
                        <td><div className="team-cell"><Crest id={r.teamId} size={22} /><span>{teamLabel(r.teamId)}<small>{TEAM_INDEX[r.teamId]?.name}</small></span></div></td>
                        <td>{fa(r.p)}</td><td>{fa(r.w)}</td><td>{fa(r.d)}</td><td>{fa(r.l)}</td>
                        <td>{fa(r.gd > 0 ? '+' + r.gd : r.gd)}</td><td><b>{fa(r.pts)}</b></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {comp.champion && comp.knockout?.length > 0 && (
                <div className="mt14">
                  <b className="small">مرحله حذفی</b>
                  {comp.knockout.map((rd, i) => (
                    <div key={i} className="mt6">
                      <span className="chip tiny">{rd.name}</span>
                      <div className="player-list mt6">
                        {rd.ties.map((t, j) => (
                          <div key={j} className="player-row">
                            <Crest id={t.h} size={18} /><span className="grow truncate">{teamLabel(t.h)}</span>
                            <span className="chip" style={{ direction: 'ltr' }}>{fa(t.hg)} - {fa(t.ag)}</span>
                            <span className="grow truncate" style={{ textAlign: 'left' }}>{teamLabel(t.a)}</span><Crest id={t.a} size={18} />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </Panel>
      )}
    </div>
  )
}
