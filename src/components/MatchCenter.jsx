import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Play, FastForward, X, Camera, Eye, Map, Pause, Shield, Target, Users, Star, Zap, ChevronLeft, Clock,
  CircleDot, Swords, CornerDownRight, Wind, Hand, Footprints, Crosshair, ArrowRight, Check, RotateCcw, Info, Trophy, Save,
} from 'lucide-react'
import Scene3D from './Scene3D.jsx'
import { Crest, PlayerAvatar, Panel, Btn, Bar, RatingBadge, Empty, fa, valFmt } from './ui.jsx'
import { TEAM_INDEX, LEAGUE_INDEX, PLAYER_INDEX } from '../data/football.js'
import { FORMATION_INDEX, POS_FA } from '../data/tactics.js'
import { getCityProfile } from '../data/cities.js'
import { getSquad, autoLineup, teamStrength, clamp, ri, rnd, pickOne } from '../engine/core.js'
import { poisson } from '../engine/world.js'
import { teamLabel, teamColors, getWeekFixtures } from '../engine/career.js'

function useProfile(teamId) {
  return useMemo(() => {
    const t = TEAM_INDEX[teamId]; const league = LEAGUE_INDEX[t?.leagueId]
    const style = league?.confed === 'UEFA' ? 'europe' : t?.leagueId === 'saudi' ? 'desert' : t?.leagueId === 'mls' ? 'america' : 'iran'
    return getCityProfile(t?.city, { style }, league?.country)
  }, [teamId])
}

export default function MatchCenter({ game, match, onClose, resolveMatch, onOpenNext }) {
  const [live, setLive] = useState(false)
  useEffect(() => { setLive(false) }, [match?.fixture?.id, match?.phase])
  if (!match) return null
  const { fixture } = match
  if (live) return <LiveMatch game={game} fixture={fixture} onFinish={res => { setLive(false); resolveMatch(fixture, { result: res }) }} onExit={() => setLive(false)} />
  if (match.phase === 'post' && match.result) return <PostMatch game={game} fixture={fixture} result={match.result} onClose={onClose} onOpenNext={onOpenNext} />
  return <PreMatch game={game} fixture={fixture} onClose={onClose} onLive={() => setLive(true)} onSim={() => resolveMatch(fixture)} />
}

