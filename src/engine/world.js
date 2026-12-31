import { TEAM_INDEX, LEAGUE_INDEX, LEAGUES } from '../data/football.js'
import { CONTINENTAL, INITIAL_COEFF, CONTINENTAL_SLOT_ORDER } from '../data/life.js'
import { clamp, clone, pickOne, ri, rnd, shuffle, teamStrength } from './core.js'

export function emptyRow() { return { p:0, w:0, d:0, l:0, gf:0, ga:0, pts:0, form:[] } }
export function makeTable(teamIds) { return Object.fromEntries(teamIds.map(id => [id, emptyRow()])) }
export function poisson(lambda) { const L = Math.exp(-lambda); let k = 0, p = 1; do { k++; p *= Math.random() } while (p > L); return k - 1 }
export function simScore(sA, sB) {
  const eA = clamp(1.32 + (sA - sB) / 9 + 0.22, 0.15, 4.6), eB = clamp(1.25 + (sB - sA) / 9, 0.12, 4.4)
  return [poisson(eA), poisson(eB)]
}
export function updateTable(table, homeId, awayId, hg, ag) {
  const h = table[homeId], a = table[awayId]; if (!h || !a) return
  h.p++; a.p++; h.gf += hg; h.ga += ag; a.gf += ag; a.ga += hg
  if (hg > ag) { h.w++; a.l++; h.pts += 3; h.form.push('W'); a.form.push('L') }
  else if (hg < ag) { a.w++; h.l++; a.pts += 3; a.form.push('W'); h.form.push('L') }
  else { h.d++; a.d++; h.pts++; a.pts++; h.form.push('D'); a.form.push('D') }
  if (h.form.length > 5) h.form.shift(); if (a.form.length > 5) a.form.shift()
}

export function makeFixtures(teamIds) {
  const ids = shuffle(teamIds); const n = ids.length; if (n % 2) ids.push('BYE'); const m = ids.length
  const arr = [...ids]; const first = []
  for (let r = 0; r < m - 1; r++) {
    const round = []
    for (let i = 0; i < m / 2; i++) {
      const a = arr[i], b = arr[m - 1 - i]; if (a === 'BYE' || b === 'BYE') continue
      round.push({ h: (r + i) % 2 === 0 ? a : b, a: (r + i) % 2 === 0 ? b : a, hg: null, ag: null, played: false })
    }
    first.push(round)
    arr.splice(1, 0, arr.pop())
  }
  const second = first.map(round => round.map(mt => ({ h: mt.a, a: mt.h, hg: null, ag: null, played: false })))
  return [...first, ...second]
}

export function userFixture(leagueId, roundIdx, clubId, game) {
  const round = game.world.leagues[leagueId]?.fixtures?.[roundIdx]; if (!round) return null
  return round.find(mt => mt.h === clubId || mt.a === clubId) || null
}

export function initLeagues(game) {
  game.world = { leagues:{}, cups:{}, continental:{}, coefficients: clone(INITIAL_COEFF) }
  game.tables = {}
  for (const league of LEAGUES) {
    game.tables[league.id] = makeTable(league.teams)
    game.world.leagues[league.id] = { fixtures: makeFixtures(league.teams) }
  }
  initCup(game)
}

// Simulates a whole league round. For the user's current league, the user's own fixture waits for userResult unless provided.
export function playLeagueRound(game, roundIdx, userResult) {
  let userFixtureApplied = false
  for (const league of LEAGUES) {
    const lg = game.world.leagues[league.id]; const round = lg.fixtures[roundIdx]; if (!round) continue
    for (const mt of round) {
      if (mt.played) continue
      const isUserMatch = game.player.leagueId === league.id && (mt.h === game.player.clubId || mt.a === game.player.clubId)
      if (isUserMatch && !userResult) continue
      if (isUserMatch && userResult) {
        mt.hg = userResult.hg; mt.ag = userResult.ag; mt.played = true; userFixtureApplied = true
      } else {
        const [hg, ag] = simScore(teamStrength(game, mt.h), teamStrength(game, mt.a))
        mt.hg = hg; mt.ag = ag; mt.played = true
      }
      updateTable(game.tables[league.id], mt.h, mt.a, mt.hg, mt.ag)
    }
  }
  return userFixtureApplied
}

