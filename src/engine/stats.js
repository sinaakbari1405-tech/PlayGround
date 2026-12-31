import { TEAM_INDEX, LEAGUE_INDEX, LEAGUE_DEFS } from '../data/football.js'
import { hashStr, avgRating, clamp, natStrength, teamStrength, getNation } from './core.js'
import { isAsian, isAfrican, effectiveValue } from '../data/football.js'

const GOAL_RATE = { ST:.36, LW:.24, RW:.24, CAM:.2, CM:.11, LM:.13, RM:.13, CDM:.045, CB:.035, LB:.035, RB:.035, GK:0 }
const ASSIST_RATE = { ST:.13, LW:.22, RW:.22, CAM:.29, CM:.15, LM:.14, RM:.14, CDM:.08, CB:.03, LB:.13, RB:.13, GK:.01 }

export function genPlayerStats(player, game, teamIdOverride) {
  const zero = { apps:0, goals:0, assists:0, minutes:0, ratingAvg:0, yellow:0, red:0, cleanSheets:0, motm:0, shots:0, keyPasses:0, passes:0, tackles:0, distance:0 }
  if (!player) return zero
  const teamId = teamIdOverride || player.clubId || player.teamId
  const team = TEAM_INDEX[teamId]; if (!team) return zero
  const league = LEAGUE_INDEX[team.leagueId]; const rounds = (league?.teams.length || 18 - 1) * 2
  const avail = Math.max(20, (league?.teams.length || 18) * 2 - 2 + 5)
  const seed = `${player.id}:${game.seasonStart}`
  const h1 = hashStr(seed + 'a'), h2 = hashStr(seed + 'g'), h3 = hashStr(seed + 's'), h4 = hashStr(seed + 'c')
  const asia = isAsian(player.nat), africa = isAfrican(player.nat), young = player.age <= 22
  const star = player.ovr > 86
  let appsRate = 0.55 + h1 * 0.3 + (player.ovr - 72) * 0.009
  if (young && (asia || africa)) appsRate *= 0.48
  else if (asia || africa) appsRate *= 0.8
  else if (young) appsRate *= 0.76
  if (star) appsRate = Math.max(appsRate, 0.9)
  appsRate = clamp(appsRate, 0.18, 0.98)
  const apps = clamp(Math.round(avail * appsRate), 1, avail)
  const startRate = clamp((player.ovr - 62) / 28 + h3 * 0.25, 0.15, 0.98)
  let minutes = Math.round(apps * (28 + startRate * 62))
  let goalFactor = 1, assistFactor = 1
  if (young && (asia || africa)) { goalFactor = 0.55 * (appsRate / 0.48); assistFactor = 0.55 * (appsRate / 0.48); minutes = Math.round(minutes * 0.7) }
  else if (asia) { goalFactor = 0.68; assistFactor = 0.7 }
  else if (africa) { goalFactor = 0.72; assistFactor = 0.74 }
  const quality = Math.pow(player.ovr / 82, 2.2)
  const starFactor = star ? 1 + (player.ovr - 86) * 0.125 : 1
  const teamFactor = 0.82 + clamp((team.rating - 68) / 45, 0, 0.35)
  const pos = player.pos
  const goals = ['GK','CB','LB','RB','CDM'].includes(pos) ? Math.round((GOAL_RATE[pos] || 0) * apps * quality * goalFactor * (0.5 + h2)) : Math.round((GOAL_RATE[pos] || 0.1) * apps * quality * starFactor * goalFactor * teamFactor * (0.7 + h2 * 0.65))
  const assists = Math.round((ASSIST_RATE[pos] || 0.08) * apps * quality * (pos === 'ST' || pos === 'LW' || pos === 'RW' || pos === 'CAM' ? starFactor : 1) * assistFactor * teamFactor * (0.7 + h3 * 0.65))
  let ratingAvg = 6.25 + (player.ovr - 72) * 0.055 + (h4 - 0.5) * 0.55 + (star ? 0.18 : 0) + (young && (asia || africa) ? -0.15 : 0)
  ratingAvg = clamp(ratingAvg, 5.9, 9.1)
  const cleanSheets = ['GK','CB'].includes(pos) ? Math.round(apps * 0.28 * teamFactor * (0.5 + h3) * 1.4) : 0
  const motm = Math.round((goals * 0.22 + assists * 0.15 + (ratingAvg - 7.2) * 2.2) * (0.7 + h1 * 0.6))
  return {
    apps, goals: Math.max(0, goals), assists: Math.max(0, assists), minutes, ratingAvg: Math.round(ratingAvg * 100) / 100,
    yellow: Math.round(apps * 0.13 * h1), red: h4 > 0.96 ? 1 : 0, cleanSheets: Math.max(0, cleanSheets), motm: Math.max(0, motm),
    shots: Math.round((goals * 2.6 + apps * 0.65) * (['ST','LW','RW','CAM'].includes(pos) ? 1.5 : 0.6)),
    keyPasses: Math.round(assists * 2.7 + apps * (['CAM','CM','LW','RW'].includes(pos) ? 1.2 : 0.5)),
    passes: Math.round(apps * (pos === 'GK' ? 18 : 32) * (0.8 + h2 * 0.5)), tackles: Math.round(apps * (['CB','CDM','LB','RB'].includes(pos) ? 2.4 : 1.1) * (0.7 + h3)),
    distance: Math.round(minutes * 0.105),
  }
}

