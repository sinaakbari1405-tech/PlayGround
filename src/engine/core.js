import { TEAM_INDEX, PLAYER_INDEX, LEAGUE_INDEX, getLeagueTeams, effectiveValue, calcOverall, isAsian, isAfrican, marketFactor } from '../data/football.js'
import { NATIONS, NATION_INDEX, getNation, nationName, WC_SLOTS, WC_PLAYOFF_CONFEDS } from '../data/nations.js'
import { FORMATION_INDEX, STAFF_INDEX, ATTR_FA } from '../data/tactics.js'
import { INITIAL_COEFF, CONTINENTAL } from '../data/life.js'
export { getNation, nationName } from '../data/nations.js'
export { calcOverall } from '../data/football.js'

export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a)
export const ri = (a, b) => Math.floor(rnd(a, b + 1))
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const pickOne = arr => arr[Math.floor(Math.random() * arr.length)]
export const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
export function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return (h >>> 0) / 4294967295 }
export const clone = g => structuredClone(g)

const POS_BASE = {
  GK:{pac:42,sho:22,pas:52,dri:34,def:44,phy:66,gk:0}, CB:{pac:64,sho:42,pas:60,dri:54,def:4,phy:4,gk:8},
  LB:{pac:6,sho:50,pas:4,dri:4,def:2,phy:2,gk:8}, RB:{pac:6,sho:50,pas:4,dri:4,def:2,phy:2,gk:8},
  CDM:{pac:58,sho:54,pas:2,dri:54,def:0,phy:2,gk:8}, CM:{pac:57,sho:56,pas:0,dri:2,def:56,phy:56,gk:8},
  CAM:{pac:58,sho:54,pas:0,dri:0,def:58,phy:60,gk:8}, LM:{pac:4,sho:54,pas:2,dri:0,def:58,phy:58,gk:8},
  RM:{pac:4,sho:54,pas:2,dri:0,def:58,phy:58,gk:8}, LW:{pac:2,sho:52,pas:56,dri:0,def:60,phy:60,gk:8},
  RW:{pac:2,sho:52,pas:56,dri:0,def:60,phy:60,gk:8}, ST:{pac:2,sho:0,pas:60,dri:4,def:62,phy:2,gk:8},
}
export function userValue(player) {
  const potBoost = player.age <= 21 ? 1 + clamp((player.potential - player.ovr) / 40, 0, 0.75) : player.age <= 24 ? 1 + clamp((player.potential - player.ovr) / 80, 0, 0.35) : 1
  let v = 180 * Math.exp(0.185 * (player.ovr - 91)) * potBoost
  if (player.age >= 34) v *= 0.32; else if (player.age >= 31) v *= 0.6; else if (player.age <= 23) v *= 1.15
  return Math.max(0.05, Math.round(v * 100) / 100)
}
export function userWage(player) { return Math.max(1.5, Math.round((userValue(player) * 0.95 + (player.ovr - 60) * 0.9) * 10) / 10) }
export function playerMarketValue(player) { return player?.id === 'USER' ? effectiveValue(player) : effectiveValue(player) }