export function initCup(game) {
  const league = LEAGUE_INDEX[game.player.leagueId]; if (!league) return
  const all = [...league.teams].sort((a, b) => teamStrength(game, b) - teamStrength(game, a))
  let teams = all.slice(0, 16)
  if (!teams.includes(game.player.clubId)) teams = [game.player.clubId, ...teams.slice(0, 15)]
  const shuffled = shuffle(teams), ties = []
  for (let i = 0; i < 16; i += 2) ties.push({ h: shuffled[i], a: shuffled[i + 1], hg: null, ag: null, winner: null })
  const cup = { leagueId: league.id, name: league.cup, teams, rounds: [{ name:'یک‌هشتم نهایی', ties }], currentRound:0, champion:null }
  game.world.cups[league.id] = cup
  return cup
}
export function simulateCupRound(game, cup, userResult) {
  const round = cup.rounds[cup.currentRound]; if (!round) return
  for (const tie of round.ties) {
    if (tie.winner) continue
    const isUser = tie.h === game.player.clubId || tie.a === game.player.clubId
    if (isUser && userResult) { tie.hg = userResult.hg; tie.ag = userResult.ag }
    else if (isUser && !userResult) continue
    else { const [hg, ag] = simScore(teamStrength(game, tie.h), teamStrength(game, tie.a)); tie.hg = hg; tie.ag = ag }
    if (tie.hg === tie.ag) { if (Math.random() < 0.5) tie.hg += 1; else tie.ag += 1 }
    tie.winner = tie.hg > tie.ag ? tie.h : tie.a
  }
  if (round.ties.some(t => !t.winner)) return
  const winners = round.ties.map(t => t.winner)
  if (winners.length === 1) { cup.champion = winners[0]; return }
  const names = ['یک‌چهارم نهایی','نیمه‌نهایی','فینال']; const nextName = names[cup.currentRound] || 'مرحله بعد'
  const nextTies = []
  for (let i = 0; i < winners.length; i += 2) nextTies.push({ h: winners[i], a: winners[i + 1], hg: null, ag: null, winner: null })
  cup.rounds.push({ name: nextName, ties: nextTies }); cup.currentRound++
  return { nextRound: cup.currentRound, userAlive: winners.includes(game.player.clubId) }
}
export function finishCup(game, cup) {
  let guard = 0
  while (!cup.champion && guard++ < 6) simulateCupRound(game, cup, null)
  return cup.champion
}

// ── Continental competitions: new league-phase format, country quotas driven by coefficients ──
export function computeSpots(game, confed) {
  const def = CONTINENTAL[confed]; if (!def) return {}
  const leagues = LEAGUES.filter(l => l.confed === confed)
  const weights = leagues.map(l => ({ id: l.id, w: Math.max(1, (game.world.coefficients[l.countryCode] || 10) + 2) }))
  const totalW = weights.reduce((s, x) => s + x.w, 0)
  const quotas = {}, raw = weights.map(x => ({ ...x, raw: x.w / totalW * def.teams, q: Math.max(1, Math.floor(x.w / totalW * def.teams)) }))
  let used = raw.reduce((s, x) => s + x.q, 0)
  // Distribute remaining places by largest remainder; if over-allocated, remove from smallest remainder.
  while (used < def.teams) { raw.sort((a, b) => (b.raw - b.q) - (a.raw - a.q) || b.w - a.w); raw[0].q++; raw[0].raw = raw[0].q; used++ }
  while (used > def.teams) { raw.sort((a, b) => (a.raw - a.q) - (b.raw - b.q) || a.w - b.w); const idx = raw.findIndex(x => x.q > 1); if (idx < 0) break; raw[idx].q--; raw[idx].raw = raw[idx].q; used-- }
  raw.forEach(x => quotas[x.id] = x.q)
  return quotas
}

