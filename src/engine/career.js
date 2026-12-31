import {
  LEAGUES, LEAGUE_INDEX, TEAM_INDEX, PLAYER_INDEX, TEAMS,
  getLeagueTeams, effectiveValue, formatMoney, calcOverall, marketFactor,
} from '../data/football.js'
import { NATIONS, NATION_INDEX, getNation, nationName, WC_SLOTS } from '../data/nations.js'
import { FORMATION_INDEX, DRILLS, DRILL_INDEX, STAFF, STAFF_INDEX, ATTR_FA } from '../data/tactics.js'
import { SPONSORS, HOUSE_LEVELS, SHOP_ITEMS, CONTINENTAL } from '../data/life.js'
import {
  createUserPlayer, emptyStats, avgRating, getSquad, autoLineup, nationalSquad,
  natStrength, teamStrength, clamp, ri, rnd, pickOne, shuffle, hashStr, clone, userWage, getSquadIds,
} from './core.js'
import {
  poisson, simScore, updateTable, initLeagues, playLeagueRound, simulateCupRound,
  initContinental, playContinentalRound, continentalTable,
  finishContinental, computeSpots,
} from './world.js'
import { computeAwards, leagueAwards, topScorers, topAssists, getPlayerStats, genPlayerStats, currentLeagueTable } from './stats.js'

export const CUP_WEEKS = [4, 8, 12, 16]
export const CONT_WEEKS = [2, 5, 8, 11, 14, 17, 20, 23]
export const INT_WEEKS = [3, 7, 15, 19, 27, 33]
export const MAX_WEEKS = 38

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
export const faNum = n => String(n ?? '').replace(/\d/g, d => FA_DIGITS[Number(d)])
export const round2 = n => Math.round(n * 100) / 100

export function seasonLabel(start) { return `${faNum(start)}/${faNum(String(start + 1).slice(-2))}` }

export const POS_GOAL_P = { ST: .46, LW: .34, RW: .34, CAM: .32, CM: .2, LM: .22, RM: .22, CDM: .08, CB: .05, LB: .06, RB: .06, GK: 0 }
export const POS_ASSIST_P = { ST: .18, LW: .32, RW: .32, CAM: .4, CM: .28, LM: .26, RM: .26, CDM: .14, CB: .05, LB: .2, RB: .2, GK: .02 }

export const teamLabel = id => TEAM_INDEX[id]?.nameFa || id
export const teamColors = id => TEAM_INDEX[id]?.colors || ['#22c55e', '#ffffff']
export const teamById = id => TEAM_INDEX[id]
export const playerValue = p => p?.id === 'USER' ? effectiveValue(p) : effectiveValue(p)

export const injuryNews = [
  'تمرین سبک ریکاوری را دنبال می‌کنی و بدنتی آماده بازی بعدی است.',
  'رسانه‌های محلی از فرم خوب تو در تمرینات گزارش دادند.',
  'هواداران در شبکه‌های اجتماعی از نمایش اخیرت تمجید کردند.',
  'کادر فنی روی جزئیات تاکتیکی تیم تمرکز کرده است.',
  'یک اسکاوت از باشگاه بزرگ اروپایی بازی‌هایت را زیر نظر دارد.',
]

export function initGameState(player, team) {
  const game = {
    version: 1,
    player,
    seasonStart: 2025,
    seasonLabel: seasonLabel(2025),
    week: 0,
    phase: 'season',
    world: null,
    tables: {},
    tactics: { formation: '433', style: 'tiki', pressing: 62, tempo: 64, width: 58 },
    lineup: [],
    lineupMode: 'auto',
    national: { code: player.nationality, caps: 0, goals: 0, assists: 0, calledUp: true, qualifiers: null, worldCup: null, history: [], shirt: player.number },
    news: [],
    inbox: [],
    offers: [],
    trainingLog: [],
    lastMatch: null,
    seasonSummary: null,
    awards: null,
    transferHistory: [],
    settings: { autoSave: true, matchDuration: 6, commentary: true },
    createdAt: Date.now(),
  }
  initLeagues(game)
  initContinental(game)
  game.lineup = autoLineup(game, player.clubId)
  game.news = [
    { week: 0, type: 'transfer', title: `به ${team.nameFa} پیوستی!`, text: `${player.name} با قراردادی ${player.contract.years} ساله به ${team.nameFa} پیوست. هواداران منتظر درخشش شماره ${player.number} هستند.` },
    { week: 0, type: 'info', title: 'فصل جدید آغاز شد', text: `فصل ${game.seasonLabel} در ${LEAGUE_INDEX[team.leagueId].name} شروع شد. برای رسیدن به ترکیب اصلی بجنگ!` },
  ]
  ensureNational(game)
  return game
}

export function newCareer(setup, clubId) {
  const team = TEAM_INDEX[clubId]
  if (!team) throw new Error('club not found')
  const player = createUserPlayer(setup, team)
  player.attrProgress = { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0, goalkeeping: 0 }
  return initGameState(player, team)
}

// ── fixture helpers ──────────────────────────────────────────────
export function getClubFixtureInRound(game, roundIdx, clubId = game.player.clubId) {
  const lg = game.world.leagues[game.player.leagueId]
  const round = lg?.fixtures?.[roundIdx]
  if (!round) return null
  return round.find(m => !m.played && (m.h === clubId || m.a === clubId)) || null
}

export function getCupUserTie(game, clubId = game.player.clubId) {
  const cup = game.world.cups[game.player.leagueId]
  if (!cup || cup.champion) return null
  const round = cup.rounds[cup.currentRound]
  return round?.ties.find(t => !t.winner && (t.h === clubId || t.a === clubId)) || null
}

export function getContinentalUserMatch(game, clubId = game.player.clubId) {
  const lid = game.player.leagueId
  const confed = LEAGUE_INDEX[lid]?.confed
  const comp = game.world.continental[confed]
  if (!comp || comp.champion || comp.userTeam !== clubId) return null
  return comp.matches.find(m => m.round === comp.currentRound && !m.played && (m.h === clubId || m.a === clubId)) || null
}

export function getWeekFixtures(game) {
  if (!game?.world || game.phase !== 'season') return []
  const out = []
  const clubId = game.player.clubId
  const lid = game.player.leagueId
  const week = game.week
  const confed = LEAGUE_INDEX[lid]?.confed
  const leagueDef = LEAGUE_INDEX[lid]

  const lgMt = getClubFixtureInRound(game, week, clubId)
  if (lgMt) {
    const home = lgMt.h === clubId
    out.push({
      id: `league:${week}:${lgMt.h}:${lgMt.a}`, type: 'league', week, round: week,
      homeId: lgMt.h, awayId: lgMt.a, oppId: home ? lgMt.a : lgMt.h, home,
      title: leagueDef.name, sub: `هفته ${faNum(week + 1)}`,
    })
  }
  const cwi = CUP_WEEKS.indexOf(week)
  const cup = game.world.cups[lid]
  if (cup && cwi >= 0 && cup.currentRound === cwi && !cup.champion) {
    const tie = getCupUserTie(game, clubId)
    if (tie) {
      const home = tie.h === clubId
      out.push({
        id: `cup:${cup.currentRound}:${tie.h}:${tie.a}`, type: 'cup', week, round: cup.currentRound,
        homeId: tie.h, awayId: tie.a, oppId: home ? tie.a : tie.h, home,
        title: leagueDef.cup, sub: cup.rounds[cup.currentRound]?.name || 'جام حذفی',
      })
    }
  }
  const cti = CONT_WEEKS.indexOf(week)
  const comp = game.world.continental[confed]
  if (comp && cti >= 0 && comp.currentRound === cti && !comp.champion && comp.userTeam === clubId) {
    const mt = getContinentalUserMatch(game, clubId)
    if (mt) {
      const home = mt.h === clubId
      out.push({
        id: `continental:${confed}:${mt.round}:${mt.h}:${mt.a}`, type: 'continental', week, round: mt.round,
        homeId: mt.h, awayId: mt.a, oppId: home ? mt.a : mt.h, home, confed,
        title: comp.name, sub: `هفته ${faNum(mt.round + 1)} مرحله لیگ`,
      })
    }
  }
  return out
}