function PreMatch({ game, fixture, onClose, onLive, onSim }) {
  const p = game.player
  const clubId = p.clubId
  const isHome = fixture.homeId === clubId
  const oppId = fixture.oppId
  const profile = useProfile(fixture.homeId)
  const homeColors = teamColors(fixture.homeId), awayColors = teamColors(fixture.awayId)
  const userSquad = useMemo(() => getSquad(game, clubId), [game, clubId])
  const formation = FORMATION_INDEX[game.tactics.formation] || FORMATION_INDEX['433']
  const userLineup = formation.slots.map((s, i) => {
    const id = game.lineup?.[i] || autoLineup(game, clubId)[i]
    const pl = id === 'USER' ? p : PLAYER_INDEX[id]
    return { slot: s, player: pl }
  })
  const oppTeam = TEAM_INDEX[oppId]
  const oppPlayers = useMemo(() => [...(oppTeam?.players || [])].slice(0, 11), [oppTeam])
  const userStrength = teamStrength(game, clubId)
  const oppStrength = teamStrength(game, oppId)
  const rank = fixture.type === 'league' ? (game.tables[p.leagueId]?.[clubId]?.pts || 0) : null

  return (
    <div className="match-overlay">
      <div className="match-stage">
        <Scene3D variant="stadium" profile={profile} colors={homeColors} awayColors={awayColors} />
        <div className="prematch">
          <div className="pm-top">
            <Btn variant="ghost" size="sm" onClick={onClose}><X size={15} /> بازگشت</Btn>
            <span className="chip chip-lime"><CircleDot size={11} /> بازی آماده شروع است</span>
            <span className="chip">{profile.fa} • {TEAM_INDEX[fixture.homeId]?.stadium}</span>
          </div>

          <div className="pm-scoreboard">
            <div className="row wrap gap6" style={{ justifyContent: 'center' }}>
              <span className="chip chip-cyan">{fixture.title}</span>
              <span className="chip">{fixture.sub}</span>
              {isHome ? <span className="chip chip-lime">میزبان</span> : <span className="chip chip-gold">میهمان</span>}
            </div>
            <div className="pm-teams">
              <div className="row gap6"><Crest id={fixture.homeId} size={34} /><span>{teamLabel(fixture.homeId)}</span></div>
              <span className="vs">VS</span>
              <div className="row gap6"><span>{teamLabel(fixture.awayId)}</span><Crest id={fixture.awayId} size={34} /></div>
            </div>
            <div className="row wrap gap4" style={{ justifyContent: 'center' }}>
              <span className="chip">قدرت ما {fa(userStrength.toFixed(1))}</span>
              <span className="chip">قدرت حریف {fa(oppStrength.toFixed(1))}</span>
              <span className="chip">روحیه {fa(Math.round(p.morale))}٪</span>
              <span className="chip">انرژی {fa(Math.round(p.energy))}٪</span>
            </div>
          </div>

          <div className="pm-grid">
            <div className="pm-panel">
              <h4><Users size={14} /> ترکیب {p.teamName} <span className="chip tiny" style={{ marginRight: 'auto' }}>{formation.name}</span></h4>
              <div className="lineup-mini">
                {userLineup.map((x, i) => (
                  <div key={i} className="pl" style={x.player?.isUser ? { border: '1px solid #4d6a21', background: '#1a2a16' } : undefined}>
                    <span className={`pos-tag pos-${x.slot.pos}`}>{x.slot.pos}</span>
                    <span className="truncate">{x.player?.name || '—'}</span>
                    {x.player?.isUser && <span className="chip chip-lime tiny">تو</span>}
                    <b>{fa(x.player?.ovr || 0)}</b>
                  </div>
                ))}
              </div>
            </div>

            <div className="pm-panel pm-actions">
              <h4 style={{ textAlign: 'center', display: 'block' }}><Swords size={14} style={{ verticalAlign: 'middle' }} /> مرکز مسابقه</h4>
              <p className="muted small center">بازی را زنده و با کنترل بازیکن تجربه کن، یا نتیجه را سریع شبیه‌سازی کن. در بازی زنده می‌توانی زاویه دوربین را تغییر دهی و سرعت و زمان بازی را تنظیم کنی.</p>
              <div className="player-list mt6">
                <div className="player-row"><span className="chip chip-cyan"><Star size={10} /> بازیکن کلیدی حریف</span><span className="nm">{oppPlayers[0]?.name}</span><span className="ovr">{fa(oppPlayers[0]?.ovr || 0)}</span></div>
                <div className="player-row"><span className="chip"><Shield size={10} /> آرایش حریف</span><span className="nm">۴-۳-۳</span><span className="muted tiny">{oppTeam?.name}</span></div>
                <div className="player-row"><span className="chip"><Zap size={10} /> سبک بازی تو</span><span className="nm">{game.tactics.style === 'tiki' ? 'تیکی‌تاکا' : game.tactics.style === 'counter' ? 'ضدحمله' : game.tactics.style === 'gegen' ? 'پرسینگ بالا' : game.tactics.style === 'direct' ? 'بازی مستقیم' : 'حمله از جناحین'}</span></div>
              </div>
              <div className="pm-actions" style={{ marginTop: 4 }}>
                <Btn variant="primary" size="lg" className="btn-block" onClick={onLive}><Play size={17} /> شروع بازی زنده (کنترل بازیکن)</Btn>
                <Btn variant="cyan" className="btn-block" onClick={onSim}><FastForward size={16} /> شبیه‌سازی سریع مسابقه</Btn>
              </div>
              <p className="muted tiny center">پیشنهاد: اگر انرژی‌ات پایین است، ابتدا استراحت کن.</p>
            </div>

            <div className="pm-panel">
              <h4><Users size={14} /> ترکیب {oppTeam?.nameFa} <span className="chip tiny" style={{ marginRight: 'auto' }}>۴-۳-۳</span></h4>
              <div className="lineup-mini">
                {oppPlayers.map((pl, i) => (
                  <div key={pl.id || i} className="pl">
                    <span className={`pos-tag pos-${pl.pos}`}>{pl.pos}</span>
                    <span className="truncate">{pl.name}</span>
                    <b>{fa(pl.ovr)}</b>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function PostMatch({ game, fixture, result, onClose, onOpenNext }) {
  const p = game.player
  const clubId = p.clubId
  const isHome = fixture.homeId === clubId
  const myGoals = result.teamGoals, oppGoals = result.oppGoals
  const outcome = myGoals > oppGoals ? 'برد' : myGoals === oppGoals ? 'تساوی' : 'شکست'
  const profile = useProfile(fixture.homeId)
  const pending = getWeekFixtures(game)
  const events = result.events || []
  return (
    <div className="match-overlay">
      <div className="match-stage">
        <Scene3D variant="stadium" profile={profile} colors={teamColors(fixture.homeId)} awayColors={teamColors(fixture.awayId)} />
        <div className="postmatch">
          <div className="post-card">
            <div className="row-between wrap">
              <span className={`chip ${result.teamWon ? 'chip-lime' : result.draw ? 'chip-gold' : 'chip-red'}`}><Trophy size={11} /> {outcome} — {fixture.title}</span>
              <span className="chip">{fixture.sub}</span>
            </div>
            <div className="post-score">
              <div className="team"><Crest id={fixture.homeId} size={46} /><b>{teamLabel(fixture.homeId)}</b></div>
              <b className="big">{fa(result.hg)} - {fa(result.ag)}</b>
              <div className="team"><Crest id={fixture.awayId} size={46} /><b>{teamLabel(fixture.awayId)}</b></div>
            </div>
            {result.penWinner && <div className="center"><span className={`chip ${result.penWinner === clubId ? 'chip-lime' : 'chip-red'}`}>ضربات پنالتی: {result.penWinner === clubId ? 'صعود کردی!' : 'حذف شدی'}</span></div>}
            <div className="row wrap gap4" style={{ justifyContent: 'center' }}>
              <span className="chip chip-lime"><Star size={11} /> {result.motm ? 'بهترین بازیکن زمین شدی!' : `نمره تو ${fa(result.rating.toFixed(1))}`}</span>
              <span className="chip">{isHome ? 'میزبانی' : 'خارج از خانه'}</span>
              <span className="chip">انرژی: {fa(Math.round(p.energy))}٪</span>
            </div>
            <div className="post-stats">
              <div className="mini-stat"><b className="hl">{fa(result.userGoals)}</b><small>گل</small></div>
              <div className="mini-stat"><b>{fa(result.userAssists)}</b><small>پاس گل</small></div>
              <div className="mini-stat"><b>{fa(result.shots)}</b><small>شوت</small></div>
              <div className="mini-stat"><b>{fa(result.minutes)}</b><small>دقیقه بازی</small></div>
              <div className="mini-stat"><b>{fa(result.keyPasses)}</b><small>پاس کلیدی</small></div>
              <div className="mini-stat"><b>{fa(result.passes)}</b><small>پاس صحیح</small></div>
              <div className="mini-stat"><b>{fa(result.tackles)}</b><small>تکل</small></div>
              <div className="mini-stat"><b>{fa(result.rating.toFixed(1))}</b><small>نمره</small></div>
            </div>
            {events.length > 0 && (
              <div className="player-list">
                {events.slice(0, 8).map((ev, i) => (
                  <div key={i} className="player-row" style={{ fontSize: 11.5 }}>
                    <span className="chip" style={{ direction: 'ltr' }}>{fa(ev.min)}'</span>
                    <span className="nm">{ev.text}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="post-actions">
              {pending.length > 0 && onOpenNext ? <Btn variant="primary" size="lg" onClick={() => onOpenNext(pending[0])}><Play size={16} /> بازی بعدی این هفته ({fa(pending.length)})</Btn> : null}
              <Btn variant={pending.length > 0 ? 'ghost' : 'primary'} size="lg" onClick={onClose}><ChevronLeft size={17} /> {pending.length > 0 ? 'بازگشت به خانه' : 'ادامه'}</Btn>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ───────────────────────── LIVE MATCH ─────────────────────────
function LiveMatch({ game, fixture, onFinish, onExit }) {
  const p = game.player
  const clubId = p.clubId
  const isHome = fixture.homeId === clubId
  const oppId = fixture.oppId
  const homeId = fixture.homeId, awayId = fixture.awayId
  const profile = useProfile(homeId)
  const homeColors = teamColors(homeId), awayColors = teamColors(awayId)
  const usS = teamStrength(game, clubId) + (isHome ? 1.0 : -0.4)
  const themS = teamStrength(game, oppId) + (isHome ? -0.5 : 0.9)

  const [camera, setCamera] = useState('eye')
  const [paused, setPaused] = useState(false)
  const [duration, setDuration] = useState(game.settings?.matchDuration || 12)
  const [pending, setPending] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [finished, setFinished] = useState(false)
  const [, forceTick] = useState(0)
  const [ball, setBall] = useState({ x: 0, z: 0.15 })
  const finishedRef = useRef(false)

  const stRef = useRef(null)
  if (!stRef.current) {
    const planned = []
    for (let i = 0; i < 9; i++) planned.push(ri(4, 88))
    planned.sort((a, b) => a - b)
    // remove near-duplicates
    const uniq = planned.filter((m, i) => i === 0 || m - planned[i - 1] >= 2)
    const auto = []
    const pTeam = clamp(0.72 + (usS - themS) / 15, 0.12, 1.7) / 90
    const pOpp = clamp(0.78 + (themS - usS) / 15, 0.1, 1.8) / 90
    for (let m = 2; m <= 88; m++) {
      if (Math.random() < pTeam) auto.push({ min: m, side: isHome ? 'h' : 'a', kind: 'goal' })
      if (Math.random() < pOpp) auto.push({ min: m + 0.5, side: isHome ? 'a' : 'h', kind: 'goal' })
    }
    auto.sort((a, b) => a.min - b.min)
    stRef.current = {
      min: 0, h: 0, a: 0,
      user: { goals: 0, assists: 0, shots: 0, keyPasses: 0, passes: 0, tackles: 0, rating: 6.5, distance: 0 },
      planned: uniq, auto,
      events: [{ min: 0, type: 'info', text: 'سوت شروع! توپ در جریان است.' }],
    }
  }
  const st = stRef.current
  const tick = () => forceTick(x => x + 1)
  const myTeamGoals = () => isHome ? st.h : st.a
  const oppTeamGoals = () => isHome ? st.a : st.h
  const pushEvent = (min, type, text) => { st.events.unshift({ min: Math.round(min), type, text }) }

  const addGoal = (side, mine) => { if (side === 'h') st.h += 1; else st.a += 1 }

  const finish = () => {
    if (finishedRef.current) return
    finishedRef.current = true
    st.min = 90
    let penWinner = null
    if (fixture.type === 'cup' && st.h === st.a) {
      const winP = clamp(0.5 + (p.ovr - 70) * 0.006 + (usS - themS) * 0.02, 0.3, 0.72)
      const userWins = Math.random() < winP
      penWinner = userWins ? clubId : oppId
      pushEvent(90, 'info', userWins ? 'در ضربات پنالتی پیروز شدی و صعود کردی!' : 'در ضربات پنالتی مغلوب شدی و حذف شدی.')
    }
    const teamGoals = myTeamGoals(), oppGoals = oppTeamGoals()
    const userGoals = Math.min(st.user.goals, teamGoals)
    const userAssists = Math.min(st.user.assists, teamGoals)
    const rating = clamp(Math.round(st.user.rating * 10) / 10, 5.0, 10)
    const res = {
      hg: st.h, ag: st.a, userGoals, userAssists, rating, minutes: 90,
      shots: st.user.shots, keyPasses: st.user.keyPasses, passes: st.user.passes, tackles: st.user.tackles,
      distance: Math.round(st.user.distance), motm: rating >= 8.3 || (userGoals >= 2 && teamGoals > oppGoals),
      events: [...st.events].slice(0, 14), penWinner,
    }
    // Ensure the scored goals fit the final score
    setFeedback(null); setPending(null); setFinished(true); tick()
    onFinish(res)
  }

  const applyAuto = ev => {
    st.min = ev.min
    if (ev.side === 'h') st.h += 1; else st.a += 1
    const scoringIsMine = (ev.side === 'h') === isHome
    if (scoringIsMine) {
      // teammate goal; small chance user assisted
      const assistP = clamp(({ ST: .12, LW: .18, RW: .18, CAM: .22, CM: .14, LM: .12, RM: .12, CDM: .05, LB: .06, RB: .06, CB: .02, GK: 0 }[p.pos] || .1) * 1.2, 0.02, 0.3)
      if (Math.random() < assistP) { st.user.assists += 1; st.user.rating += 0.35; st.user.keyPasses += 1; pushEvent(st.min, 'goal', `گل هم‌تیمی! پاس گل از ${p.name} — ${fa(st.h)}-${fa(st.a)}`) }
      else { pushEvent(st.min, 'goal', `گل برای ${teamLabel(clubId)}! ${fa(st.h)}-${fa(st.a)}`) }
      st.user.rating += 0.08
    } else {
      pushEvent(st.min, 'conceded', `گل برای ${teamLabel(oppId)}؛ نتیجه ${fa(st.h)}-${fa(st.a)}`)
      st.user.rating -= 0.12
    }
    setBall({ x: rnd(-0.6, 0.6), z: rnd(-0.2, 0.4) })
  }

  const step = () => {
    if (finishedRef.current || paused || pending || feedback) return
    const inc = 9 / Math.max(1, duration)
    let nextMin = st.min + inc
    const now = Date.now()
    // pending user involvement takes priority
    while (st.planned.length && st.planned[0] <= nextMin && st.planned[0] <= 89) {
      const pm = st.planned.shift()
      st.min = pm
      const defend = Math.random() < 0.28
      pushEvent(pm, 'chance', defend ? 'حریف به دروازه تو نزدیک می‌شود — تصمیم دفاعی بگیر!' : 'توپ به تو رسید — تصمیم بگیر!')
      setBall(defend ? { x: rnd(-0.5, 0.5), z: -0.25 } : { x: rnd(-0.55, 0.55), z: rnd(0.6, 0.88) })
      setPending({ min: pm, kind: defend ? 'defend' : 'attack' })
      tick()
      return
    }
    while (st.auto.length && st.auto[0].min <= nextMin && st.auto[0].min <= 89) {
      const ev = st.auto.shift()
      applyAuto(ev)
    }
    st.min = nextMin
    if (st.min >= 90) { tick(); finish(); return }
    st.user.distance += inc * 0.1
    if (Math.random() < 0.25) setBall({ x: rnd(-0.75, 0.75), z: rnd(-0.35, 0.75) })
    tick()
  }

  useEffect(() => {
    if (finished || paused || pending || feedback) return
    const id = setInterval(() => step(), 100)
    return () => clearInterval(id)
  }, [finished, paused, pending, feedback, duration])

  const counterRisk = chance => {
    if (Math.random() < chance) {
      addGoal(isHome ? 'a' : 'h')
      st.user.rating -= 0.18
      pushEvent(st.min, 'conceded', `ضدحمله حریف! گل برای ${teamLabel(oppId)} — ${fa(st.h)}-${fa(st.a)}`)
      return true
    }
    return false
  }

  const chooseAction = action => {
    const attrs = p.attributes || {}
    const diff = themS - usS
    let text = '', tone = 'info', goalScored = false
    if (action === 'shoot') {
      st.user.shots += 1
      const chance = clamp(0.16 + ((attrs.shooting ?? 65) - 55) / 130 + (p.ovr - 65) / 200 - diff * 0.012, 0.06, 0.62)
      if (Math.random() < chance) {
        const r = Math.random()
        if (r < 0.48) {
          addGoal(isHome ? 'h' : 'a'); st.user.goals += 1; st.user.rating += 1.05
          text = `گل! ضربه دقیق تو در گوشه دروازه آرام گرفت — ${fa(st.h)}-${fa(st.a)}`; tone = 'goal'; goalScored = true
        } else if (r < 0.8) {
          st.user.rating += 0.1
          text = 'شوت محکم تو را دروازه‌بان با نوک انگشتان به کرنر فرستاد!'
        } else {
          st.user.rating += 0.03; text = 'شوت تو به مدافع برخورد کرد و راهی کرنر شد.'
        }
      } else {
        st.user.rating -= 0.07
        text = 'شوت تو از کنار دروازه به بیرون رفت.'
        if (counterRisk(0.12 + Math.max(0, diff) * 0.012)) tone = 'conceded'
      }
    } else if (action === 'through') {
      st.user.keyPasses += 1
      const chance = clamp(0.36 + ((attrs.passing ?? 65) - 55) / 130 + (p.ovr - 65) / 180 - diff * 0.01, 0.14, 0.78)
      if (Math.random() < chance) {
        if (Math.random() < 0.42) {
          addGoal(isHome ? 'h' : 'a'); st.user.assists += 1; st.user.rating += 0.8
          text = `پاس عمقی فوق‌العاده! هم‌تیمی‌ات گل زد و تو پاس گل دادی — ${fa(st.h)}-${fa(st.a)}`; tone = 'goal'; goalScored = true
        } else {
          st.user.rating += 0.13; text = 'پاس عمقی تو خط دفاع حریف را شکافت و موقعیت خطرناکی ساخت!'
        }
      } else {
        st.user.rating -= 0.05; text = 'پاس عمقی تو به مدافع حریف رسید.'
        if (counterRisk(0.09 + Math.max(0, diff) * 0.01)) tone = 'conceded'
      }
    } else if (action === 'dribble') {
      const chance = clamp(0.42 + ((attrs.dribbling ?? 65) - 55) / 130 + (p.ovr - 65) / 190 - diff * 0.011, 0.16, 0.82)
      if (Math.random() < chance) {
        if (Math.random() < 0.24) {
          addGoal(isHome ? 'h' : 'a'); st.user.goals += 1; st.user.rating += 1.1; st.user.shots += 1
          text = `دریبل درخشان و گل انفرادی! از دو مدافع گذشتی و دروازه را باز کردی — ${fa(st.h)}-${fa(st.a)}`; tone = 'goal'; goalScored = true
        } else {
          st.user.rating += 0.14; text = 'دریبل تماشایی! با سرعت از مدافع حریف عبور کردی و فضای خوبی ساختی.'
        }
      } else {
        st.user.rating -= 0.07; text = 'توپ را در دریبل از دست دادی.'
        if (counterRisk(0.12 + Math.max(0, diff) * 0.012)) tone = 'conceded'
      }
    } else if (action === 'pass') {
      st.user.passes += 1
      const chance = clamp(0.8 + ((attrs.passing ?? 65) - 55) / 300, 0.65, 0.96)
      if (Math.random() < chance) {
        if (Math.random() < 0.1) {
          addGoal(isHome ? 'h' : 'a'); st.user.assists += 1; st.user.rating += 0.7
          text = `پاس هوشمندانه تو با گل هم‌تیمی همراه شد — ${fa(st.h)}-${fa(st.a)}`; tone = 'goal'; goalScored = true
        } else {
          st.user.rating += 0.04; text = 'پاس دقیق؛ تیم مالکیت توپ را حفظ کرد.'
        }
      } else {
        st.user.rating -= 0.04; text = 'پاس تو به حریف رسید.'
        if (counterRisk(0.07 + Math.max(0, diff) * 0.01)) tone = 'conceded'
      }
    } else if (action === 'tackle') {
      const chance = clamp(0.4 + ((attrs.defending ?? 55) - 55) / 120 + (p.ovr - 65) / 180 - diff * 0.012, 0.16, 0.82)
      if (Math.random() < chance) {
        st.user.tackles += 1; st.user.rating += 0.14
        if (Math.random() < 0.18) {
          addGoal(isHome ? 'h' : 'a'); st.user.goals += 1; st.user.rating += 0.9; st.user.shots += 1
          text = `تکل دقیق و شروع حمله سریع! توپ را گرفتی، جلو رفتی و گل زدی — ${fa(st.h)}-${fa(st.a)}`; tone = 'goal'; goalScored = true
        } else text = 'تکل به‌موقع و تمیز! توپ را از مهاجم حریف گرفتی.'
      } else {
        st.user.rating -= 0.1; text = 'تکل تو خطا شد و حریف صاحب موقعیت شد.'
        if (Math.random() < 0.3 + Math.max(0, diff) * 0.015) { addGoal(isHome ? 'a' : 'h'); pushEvent(st.min, 'conceded', `گل برای ${teamLabel(oppId)} از روی موقعیت — ${fa(st.h)}-${fa(st.a)}`); tone = 'conceded' }
      }
    } else if (action === 'intercept') {
      const chance = clamp(0.42 + ((attrs.defending ?? 55) - 55) / 130 + ((attrs.pace ?? 60) - 55) / 200 - diff * 0.01, 0.18, 0.8)
      if (Math.random() < chance) {
        st.user.tackles += 1; st.user.rating += 0.12; st.user.passes += 1
        text = 'توپ را خواندی و پاس حریف را قطع کردی! حمله از عقب شروع شد.'
      } else {
        st.user.rating -= 0.1; text = 'قطع توپ ناموفق بود و حریف دروازه‌ات را تهدید کرد.'
        if (Math.random() < 0.24 + Math.max(0, diff) * 0.015) { addGoal(isHome ? 'a' : 'h'); pushEvent(st.min, 'conceded', `گل برای ${teamLabel(oppId)} — ${fa(st.h)}-${fa(st.a)}`); tone = 'conceded' }
      }
    } else if (action === 'clear') {
      const chance = clamp(0.68 + ((attrs.defending ?? 55) - 55) / 250 + ((attrs.physical ?? 60) - 55) / 300, 0.5, 0.9)
      if (Math.random() < chance) { st.user.rating += 0.06; text = 'دفع توپ بلند و مطمئن! خطر از دروازه دور شد.' }
      else {
        st.user.rating -= 0.1; text = 'دفع توپ ناقص بود و حریف دوباره صاحب توپ شد.'
        if (Math.random() < 0.22 + Math.max(0, diff) * 0.015) { addGoal(isHome ? 'a' : 'h'); pushEvent(st.min, 'conceded', `گل برای ${teamLabel(oppId)} — ${fa(st.h)}-${fa(st.a)}`); tone = 'conceded' }
      }
    }
    pushEvent(st.min, goalScored ? 'goal' : tone === 'conceded' ? 'conceded' : 'info', text)
    setBall(goalScored ? { x: rnd(-0.4, 0.4), z: 0.75 } : { x: rnd(-0.7, 0.7), z: rnd(-0.4, 0.6) })
    setFeedback({ text, tone })
    tick()
  }

  const continueAfterFeedback = () => {
    setFeedback(null); setPending(null)
    if (!finishedRef.current) { st.min = Math.min(89.5, st.min + 1); tick() }
  }

  const skipRest = () => {
    if (finishedRef.current) return
    const rem = Math.max(0, 90 - st.min)
    const lamU = clamp(1.15 + (usS - themS) / 12 + (isHome ? 0.15 : 0), 0.15, 3.2) * rem / 90
    const lamO = clamp(1.05 + (themS - usS) / 12, 0.12, 3.0) * rem / 90
    const gu = poisson(lamU), go = poisson(lamO)
    for (let i = 0; i < gu; i++) addGoal(isHome ? 'h' : 'a')
    for (let i = 0; i < go; i++) addGoal(isHome ? 'a' : 'h')
    if (gu + go > 0) pushEvent(90, 'info', `بازی سریع تا پایان شبیه‌سازی شد؛ ${gu + go} گل دیگر ثبت شد.`)
    setPending(null); setFeedback(null)
    finish()
  }

  const minuteRounded = Math.min(90, Math.floor(st.min))
  const attackActions = [
    { id: 'shoot', label: 'شوت به دروازه', icon: <Target size={17} />, cls: 'shoot' },
    { id: 'through', label: 'پاس عمقی', icon: <CornerDownRight size={17} />, cls: 'through' },
    { id: 'dribble', label: 'دریبل و نفوذ', icon: <Wind size={17} />, cls: 'dribble' },
    { id: 'pass', label: 'پاس و حفظ توپ', icon: <Footprints size={17} />, cls: 'pass' },
  ]
  const defendActions = [
    { id: 'tackle', label: 'تکل‌زنی', icon: <Shield size={17} />, cls: 'shoot' },
    { id: 'intercept', label: 'قطع توپ', icon: <Hand size={17} />, cls: 'through' },
    { id: 'clear', label: 'دفع توپ', icon: <Wind size={17} />, cls: 'dribble' },
    { id: 'tackle', label: 'فشار و یارگیری', icon: <Swords size={17} />, cls: 'pass' },
  ]
  const actions = pending?.kind === 'defend' ? defendActions : attackActions

  return (
    <div className="match-overlay">
      <div className="match-stage">
        <Scene3D variant="match" profile={profile} colors={homeColors} awayColors={awayColors} cameraMode={camera} motion={{ x: ball.x, z: ball.z, active: true }} />
        <div className="event-feed">
          {st.events.slice(0, 5).map((ev, i) => <div key={i} className={`event-item ${ev.type}`}><b>{fa(ev.min)}'</b> {ev.text}</div>)}
        </div>
        <div className="live-hud">
          <div>
            <div className="scoreboard">
              <div className="sb-side"><Crest id={homeId} size={26} /><span className="team-txt">{teamLabel(homeId)}</span></div>
              <b className="sb-score">{fa(st.h)} - {fa(st.a)}</b>
              <span className={`sb-min ${paused || pending || feedback ? 'paused' : ''}`}>{fa(minuteRounded)}'</span>
              <div className="sb-side"><span className="team-txt">{teamLabel(awayId)}</span><Crest id={awayId} size={26} /></div>
            </div>
            <div className="hud-row mt6">
              <div className="hud-card">
                <div className="row gap6 wrap">
                  <span className="chip chip-lime tiny"><Star size={10} /> {p.name}</span>
                  <span className="chip tiny">{fa(st.user.goals)} گل</span>
                  <span className="chip tiny">{fa(st.user.assists)} پاس گل</span>
                  <span className="chip tiny">نمره {fa(st.user.rating.toFixed(1))}</span>
                  <span className="chip tiny">انرژی {fa(Math.round(p.energy))}٪</span>
                </div>
              </div>
              <div className="hud-card">
                <div className="row gap4 wrap">
                  <button className={`icon-btn ${camera === 'eye' ? 'active-cam' : ''}`} title="دوربین چشم بازیکن" onClick={() => setCamera('eye')} style={camera === 'eye' ? { borderColor: 'var(--lime)', color: 'var(--lime)' } : undefined}><Eye size={15} /></button>
                  <button className="icon-btn" title="دوربین تاکتیکی" onClick={() => setCamera('tactical')} style={camera === 'tactical' ? { borderColor: 'var(--lime)', color: 'var(--lime)' } : undefined}><Map size={15} /></button>
                  <button className="icon-btn" title="دوربین تلویزیونی" onClick={() => setCamera('broadcast')} style={camera === 'broadcast' ? { borderColor: 'var(--lime)', color: 'var(--lime)' } : undefined}><Camera size={15} /></button>
                  <button className="icon-btn" title={paused ? 'ادامه' : 'توقف'} onClick={() => setPaused(v => !v)}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>
                  <select className="input" style={{ padding: '4px 6px', fontSize: 11, width: 'auto' }} value={duration} onChange={e => setDuration(Number(e.target.value))} title="مدت واقعی بازی (ثانیه)">
                    {[1, 3, 6, 12, 24, 45, 90].map(s => <option key={s} value={s}>مدت بازی: {fa(s)} ثانیه</option>)}
                  </select>
                  <Btn size="xs" variant="ghost" onClick={skipRest}><FastForward size={12} /> پایان سریع</Btn>
                </div>
              </div>
            </div>
          </div>

          <div className="live-bottom">
            {feedback ? (
              <div className="hud-card" style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center' }}>
                <p style={{ fontWeight: 700, color: feedback.tone === 'goal' ? 'var(--lime)' : feedback.tone === 'conceded' ? 'var(--red)' : 'var(--text)' }}>{feedback.text}</p>
                <Btn variant="primary" size="sm" className="mt6" onClick={continueAfterFeedback}>ادامه بازی <ChevronLeft size={14} /></Btn>
              </div>
            ) : pending ? (
              <div>
                <div className="hud-card center mb6" style={{ maxWidth: 560, margin: '0 auto 6px' }}>
                  <b className="small">{pending.kind === 'defend' ? 'موقعیت دفاعی — تصمیم بگیر!' : 'توپ به تو رسید — حمله کن!'}</b>
                  <span className="muted tiny" style={{ display: 'block' }}>دقیقه {fa(pending.min)} • انتخاب کن</span>
                </div>
                <div className="hud-actions">
                  {actions.map((a, i) => <button key={i} className={`action-btn ${a.cls}`} onClick={() => chooseAction(a.id)}>{a.icon}{a.label}</button>)}
                </div>
              </div>
            ) : (
              <div className="hud-card center" style={{ maxWidth: 560, margin: '0 auto' }}>
                <span className="small">{paused ? 'بازی متوقف شده است — برای ادامه دکمه ▶ را بزن.' : 'بازی در جریان است... منتظر موقعیت بعدی باش یا سرعت بازی را تنظیم کن.'}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