function selectContinentalTeams(game, confed) {
  const def = CONTINENTAL[confed]; const quotas = computeSpots(game, confed); const selected = []
  const countries = [...new Set(LEAGUES.filter(l => l.confed === confed).map(l => l.countryCode))]
  for (const league of LEAGUES.filter(l => l.confed === confed)) {
    const teams = [...league.teams].sort((a, b) => teamStrength(game, b) - teamStrength(game, a))
    const q = Math.min(quotas[league.id] || 1, teams.length)
    let chosen = teams.slice(0, q)
    if (game.player.leagueId === league.id && !chosen.includes(game.player.clubId)) {
      // The user's club can take the last slot of its country when it is close to the cut.
      const idx = teams.indexOf(game.player.clubId)
      if (idx >= 0 && idx <= q + 1) chosen = [...chosen.slice(0, q - 1), game.player.clubId]
    }
    selected.push(...chosen)
  }
  let remain = def.teams - selected.length
  if (remain > 0) {
    const extra = []
    for (const league of LEAGUES.filter(l => l.confed === confed)) for (const id of league.teams) if (!selected.includes(id)) extra.push({ id, s: teamStrength(game, id) })
    extra.sort((a, b) => b.s - a.s); selected.push(...extra.slice(0, remain).map(x => x.id))
  }
  return { teams: selected.slice(0, def.teams), quotas }
}

function drawLeaguePhase(teams, rounds, game) {
  const n = teams.length, matches = [], met = new Map()
  for (let r = 0; r < rounds; r++) {
    let pairs = null
    for (let attempt = 0; attempt < 600; attempt++) {
      const order = shuffle(teams); const cand = []; let ok = true
      for (let i = 0; i < n; i += 2) {
        const a = order[i], b = order[i + 1]
        const ca = TEAM_INDEX[a]?.leagueId, cb = TEAM_INDEX[b]?.leagueId
        const countryA = LEAGUES.find(l => l.id === ca)?.countryCode, countryB = LEAGUES.find(l => l.id === cb)?.countryCode
        const same = countryA === countryB
        const key = [a, b].sort().join('|')
        if (met.has(key) || (same && attempt < 260)) { ok = false; break }
        cand.push({ h: Math.random() < 0.5 ? a : b, a: Math.random() < 0.5 ? b : a, hg:null, ag:null, played:false, round:r, key })
      }
      if (ok) { pairs = cand; break }
    }
    if (!pairs) { // fallback: relax all constraints except already met
      const order = shuffle(teams); pairs = []
      for (let i = 0; i < n; i += 2) { const a = order[i], b = order[i + 1]; pairs.push({ h:a, a:b, hg:null, ag:null, played:false, round:r, key:[a,b].sort().join('|') }) }
    }
    pairs.forEach(p => { const [x, y] = [p.h, p.a]; if (!meet(met, x, y)) addMet(met, x, y); matches.push(p) })
  }
  return matches
}
function meet(met, a, b) { return met.get(a)?.has(b) }
function addMet(met, a, b) { if (!met.has(a)) met.set(a, new Set()); met.get(a).add(b); if (!met.has(b)) met.set(b, new Set()); met.get(b).add(a) }

export function initContinental(game) {
  for (const confed of Object.keys(CONTINENTAL)) {
    const def = CONTINENTAL[confed]
    const { teams, quotas } = selectContinentalTeams(game, confed)
    if (teams.length < 4) continue
    const sorted = [...teams].sort((a, b) => teamStrength(game, b) - teamStrength(game, a))
    const potCount = 4, pots = [[],[],[],[]]
    sorted.forEach((t, i) => pots[Math.floor(i / Math.ceil(sorted.length / potCount))].push(t))
    const matches = drawLeaguePhase(sorted, def.rounds, game)
    game.world.continental[confed] = { ...def, confed, teams: sorted, pots, matches, table: makeTable(sorted), currentRound:0, userTeam: teams.includes(game.player.clubId) ? game.player.clubId : null, champion:null, runnerUp:null, top8:[], quotas, drawDone:false }
  }
}
export function simContinentalMatch(game, comp, mt) {
  const [hg, ag] = simScore(teamStrength(game, mt.h), teamStrength(game, mt.a)); mt.hg = hg; mt.ag = ag; mt.played = true
  updateTable(comp.table, mt.h, mt.a, hg, ag)
}
export function playContinentalRound(game, confed, roundIdx, userResult) {
  const comp = game.world.continental[confed]; if (!comp) return
  for (const mt of comp.matches.filter(m => m.round === roundIdx && !m.played)) {
    const isUser = comp.userTeam && (mt.h === comp.userTeam || mt.a === comp.userTeam)
    if (isUser && userResult) { mt.hg = userResult.hg; mt.ag = userResult.ag; mt.played = true; updateTable(comp.table, mt.h, mt.a, mt.hg, mt.ag) }
    else if (isUser && roundIdx >= comp.currentRound) continue
    else simContinentalMatch(game, comp, mt)
  }
  comp.currentRound = Math.max(comp.currentRound, roundIdx + 1)
  if (comp.currentRound >= comp.rounds && !comp.champion && !(comp.userTeam && comp.matches.some(m => m.round === comp.rounds - 1 && (m.h === comp.userTeam || m.a === comp.userTeam) && !m.played))) finishContinental(game, comp)
}
export function continentalTable(game, confed) {
  const comp = game.world.continental[confed]; if (!comp) return []
  return comp.teams.map(id => ({ teamId:id, ...comp.table[id], gd: comp.table[id].gf - comp.table[id].ga }))
    .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf)
}