export function createUserPlayer(setup, team) {
  const pot = clamp(Number(setup.potential) || 75, 65, 99)
  const age = clamp(Number(setup.age) || 18, 15, 38)
  const pos = POS_BASE[setup.position] ? setup.position : 'ST'
  let ovr = Math.round(pot * 0.72 + (age - 16) * 1.08 + 6 - (setup.startType === 'academy' ? 4 : setup.startType === 'star' ? -1 : 0))
  ovr = clamp(ovr, 50, Math.min(pot, 86))
  const base = POS_BASE[pos]
  const attr = {}; for (const k of ['pace','shooting','passing','dribbling','defending','physical','goalkeeping']) attr[k] = clamp((base[k] || 0) + ovr + ri(-2, 2), 15, 97)
  const rating = calcOverall({ pos, attributes: attr })
  const player = {
    id:'USER', isUser:true, name: (setup.name || 'ستاره پیکسلی').trim().slice(0, 28), pos, age, nationality: setup.nationality,
    region: getNation(setup.nationality).region, potential: pot, ovr: rating, foot: setup.foot || 'R', height: Number(setup.height) || 178,
    skin: setup.skin ?? 2, hair: setup.hair ?? 0, boot: setup.boot || '#c7ff3e', number: Number(setup.number) || 10,
    attributes: attr, clubId: team.id, leagueId: team.leagueId, teamName: team.nameFa, teamColors: team.colors,
    morale: 78, energy: 100, fame: 12, fanRating: 50, balance: 0.25, houseLevel: 1, items: [], sponsors: [], staff: [],
    contract: { clubId: team.id, wage: 0, years: setup.startType === 'academy' ? 3 : 3, signedSeason: 2025, bonus: 0.05 },
    seasonStats: emptyStats(), careerSeasons: [], trophies: [], awards: [], personality: { ambition: ri(60, 92), loyalty: ri(45, 88), professionalism: setup.startType === 'academy' ? ri(68, 92) : ri(55, 88), leadership: ri(35, 80), pressure: ri(45, 88) },
    seasonHistory: [], createdAt: Date.now(),
  }
  const factor = setup.startType === 'star' ? 1.25 : setup.startType === 'academy' ? 0.82 : 1
  player.baseValue = Math.round((userValue(player) / marketFactor(player)) * factor * 100) / 100
  player.contract.wage = Math.round(userWage(player) * (setup.startType === 'academy' ? 0.6 : setup.startType === 'star' ? 1.2 : 1) * 10) / 10
  player.value = effectiveValue(player)
  return player
}
export function emptyStats() { return { apps:0, goals:0, assists:0, minutes:0, ratingSum:0, motm:0, yellow:0, red:0, cleanSheets:0, shots:0, passes:0, keyPasses:0, tackles:0, distance:0, wins:0, draws:0, losses:0 } }
export const avgRating = st => st.apps ? Math.round((st.ratingSum / st.apps) * 100) / 100 : 0

export function getSquadIds(clubId) {
  const team = TEAM_INDEX[clubId]; if (!team) return []
  return team.players.slice(0, 18).map(p => p.id)
}
export function getSquad(game, clubId) {
  const team = TEAM_INDEX[clubId]; if (!team) return []
  const real = team.players.slice(0, 18).map(p => ({ ...p, teamId: team.id, teamName: team.nameFa, leagueId: team.leagueId, teamColors: team.colors, isUser:false }))
  if (game?.player?.clubId === clubId) return [{ ...game.player, teamId: team.id, teamName: team.nameFa, leagueId: team.leagueId, teamColors: team.colors, isUser:true, value: effectiveValue(game.player) }, ...real]
  return real
}
export function getPlayerLite(game, id) {
  if (id === 'USER') return game.player
  if (PLAYER_INDEX[id]) return PLAYER_INDEX[id]
  return null
}
export function nationalSquad(game, code) {
  const nat = getNation(code)
  let list = Object.values(PLAYER_INDEX).filter(p => p.nat === code).sort((a, b) => b.ovr - a.ovr).slice(0, 23).map(p => ({ ...p, isUser:false }))
  if (game?.player?.nationality === code) list = [{ ...game.player, teamName: game.player.teamName, teamColors: game.player.teamColors, isUser:true, value: effectiveValue(game.player) }, ...list]
  if (list.length < 18) {
    const count = 18 - list.length
    for (let i = 0; i < count; i++) {
      const ovr = clamp(Math.round(nat.rating - 6 + hashStr(code + 'p' + i) * 8), 48, 88)
      const r = clamp(ovr, 45, Math.min(92, ovr + 4))
      list.push({ id:`nat:${code}:${i}`, name:`${nat.name} ${i + 1}`, pos:['GK','CB','CB','LB','RB','CDM','CM','CAM','LW','ST','RW','ST','CM','CB','GK','LW','ST','RB'][i] || 'CM', age: 22 + (i % 8), ovr: r, pot: r + 3, nat: code, natName: nat.name, number: 20 + i, pac: clamp(ovr - 2 + (i % 5), 45, 94), sho: ovr - 4, pas: ovr - 2, dri: ovr - 3, def: ovr - 8, phy: ovr, gk: i === 0 || i === 14 ? ovr : 10, isUser:false, attributes:{ pace:ovr - 2, shooting:ovr - 4, passing:ovr - 2, dribbling:ovr - 3, defending:ovr - 8, physical:ovr, goalkeeping: i === 0 || i === 14 ? ovr : 10 } })
    }
  }
  return list
}
export function natStrength(game, code) {
  const sq = nationalSquad(game, code).slice(0, 11)
  const avg = sq.reduce((s, p) => s + p.ovr, 0) / Math.max(1, sq.length)
  return clamp(avg * 0.72 + getNation(code).rating * 0.28, 55, 96)
}