export function getPlayerStats(player, game) {
  if (!player) return null
  if (player.id === 'USER' || player.isUser) {
    const st = game.player.seasonStats
    return { apps: st.apps, goals: st.goals, assists: st.assists, minutes: st.minutes, ratingAvg: avgRating(st), yellow: st.yellow, red: st.red, cleanSheets: st.cleanSheets, motm: st.motm, shots: st.shots, keyPasses: st.keyPasses, passes: st.passes, tackles: st.tackles, distance: st.distance }
  }
  return genPlayerStats(player, game)
}

export function currentLeagueTable(game, leagueId) {
  const rows = game.tables[leagueId]
  return LEAGUE_INDEX[leagueId].teams.map(id => ({ teamId: id, ...rows[id], gd: rows[id].gf - rows[id].ga }))
    .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || a.teamId.localeCompare(b.teamId))
}
export function topScorers(game, leagueId, limit = 20) {
  const league = LEAGUE_INDEX[leagueId]; if (!league) return []
  const rows = []
  if (game.player.leagueId === leagueId) {
    const st = getPlayerStats(game.player, game)
    rows.push({ playerId: 'USER', name: game.player.name, teamId: game.player.clubId, team: game.player.teamName, nat: game.player.nat || game.player.nationality, ...st })
  }
  for (const teamId of league.teams) {
    const team = TEAM_INDEX[teamId]
    for (const p of team.players.slice(0, 16)) {
      const st = genPlayerStats(p, game, teamId)
      rows.push({ playerId: p.id, name: p.name, teamId, team: team.nameFa, nat: p.nat, ...st })
    }
  }
  return rows.sort((a, b) => b.goals - a.goals || b.assists - a.assists || b.ratingAvg - a.ratingAvg).slice(0, limit)
}
export function topAssists(game, leagueId, limit = 12) {
  return topScorers(game, leagueId, 9999).sort((a, b) => b.assists - a.assists || b.goals - a.goals).slice(0, limit)
}
export function topKeepers(game, leagueId, limit = 8) {
  const rows = []
  for (const teamId of LEAGUE_INDEX[leagueId].teams) {
    for (const p of TEAM_INDEX[teamId].players.filter(p => p.pos === 'GK').slice(0, 2)) {
      const st = genPlayerStats(p, game, teamId)
      rows.push({ playerId: p.id, name: p.name, teamId, team: TEAM_INDEX[teamId].nameFa, nat: p.nat, ...st })
    }
  }
  return rows.sort((a, b) => b.cleanSheets - a.cleanSheets || b.ratingAvg - a.ratingAvg).slice(0, limit)
}

export function formString(row) { return (row.form || []).slice(-5).join('') || '—' }
export function rankOfTeam(game, leagueId, teamId) {
  const t = currentLeagueTable(game, leagueId); return t.findIndex(r => r.teamId === teamId) + 1
}