export function getNextFixture(game) {
  return getWeekFixtures(game)[0] || null
}

export function getLeagueTable(game, leagueId) {
  try { return currentLeagueTable(game, leagueId) } catch { return [] }
}

export function getFixturesForClub(game, clubId = game.player.clubId) {
  const lg = game.world.leagues[game.player.leagueId]
  if (!lg) return []
  return lg.fixtures.map((round, idx) => {
    const mt = round?.find(m => m.h === clubId || m.a === clubId)
    if (!mt) return null
    return { week: idx, home: mt.h === clubId, oppId: mt.h === clubId ? mt.a : mt.h, hg: mt.hg, ag: mt.ag, played: mt.played, h: mt.h, a: mt.a }
  }).filter(Boolean)
}

// ── user match simulation ────────────────────────────────────────
function computeContribution(game, teamGoals, base = {}) {
  const p = game.player
  let goals = base.userGoals || 0
  if (base.userGoals == null) {
    for (let i = 0; i < teamGoals; i++) {
      const pScore = clamp((POS_GOAL_P[p.pos] || 0.15) * (0.7 + (p.ovr - 64) / 75) * (1 + (p.fame || 0) / 300), 0.02, 0.85)
      if (Math.random() < pScore) goals++
    }
  }
  goals = Math.min(goals, teamGoals)
  let assists = base.userAssists || 0
  if (base.userAssists == null) {
    for (let i = 0; i < teamGoals - goals; i++) {
      const pA = clamp((POS_ASSIST_P[p.pos] || 0.12) * (0.7 + (p.ovr - 64) / 80), 0.01, 0.55)
      if (Math.random() < pA) assists++
    }
  }
  return { userGoals: goals, userAssists: Math.min(assists, teamGoals) }
}

export function simulateUserMatch(game, fixture, options = {}) {
  const clubId = game.player.clubId
  const isHome = fixture.homeId === clubId
  const oppId = isHome ? fixture.awayId : fixture.homeId
  const us = teamStrength(game, clubId) + (isHome ? 1.1 : -0.4) + (game.tactics.pressing - 55) * 0.02
  const them = teamStrength(game, oppId) + (isHome ? -0.6 : 0.9)
  let hg, ag, extra = {}
  if (options.result) {
    hg = options.result.hg; ag = options.result.ag
    extra = options.result
  } else {
    const [a, b] = simScore(us, them)
    hg = isHome ? a : b; ag = isHome ? b : a
  }
  const teamGoals = isHome ? hg : ag
  const oppGoals = isHome ? ag : hg
  const contrib = computeContribution(game, teamGoals, { userGoals: extra.userGoals, userAssists: extra.userAssists })
  const won = hg > ag, draw = hg === ag
  const teamWon = teamGoals > oppGoals
  const minutes = extra.minutes ?? ri(72, 90)
  let rating = extra.rating
  if (rating == null) {
    rating = 6.25 + (game.player.ovr - 68) * 0.032 + contrib.userGoals * 0.95 + contrib.userAssists * 0.65 + (teamWon ? 0.45 : draw ? 0.05 : -0.3) + rnd(-0.35, 0.35)
    if (teamGoals >= 3) rating += 0.15
    rating = clamp(round2(rating), 5.2, 9.9)
  }
  const motm = extra.motm ?? (rating >= 8.3 || (contrib.userGoals >= 2 && teamWon))
  const res = {
    fixture, hg, ag, isHome, oppId, teamGoals, oppGoals, teamWon, draw, won,
    userGoals: contrib.userGoals, userAssists: contrib.userAssists, rating, motm,
    minutes, shots: extra.shots ?? Math.max(contrib.userGoals, Math.round((contrib.userGoals * 2 + rnd(0, 2.5)) * (['ST', 'LW', 'RW', 'CAM'].includes(game.player.pos) ? 1 : 0.5))),
    keyPasses: extra.keyPasses ?? Math.round(contrib.userAssists * 2.2 + rnd(0, 1.6)),
    passes: extra.passes ?? Math.round(minutes * rnd(0.55, 0.95)),
    tackles: extra.tackles ?? Math.round(rnd(0.4, 2.2)),
    distance: extra.distance ?? round2(minutes * 0.105),
    cleanSheet: oppGoals === 0,
    events: extra.events || [],
  }
  if (fixture.type === 'cup' && hg === ag) {
    res.penWinner = extra.penWinner || (Math.random() < 0.55 ? fixture.homeId : fixture.awayId)
  }
  applyMatchResult(game, fixture, res)
  recordUserMatch(game, fixture, res)
  game.lastMatch = res
  const oppName = teamLabel(oppId)
  const scoreLine = isHome ? `${fixture.homeId === clubId ? teamLabel(clubId) : oppName} ${faNum(hg)} - ${faNum(ag)} ${isHome ? oppName : teamLabel(clubId)}` : ''
  const winTxt = teamGoals > oppGoals ? 'پیروزی' : teamGoals === oppGoals ? 'تساوی' : 'شکست'
  let title = `${winTxt} مقابل ${oppName}`
  if (res.penWinner) title += res.penWinner === clubId ? ' (صعود در ضربات پنالتی)' : ' (حذف در ضربات پنالتی)'
  const text = `${fixture.title} • ${scoreLine || `${faNum(hg)}-${faNum(ag)}`} — عملکرد تو: ${res.userGoals ? `${faNum(res.userGoals)} گل` : 'بدون گل'}${res.userAssists ? ` و ${faNum(res.userAssists)} پاس گل` : ''}، نمره ${faNum(res.rating.toFixed(1))}.`
  pushNews(game, { type: 'match', title, text, match: { hg, ag, userGoals: res.userGoals, userAssists: res.userAssists, rating: res.rating, oppId, isHome } })
  return res
}

export function recordUserMatch(game, fixture, res) {
  const p = game.player
  const st = p.seasonStats
  st.apps++; st.goals += res.userGoals; st.assists += res.userAssists; st.minutes += res.minutes
  st.ratingSum += res.rating; if (res.motm) st.motm++
  st.shots += res.shots || 0; st.keyPasses += res.keyPasses || 0; st.passes += res.passes || 0; st.tackles += res.tackles || 0; st.distance += res.distance || 0
  st.wins += res.teamWon ? 1 : 0; st.draws += res.teamWon ? 0 : (res.draw ? 1 : 0); st.losses += res.teamGoals < res.oppGoals ? 1 : 0
  if (res.cleanSheet) st.cleanSheets++
  p.morale = clamp(p.morale + (res.teamWon ? 5 : res.draw ? 0 : -4) + res.userGoals * 3, 15, 100)
  p.fame = clamp(p.fame + res.userGoals * 1.8 + res.userAssists * 0.9 + (res.motm ? 2.5 : 0) + (res.teamWon ? 0.4 : 0), 0, 100)
  p.energy = clamp(p.energy - (res.minutes >= 75 ? 17 : res.minutes >= 45 ? 11 : 6), 0, 100)
  p.balance = round2(p.balance + 0.008 + res.userGoals * 0.012 + res.userAssists * 0.006 + (res.motm ? 0.015 : 0))
  p.fanRating = clamp(p.fanRating + res.userGoals * 2.5 + res.userAssists * 1.2 + (res.teamWon ? 1 : -1), 0, 100)
  p.value = effectiveValue(p)
  if (Number.isFinite(fixture.round) && Math.random() < res.minutes / 4500 && p.ovr < p.potential) {
    // tiny chance of match sharpness bump
    p.ovr = calcOverall(p)
  }
}

