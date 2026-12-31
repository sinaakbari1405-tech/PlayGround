import { useMemo, useState } from 'react'
import { Trophy, Medal, Star, Target, Shield, Users, ArrowLeftRight, Crown, Calendar, ChevronLeft, Sparkles, Award, TrendingUp } from 'lucide-react'
import Scene3D from '../components/Scene3D.jsx'
import { Crest, Panel, Btn, Tabs, RatingBadge, Empty, fa } from '../components/ui.jsx'
import { LEAGUE_INDEX, TEAM_INDEX } from '../data/football.js'
import { getCityProfile } from '../data/cities.js'
import { computeAwards, leagueAwards, startNextSeason, teamLabel, faNum, nationName } from '../engine/career.js'
import { avgRating } from '../engine/core.js'

export default function AwardsScreen({ game, act, onNav }) {
  const p = game.player
  const [tab, setTab] = useState('bd')
  const isEnd = game.phase === 'seasonEnd'
  const awards = useMemo(() => game.awards || computeAwards(game), [game])
  const lAwards = useMemo(() => game.seasonSummary?.leagueAwards || leagueAwards(game, p.leagueId), [game])
  const summary = game.seasonSummary
  const league = LEAGUE_INDEX[p.leagueId]
  const club = TEAM_INDEX[p.clubId]
  const profile = getCityProfile(club?.city, { style: league?.confed === 'UEFA' ? 'europe' : league?.id === 'saudi' ? 'desert' : league?.id === 'mls' ? 'america' : 'iran' }, league?.country)
  const list = awards.ballonDor || []
  const top3 = list.slice(0, 3)
  const winners = awards.winners || {}
  const wc = summary?.worldCup || game.national.worldCup

  return (
    <div className="content">
      {isEnd && summary && (
        <div className="season-banner">
          <div className="row-between wrap">
            <div>
              <span className="chip chip-gold"><Trophy size={12} /> پایان فصل {summary.season}</span>
              <h2 style={{ fontSize: 22, marginTop: 6 }}>{p.name} — فصل {summary.season} با {p.teamName}</h2>
              <p className="muted small">رتبه لیگ: {fa(summary.rank)} • قهرمان لیگ: {teamLabel(summary.champion)} • قهرمان {summary.cupName}: {summary.cupChampion ? teamLabel(summary.cupChampion) : '—'}</p>
            </div>
            <Btn variant="primary" size="lg" onClick={() => { const r = act(g => { startNextSeason(g); return { ok: true, msg: `فصل ${g.seasonLabel} آغاز شد!` } }); if (r?.ok) { onNav?.('home'); window.scrollTo({ top: 0, behavior: 'auto' }) } }}><ChevronLeft size={17} /> شروع فصل بعد</Btn>
          </div>
          {summary.prizes?.length > 0 && (
            <div className="row wrap gap6">
              {summary.prizes.map((pr, i) => <span key={i} className="chip chip-gold"><Trophy size={11} /> {pr.name}</span>)}
            </div>
          )}
          {wc && (
            <div className="row wrap gap6">
              <span className="chip chip-gold"><Crown size={11} /> جام جهانی: {nationName(wc.champion)}</span>
              <span className="chip">مسیر {nationName(p.nationality)}: {wc.userStage}</span>
            </div>
          )}
        </div>
      )}

      <div className="hero-scene" style={{ height: 200 }}>
        <Scene3D variant="ceremony" profile={profile} colors={club?.colors} />
        <div className="scene-overlay">
          <span className="chip chip-gold"><Sparkles size={11} /> {isEnd ? 'مراسم اهدای جوایز فصل' : 'پیش‌بینی جوایز فصل'}</span>
          <h2>{isEnd ? 'شب ستاره‌ها — توپ طلا' : 'در مسیر توپ طلا'}</h2>
          <p className="muted small">{isEnd ? `برندگان جوایز فردی فصل ${summary?.season} مشخص شدند.` : 'عملکرد فعلی بازیکنان جهان در این فصل؛ جوایز نهایی در پایان فصل اهدا می‌شود.'}</p>
        </div>
      </div>

      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'bd', label: 'توپ طلا (۳۰ نفر)', icon: <Trophy size={14} /> },
        { id: 'winners', label: 'برندگان جوایز', icon: <Medal size={14} /> },
        { id: 'league', label: `جوایز ${league.name}`, icon: <Star size={14} /> },
        { id: 'stats', label: 'کارنامه من', icon: <TrendingUp size={14} /> },
      ]} />

      {tab === 'bd' && (
        <>
          <div className="podium">
            {[top3[1], top3[0], top3[2]].map((pl, idx) => pl && (
              <div key={pl.playerId || idx} className={`podium-card ${pl === top3[0] ? 'first' : pl === top3[1] ? 'second' : 'third'}`}>
                <span className="podium-medal">{pl === top3[0] ? <Crown size={17} /> : fa(pl.rank)}</span>
                <Crest id={pl.teamId} size={pl === top3[0] ? 46 : 36} />
                <b style={{ fontSize: 13 }}>{pl.name} {pl.isUser && <span className="chip chip-lime tiny">تو</span>}</b>
                <small className="muted tiny">{teamLabel(pl.teamId)} • {pl.leagueName}</small>
                <div className="row wrap gap4" style={{ justifyContent: 'center' }}>
                  <span className="chip tiny">{fa(pl.goals)} گل</span><span className="chip tiny">{fa(pl.assists)} پاس گل</span>
                </div>
                <b className="gold">{fa(pl.score.toFixed(0))} امتیاز</b>
              </div>
            ))}
          </div>
          <Panel title={`نامزدهای توپ طلا ${isEnd ? summary?.season : ''}`} icon={<Trophy size={16} />} action={awards.userRank ? <span className="chip chip-lime">رتبه تو: {fa(awards.userRank)}</span> : <span className="chip">تو در ۳۰ نفر نیستی</span>}>
            <div className="award-list">
              {list.map(pl => (
                <div key={pl.playerId} className={`award-row ${pl.isUser ? 'me' : ''} ${pl.rank <= 3 ? 'top' + pl.rank : ''}`}>
                  <span className="award-rank">{pl.rank === 1 ? <Trophy size={14} /> : fa(pl.rank)}</span>
                  <Crest id={pl.teamId} size={24} />
                  <span className="nm">{pl.name}{pl.isUser && <span className="chip chip-lime tiny" style={{ marginRight: 5 }}>تو</span>}<small>{pl.pos} • {teamLabel(pl.teamId)} • {pl.leagueName}</small></span>
                  <span className="goals">{fa(pl.goals)} گل / {fa(pl.assists)} پاس</span>
                  <RatingBadge value={pl.ratingAvg || 0} />
                  <span className="score">{fa(pl.score.toFixed(0))}</span>
                </div>
              ))}
            </div>
            <p className="muted tiny mt10">۳۰ نامزد برتر بر اساس گل، پاس گل، میانگین نمره، جایگاه تیمی و عملکرد قاره‌ای/ملی انتخاب می‌شوند. کاربر با عملکرد خوب جای یکی از ۳۰ نفر را می‌گیرد.</p>
          </Panel>
        </>
      )}

      {tab === 'winners' && (
        <div className="three-col">
          {[
            ['توپ طلا', winners.ballonDor, <Trophy size={15} />], ['بهترین بازیکن جوان', winners.bestYoung, <Sparkles size={15} />],
            ['بهترین دروازه‌بان', winners.bestGK, <Shield size={15} />], ['بهترین مدافع', winners.bestDEF, <Shield size={15} />],
            ['بهترین هافبک', winners.bestMID, <Users size={15} />], ['بهترین مهاجم', winners.bestFWD, <Target size={15} />],
            ['بهترین پاس‌گل‌دهنده', winners.playmaker, <Star size={15} />], ['کفش طلایی (آقای گل)', winners.goldenBoot, <Target size={15} />],
            ['بهترین میانگین نمره', winners.topRated, <Award size={15} />],
          ].map(([title, w, icon]) => w && (
            <Panel key={title} title={title} icon={icon}>
              {w.isUser && <span className="chip chip-lime mb10">برنده: تو!</span>}
              <div className="row gap10" style={{ alignItems: 'center' }}>
                <Crest id={w.teamId} size={42} />
                <div className="grow">
                  <b style={{ fontSize: 14 }}>{w.name}</b>
                  <div className="muted small">{w.pos} • {teamLabel(w.teamId)}</div>
                  <div className="row wrap gap4 mt6"><span className="chip">{fa(w.goals)} گل</span><span className="chip">{fa(w.assists)} پاس گل</span><RatingBadge value={w.ratingAvg || 0} /></div>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}

      {tab === 'league' && (
        <div className="three-col">
          <Panel title={`آقای گل ${league.name}`} icon={<Target size={16} />}>
            <div className="player-list">
              {(lAwards.scorers || []).map((s, i) => (
                <div key={s.playerId || i} className={`player-row ${s.playerId === 'USER' ? 'me' : ''}`}>
                  <span className="rank-cell">{fa(i + 1)}</span><Crest id={s.teamId} size={20} />
                  <span className="nm">{s.name}</span><span className="ovr">{fa(s.goals)}</span>
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="برترین پاس‌گل‌ها" icon={<Star size={16} />}>
            <div className="player-list">
              {(lAwards.assists || []).map((s, i) => (
                <div key={s.playerId || i} className={`player-row ${s.playerId === 'USER' ? 'me' : ''}`}>
                  <span className="rank-cell">{fa(i + 1)}</span><Crest id={s.teamId} size={20} />
                  <span className="nm">{s.name}</span><span className="ovr">{fa(s.assists)}</span>
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="برترین دروازه‌بان‌ها" icon={<Shield size={16} />}>
            <div className="player-list">
              {(lAwards.keepers || []).map((s, i) => (
                <div key={s.playerId || i} className="player-row">
                  <span className="rank-cell">{fa(i + 1)}</span><Crest id={s.teamId} size={20} />
                  <span className="nm">{s.name}</span><span className="ovr">{fa(s.cleanSheets)}</span>
                </div>
              ))}
            </div>
            {lAwards.bestDef && <p className="muted tiny mt10">بهترین مدافع فصل: {lAwards.bestDef.name} ({lAwards.bestDef.teamName})</p>}
          </Panel>
        </div>
      )}

      {tab === 'stats' && (
        <div className="two-col">
          <Panel title="کارنامه این فصل" icon={<TrendingUp size={16} />}>
            <div className="dash-player-grid">
              <div className="mini-stat"><b>{fa(p.seasonStats.apps)}</b><small>بازی</small></div>
              <div className="mini-stat"><b>{fa(p.seasonStats.goals)}</b><small>گل</small></div>
              <div className="mini-stat"><b>{fa(p.seasonStats.assists)}</b><small>پاس گل</small></div>
              <div className="mini-stat"><b>{fa(avgRating(p.seasonStats).toFixed(2))}</b><small>میانگین نمره</small></div>
              <div className="mini-stat"><b>{fa(p.seasonStats.minutes)}</b><small>دقیقه بازی</small></div>
              <div className="mini-stat"><b>{fa(p.seasonStats.motm)}</b><small>بهترین بازیکن زمین</small></div>
              <div className="mini-stat"><b>{fa(p.seasonStats.shots)}</b><small>شوت</small></div>
              <div className="mini-stat"><b>{fa(p.seasonStats.keyPasses)}</b><small>پاس کلیدی</small></div>
            </div>
            <div className="row wrap gap6 mt10">
              <span className="chip chip-green">{fa(p.seasonStats.wins)} برد</span>
              <span className="chip chip-gold">{fa(p.seasonStats.draws)} تساوی</span>
              <span className="chip chip-red">{fa(p.seasonStats.losses)} باخت</span>
              <span className="chip">{fa(p.seasonStats.cleanSheets)} کلین‌شیت</span>
            </div>
          </Panel>
          <Panel title="ویترین افتخارات" icon={<Trophy size={16} />}>
            {(p.trophies || []).length === 0 ? <Empty>هنوز افتخاری کسب نکرده‌ای. با تمرین و درخشش در مسابقات، اولین جامت را ببر!</Empty> : (
              <div className="player-list">
                {[...p.trophies].reverse().map((t, i) => (
                  <div key={i} className="player-row">
                    <Trophy size={15} className="gold" />
                    <span className="nm">{t.name}</span>
                    <span className="chip chip-gold">{t.season}</span>
                  </div>
                ))}
              </div>
            )}
            {(p.seasonHistory || []).length > 0 && (
              <>
                <h4 className="small mt14 mb10">فصل‌های گذشته</h4>
                <div className="player-list">
                  {[...p.seasonHistory].reverse().map((h, i) => (
                    <div key={i} className="player-row">
                      <span className="chip">{h.season}</span>
                      <span className="nm">{h.club}<small>رتبه {fa(h.rank)}</small></span>
                      <span className="muted tiny">{fa(h.stats.goals)} گل • {fa(h.stats.assists)} پاس گل</span>
                      <RatingBadge value={h.avgRating || 0} />
                    </div>
                  ))}
                </div>
              </>
            )}
          </Panel>
        </div>
      )}
    </div>
  )
}