export function teamStrength(game, clubId) {
  const team = TEAM_INDEX[clubId]; if (!team) return 65
  let players = team.players.slice(0, 11)
  let sum = players.reduce((s, p) => s + p.ovr, 0)
  if (game?.player?.clubId === clubId) sum = sum - Math.min(...players.map(p => p.ovr)) + game.player.ovr
  return sum / 11
}
export function teamFormation(game, clubId) {
  const team = TEAM_INDEX[clubId]; let formation = '433', slots = FORMATION_INDEX[formation].slots
  return slots
}
export function posCompatible(slotPos, playerPos) {
  if (slotPos === playerPos) return true
  const groups = [['LB','RB'],['CB'],['CDM','CM','CAM','LM','RM'],['LW','RW','LM','RM'],['ST','LW','RW','CAM'],['GK']]
  return groups.some(g => g.includes(slotPos) && g.includes(playerPos))
}
export function autoLineup(game, clubId) {
  const team = TEAM_INDEX[clubId]; if (!team) return []
  const squad = getSquad(game, clubId).slice(0, 16)
  const formationId = game?.tactics?.formation || '433'
  const slots = FORMATION_INDEX[formationId].slots
  const used = new Set(), chosen = []
  // 1) place the user in the slot closest to their position
  if (game?.player?.clubId === clubId) {
    const up = game.player
    const order = slots.map((s, i) => ({ i, s, score: s.pos === up.pos ? 0 : posCompatible(s.pos, up.pos) ? 1 : 2 })).sort((a, b) => a.score - b.score || Math.abs(a.s.y - (up.pos === 'GK' ? .07 : up.pos === 'ST' ? .85 : .55)) - Math.abs(b.s.y - (up.pos === 'GK' ? .07 : up.pos === 'ST' ? .85 : .55)))
    chosen[order[0].i] = up.id; used.add(up.id)
  }
  // 2) fill each remaining slot with the best available compatible player
  slots.forEach((s, i) => {
    if (chosen[i]) return
    const cands = squad.filter(p => !used.has(p.id) && p.pos !== 'GK' || (s.pos === 'GK' && !used.has(p.id) && p.pos === 'GK'))
    cands.sort((a, b) => (posCompatible(s.pos, b.pos) ? 4 : 0) + b.ovr - ((posCompatible(s.pos, a.pos) ? 4 : 0) + a.ovr))
    const pick = cands[0] || squad.find(p => !used.has(p.id))
    if (pick) { chosen[i] = pick.id; used.add(pick.id) }
  })
  return chosen.filter(Boolean)
}
export function autoNationalLineup(game, code, formationId = '433') {
  const squad = nationalSquad(game, code)
  const slots = FORMATION_INDEX[formationId].slots
  const used = new Set(), chosen = []
  if (game?.player?.nationality === code) {
    const up = game.player
    const order = slots.map((s, i) => ({ i, score: s.pos === up.pos ? 0 : posCompatible(s.pos, up.pos) ? 1 : 2 })).sort((a, b) => a.score - b.score)
    chosen[order[0].i] = up.id; used.add(up.id)
  }
  slots.forEach((s, i) => {
    if (chosen[i]) return
    const cands = squad.filter(p => !used.has(p.id) && (s.pos === 'GK' ? p.pos === 'GK' : p.pos !== 'GK'))
    cands.sort((a, b) => (posCompatible(s.pos, b.pos) ? 4 : 0) + b.ovr - ((posCompatible(s.pos, a.pos) ? 4 : 0) + a.ovr))
    const pick = cands[0] || squad.find(p => !used.has(p.id))
    if (pick) { chosen[i] = pick.id; used.add(pick.id) }
  })
  return chosen.filter(Boolean)
}
export function lineupPlayers(game, ids) {
  return ids.map(id => id === 'USER' ? game.player : PLAYER_INDEX[id]).filter(Boolean)
}
