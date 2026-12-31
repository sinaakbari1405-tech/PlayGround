import fc25 from './fc25.json' with { type: 'json' }
import { metaEPL, metaLaLiga } from './metaA.js'
import { metaSerieA, metaBundesliga } from './metaB.js'
import { metaLigue1, metaEredivisie, metaPortugal } from './metaC.js'
import { metaTurkey, metaSaudi, metaMLS, metaIran } from './metaD.js'
import { IRAN_TEAMS } from './iran.js'

export const LEAGUE_DEFS = [
  { id:'epl', name:'لیگ برتر انگلیس', nameEn:'Premier League', country:'انگلیس', countryCode:'EN', confed:'UEFA', cup:'جام حذفی انگلیس', cupEn:'FA Cup', color:'#8b5cf6' },
  { id:'laliga', name:'لالیگا اسپانیا', nameEn:'LaLiga', country:'اسپانیا', countryCode:'ES', confed:'UEFA', cup:'کوپا دل ری', cupEn:'Copa del Rey', color:'#f97316' },
  { id:'seriea', name:'سری آ ایتالیا', nameEn:'Serie A', country:'ایتالیا', countryCode:'IT', confed:'UEFA', cup:'کوپا ایتالیا', cupEn:'Coppa Italia', color:'#38bdf8' },
  { id:'bundesliga', name:'بوندس‌لیگا آلمان', nameEn:'Bundesliga', country:'آلمان', countryCode:'DE', confed:'UEFA', cup:'دی‌اف‌بی پوکال', cupEn:'DFB-Pokal', color:'#f43f5e' },
  { id:'ligue1', name:'لیگ ۱ فرانسه', nameEn:'Ligue 1', country:'فرانسه', countryCode:'FR', confed:'UEFA', cup:'کوپ دو فرانس', cupEn:'Coupe de France', color:'#3b82f6' },
  { id:'iran', name:'لیگ برتر خلیج فارس', nameEn:'Persian Gulf Pro League', country:'ایران', countryCode:'IR', confed:'AFC', cup:'جام حذفی ایران', cupEn:'Hazfi Cup', color:'#22c55e' },
  { id:'saudi', name:'لیگ روشن عربستان', nameEn:'Roshn Saudi League', country:'عربستان', countryCode:'SA', confed:'AFC', cup:'جام پادشاهی عربستان', cupEn:'King Cup', color:'#eab308' },
  { id:'eredivisie', name:'ارِدیویزی هلند', nameEn:'Eredivisie', country:'هلند', countryCode:'NL', confed:'UEFA', cup:'جام حذفی هلند', cupEn:'KNVB Cup', color:'#fb7185' },
  { id:'portugal', name:'لیگ پرتغال', nameEn:'Liga Portugal', country:'پرتغال', countryCode:'PT', confed:'UEFA', cup:'جام حذفی پرتغال', cupEn:'Taça de Portugal', color:'#ef4444' },
  { id:'turkey', name:'سوپر لیگ ترکیه', nameEn:'Süper Lig', country:'ترکیه', countryCode:'TR', confed:'UEFA', cup:'جام حذفی ترکیه', cupEn:'Türkiye Kupası', color:'#fbbf24' },
  { id:'mls', name:'لیگ برتر آمریکا', nameEn:'Major League Soccer', country:'آمریکا', countryCode:'US', confed:'CONCACAF', cup:'جام آزاد آمریکا', cupEn:'US Open Cup', color:'#60a5fa' },
]

const META = {
  epl: metaEPL, laliga: metaLaLiga, seriea: metaSerieA, bundesliga: metaBundesliga, ligue1: metaLigue1,
  eredivisie: metaEredivisie, portugal: metaPortugal, turkey: metaTurkey, saudi: metaSaudi, mls: metaMLS,
}