export function applyMatchResult(game, fixture, res) {
  const clubId = game.player.clubId
  const week = fixture.week
  if (fixture.type === 'league') {
    const lg = game.world.leagues[game.player.leagueId]
    const round = lg?.fixtures?.[week]
    const mt = round?.find(m => (m.h === fixture.homeId && m.a === fixture.awayId))
    if (mt && !mt.played) {
      mt.hg = res.hg; mt.ag = res.ag; mt.played = true
      updateTable(game.tables[game.player.leagueId], mt.h, mt.a, mt.hg, mt.ag)
    }
  } else if (fixture.type === 'cup') {
    const cup = game.world.cups[game.player.leagueId]
    if (cup) {
      const round = cup.rounds[cup.currentRound]
      const tie = round?.ties.find(t => t.h === fixture.homeId && t.a === fixture.awayId)
      if (tie && !tie.winner) {
        tie.hg = res.hg; tie.ag = res.ag
        if (res.penWinner) tie.winner = res.penWinner
        else tie.winner = res.hg > res.ag ? tie.h : tie.ag > res.hg ? tie.a : (Math.random() < 0.5 ? tie.h : tie.a)
        simulateCupRound(game, cup, null)
        if (cup.champion) pushNews(game, { type: 'cup', title: `${teamLabel(cup.champion)} قهرمان ${cup.name} شد`, text: cup.champion === clubId ? 'جام حذفی را بالای سر بردی! هواداران در خیابان‌ها جشن گرفتند.' : `${cup.name} با قهرمانی ${teamLabel(cup.champion)} به پایان رسید.` })
      }
    }
  } else if (fixture.type === 'continental') {
    const confed = fixture.confed
    const comp = game.world.continental[confed]
    if (comp) {
      const mt = comp.matches.find(m => m.round === fixture.round && m.h === fixture.homeId && m.a === fixture.awayId)
      if (mt && !mt.played) {
        mt.hg = res.hg; mt.ag = res.ag; mt.played = true
        updateTable(comp.table, mt.h, mt.a, res.hg, res.ag)
        playContinentalRound(game, confed, mt.round, { hg: res.hg, ag: res.ag })
        if (comp.champion) pushNews(game, { type: 'continental', title: `${teamLabel(comp.champion)} قهرمان ${comp.name} شد`, text: comp.champion === clubId ? 'به قهرمانی در آسیا/اروپا رسیدی! تاریخی‌ترین شب دوران حرفه‌ای‌ات.' : `${comp.name} با قهرمانی ${teamLabel(comp.champion)} پایان یافت.` })
      }
    }
  }
}

export function pushNews(game, item) {
  game.news = [{ week: game.week, season: game.seasonLabel, ...item }, ...(game.news || [])].slice(0, 60)
}

// ── week / season progression ────────────────────────────────────
export function finalizeWeek(game) {
  const week = game.week
  // league rest of the round across every league
  playLeagueRound(game, week, null)
  // cup
  const lid = game.player.leagueId
  const cwi = CUP_WEEKS.indexOf(week)
  const cup = game.world.cups[lid]
  if (cup && cwi >= 0 && !cup.champion && cup.currentRound === cwi) {
    simulateCupRound(game, cup, null)
    if (cup.champion) pushNews(game, { type: 'cup', title: `${teamLabel(cup.champion)} قهرمان ${cup.name} شد`, text: cup.champion === game.player.clubId ? 'در جام حذفی به قهرمانی رسیدی!' : `${cup.name} با قهرمانی ${teamLabel(cup.champion)} به پایان رسید.` })
  }
  // continental
  for (const comp of Object.values(game.world.continental)) {
    const ci = CONT_WEEKS.indexOf(week)
    if (ci >= 0 && !comp.champion && comp.currentRound === ci) {
      playContinentalRound(game, comp.confed, ci, null)
      if (comp.champion) pushNews(game, { type: 'continental', title: `${teamLabel(comp.champion)} قهرمان ${comp.name} شد`, text: `رقابت‌های ${comp.name} به پایان رسید.` })
    }
  }
  // weekly income: contract wage + sponsors - staff wages
  const p = game.player
  const sponsorIncome = (p.sponsors || []).reduce((s, id) => s + (SPONSORS.find(x => x.id === id)?.weekly || 0), 0)
  const staffCost = (p.staff || []).reduce((s, id) => s + (STAFF_INDEX[id]?.wage || 0), 0)
  const income = ((p.contract?.wage || 0) + sponsorIncome - staffCost) / 1000
  p.balance = round2(Math.max(-5, p.balance + income))
  p.energy = clamp(p.energy + 22, 0, 100)
  p.morale = clamp(p.morale + (p.morale < 55 ? 3 : -0.5), 0, 100)
  // national team other qualifiers on break weeks (simulate only AI games)
  maybeSimNationalBreak(game, week)
  game.week = week + 1
  if (game.week >= MAX_WEEKS) {
    finishSeason(game)
  } else {
    // pick up new cup round user tie? news for next fixture
    const next = getWeekFixtures(game)
    if (next.length) {
      const f = next[0]
      pushNews(game, { type: 'fixture', title: `بازی بعدی: ${teamLabel(f.homeId)} مقابل ${teamLabel(f.awayId)}`, text: `${f.title} — ${f.sub}. ${f.home ? 'در خانه' : 'در زمین حریف'} به میدان می‌روی.` })
    }
  }
  return game
}