export function finishContinental(game, comp) {
  if (comp.champion) return comp.champion
  // complete any remaining league-phase matches
  for (const mt of comp.matches) if (!mt.played) {
    const [hg, ag] = simScore(teamStrength(game, mt.h), teamStrength(game, mt.a)); mt.hg = hg; mt.ag = ag; mt.played = true; updateTable(comp.table, mt.h, mt.a, hg, ag)
  }
  comp.currentRound = comp.rounds
  const table = continentalTable(game, comp.confed)
  comp.finalTable = table.map(r => ({ ...r }))
  comp.top8 = table.slice(0, 8).map(r => r.teamId)
  const playoffTeams = table.slice(8, Math.min(24, table.length)).map(r => r.teamId)
  const playoffWinners = []
  for (let i = 0; i < playoffTeams.length; i += 2) {
    if (playoffTeams[i + 1] === undefined) { playoffWinners.push(playoffTeams[i]); continue }
    const a = playoffTeams[i], b = playoffTeams[i + 1]; const [ha, hb] = simScore(teamStrength(game, a) + .3, teamStrength(game, b))
    playoffWinners.push(ha >= hb ? a : b)
  }
  let bracket = [...comp.top8, ...playoffWinners]
  // seed: top8 vs winners randomly
  bracket = [...shuffle(comp.top8), ...shuffle(playoffWinners)]
  const rounds = []; let roundName = 'یک‌هشتم نهایی'
  while (bracket.length > 1) {
    const ties = [], next = []
    for (let i = 0; i < bracket.length; i += 2) {
      const a = bracket[i], b = bracket[i + 1]; if (!b) { next.push(a); continue }
      const [ha, hb] = simScore(teamStrength(game, a) + .2, teamStrength(game, b))
      let w = ha >= hb ? a : b, l = ha >= hb ? b : a
      ties.push({ h:a, a:b, hg:ha, ag:hb, winner:w, loser:l }); next.push(w)
    }
    rounds.push({ name: roundName, ties }); bracket = next
    roundName = roundName === 'یک‌هشتم نهایی' ? 'یک‌چهارم نهایی' : roundName === 'یک‌چهارم نهایی' ? 'نیمه‌نهایی' : 'فینال'
  }
  comp.knockout = rounds; comp.champion = bracket[0]; comp.runnerUp = rounds[rounds.length - 1]?.ties?.[0]?.loser || null
  return comp.champion
}

export function updateCoefficients(game) {
  const coef = { ...game.world.coefficients }
  for (const comp of Object.values(game.world.continental)) {
    if (!comp.finalTable) continue
    const earned = {}
    const table = comp.finalTable
    table.forEach((row, i) => {
      const cc = LEAGUE_INDEX[TEAM_INDEX[row.teamId]?.leagueId]?.countryCode; if (!cc) return
      earned[cc] = (earned[cc] || 0) + 1 + row.w * 0.55 + row.d * 0.25 + (i < 8 ? 2.5 : i < 24 ? 1 : 0)
    })
    if (comp.champion) { const cc = LEAGUE_INDEX[TEAM_INDEX[comp.champion]?.leagueId]?.countryCode; if (cc) earned[cc] = (earned[cc] || 0) + 3 }
    const nLeagues = LEAGUES.filter(l => l.countryCode && CONTINENTAL[l.confed] === comp && l.confed === comp.confed).length || 1
    for (const [cc, pts] of Object.entries(earned)) coef[cc] = Math.round(((coef[cc] || 10) * 0.78 + (pts / nLeagues) * 1.15) * 100) / 100
  }
  game.world.coefficients = coef
  return coef
}