const POS_ATTRS = {
  GK:  { pac:38, sho:18, pas:46, dri:30, def:42, phy:64, gk:0 },
  CB:  { pac:62, sho:42, pas:58, dri:52, def:6, phy:8, gk:8 },
  LB:  { pac:8, sho:50, pas:4, dri:4, def:2, phy:0, gk:8 },
  RB:  { pac:8, sho:50, pas:4, dri:4, def:2, phy:0, gk:8 },
  CDM: { pac:56, sho:54, pas:2, dri:52, def:1, phy:3, gk:8 },
  CM:  { pac:55, sho:56, pas:1, dri:1, def:56, phy:56, gk:8 },
  CAM: { pac:57, sho:53, pas:0, dri:0, def:58, phy:60, gk:8 },
  LM:  { pac:4, sho:54, pas:2, dri:0, def:58, phy:58, gk:8 },
  RM:  { pac:4, sho:54, pas:2, dri:0, def:58, phy:58, gk:8 },
  LW:  { pac:3, sho:52, pas:56, dri:0, def:60, phy:60, gk:8 },
  RW:  { pac:3, sho:52, pas:56, dri:0, def:60, phy:60, gk:8 },
  ST:  { pac:2, sho:0, pas:58, dri:3, def:62, phy:2, gk:8 },
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const slug = s => s.toLowerCase().replace(/[^a-z0-9]/g, '')

export function iranPlayer(p, i, teamId) {
  const [name, pos, age, ovr, pot, v] = p
  const o = POS_ATTRS[pos] || POS_ATTRS.CM
  const attr = k => clamp((o[k] || 0) + ovr, 20, 99)
  return {
    id: `${teamId}:ir${i}`, name, pos, age, ovr, pot, baseValue: v, wage: Math.round((v * 12 + ovr * 0.3) * 10) / 10,
    nat: 'IR', natName: 'Iran', foot: i % 3 === 0 ? 'L' : 'R', manual: true, number: i + 1,
    pac: attr('pac'), sho: attr('sho'), pas: attr('pas'), dri: attr('dri'), def: attr('def'), phy: attr('phy'), gk: pos === 'GK' ? ovr : 12,
    attributes: { pace: attr('pac'), shooting: attr('sho'), passing: attr('pas'), dribbling: attr('dri'), defending: attr('def'), physical: attr('phy'), goalkeeping: pos === 'GK' ? ovr : 12 },
  }
}

function buildData() {
  const leagues = [], teams = [], teamIndex = {}, playerIndex = {}
  const metaMap = { ...META, iran: metaIran }
  for (const def of LEAGUE_DEFS) {
    const league = { ...def, teams: [] }
    const src = def.id === 'iran' ? null : fc25.find(l => l.id === def.id)
    if (def.id === 'iran') {
      for (const raw of IRAN_TEAMS) {
        const m = metaIran[raw.id]
        const team = {
          id: `iran-${raw.id}`, rawId: raw.id, leagueId: 'iran', name: raw.id, nameFa: m[0], short: m[1], city: m[2],
          stadium: m[3], capacity: m[4], colors: [m[5], m[6]], players: raw.players.map((p, i) => iranPlayer(p, i, `iran-${raw.id}`)),
        }
        team.players.forEach(p => { p.teamId = team.id; p.teamName = team.nameFa; p.leagueId = 'iran'; p.teamColors = team.colors; playerIndex[p.id] = p })
        team.rating = Math.round(team.players.slice(0, 11).reduce((s, p) => s + p.ovr, 0) / Math.min(11, team.players.length))
        teams.push(team); league.teams.push(team.id); teamIndex[team.id] = team
      }
    } else {
      for (const raw of src.teams) {
        const m = metaMap[def.id]?.[raw.name] || [raw.name, raw.name.slice(0, 3).toUpperCase(), '—', '—', 15000, '#22c55e', '#ffffff']
        const team = {
          id: raw.id, rawId: slug(raw.name), leagueId: def.id, name: raw.name, nameFa: m[0], short: m[1], city: m[2],
          stadium: m[3], capacity: m[4], colors: [m[5], m[6]], players: [],
        }
        raw.players.forEach((p, i) => {
          const pl = {
            id: `${team.id}:p${i}`, name: p.n, pos: p.pos, age: p.age, ovr: p.ovr, pot: p.pot, baseValue: p.v, wage: p.w,
            nat: p.nat, natName: p.natName, foot: p.foot, number: (i * 3 + 1) % 40 || 9,
            pac: p.pac, sho: p.sho, pas: p.pas, dri: p.dri, def: p.def, phy: p.phy, gk: p.gk,
            attributes: { pace: p.pac, shooting: p.sho, passing: p.pas, dribbling: p.dri, defending: p.def, physical: p.phy, goalkeeping: p.gk },
            teamId: team.id, teamName: m[0], leagueId: def.id, teamColors: team.colors,
          }
          team.players.push(pl); playerIndex[pl.id] = pl
        })
        // computed squad strength from the best XI
        team.rating = Math.round(team.players.slice(0, 11).reduce((s, p) => s + p.ovr, 0) / Math.min(11, team.players.length))
        teams.push(team); league.teams.push(team.id); teamIndex[team.id] = team
      }
    }
    if (!league.teams.length) continue
    leagues.push(league)
  }
  return { leagues, teams, teamIndex, playerIndex }
}

export const { leagues: LEAGUES, teams: TEAMS, teamIndex: TEAM_INDEX, playerIndex: PLAYER_INDEX } = buildData()
export const LEAGUE_INDEX = Object.fromEntries(LEAGUES.map(l => [l.id, l]))
export const getTeam = id => TEAM_INDEX[id]
export const getLeague = id => LEAGUE_INDEX[id]
export const getLeagueTeams = leagueId => (LEAGUE_INDEX[leagueId]?.teams || []).map(id => TEAM_INDEX[id])
export const getPlayer = id => PLAYER_INDEX[id] || null

export const AFC_CODES = new Set(['IR','SA','QA','AE','IQ','JO','SY','LB','KW','BH','OM','YE','PS','TH','VN','ID','MY','SG','PH','HK','MM','KH','KP','KG','TJ','TM','AF','PK','BD','LK','NP','CN','JP','KR','AU','UZ','IN'])
export const CAF_CODES = new Set(['MA','SN','EG','NG','DZ','TN','CM','GH','CI','ML','BF','ZA','CD','CG','GA','GN','GW','GQ','CV','AO','ZM','ZW','KE','UG','TZ','ET','MZ','MG','BJ','TG','NE','LY','SD','RW','BI','NA','BW','MW','LR','SL','GM','MR','KM','CF','TD','SO','SS','ST'])
export const isAsian = code => AFC_CODES.has(code)
export const isAfrican = code => CAF_CODES.has(code)

// User-requested market logic: Asian & African players are valued lower, especially youngsters.
export function marketFactor(player) {
  if (player?.manual) return 1
  let f = 1
  const asia = isAsian(player?.nat), africa = isAfrican(player?.nat)
  if (asia) f *= 0.78
  if (africa) f *= 0.82
  if ((asia || africa) && player.age <= 22) f *= 0.72
  if (player.age <= 21 && !asia && !africa) f *= 1.08
  return f
}
export function effectiveValue(player) {
  if (!player) return 0
  const v = (player.baseValue ?? 0.1) * marketFactor(player)
  return Math.max(0.03, Math.round(v * 100) / 100)
}
export function formatMoney(v) {
  if (v >= 1) return `€${v.toFixed(v >= 100 ? 0 : 1)}M`
  return `€${Math.round(v * 1000)}K`
}
export function calcOverall(player) {
  if (!player) return 60
  const a = player.attributes || {}
  const pos = player.pos
  const w = {
    GK: { goalkeeping: .8, physical: .12, passing: .08 },
    CB: { defending: .45, physical: .3, pace: .12, passing: .13 },
    LB: { defending: .3, pace: .25, passing: .2, dribbling: .2, physical: .05 },
    RB: { defending: .3, pace: .25, passing: .2, dribbling: .2, physical: .05 },
    CDM: { defending: .38, passing: .27, physical: .2, dribbling: .15 },
    CM: { passing: .35, dribbling: .2, defending: .17, physical: .13, shooting: .15 },
    CAM: { passing: .32, dribbling: .27, shooting: .23, pace: .1, physical: .08 },
    LM: { pace: .25, dribbling: .27, passing: .25, shooting: .15, defending: .08 },
    RM: { pace: .25, dribbling: .27, passing: .25, shooting: .15, defending: .08 },
    LW: { pace: .25, dribbling: .3, shooting: .22, passing: .18, physical: .05 },
    RW: { pace: .25, dribbling: .3, shooting: .22, passing: .18, physical: .05 },
    ST: { shooting: .38, pace: .22, dribbling: .2, physical: .15, passing: .05 },
  }[pos] || { passing: .3, dribbling: .3, shooting: .2, physical: .2 }
  let sum = 0
  for (const [k, weight] of Object.entries(w)) sum += (a[k] ?? player[k] ?? 60) * weight
  return clamp(Math.round(sum), 40, 99)
}