export function finishSeason(game) {
  if (game.phase === 'seasonEnd') return game
  // complete all remaining continentals
  for (const comp of Object.values(game.world.continental)) {
    if (!comp.champion) finishContinental(game, comp)
  }
  for (const cup of Object.values(game.world.cups)) {
    let guard = 0
    while (!cup.champion && guard++ < 8) simulateCupRound(game, cup, null)
  }
  const table = getLeagueTable(game, game.player.leagueId)
  const rank = table.findIndex(r => r.teamId === game.player.clubId) + 1
  const champion = table[0]?.teamId
  const awards = computeAwards(game)
  const lAwards = leagueAwards(game, game.player.leagueId)
  const cup = game.world.cups[game.player.leagueId]
  const confed = LEAGUE_INDEX[game.player.leagueId]?.confed
  const comp = game.world.continental[confed]
  const nat = ensureNational(game)
  finishNationalQualifiers(game)
  let worldCup = null
  if (isWorldCupYear(game)) worldCup = simulateWorldCup(game)
  game.awards = awards
  game.national.worldCup = worldCup
  const prizes = []
  const season = game.seasonLabel
  if (champion === game.player.clubId) prizes.push({ name: `قهرمانی ${LEAGUE_INDEX[game.player.leagueId].name}`, type: 'league', season })
  if (cup?.champion === game.player.clubId) prizes.push({ name: `قهرمانی ${cup.name}`, type: 'cup', season })
  if (comp?.champion === game.player.clubId) prizes.push({ name: `قهرمانی ${comp.name}`, type: 'continental', season })
  if (worldCup?.champion === game.player.nationality) prizes.push({ name: 'قهرمانی جام جهانی', type: 'worldcup', season })
  const userAward = awards.userRank === 1 ? { name: 'توپ طلا', type: 'award', season } : null
  if (userAward) prizes.push(userAward)
  // individual awards from league
  const topS = lAwards.scorers?.[0]
  if (topS?.playerId === 'USER') prizes.push({ name: `آقای گل ${LEAGUE_INDEX[game.player.leagueId].name}`, type: 'award', season })
  game.player.trophies = [...(game.player.trophies || []), ...prizes]
  game.player.awards = [...(game.player.awards || []), ...prizes.filter(p => p.type === 'award')]
  game.seasonSummary = {
    season, week: game.week, table, rank, champion, cupChampion: cup?.champion || null, cupName: cup?.name,
    continentalChampion: comp?.champion || null, continentalName: comp?.name, awards, leagueAwards: lAwards,
    userStats: { ...game.player.seasonStats, avgRating: avgRating(game.player.seasonStats), goals: game.player.seasonStats.goals, assists: game.player.seasonStats.assists, apps: game.player.seasonStats.apps },
    prizes, worldCup, nationalRank: nat.qualifiers?.group?.indexOf(game.player.nationality) >= 0 ? nat.qualifiers.table[game.player.nationality] : null,
  }
  game.player.seasonHistory = [...(game.player.seasonHistory || []), {
    season, club: game.player.teamName, clubId: game.player.clubId, leagueId: game.player.leagueId, rank,
    stats: { ...game.player.seasonStats }, avgRating: avgRating(game.player.seasonStats), trophies: prizes.map(p => p.name),
  }]
  game.phase = 'seasonEnd'
  pushNews(game, { type: 'season', title: `پایان فصل ${season}`, text: `فصل را با ${teamLabel(game.player.clubId)} در رتبه ${faNum(rank)} به پایان رساندی. ${prizes.length ? 'افتخارات: ' + prizes.map(p => p.name).join('، ') : 'برای فصل بعد آماده شو.'}` })
  return game
}

export function startNextSeason(game) {
  const p = game.player
  p.age += 1
  p.contract.years = Math.max(0, (p.contract.years || 1) - 1)
  if (p.contract.years === 0) {
    p.contract.years = ri(2, 3)
    p.contract.wage = round2(Math.max(2, userWage(p) * 1.1))
    pushNews(game, { type: 'contract', title: 'تمدید قرارداد', text: `${p.teamName} قرارداد تو را برای ${faNum(p.contract.years)} فصل دیگر تمدید کرد.` })
  }
  // development
  const prog = p.attrProgress || (p.attrProgress = { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0, goalkeeping: 0 })
  const keys = ['pace', 'shooting', 'passing', 'dribbling', 'defending', 'physical', 'goalkeeping']
  let growth = 0
  if (p.age <= 23) growth = ri(2, 5) + Math.round(((p.potential - p.ovr) / 10))
  else if (p.age <= 28) growth = ri(0, 2)
  else if (p.age <= 31) growth = ri(-1, 1)
  else growth = -ri(1, 3)
  const attrs = p.attributes
  for (let i = 0; i < Math.abs(growth); i++) {
    const k = pickOne(keys.filter(x => !(x === 'goalkeeping' && p.pos !== 'GK') && !(p.pos === 'GK' && x !== 'goalkeeping' && x !== 'physical' && x !== 'passing')))
    attrs[k] = clamp((attrs[k] || 40) + Math.sign(growth), 18, 99)
  }
  if (p.age <= 25 && game.seasonSummary?.userStats?.apps > 15) p.potential = clamp(p.potential + ri(0, 2), p.ovr, 99)
  if (p.age >= 30) p.potential = Math.max(p.ovr, p.potential - 1)
  p.ovr = calcOverall(p)
  p.potential = Math.max(p.ovr, p.potential)
  p.value = effectiveValue(p)
  p.energy = 100
  p.morale = clamp(p.morale + 8, 40, 100)
  p.seasonStats = emptyStats()
  p.seasonHistory = p.seasonHistory || []
  // increment season
  game.seasonStart += 1
  game.seasonLabel = seasonLabel(game.seasonStart)
  game.week = 0
  game.phase = 'season'
  game.lastMatch = null
  game.seasonSummary = null
  game.awards = null
  game.offers = []
  game.national.qualifiers = null
  game.national.worldCup = null
  initLeagues(game)
  initContinental(game)
  game.lineup = autoLineup(game, p.clubId)
  ensureNational(game)
  pushNews(game, { type: 'season', title: `فصل ${game.seasonLabel} آغاز شد`, text: `${p.name} اکنون ${faNum(p.age)} ساله و با توانایی ${faNum(p.ovr)} وارد فصل جدید می‌شود.` })
  return game
}

// ── tactics & lineup ─────────────────────────────────────────────
export function setFormation(game, formationId) {
  if (!FORMATION_INDEX[formationId]) return game
  game.tactics.formation = formationId
  game.lineup = autoLineup(game, game.player.clubId)
  return game
}
export function setTactic(game, key, value) {
  game.tactics[key] = value
  return game
}
export function refreshLineup(game) {
  game.lineup = autoLineup(game, game.player.clubId)
  return game.lineup
}

// ── training ─────────────────────────────────────────────────────
const DRILL_ATTR = { sho: 'shooting', pas: 'passing', dri: 'dribbling', def: 'defending', phy: 'physical', gk: 'goalkeeping', pac: 'pace' }
export function doTraining(game, drillId) {
  const d = DRILL_INDEX[drillId]
  const p = game.player
  if (!d) return { ok: false, msg: 'تمرین پیدا نشد.' }
  const cost = d.energy
  if (p.energy < cost) return { ok: false, msg: 'انرژی کافی نداری! استراحت کن.' }
  p.energy = clamp(p.energy - cost, 0, 100)
  const attrKey = DRILL_ATTR[d.attr] || 'physical'
  p.attrProgress = p.attrProgress || {}
  const staffBonus = (p.staff || []).reduce((s, id) => {
    const st = STAFF_INDEX[id]; if (!st) return s
    if (st.specialty === 'all' || st.specialty === d.attr || (st.specialty === 'mental')) return s + st.rating / 260
    return s
  }, 0)
  const ageFactor = p.age <= 23 ? 1.25 : p.age <= 29 ? 1 : p.age <= 32 ? 0.75 : 0.5
  const potentialFactor = p.ovr >= p.potential ? 0.45 : 1
  const gain = round2(d.xp * (0.62 + (p.personality?.professionalism || 60) / 300) * ageFactor * potentialFactor * (1 + staffBonus) * (0.85 + (p.energy / 250)))
  p.attrProgress[attrKey] = (p.attrProgress[attrKey] || 0) + gain
  let levels = 0
  while (p.attrProgress[attrKey] >= 100) {
    p.attrProgress[attrKey] -= 100
    if ((p.attributes[attrKey] || 50) < 99) { p.attributes[attrKey] += 1; levels++ }
  }
  const oldOvr = p.ovr
  if (levels > 0) {
    p.ovr = calcOverall(p)
    if (p.age <= 24) p.potential = Math.max(p.potential, p.ovr)
    p.value = effectiveValue(p)
  }
  p.morale = clamp(p.morale + 1, 0, 100)
  game.trainingLog = [{ week: game.week, drill: d.name, attr: ATTR_FA[attrKey], gain, levels, ovrUp: p.ovr - oldOvr }, ...(game.trainingLog || [])].slice(0, 20)
  return { ok: true, gain, attr: ATTR_FA[attrKey], levels, ovrUp: p.ovr - oldOvr, msg: `${d.name}: +${faNum(gain)} پیشرفت ${ATTR_FA[attrKey]}${levels ? ` — ${ATTR_FA[attrKey]} ${faNum(levels)} درجه رشد کرد!` : ''}` }
}
export function restPlayer(game) {
  const p = game.player
  const before = p.energy
  p.energy = clamp(p.energy + 35, 0, 100)
  p.morale = clamp(p.morale + 3, 0, 100)
  game.trainingLog = [{ week: game.week, drill: 'استراحت و ریکاوری', attr: 'انرژی', gain: 0, levels: 0, rest: p.energy - before }, ...(game.trainingLog || [])].slice(0, 20)
  return { ok: true, msg: `استراحت کردی؛ انرژی ${faNum(Math.round(p.energy - before))}+ شد.` }
}
export function hireStaff(game, staffId) {
  const st = STAFF_INDEX[staffId]; const p = game.player
  if (!st) return { ok: false, msg: 'مربی پیدا نشد.' }
  if ((p.staff || []).includes(staffId)) return { ok: false, msg: 'این مربی از قبل در تیم شخصی توست.' }
  if ((p.staff || []).length >= 3) return { ok: false, msg: 'حداکثر ۳ مربی شخصی می‌توانی داشته باشی.' }
  if (p.balance < st.cost) return { ok: false, msg: 'پول کافی برای قرارداد این مربی نداری.' }
  p.balance = round2(p.balance - st.cost)
  p.staff = [...(p.staff || []), staffId]
  pushNews(game, { type: 'staff', title: `استخدام ${st.name}`, text: `${st.name} به عنوان ${st.role} به کادر شخصی تو اضافه شد.` })
  return { ok: true, msg: `${st.name} به تیم شخصی تو پیوست.` }
}