// Ballon d'Or 30-man shortlist + all individual awards. Deterministic per season, user injected with real stats.
export function computeAwards(game) {
  const user = game.player
  const rows = []
  for (const team of Object.values(TEAM_INDEX)) {
    for (const p of team.players.slice(0, 10)) {
      all: {
        if (p.ovr < 78) break all
        const st = genPlayerStats(p, game, team.id)
        if (st.apps < 8) break all
        const league = LEAGUE_INDEX[team.leagueId]
        const posInLeague = 1
        const score = st.goals * 1.65 + st.assists * 1.05 + st.ratingAvg * 7.5 + (p.ovr - 78) * 0.85 + (st.cleanSheets || 0) * 0.5 + (team.rating - 74) * 0.35
        rows.push({ playerId: p.id, name: p.name, teamId: team.id, team: team.nameFa, leagueId: team.leagueId, leagueName: league?.name || '', nat: p.nat, pos: p.pos, ovr: p.ovr, goals: st.goals, assists: st.assists, apps: st.apps, ratingAvg: st.ratingAvg, score, isUser:false })
      }
    }
  }
  const ust = getPlayerStats(user, game)
  const userScore = ust.goals * 1.65 + ust.assists * 1.05 + ust.ratingAvg * 7.5 + (user.ovr - 76) * 0.8 + rankBonus(game) + (ust.cleanSheets || 0) * 0.5
  const userEntry = { playerId:'USER', name: user.name, teamId:user.clubId, team:user.teamName, leagueId:user.leagueId, leagueName: LEAGUE_INDEX[user.leagueId]?.name || '', nat:user.nationality, pos:user.pos, ovr:user.ovr, goals: ust.goals, assists: ust.assists, apps: ust.apps, ratingAvg: ust.ratingAvg || 6.0, score:userScore, isUser:true }
  const shortlist = rows.sort((a, b) => b.score - a.score).slice(0, 30)
  // The user enters the 30-man list when their season merit deserves it, replacing the 30th nominee.
  const qualify = ust.apps >= 10 && (userScore > shortlist[shortlist.length - 1]?.score - 1.5) && (ust.goals + ust.assists >= 6 || user.ovr >= 82 || ust.ratingAvg >= 7.1)
  if (qualify) { shortlist[29] = userEntry }
  const list = shortlist.sort((a, b) => b.score - a.score).map((r, i) => ({ ...r, rank: i + 1 }))
  const winner = list[0]
  const best = (filter) => { const c = list.filter(filter); return c[0] || list[0] }
  return {
    ballonDor: list,
    userRank: list.find(r => r.isUser)?.rank || null,
    winners: {
      ballonDor: winner, bestYoung: best(r => r.ovr <= 84 && r.playerId !== 'USER' ? true : (r.isUser && user.age <= 21)),
      bestGK: best(r => r.pos === 'GK'), bestDEF: best(r => ['CB','LB','RB'].includes(r.pos)), bestMID: best(r => ['CM','CAM','CDM','LM','RM'].includes(r.pos)), bestFWD: best(r => ['ST','LW','RW'].includes(r.pos)),
      playmaker: [...list].sort((a, b) => b.assists - a.assists)[0], goldenBoot: [...list].sort((a, b) => b.goals - a.goals)[0], topRated: [...list].sort((a, b) => b.ratingAvg - a.ratingAvg)[0],
    },
  }
}
function rankBonus(game) {
  const league = LEAGUE_INDEX[game.player.leagueId]; if (!league) return 0
  const rank = rankOfTeam(game, game.player.leagueId, game.player.clubId)
  let bonus = rank === 1 ? 6 : rank <= 4 ? 3 : rank <= 8 ? 1 : 0
  if (game.world?.continental?.[league.confed]?.userTeam) {
    const c = game.world.continental[league.confed]
    const sorted = c.finalTable || Object.entries(c.table || {}).map(([teamId, r]) => ({ teamId, ...r, gd: (r.gf || 0) - (r.ga || 0) })).sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf)
    const pos = sorted.findIndex(r => r.teamId === game.player.clubId) + 1
    if (pos === 1) bonus += 6; else if (pos <= 8) bonus += 3; else if (pos <= 24) bonus += 1
  }
  if (game.national?.worldCup?.champion === game.player.nationality) bonus += 8
  return bonus
}

// Awards for the user's league (top scorer, etc.)
export function leagueAwards(game, leagueId) {
  const scorers = topScorers(game, leagueId, 5), assists = topAssists(game, leagueId, 3), keepers = topKeepers(game, leagueId, 3)
  const table = currentLeagueTable(game, leagueId)
  const bestDef = table.slice(0, 4).flatMap(r => TEAM_INDEX[r.teamId].players.slice(0, 11)).sort((a, b) => b.ovr - a.ovr)[0]
  return { scorers, assists, keepers, champion: table[0]?.teamId, bestDef }
}
