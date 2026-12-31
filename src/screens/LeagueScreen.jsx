import { useMemo, useState } from 'react'
import { Shield, ListOrdered, Target, Calendar, Trophy, ChevronRight, ChevronLeft, Star, Users, Goal, Medal } from 'lucide-react'
import { Crest, Panel, Btn, Tabs, FormDots, RatingBadge, Empty, fa, valFmt } from '../components/ui.jsx'
import { LEAGUES, LEAGUE_INDEX, TEAM_INDEX } from '../data/football.js'
import { getLeagueTable, leagueName, teamLabel } from '../engine/career.js'
import { topScorers, topAssists, topKeepers } from '../engine/stats.js'

export default function LeagueScreen({ game }) {
  const p = game.player
  const [leagueId, setLeagueId] = useState(p.leagueId)
  const [tab, setTab] = useState('table')
  const [round, setRound] = useState(Math.min(game.week, (game.world.leagues[p.leagueId]?.fixtures?.length || 1) - 1))
  const league = LEAGUE_INDEX[leagueId]
  const table = useMemo(() => getLeagueTable(game, leagueId), [game, leagueId])
  const scorers = useMemo(() => topScorers(game, leagueId, 20), [game, leagueId])
  const assists = useMemo(() => topAssists(game, leagueId, 15), [game, leagueId])
  const keepers = useMemo(() => topKeepers(game, leagueId, 10), [game, leagueId])
  const fixtures = game.world.leagues[leagueId]?.fixtures || []
  const roundIdx = Math.min(round, fixtures.length - 1)
  const roundFixtures = fixtures[roundIdx] || []

  return (
    <div className="content">
      <Panel>
        <div className="row wrap gap6" style={{ overflowX: 'auto', paddingBottom: 2 }}>
          {LEAGUES.map(l => (
            <button key={l.id} className={`tab ${leagueId === l.id ? 'active' : ''}`} onClick={() => { setLeagueId(l.id); setRound(Math.min(game.week, (game.world.leagues[l.id]?.fixtures?.length || 1) - 1)) }}>
              <span className="crest" style={{ width: 16, height: 16, background: l.color, boxShadow: 'none' }} />
              {l.name}
            </button>
          ))}
        </div>
        <div className="row wrap gap6 mt10">
          <span className="chip chip-cyan">{league.country}</span>
          <span className="chip">{league.confed === 'UEFA' ? 'اروپا (یوفا)' : league.confed === 'AFC' ? 'آسیا (ای‌اف‌سی)' : 'کونکاکاف'}</span>
          <span className="chip"><Trophy size={11} /> {league.cup}</span>
          <span className="chip"><Users size={11} /> {fa(league.teams.length)} تیم</span>
          <span className="chip">قهرمان فعلی جدول: {teamLabel(table[0]?.teamId)}</span>
        </div>
      </Panel>

      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'table', label: 'جدول رده‌بندی', icon: <ListOrdered size={14} /> },
        { id: 'scorers', label: 'آقای گل', icon: <Target size={14} /> },
        { id: 'assists', label: 'پاس گل و کلین‌شیت', icon: <Star size={14} /> },
        { id: 'fixtures', label: 'بازی‌ها و نتایج', icon: <Calendar size={14} /> },
      ]} />

      {tab === 'table' && (
        <Panel title={`جدول ${league.name}`} icon={<Shield size={16} />} action={<span className="chip">فصل {game.seasonLabel}</span>}>
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr><th>رتبه</th><th>تیم</th><th>بازی</th><th>برد</th><th>تساوی</th><th>باخت</th><th>گل زده</th><th>گل خورده</th><th>تفاضل</th><th>امتیاز</th><th>۵ بازی اخیر</th></tr>
              </thead>
              <tbody>
                {table.map((r, i) => {
                  const isMe = r.teamId === p.clubId
                  const zone = i < (leagueId === 'iran' || leagueId === 'saudi' ? 4 : 4) ? 'zone-ucl' : i >= table.length - 3 ? 'zone-rel' : ''
                  return (
                    <tr key={r.teamId} className={`${isMe ? 'me' : ''}`}>
                      <td className={`rank-cell ${i < 3 ? 'rank-' + (i + 1) : ''} ${zone}`}>{fa(i + 1)}</td>
                      <td><div className="team-cell"><Crest id={r.teamId} size={24} /><span>{TEAM_INDEX[r.teamId]?.nameFa}<small>{TEAM_INDEX[r.teamId]?.name}</small></span></div></td>
                      <td>{fa(r.p)}</td><td>{fa(r.w)}</td><td>{fa(r.d)}</td><td>{fa(r.l)}</td><td>{fa(r.gf)}</td><td>{fa(r.ga)}</td>
                      <td className={r.gd > 0 ? 'green' : r.gd < 0 ? 'red' : ''}>{fa(r.gd > 0 ? '+' + r.gd : r.gd)}</td>
                      <td><b>{fa(r.pts)}</b></td>
                      <td><FormDots form={r.form} /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="row wrap gap6 mt10 tiny muted">
            <span><i style={{ display: 'inline-block', width: 8, height: 8, background: 'var(--cyan)', borderRadius: 2, marginLeft: 4 }} /> صعود به رقابت‌های قاره‌ای</span>
            <span><i style={{ display: 'inline-block', width: 8, height: 8, background: 'var(--red)', borderRadius: 2, marginLeft: 4 }} /> منطقه سقوط</span>
          </div>
        </Panel>
      )}

      {tab === 'scorers' && (
        <Panel title={`آقای گل ${league.name}`} icon={<Target size={16} />} action={<span className="chip">آمار فصل {game.seasonLabel}</span>}>
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>رتبه</th><th>بازیکن</th><th>تیم</th><th>بازی</th><th>گل</th><th>پاس گل</th><th>نمره</th></tr></thead>
              <tbody>
                {scorers.map((s, i) => (
                  <tr key={s.playerId || i} className={s.playerId === 'USER' ? 'me' : ''}>
                    <td className={i < 3 ? 'rank-cell rank-' + (i + 1) : 'rank-cell'}>{fa(i + 1)}</td>
                    <td style={{ textAlign: 'right' }}><b>{s.name}</b>{s.playerId === 'USER' && <span className="chip chip-lime tiny" style={{ marginRight: 6 }}>تو</span>}</td>
                    <td><div className="team-cell" style={{ minWidth: 100 }}><Crest id={s.teamId} size={20} /><span>{teamLabel(s.teamId)}</span></div></td>
                    <td>{fa(s.apps)}</td>
                    <td><b className="lime">{fa(s.goals)}</b></td>
                    <td>{fa(s.assists)}</td>
                    <td><RatingBadge value={s.ratingAvg || 0} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'assists' && (
        <div className="two-col">
          <Panel title="برترین پاس‌گل‌ها" icon={<Star size={16} />}>
            <div className="player-list">
              {assists.map((s, i) => (
                <div key={s.playerId || i} className={`player-row ${s.playerId === 'USER' ? 'me' : ''}`}>
                  <span className="rank-cell">{fa(i + 1)}</span>
                  <span className="nm">{s.name}<small>{teamLabel(s.teamId)}</small></span>
                  <span className="chip chip-cyan">{fa(s.assists)} پاس گل</span>
                  <span className="muted tiny">{fa(s.goals)} گل</span>
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="دروازه‌بانان برتر (کلین‌شیت)" icon={<Goal size={16} />}>
            <div className="player-list">
              {keepers.map((s, i) => (
                <div key={s.playerId || i} className="player-row">
                  <span className="rank-cell">{fa(i + 1)}</span>
                  <span className="nm">{s.name}<small>{teamLabel(s.teamId)}</small></span>
                  <span className="chip chip-green">{fa(s.cleanSheets)} کلین‌شیت</span>
                  <RatingBadge value={s.ratingAvg || 0} />
                </div>
              ))}
            </div>
          </Panel>
        </div>
      )}

      {tab === 'fixtures' && (
        <Panel title={`بازی‌های هفته ${fa(roundIdx + 1)}`} icon={<Calendar size={16} />}
          action={
            <div className="row gap4">
              <Btn size="xs" variant="ghost" disabled={roundIdx <= 0} onClick={() => setRound(roundIdx - 1)}><ChevronRight size={14} /> هفته قبل</Btn>
              <Btn size="xs" variant="ghost" disabled={roundIdx >= fixtures.length - 1} onClick={() => setRound(roundIdx + 1)}>هفته بعد <ChevronLeft size={14} /></Btn>
            </div>
          }>
          <div className="player-list">
            {roundFixtures.map((mt, i) => {
              const played = mt.played
              const isUser = mt.h === p.clubId || mt.a === p.clubId
              return (
                <div key={i} className={`player-row ${isUser ? 'me' : ''}`} style={{ padding: '9px 10px' }}>
                  <div className="row grow gap6" style={{ justifyContent: 'space-between' }}>
                    <div className="row gap6 grow" style={{ justifyContent: 'flex-end' }}>
                      <span className="truncate">{teamLabel(mt.h)}</span><Crest id={mt.h} size={22} />
                    </div>
                    <span className="chip" style={{ direction: 'ltr', minWidth: 58, justifyContent: 'center' }}>{played ? `${fa(mt.hg)} - ${fa(mt.ag)}` : 'VS'}</span>
                    <div className="row gap6 grow">
                      <Crest id={mt.a} size={22} /><span className="truncate">{teamLabel(mt.a)}</span>
                    </div>
                  </div>
                </div>
              )
            })}
            {!roundFixtures.length && <Empty>بازی‌ای در این هفته نیست.</Empty>}
          </div>
        </Panel>
      )}
    </div>
  )
}