// ── life ─────────────────────────────────────────────────────────
export function upgradeHouse(game) {
  const p = game.player
  const next = HOUSE_LEVELS.find(h => h.level === (p.houseLevel || 1) + 1)
  if (!next) return { ok: false, msg: 'در بالاترین سطح خانه هستی!' }
  if (p.balance < next.cost) return { ok: false, msg: `برای ${next.name} به ${formatMoney(next.cost)} نیاز داری.` }
  p.balance = round2(p.balance - next.cost)
  p.houseLevel = next.level
  p.morale = clamp(p.morale + 8, 0, 100)
  pushNews(game, { type: 'life', title: `اسباب‌کشی به ${next.name}`, text: next.desc })
  return { ok: true, msg: `به ${next.name} نقل مکان کردی!` }
}
export function buyItem(game, itemId) {
  const item = SHOP_ITEMS.find(i => i.id === itemId); const p = game.player
  if (!item) return { ok: false, msg: 'کالا پیدا نشد.' }
  if ((p.items || []).includes(itemId)) return { ok: false, msg: 'این کالا را قبلاً خریده‌ای.' }
  if (p.balance < item.price) return { ok: false, msg: 'پول کافی نداری.' }
  p.balance = round2(p.balance - item.price)
  p.items = [...(p.items || []), itemId]
  p.morale = clamp(p.morale + (item.happy || 0), 0, 100)
  p.fame = clamp(p.fame + (item.fame || 0), 0, 100)
  pushNews(game, { type: 'life', title: `خرید ${item.name}`, text: item.desc })
  return { ok: true, msg: `${item.name} خریده شد.` }
}
export function sponsorAvailable(game, s) {
  const p = game.player
  if ((p.sponsors || []).includes(s.id)) return false
  if ((p.sponsors || []).length >= 3) return false
  if (p.fame < s.minFame) return false
  const nation = getNation(p.nationality)
  const confed = LEAGUE_INDEX[p.leagueId]?.confed
  const leagueCountry = { iran: 'iran', saudi: 'saudi', mls: 'usa' }[p.leagueId]
  if (s.region === 'global') return true
  if (s.region === nation.region) return true
  if (nation.code === 'IR' && s.region === 'iran') return true
  if (confed === 'UEFA' && s.region === 'europe') return true
  if (confed === 'AFC' && (s.region === 'saudi' || s.region === 'iran' || s.region === 'japan' || s.region === 'korea') && (leagueCountry === s.region || nation.region === s.region)) return true
  if (confed === 'CAF' && s.region === 'africa') return true
  if (confed === 'CONCACAF' && s.region === 'usa') return true
  if (p.leagueId === s.region) return true
  return false
}
export function signSponsor(game, sponsorId) {
  const s = SPONSORS.find(x => x.id === sponsorId); const p = game.player
  if (!s) return { ok: false, msg: 'اسپانسر پیدا نشد.' }
  if ((p.sponsors || []).includes(s.id)) return { ok: false, msg: 'این قرارداد فعال است.' }
  if ((p.sponsors || []).length >= 3) return { ok: false, msg: 'حداکثر ۳ اسپانسر همزمان.' }
  if (p.fame < s.minFame) return { ok: false, msg: `شهرت تو باید حداقل ${faNum(s.minFame)} باشد.` }
  if (!sponsorAvailable(game, s)) return { ok: false, msg: 'این برند در منطقه فعلی تو فعال نیست.' }
  const bonus = round2((s.weekly * s.bonus * 6) / 1000)
  p.sponsors = [...(p.sponsors || []), s.id]
  p.balance = round2(p.balance + bonus)
  p.fame = clamp(p.fame + 1, 0, 100)
  pushNews(game, { type: 'sponsor', title: `قرارداد با ${s.name}`, text: `قرارداد تبلیغاتی امضا شد. پاداش نقدی ${formatMoney(bonus)} و درآمد هفتگی.` })
  return { ok: true, msg: `قرارداد با ${s.name} امضا شد (+${formatMoney(bonus)}).` }
}
export function cancelSponsor(game, sponsorId) {
  const p = game.player
  p.sponsors = (p.sponsors || []).filter(id => id !== sponsorId)
  return { ok: true, msg: 'قرارداد اسپانسری فسخ شد.' }
}

// ── transfers ────────────────────────────────────────────────────
export function transferWindowOpen(game) {
  const w = game.week
  return w <= 3 || (w >= 17 && w <= 22) || game.phase !== 'season'
}
export function generateOffers(game) {
  const p = game.player
  const offers = []
  // renewal offer from current club
  const cur = TEAM_INDEX[p.clubId]
  if (cur) {
    offers.push({
      id: `renew:${cur.id}`, clubId: cur.id, renew: true, wage: round2(userWage(p) * 1.12), years: 3,
      role: 'ستاره تیم', fee: 0, signOn: round2(userWage(p) * 0.6), chance: 100,
    })
  }
  const pool = TEAMS.filter(t => t.id !== p.clubId).map(t => {
    const strength = t.rating || Math.round(t.players.slice(0, 11).reduce((s, pl) => s + pl.ovr, 0) / 11)
    const diff = strength - p.ovr
    const h = hashStr(`${p.name}:${game.seasonStart}:${game.week}:${t.id}:${p.clubId}`)
    const fameBonus = (p.fame || 0) * 0.08
    const eligible = diff <= 8 + fameBonus || (t.leagueId === p.leagueId && diff <= 12)
    const score = (t.rating || strength) * 0.6 + h * 30 - Math.abs(diff) * 0.4
    return { t, strength, diff, h, eligible, score }
  }).filter(x => x.eligible).sort((a, b) => b.score - a.score).slice(0, 14)
  for (const x of pool) {
    const t = x.t
    const wageBase = userWage(p)
    const wage = round2(Math.max(2, wageBase * (0.78 + (x.strength - 62) * 0.012 + x.h * 0.28 + (p.fame || 0) * 0.002)))
    const role = x.strength - p.ovr > 4 ? 'چرخشی / جانشین' : x.strength - p.ovr > -2 ? 'ترکیب اصلی' : 'ستاره تیم'
    offers.push({
      id: `offer:${t.id}`, clubId: t.id, renew: false, wage, years: ri(2, 4), role,
      fee: round2(effectiveValue(p) * (0.8 + x.h * 0.9)), signOn: round2(wage * (0.4 + x.h * 0.8)),
      chance: clamp(Math.round(55 + (x.h * 35) + (p.ovr - x.strength) * 3 + (p.fame || 0) * 0.2), 20, 99),
      strength: x.strength,
    })
  }
  return offers.sort((a, b) => (b.renew ? 1 : 0) - (a.renew ? 1 : 0) || b.strength - a.strength)
}

