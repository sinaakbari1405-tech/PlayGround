import { useMemo } from 'react'
import {
  Calendar, Play, FastForward, Zap, Trophy, Dumbbell, ArrowLeftRight, ClipboardList, Flag,
  Heart, Coins, Star, Newspaper, ChevronLeft, Users, Shield, Target, Activity, Home as HomeIcon,
  CircleDollarSign, TrendingUp, Clock, Medal, Swords, Building2, Award, Crown, Info, ArrowUpRight, CheckCircle2,
} from 'lucide-react'
import Scene3D from '../components/Scene3D.jsx'
import { Crest, PlayerAvatar, Panel, Btn, Bar, RatingBadge, Empty, fa, valFmt, wageFmt } from '../components/ui.jsx'
import { LEAGUE_INDEX, TEAM_INDEX } from '../data/football.js'
import { getNation } from '../data/nations.js'
import { getCityProfile } from '../data/cities.js'
import { POS_FA } from '../data/tactics.js'
import {
  getWeekFixtures, teamLabel, teamColors, getLeagueTable, getFixturesForClub,
} from '../engine/career.js'
import { avgRating } from '../engine/core.js'

const NEWS_ICON = {
  match: Swords, transfer: ArrowLeftRight, cup: Trophy, continental: Trophy, season: Medal,
  national: Flag, contract: ClipboardList, life: HomeIcon, sponsor: CircleDollarSign, staff: Users,
  fixture: Calendar, info: Info,
}