export function acceptOffer(game, offer) {
  const p = game.player
  const t = TEAM_INDEX[offer.clubId]
  if (!t) return { ok: false, msg: 'باشگاه پیدا نشد.' }
  if (offer.renew) {
    p.contract = { ...p.contract, wage: offer.wage, years: offer.years, signedSeason: game.seasonStart }
    p.balance = round2(p.balance + offer.signOn)
    pushNews(game, { type: 'contract', title: 'تمدید قرارداد', text: `${p.name} قرارداد خود را با ${t.nameFa} برای ${faNum(offer.years)} فصل تمدید کرد.` })
    return { ok: true, msg: `قرارداد با ${t.nameFa} تمدید شد.` }
  }
  const oldClub = p.teamName
  p.clubId = t.id; p.leagueId = t.leagueId; p.teamName = t.nameFa; p.teamColors = t.colors
  p.contract = { clubId: t.id, wage: offer.wage, years: offer.years, signedSeason: game.seasonStart, bonus: 0.05 }
  p.balance = round2(p.balance + offer.signOn)
  p.morale = clamp(p.morale + 8, 0, 100)
  p.fame = clamp(p.fame + 3, 0, 100)
  p.number = p.number || 10
  game.transferHistory = [...(game.transferHistory || []), { season: game.seasonLabel, week: game.week, from: oldClub, to: t.nameFa, clubId: t.id, fee: offer.fee, wage: offer.wage }]
  // update continental user team if possible
  const comp = game.world.continental[LEAGUE_INDEX[t.leagueId]?.confed]
  if (comp) comp.userTeam = comp.teams.includes(t.id) ? t.id : null
  game.lineup = autoLineup(game, t.id)
  game.offers = []
  pushNews(game, { type: 'transfer', title: `انتقال به ${t.nameFa}!`, text: `${p.name} با قراردادی ${faNum(offer.years)} ساله و دستمزد ${formatMoney(offer.wage / 1000)} در هفته از ${oldClub} به ${t.nameFa} پیوست.` })
  return { ok: true, msg: `به ${t.nameFa} پیوستی!` }
}

export function getMarketPlayers({ leagueId = 'all', pos = 'all', minOvr = 0, maxValue = 999, sort = 'value', limit = 80 } = {}) {
  let rows = Object.values(PLAYER_INDEX)
  if (leagueId !== 'all') rows = rows.filter(p => p.leagueId === leagueId)
  if (pos !== 'all') rows = rows.filter(p => p.pos === pos)
  if (minOvr > 0) rows = rows.filter(p => p.ovr >= minOvr)
  rows = rows.map(p => ({ ...p, value: effectiveValue(p) })).filter(p => p.value <= maxValue)
  if (sort === 'value') rows.sort((a, b) => b.value - a.value)
  else if (sort === 'ovr') rows.sort((a, b) => b.ovr - a.ovr)
  else if (sort === 'age') rows.sort((a, b) => a.age - b.age)
  else if (sort === 'potential') rows.sort((a, b) => (b.pot - b.age) - (a.pot - a.age))
  return rows.slice(0, limit)
}

// ── national team ────────────────────────────────────────────────
export function isWorldCupYear(game) { return (game.seasonStart + 1) % 4 === 2 }

export function isCalledUp(game) {
  const p = game.player
  const nat = getNation(p.nationality)
  return p.ovr >= Math.max(58, nat.rating - 17) || (p.fame || 0) >= 42
}

export function ensureNational(game) {
  const nat = game.national
  if (!nat.qualifiers) {
    const code = game.player.nationality
    const confed = getNation(code).confed
    const pool = NATIONS.filter(n => n.confed === confed && n.code !== code)
      .sort((a, b) => Math.abs(a.rating - getNation(code).rating) - Math.abs(b.rating - getNation(code).rating) || a.rank - b.rank)
    const near = pool.slice(0, 10).sort(() => Math.random() - 0.5).slice(0, 5)
    const opponents = near.map(n => n.code)
    const group = [code, ...opponents]
    const table = Object.fromEntries(group.map(c => [c, { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }]))
    // single round robin = 5 rounds for 6 teams
    const ids = shuffle(group)
    const fixtures = []
    const n = ids.length
    const arr = [...ids]
    for (let r = 0; r < n - 1; r++) {
      const round = []
      for (let i = 0; i < n / 2; i++) round.push({ h: arr[i], a: arr[n - 1 - i], hg: null, ag: null, played: false })
      fixtures.push(round)
      arr.splice(1, 0, arr.pop())
    }
    nat.qualifiers = { group: ids, table, fixtures, currentRound: 0, done: false, qualified: false, name: `${getNation(code).confed === 'UEFA' ? 'مرحله مقدماتی' : 'مرحله مقدماتی جام جهانی'} — گروه ${['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'][Math.floor(Math.random() * 8)]}` }
  }
  return nat
}

function updateNatTable(table, h, a, hg, ag) {
  const H = table[h], A = table[a]; if (!H || !A) return
  H.p++; A.p++; H.gf += hg; H.ga += ag; A.gf += ag; A.ga += hg
  if (hg > ag) { H.w++; A.l++; H.pts += 3 } else if (hg < ag) { A.w++; H.l++; A.pts += 3 } else { H.d++; A.d++; H.pts++ }
}
export function nationalTable(game) {
  const q = ensureNational(game).qualifiers
  return q.group.map(code => ({ code, name: nationName(code), ...q.table[code], gd: q.table[code].gf - q.table[code].ga }))
    .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf)
}
export function nextNationalFixture(game) {
  const q = ensureNational(game).qualifiers
  if (q.done || q.currentRound >= q.fixtures.length) return null
  const code = game.player.nationality
  const round = q.fixtures[q.currentRound]
  const mt = round.find(m => m.h === code || m.a === code)
  if (!mt) return null
  const home = mt.h === code
  return { ...mt, home, opp: home ? mt.a : mt.h, round: q.currentRound }
}
function simNationalMatch(game, h, a) {
  const hs = natStrength(game, h) + 1.2, as = natStrength(game, a) + 0.4
  const [x, y] = simScore(hs, as)
  return [x, y]
}
function maybeSimNationalBreak(game, week) {
  if (!INT_WEEKS.includes(week)) return
  const nat = ensureNational(game)
  simulateNationalRound(game, false)
}
function simulateNationalRound(game, includeUser = true) {
  const nat = ensureNational(game)
  const q = nat.qualifiers
  if (q.done || q.currentRound >= q.fixtures.length) { if (!q.done && q.currentRound >= q.fixtures.length) finishNationalTable(game); return null }
  const code = game.player.nationality
  const round = q.fixtures[q.currentRound]
  const userMt = round.find(m => m.h === code || m.a === code)
  let userResult = null
  for (const mt of round) {
    if (mt.played) continue
    if (userMt && mt === userMt && !includeUser) continue
    const [hg, ag] = simNationalMatch(game, mt.h, mt.a)
    mt.hg = hg; mt.ag = ag; mt.played = true
    updateNatTable(q.table, mt.h, mt.a, hg, ag)
  }
  if (userMt && includeUser) {
    const home = userMt.h === code
    // use recorded result if the screen already simulated it
    if (userMt.played) userResult = { home, hg: userMt.hg, ag: userMt.ag, opp: home ? userMt.a : userMt.h }
  }
  if (round.every(m => m.played)) {
    q.currentRound++
    if (q.currentRound >= q.fixtures.length) finishNationalTable(game)
  }
  return userResult
}
function finishNationalTable(game) {
  const q = ensureNational(game).qualifiers
  if (q.done) return
  // finish any remaining
  for (const round of q.fixtures) for (const mt of round) if (!mt.played) {
    const [hg, ag] = simNationalMatch(game, mt.h, mt.a); mt.hg = hg; mt.ag = ag; mt.played = true; updateNatTable(q.table, mt.h, mt.a, hg, ag)
  }
  q.currentRound = q.fixtures.length
  q.done = true
  const tbl = nationalTable(game)
  const idx = tbl.findIndex(r => r.code === game.player.nationality)
  q.qualified = idx === 0 || idx === 1 || (idx === 2 && Math.random() < 0.45)
  q.finalRank = idx + 1
  if (q.qualified) pushNews(game, { type: 'national', title: 'صعود تیم ملی به جام جهانی!', text: `${nationName(game.player.nationality)} با قرار گرفتن در رتبه ${faNum(idx + 1)} گروه مقدماتی جواز حضور در جام جهانی را گرفت.` })
}
export function finishNationalQualifiers(game) {
  const nat = ensureNational(game)
  if (!nat.qualifiers.done) {
    for (const round of nat.qualifiers.fixtures) for (const mt of round) if (!mt.played) {
      const [hg, ag] = simNationalMatch(game, mt.h, mt.a); mt.hg = hg; mt.ag = ag; mt.played = true; updateNatTable(nat.qualifiers.table, mt.h, mt.a, hg, ag)
    }
    nat.qualifiers.currentRound = nat.qualifiers.fixtures.length
    nat.qualifiers.done = true
    const tbl = nationalTable(game); const idx = tbl.findIndex(r => r.code === game.player.nationality)
    nat.qualifiers.finalRank = idx + 1; nat.qualifiers.qualified = idx <= 1 || (idx === 2 && Math.random() < 0.45)
  }
  return nat.qualifiers
}

export function playNationalMatch(game) {
  const nat = ensureNational(game)
  const q = nat.qualifiers
  if (!isCalledUp(game)) return { ok: false, msg: 'هنوز شایسته دعوت به تیم ملی نیستی؛ در باشگاه بدرخش.' }
  if (q.done) {
    // friendly
    const code = game.player.nationality
    const confed = getNation(code).confed
    const pool = NATIONS.filter(n => n.code !== code && n.confed === confed)
    const opp = pickOne(pool)
    const [hg, ag] = simNationalMatch(game, code, opp.code)
    const res = buildNationalUserResult(game, code, opp.code, hg, ag, 'دوستانه')
    nat.caps++; nat.goals += res.userGoals; nat.assists += res.userAssists
    nat.history = [{ season: game.seasonLabel, type: 'دوستانه', opp: opp.code, hg, ag, ...res }, ...(nat.history || [])].slice(0, 20)
    return { ok: true, ...res }
  }
  const fx = nextNationalFixture(game)
  if (!fx) return { ok: false, msg: 'بازی ملی در دسترس نیست.' }
  const code = game.player.nationality
  const opp = fx.opp
  // simulate with slight boost if user called up
  const hs = natStrength(game, fx.h ? code : opp) + (fx.home ? 1.2 : 0.4) + (isCalledUp(game) ? 0.8 : 0)
  const as = natStrength(game, fx.home ? opp : code) + (fx.home ? 0.4 : 1.2)
  const [x, y] = simScore(hs, as)
  const hg = fx.home ? x : y, ag = fx.home ? y : x
  const userTeamGoals = fx.home ? hg : ag
  const oppGoals = fx.home ? ag : hg
  const contrib = computeContribution(game, userTeamGoals, {})
  const res = buildNationalUserResult(game, code, opp, hg, ag, 'مقدماتی جام جهانی', userTeamGoals, oppGoals, contrib)
  // write result into fixture
  const round = q.fixtures[q.currentRound]
  const mt = round.find(m => m.h === fx.h && m.a === fx.a)
  if (mt) { mt.hg = hg; mt.ag = ag; mt.played = true; updateNatTable(q.table, mt.h, mt.a, hg, ag) }
  // simulate rest of round
  for (const other of round) {
    if (other.played) continue
    const [a, b] = simNationalMatch(game, other.h, other.a); other.hg = a; other.ag = b; other.played = true; updateNatTable(q.table, other.h, other.a, a, b)
  }
  q.currentRound++
  if (q.currentRound >= q.fixtures.length) finishNationalTable(game)
  nat.caps++; nat.goals += res.userGoals; nat.assists += res.userAssists
  game.player.fame = clamp(game.player.fame + res.userGoals * 2 + (res.won ? 1 : 0), 0, 100)
  game.player.energy = clamp(game.player.energy - 10, 0, 100)
  nat.history = [{ season: game.seasonLabel, type: 'مقدماتی', opp, hg, ag, ...res }, ...(nat.history || [])].slice(0, 20)
  pushNews(game, { type: 'national', title: `تیم ملی: ${fx.home ? nationName(code) : nationName(opp)} ${faNum(hg)} - ${faNum(ag)} ${fx.home ? nationName(opp) : nationName(code)}`, text: res.userGoals || res.userAssists ? `عملکرد تو: ${faNum(res.userGoals)} گل، ${faNum(res.userAssists)} پاس گل.` : 'در این بازی ملی فرصت درخشش پیدا نکردی.' })
  return { ok: true, ...res, hg, ag, home: fx.home, opp, oppName: nationName(opp), type: 'مقدماتی' }
}
function buildNationalUserResult(game, code, opp, hg, ag, type, userTeamGoals, oppGoals, contrib) {
  const home = game.player.nationality === code
  const myGoals = home ? hg : ag, theirGoals = home ? ag : hg
  const c = contrib || computeContribution(game, myGoals, {})
  const won = myGoals > theirGoals, draw = myGoals === theirGoals
  const rating = clamp(round2(6.3 + c.userGoals * 1.0 + c.userAssists * 0.7 + (won ? 0.4 : draw ? 0.05 : -0.3) + rnd(-0.3, 0.3)), 5.5, 9.8)
  return { hg, ag, userGoals: c.userGoals, userAssists: c.userAssists, rating, won, draw, home, opp, oppName: nationName(opp), type, motm: rating >= 8.4 }
}