export default function HomeScreen({ game, act, setTab, openMatch, quickSim, onAdvanceWeek }) {
  const p = game.player
  const club = TEAM_INDEX[p.clubId]
  const league = LEAGUE_INDEX[p.leagueId]
  const profile = useMemo(() => getCityProfile(club?.city, { style: league?.confed === 'UEFA' ? 'europe' : league?.id === 'saudi' ? 'desert' : league?.id === 'mls' ? 'america' : 'iran' }, league?.country), [club, league])
  const weekFixtures = getWeekFixtures(game)
  const next = weekFixtures[0]
  const table = getLeagueTable(game, p.leagueId)
  const rank = table.findIndex(r => r.teamId === p.clubId) + 1
  const st = game.player.seasonStats
  const rating = avgRating(st)
  const leaguePos = table.slice(Math.max(0, rank - 4), Math.max(0, rank - 4) + 6)
  const isSeasonEnd = game.phase === 'seasonEnd'
  const summary = game.seasonSummary

  const quick = [
    { id: 'training', label: 'تمرین', icon: Dumbbell },
    { id: 'tactics', label: 'تاکتیک', icon: ClipboardList },
    { id: 'transfers', label: 'انتقالات', icon: ArrowLeftRight },
    { id: 'national', label: 'تیم ملی', icon: Flag },
    { id: 'life', label: 'زندگی', icon: Heart },
    { id: 'awards', label: 'جوایز', icon: Trophy },
    { id: 'squad', label: 'ترکیب', icon: Users },
    { id: 'league', label: 'جدول', icon: Shield },
  ]

  return (
    <div className="content">
      {isSeasonEnd && summary && (
        <div className="season-banner">
          <div className="row-between wrap">
            <div>
              <span className="chip chip-gold"><Trophy size={12} /> پایان فصل {summary.season}</span>
              <h2 style={{ fontSize: 22, marginTop: 6 }}>فصل را در رتبه {fa(summary.rank)} به پایان رساندی!</h2>
              <p className="muted small">جایگاه باشگاه: {teamLabel(p.clubId)} • {league.name}</p>
            </div>
            <Btn variant="gold" size="lg" onClick={() => setTab('awards')}><Medal size={17} /> مشاهده مراسم پایان فصل</Btn>
          </div>
          {summary.prizes?.length > 0 && <div className="row wrap gap6">{summary.prizes.map((pr, i) => <span key={i} className="chip chip-gold"><Trophy size={11} /> {pr.name}</span>)}</div>}
        </div>
      )}

      <div className="home-grid">
        <div className="home-col">
          <div className="hero-scene">
            <Scene3D variant="city" profile={profile} />
            <div className="scene-overlay">
              <span className="chip chip-cyan"><Building2 size={11} /> {profile.fa} • {club?.stadium}</span>
              <h2>باشگاه {club?.nameFa}</h2>
              <div className="row wrap gap6">
                <span className="chip chip-lime">{league.name}</span>
                <span className="chip">رتبه {fa(rank)} از {fa(league.teams.length)}</span>
                <span className="chip">ظرفیت {fa(club?.capacity?.toLocaleString('en-US') || '—')}</span>
              </div>
            </div>
          </div>

          {isSeasonEnd ? (
            <div className="next-match-card">
              <div className="nm-top"><span className="chip chip-gold"><Clock size={11} /> فصل {game.seasonLabel} به پایان رسید</span></div>
              <p className="muted small">برای شروع فصل بعد و دیدن خلاصه جوایز به صفحه جوایز برو.</p>
              <div className="nm-actions"><Btn variant="gold" onClick={() => setTab('awards')}><Medal size={16} /> مراسم پایان فصل</Btn></div>
            </div>
          ) : next ? (
            <div className="next-match-card">
              <div className="nm-top">
                <span className="chip chip-lime"><Calendar size={11} /> بازی بعدی • {next.title}</span>
                <span className="chip">{next.sub}</span>
                {weekFixtures.length > 1 && <span className="chip chip-pink">{fa(weekFixtures.length)} بازی در این هفته</span>}
              </div>
              <div className="nm-teams">
                <div className="nm-team">
                  <Crest id={next.homeId} size={50} />
                  <b>{teamLabel(next.homeId)}</b>
                  <small className="muted tiny">{next.home ? 'باشگاه تو (میزبان)' : 'میزبان'}</small>
                </div>
                <div className="nm-vs">VS</div>
                <div className="nm-team">
                  <Crest id={next.awayId} size={50} />
                  <b>{teamLabel(next.awayId)}</b>
                  <small className="muted tiny">{!next.home ? 'باشگاه تو (میهمان)' : 'میهمان'}</small>
                </div>
              </div>
              <div className="nm-meta">
                <span className="chip"><Star size={11} /> قدرت حریف: {fa(TEAM_INDEX[next.oppId]?.rating || Math.round(TEAM_INDEX[next.oppId]?.players.slice(0, 11).reduce((s, x) => s + x.ovr, 0) / 11))}</span>
                <span className="chip"><Zap size={11} /> انرژی تو: {fa(Math.round(p.energy))}٪</span>
                <span className="chip">{next.home ? 'میزبانی' : 'خارج از خانه'}</span>
              </div>
              <div className="nm-actions">
                <Btn variant="primary" onClick={() => openMatch(next)}><Play size={16} /> ورود به مسابقه</Btn>
                <Btn variant="cyan" onClick={() => quickSim(next)}><FastForward size={16} /> شبیه‌سازی سریع</Btn>
              </div>
            </div>
          ) : (
            <div className="next-match-card">
              <div className="nm-top">
                <span className="chip chip-cyan"><CheckCircle2 size={11} /> هفته {fa(game.week + 1)} آماده پایان است</span>
                <span className="chip">فصل {game.seasonLabel}</span>
              </div>
              <p className="muted small">بازی‌های این هفته را انجام دادی. با پایان هفته، نتایج سایر لیگ‌ها و جام‌ها شبیه‌سازی می‌شود و هفته بعد شروع می‌شود.</p>
              <div className="nm-actions">
                <Btn variant="primary" onClick={onAdvanceWeek}><ChevronLeft size={17} /> پایان هفته و ادامه</Btn>
                {game.week < 37 && <Btn variant="ghost" onClick={() => setTab('calendar')}><Calendar size={15} /> تقویم</Btn>}
              </div>
            </div>
          )}

          <Panel title="وضعیت بازیکن" icon={<Activity size={16} />} action={<Btn size="xs" variant="ghost" onClick={() => setTab('squad')}>پروفایل کامل <ChevronLeft size={12} /></Btn>}>
            <div className="row wrap gap14" style={{ alignItems: 'flex-start' }}>
              <PlayerAvatar skin={p.skin} hair={p.hair} boot={p.boot} size={64} pos={p.pos} />
              <div className="grow">
                <div className="row wrap gap6">
                  <b style={{ fontSize: 17 }}>{p.name}</b>
                  <span className={`pos-tag pos-${p.pos}`}>{p.pos}</span>
                  <span className="chip chip-lime">OVR {fa(p.ovr)}</span>
                  <span className="chip">سن {fa(p.age)}</span>
                  <span className="chip">پتانسیل {fa(p.potential)}</span>
                </div>
                <div className="muted small mt6">{POS_FA[p.pos]} • {getNation(p.nationality).name} • #{fa(p.number)} • {p.foot === 'L' ? 'چپ‌پا' : 'راست‌پا'} • قد {fa(p.height)} سانتی‌متر</div>
                <div className="two-col mt10" style={{ gap: 10 }}>
                  <Bar label="انرژی" value={p.energy} color={p.energy > 55 ? 'lime' : p.energy > 25 ? 'gold' : 'red'} showVal />
                  <Bar label="روحیه" value={p.morale} color="cyan" showVal />
                </div>
              </div>
            </div>
            <div className="dash-player-grid mt14">
              <div className="mini-stat"><b>{fa(st.goals)}</b><small>گل</small></div>
              <div className="mini-stat"><b>{fa(st.assists)}</b><small>پاس گل</small></div>
              <div className="mini-stat"><b>{fa(st.apps)}</b><small>بازی</small></div>
              <div className="mini-stat"><b>{fa(rating ? rating.toFixed(2) : '0')}</b><small>میانگین نمره</small></div>
            </div>
            <div className="row wrap gap6 mt10">
              <span className="chip"><Coins size={11} /> موجودی: {valFmt(p.balance)}</span>
              <span className="chip"><CircleDollarSign size={11} /> دستمزد: {wageFmt(p.contract.wage)} / هفته</span>
              <span className="chip"><ClipboardList size={11} /> قرارداد: {fa(p.contract.years)} فصل</span>
              <span className="chip"><Star size={11} /> شهرت: {fa(Math.round(p.fame))}</span>
            </div>
          </Panel>

          <Panel title="دسترسی سریع" icon={<Zap size={16} />}>
            <div className="quick-grid">
              {quick.map(q => <button key={q.id} className="quick-btn" onClick={() => setTab(q.id)}><q.icon size={19} /><span>{q.label}</span></button>)}
            </div>
          </Panel>

          <Panel title="جدول لیگ" icon={<Shield size={16} />} action={<Btn size="xs" variant="ghost" onClick={() => setTab('league')}>جدول کامل <ChevronLeft size={12} /></Btn>}>
            <div className="mini-table">
              {leaguePos.map(r => {
                const rk = table.findIndex(x => x.teamId === r.teamId) + 1
                return (
                  <div key={r.teamId} className={`mini-row ${r.teamId === p.clubId ? 'me' : ''}`}>
                    <span className={`rank ${rk <= 3 ? 'rank-' + rk : ''}`}>{fa(rk)}</span>
                    <Crest id={r.teamId} size={20} />
                    <span className="truncate">{teamLabel(r.teamId)}</span>
                    <span className="muted tiny">{fa(r.p)} بازی</span>
                    <b>{fa(r.gf)}:{fa(r.ga)}</b>
                    <span className="pts">{fa(r.pts)}</span>
                  </div>
                )
              })}
            </div>
          </Panel>
        </div>

        <div className="home-col">
          <Panel title="اخبار و پیام‌ها" icon={<Newspaper size={16} />}>
            <div className="news-list">
              {(game.news || []).slice(0, 7).map((n, i) => {
                const Ic = NEWS_ICON[n.type] || Info
                return (
                  <div className="news-item" key={i}>
                    <span className="news-icon"><Ic size={15} /></span>
                    <div className="grow">
                      <b>{n.title}</b>
                      <p>{n.text}</p>
                      <small>فصل {n.season || game.seasonLabel} • هفته {fa((n.week ?? 0) + 1)}</small>
                    </div>
                  </div>
                )
              })}
              {(!game.news || !game.news.length) && <Empty>خبری نیست.</Empty>}
            </div>
          </Panel>

          <Panel title="پیشرفت فصل" icon={<TrendingUp size={16} />}>
            <Bar label={`هفته ${fa(Math.min(game.week + 1, 38))} از ۳۸`} value={Math.min(game.week + 1, 38)} max={38} color="lime" showVal={false} />
            <div className="row wrap gap6 mt10">
              <span className="chip"><Trophy size={11} /> جام حذفی: {game.world.cups[p.leagueId]?.champion ? (game.world.cups[p.leagueId].champion === p.clubId ? 'قهرمان!' : 'پایان‌یافته') : (getCupAlive(game) ? 'در حال رقابت' : 'حذف‌شده')}</span>
              <span className="chip"><Star size={11} /> لیگ قهرمانان/نخبگان: {contStatus(game)}</span>
            </div>
            <div className="mt10">
              <b className="small">۵ بازی اخیر باشگاه</b>
              <div className="form-dots mt6">
                {(game.tables[p.leagueId]?.[p.clubId]?.form || []).slice(-5).map((f, i) => <i key={i} className={`fd fd-${f}`}>{f === 'W' ? 'ب' : f === 'D' ? 'ت' : 'ش'}</i>)}
                {!(game.tables[p.leagueId]?.[p.clubId]?.form || []).length && <span className="muted tiny">هنوز بازی‌ای انجام نشده</span>}
              </div>
            </div>
          </Panel>

          <Panel title={`مقابل بعدی‌ها`} icon={<Calendar size={16} />}>
            <div className="cal-list">
              {getFixturesForClub(game).filter(f => !f.played).slice(0, 4).map(f => (
                <div className="cal-row" key={f.week}>
                  <span className="wk">هفته {fa(f.week + 1)}</span>
                  <span className="opp"><Crest id={f.oppId} size={20} /><span className="truncate">{f.home ? 'میزبانی' : 'خارج'} مقابل {teamLabel(f.oppId)}</span></span>
                  {f.week === game.week && <span className="chip chip-lime">بعدی</span>}
                </div>
              ))}
              {!getFixturesForClub(game).some(f => !f.played) && <Empty>بازی باقی‌مانده‌ای در لیگ نیست.</Empty>}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function getCupAlive(game) {
  const cup = game.world.cups[game.player.leagueId]
  if (!cup || cup.champion) return false
  const round = cup.rounds[cup.currentRound]
  return !!round?.ties.find(t => !t.winner && (t.h === game.player.clubId || t.a === game.player.clubId))
}
function contStatus(game) {
  const lid = game.player.leagueId
  const comp = game.world.continental[LEAGUE_INDEX[lid]?.confed]
  if (!comp) return '—'
  if (comp.champion) return comp.champion === game.player.clubId ? 'قهرمان!' : 'پایان‌یافته'
  if (comp.userTeam !== game.player.clubId) return 'حاضر نیستی'
  return `مرحله لیگ — هفته ${fa(comp.currentRound + 1)}`
}