export function simulateWorldCup(game) {
  const nat = ensureNational(game)
  const userCode = game.player.nationality
  const q = nat.qualifiers
  const qualifiedSet = new Set()
  if (q?.qualified) qualifiedSet.add(userCode)
  // Build a 48-team field: fill by rating with confederation quotas, ensuring user's nation if qualified
  const hosts = ['US', 'MX', 'CA'].filter(c => NATION_INDEX[c])
  hosts.forEach(c => qualifiedSet.add(c))
  const byConfed = {}
  for (const confed of Object.keys(WC_SLOTS)) {
    const pool = NATIONS.filter(n => n.confed === confed).sort((a, b) => b.rating - a.rating)
    const slots = WC_SLOTS[confed] || 2
    const picks = new Set(pool.slice(0, slots).map(n => n.code))
    if (confed === getNation(userCode).confed && q?.qualified) picks.add(userCode)
    byConfed[confed] = picks
    picks.forEach(c => qualifiedSet.add(c))
  }
  let teams = [...qualifiedSet].filter(c => NATION_INDEX[c])
  // trim / fill to 48
  const rest = NATIONS.filter(n => !teams.includes(n.code)).sort((a, b) => b.rating - a.rating)
  while (teams.length > 48) {
    const removable = teams.filter(c => c !== userCode && !hosts.includes(c)).sort((a, b) => getNation(a).rating - getNation(b).rating)
    teams = teams.filter(c => c !== removable[0])
  }
  while (teams.length < 48) teams.push(rest.shift().code)
  const shuffled = shuffle(teams)
  const groups = []
  for (let g = 0; g < 12; g++) {
    const group = shuffled.slice(g * 4, g * 4 + 4)
    const matches = []
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
      const [hg, ag] = simNationalMatch(game, group[i], group[j])
      matches.push({ h: group[i], a: group[j], hg, ag })
    }
    const table = {}
    group.forEach(c => table[c] = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 })
    matches.forEach(m => updateNatTable(table, m.h, m.a, m.hg, m.ag))
    const order = group.map(c => ({ c, ...table[c], gd: table[c].gf - table[c].ga })).sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf)
    groups.push({ name: String.fromCharCode(65 + g), teams: group, matches, table, order })
  }
  // 12 group winners + 12 runners-up + 8 best third-placed = 32
  const winners = groups.map(g => g.order[0].c)
  const runners = groups.map(g => g.order[1].c)
  const thirds = groups.map(g => g.order[2]).sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf).slice(0, 12)
  const userGroup = groups.find(g => g.teams.includes(userCode))
  let userStage = 'مرحله گروهی'
  if (userGroup) {
    const pos = userGroup.order.findIndex(r => r.c === userCode) + 1
    if (pos <= 2 || thirds.some(t => t.c === userCode)) userStage = 'مرحله یک‌سی‌وهشتم'
  }
  // Use 16 best-third approach? 32 teams: winners+runners (24) + 8 best thirds → adjust
  const bestThirds = groups.map(g => g.order[2]).sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf).slice(0, 8).map(t => t.c)
  let bracket = shuffle([...winners, ...runners, ...bestThirds])
  let userAlive = userStage !== 'مرحله گروهی'
  const rounds = []
  const names = ['یک‌شانزدهم نهایی', 'یک‌هشتم نهایی', 'یک‌چهارم نهایی', 'نیمه‌نهایی', 'فینال']
  let ri2 = 0
  while (bracket.length > 1) {
    const ties = []; const next = []
    for (let i = 0; i < bracket.length; i += 2) {
      const a = bracket[i], b = bracket[i + 1]; if (!b) { next.push(a); continue }
      const [ha, hb] = simNationalMatch(game, a, b)
      let hg = ha, ag = hb
      if (hg === ag) { if (Math.random() < 0.5) hg++; else ag++ }
      const w = hg > ag ? a : b, l = hg > ag ? b : a
      ties.push({ h: a, a: b, hg, ag, winner: w, loser: l }); next.push(w)
      if (a === userCode || b === userCode) {
        const userWon = w === userCode
        const opp = a === userCode ? b : a
        if (userWon) userStage = names[ri2 + 1] || 'فینال'
        if (!userWon) userAlive = false
        if (userWon) userAlive = true
      }
    }
    rounds.push({ name: names[ri2] || 'مرحله', ties })
    bracket = next; ri2++
  }
  const champion = bracket[0]
  const finalTie = rounds[rounds.length - 1]?.ties?.[0]
  const runnerUp = finalTie ? (finalTie.winner === champion ? finalTie.loser : finalTie.winner) : null
  if (userStage === 'فینال' && champion === userCode) userStage = 'قهرمانی'
  else if (userStage === 'فینال' && runnerUp === userCode) userStage = 'نایب‌قهرمانی'
  else if (userAlive && champion === userCode) userStage = 'قهرمانی'
  game.player.fame = clamp(game.player.fame + (champion === userCode ? 25 : userAlive ? 6 : 2), 0, 100)
  return { champion, runnerUp, groups, rounds, userNation: userCode, userStage: champion === userCode ? 'قهرمانی' : (runnerUp === userCode ? 'نایب‌قهرمانی' : userStage), userAlive, teams }
}

// ── save / load ──────────────────────────────────────────────────
const SAVE_KEY = 'pixel-football-saves-v2'
export function listSaves() {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY) || '[]') } catch { return [] }
}
export function writeSave(game, slotId, meta = {}) {
  const saves = listSaves().filter(s => s.id !== slotId)
  const entry = {
    id: slotId || `slot-${Date.now()}`,
    name: meta.name || game.player.name,
    club: game.player.teamName,
    clubId: game.player.clubId,
    season: game.seasonLabel,
    week: game.week,
    ovr: game.player.ovr,
    age: game.player.age,
    phase: game.phase,
    savedAt: Date.now(),
    auto: slotId === 'auto',
    game: JSON.parse(JSON.stringify(game)),
  }
  saves.unshift(entry)
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(saves.slice(0, 12))) } catch (e) { console.warn('save failed', e) }
  return entry
}
export function deleteSave(id) {
  const saves = listSaves().filter(s => s.id !== id)
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(saves)) } catch (e) { /* ignore */ }
  return saves
}
export function readSave(id) {
  const s = listSaves().find(x => x.id === id)
  return s ? s.game : null
}

// ── misc helpers for UI ──────────────────────────────────────────
export function clubSummary(game, clubId) {
  const t = TEAM_INDEX[clubId]
  if (!t) return null
  const league = LEAGUE_INDEX[t.leagueId]
  return { ...t, league, rating: t.rating || Math.round(t.players.slice(0, 11).reduce((s, p) => s + p.ovr, 0) / 11) }
}
export function userSquad(game) { return getSquad(game, game.player.clubId) }
export function squadForClub(clubId) { const t = TEAM_INDEX[clubId]; return t ? t.players.map(p => ({ ...p, teamName: t.nameFa, teamColors: t.colors, leagueId: t.leagueId })) : [] }
export function formOfTeam(game, leagueId, teamId) {
  const rows = game.tables[leagueId]?.[teamId]
  return rows?.form?.slice(-5) || []
}
export function playerRating(player) {
  return player?.seasonStats ? (player.seasonStats.apps ? avgRating(player.seasonStats) : 0) : 0
}
export function leagueName(id) { return LEAGUE_INDEX[id]?.name || id }
export function confedName(code) { return { UEFA: 'اروپا (یوفا)', AFC: 'آسیا (ای‌اف‌سی)', CAF: 'آفریقا (کاف)', CONMEBOL: 'آمریکای جنوبی', CONCACAF: 'آمریکای شمالی', OFC: 'اقیانوسیه' }[code] || code }
export { getNation, nationName }
export { computeAwards, leagueAwards } from './stats.js'
