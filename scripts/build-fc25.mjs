// Builds the compact real-player dataset used by the game.
// Source: FC25 player ratings snapshot (PabloJRW/FC25-Players-ETL, public repo) + FIFA 23 market values.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const fc25 = readFileSync(process.env.FC25_CSV || '/tmp/opencode/data/fc25.csv', 'utf8')
const fifa23 = readFileSync(process.env.FIFA23_CSV || '/tmp/opencode/data/fifa23.csv', 'utf8')

function parseCSV(text) {
  const rows = []
  let row = [], field = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++ } else q = false }
      else field += c
    } else if (c === '"') q = true
    else if (c === ',') { row.push(field); field = '' }
    else if (c === '\n') { row.push(field); field = ''; rows.push(row); row = [] }
    else if (c !== '\r') field += c
  }
  if (field || row.length) { row.push(field); rows.push(row) }
  const head = rows.shift()
  return rows.filter(r => r.length === head.length).map(r => Object.fromEntries(head.map((h, i) => [h, r[i]])))
}

const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/gi, '').toLowerCase()
const fc = parseCSV(fc25)
const f23 = parseCSV(fifa23)
const valueMap = new Map()
for (const r of f23) {
  const k = norm(r.Name)
  if (!valueMap.has(k)) valueMap.set(k, r)
}

const iso = Object.fromEntries("Iran=IR|England=EN|Brazil=BR|Argentina=AR|France=FR|Spain=ES|Portugal=PT|Germany=DE|Italy=IT|Netherlands=NL|Belgium=BE|Croatia=HR|Uruguay=UY|Colombia=CO|Morocco=MA|Senegal=SN|Egypt=EG|Nigeria=NG|Algeria=DZ|Tunisia=TN|Cameroon=CM|Ghana=GH|Côte d'Ivoire=CI|Ivory Coast=CI|Mali=ML|Saudi Arabia=SA|Japan=JP|Korea Republic=KR|Australia=AU|United States=US|Mexico=MX|Canada=CA|Turkey=TR|Poland=PL|Norway=NO|Sweden=SE|Denmark=DK|Switzerland=CH|Austria=AT|Serbia=RS|Ukraine=UA|Scotland=SC|Wales=WA|Republic of Ireland=IE|Northern Ireland=NI|Czech Republic=CZ|Slovakia=SK|Hungary=HU|Romania=RO|Bulgaria=BG|Greece=GR|Russia=RU|Georgia=GE|Albania=AL|Bosnia and Herzegovina=BA|Slovenia=SI|Finland=FI|Iceland=IS|North Macedonia=MK|Montenegro=ME|Kosovo=XK|Israel=IL|China PR=CN|India=IN|Uzbekistan=UZ|Qatar=QA|United Arab Emirates=AE|Iraq=IQ|Jordan=JO|Syria=SY|Lebanon=LB|Kuwait=KW|Bahrain=BH|Oman=OM|Yemen=YE|Palestine=PS|Thailand=TH|Vietnam=VN|Indonesia=ID|Malaysia=MY|Singapore=SG|Philippines=PH|Hong Kong=HK|Myanmar=MM|Cambodia=KH|Korea DPR=KP|Kyrgyzstan=KG|Tajikistan=TJ|Turkmenistan=TM|Afghanistan=AF|Pakistan=PK|Bangladesh=BD|Sri Lanka=LK|Nepal=NP|Chile=CL|Peru=PE|Ecuador=EC|Paraguay=PY|Bolivia=BO|Venezuela=VE|Costa Rica=CR|Honduras=HN|Panama=PA|El Salvador=SV|Guatemala=GT|Jamaica=JM|Trinidad and Tobago=TT|Haiti=HT|Curaçao=CW|Suriname=SR|New Zealand=NZ|Fiji=FJ|South Africa=ZA|Burkina Faso=BF|DR Congo=CD|Congo=CG|Gabon=GA|Guinea=GN|Guinea-Bissau=GW|Equatorial Guinea=GQ|Cape Verde=CV|Cabo Verde=CV|Angola=AO|Zambia=ZM|Zimbabwe=ZW|Kenya=KE|Uganda=UG|Tanzania=TZ|Ethiopia=ET|Mozambique=MZ|Madagascar=MG|Benin=BJ|Togo=TG|Niger=NE|Libya=LY|Sudan=SD|Rwanda=RW|Burundi=BI|Namibia=NA|Botswana=BW|Malawi=MW|Liberia=LR|Sierra Leone=SL|Gambia=GM|Mauritania=MR|Comoros=KM|Central African Republic=CF|Chad=TD|Somalia=SO|South Sudan=SS|São Tomé and Príncipe=ST|Republic of the Congo=CG|Congo DR=CD|Zaire=CD|Chinese Taipei=TW|Guam=GU|Papua New Guinea=PG|Solomon Islands=SB|Vanuatu=VU|New Caledonia=NC|Tahiti=PF|Samoa=WS|Tonga=TO|Cook Islands=CK|American Samoa=AS|Faroe Islands=FO|Luxembourg=LU|Malta=MT|Andorra=AD|San Marino=SM|Gibraltar=GI|Liechtenstein=LI|St. Kitts and Nevis=KN|Saint Kitts and Nevis=KN|St. Lucia=LC|Saint Lucia=LC|St. Vincent and the Grenadines=VC|Grenada=GD|Barbados=BB|Bermuda=BM|Antigua and Barbuda=AG|Dominica=DM|Dominican Republic=DO|Puerto Rico=PR|Cuba=CU|Belize=BZ|Nicaragua=NI|Guyana=GY|French Guiana=GF|Martinique=MQ|Guadeloupe=GP|Cayman Islands=KY|British Virgin Islands=VG|US Virgin Islands=VI|Turks and Caicos Islands=TC|Bahamas=BS|Aruba=AW|Bonaire=BQ|Montserrat=MS|Anguilla=AI".split('|').map(s => s.split('=')))

const leagueDefs = [
  ['epl', 'Premier League', 'Premier League'],
  ['laliga', 'LALIGA EA SPORTS', 'LaLiga'],
  ['seriea', 'Serie A Enilive', 'Serie A'],
  ['bundesliga', 'Bundesliga', 'Bundesliga'],
  ['ligue1', "Ligue 1 McDonald's", 'Ligue 1'],
  ['eredivisie', 'Eredivisie', 'Eredivisie'],
  ['portugal', 'Liga Portugal', 'Liga Portugal'],
  ['turkey', 'Trendyol Süper Lig', 'Süper Lig'],
  ['saudi', 'ROSHN Saudi League', 'Roshn Saudi League'],
  ['mls', 'MLS', 'MLS'],
]

const mlsTeams = ['Atlanta United','Austin FC','Charlotte FC','Chicago Fire FC','FC Cincinnati','Columbus Crew','D.C. United','FC Dallas','Houston Dynamo','Inter Miami CF','LA Galaxy','LAFC','Minnesota United','Nashville SC','New England','New York City FC','Orlando City','Philadelphia','Portland Timbers','Sounders FC']

const teamNames = {
  'Man Utd':'Manchester United', 'Spurs':'Tottenham Hotspur', "Nott'm Forest":'Nottingham Forest', 'Wolves':'Wolverhampton Wanderers',
  'Bergamo Calcio':'Atalanta', 'Latium':'Lazio', 'Lombardia FC':'Inter', 'Milano FC':'AC Milan',
  'Frankfurt':'Eintracht Frankfurt', 'Leverkusen':'Bayer Leverkusen', "M'gladbach":'Borussia Mönchengladbach',
  'Paris SG':'Paris Saint-Germain', 'OM':'Olympique de Marseille', 'OL':'Olympique Lyonnais',
  'SL Benfica':'Benfica', 'Sounders FC':'Seattle Sounders',
}

function slug(s) {
  return norm(s).slice(0, 28) || 'club'
}
function marketValue(ovr, age) {
  let v = 180 * Math.exp(0.185 * (ovr - 91))
  if (age <= 20) v *= 1.45
  else if (age <= 23) v *= 1.25
  else if (age <= 27) v *= 1.08
  else if (age >= 34) v *= 0.32
  else if (age >= 31) v *= 0.58
  return Math.max(0.05, Math.round(v * 10) / 10)
}
function fifaValue(str) {
  if (!str) return null
  const m = str.replace(/[€,]/g, '').match(/^([\d.]+)([MK])$/)
  if (!m) return null
  return Number(m[1]) * (m[2] === 'K' ? 0.001 : 1)
}
function fifaWage(str) {
  if (!str) return null
  const m = str.replace(/[€,]/g, '').match(/^([\d.]+)([MK])$/)
  if (!m) return null
  return Number(m[1]) * (m[2] === 'K' ? 1 : 1000)
}
function ageFromBirth(s) {
  const [m, d, y] = (s || '').split(' ')[0].split('/').map(Number)
  if (!y) return 25
  const now = new Date(2025, 6, 1)
  let age = now.getFullYear() - y
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age--
  return Math.max(15, Math.min(42, age))
}

const NA = new Set(['','Free Agents','Career Over','Unknown'])
const out = []
for (const [lid, leagueName, leagueEn] of leagueDefs) {
  let rows = fc.filter(r => r.league_name === leagueName && r.gender_id === '0' && !NA.has(r.team))
  const byTeam = new Map()
  for (const r of rows) {
    let t = teamNames[r.team] || r.team
    if (lid === 'mls' && !mlsTeams.includes(r.team)) continue
    if (!byTeam.has(t)) byTeam.set(t, [])
    byTeam.get(t).push(r)
  }
  if (lid === 'turkey') {
    // 19 teams in the snapshot; keep the 18 most complete squads for a tight 16-20 team league.
    const sorted = [...byTeam.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 18)
    byTeam.clear(); for (const [k, v] of sorted) byTeam.set(k, v)
  }
  const teams = []
  for (const [name, list] of [...byTeam.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    list.sort((a, b) => Number(b.overall_rating) - Number(a.overall_rating))
    const players = []
    const seen = new Set()
    for (const r of list) {
      const pname = (r.common_name || `${r.first_name} ${r.last_name}`).trim()
      if (!pname || seen.has(norm(pname))) continue
      seen.add(norm(pname))
      const f = valueMap.get(norm(pname))
      const age = ageFromBirth(r.birthdate)
      const ovr = Number(r.overall_rating) || 60
      let val = f ? fifaValue(f.Value) : null
      let wage = f ? fifaWage(f.Wage) : null
      let pot = f ? Number(f.Potential) || ovr : null
      // Align 2022 values with the 2025/26 game world while keeping the real base value.
      if (val != null) val = Math.round(val * (age <= 23 ? 1.35 : age <= 27 ? 1.15 : age >= 32 ? 0.6 : 1.0) * 10) / 10
      else val = Math.max(0.1, Math.round(marketValue(ovr, age) * 10) / 10)
      if (wage == null) wage = Math.max(1, Math.round((val * 0.011 + ovr * 0.45) * 10) / 10)
      if (pot == null) pot = Math.min(99, ovr + (age <= 21 ? 6 : age <= 24 ? 4 : age <= 27 ? 2 : 0))
      pot = Math.max(ovr, pot)
      const nat = r.nationality
      players.push({
        n: pname, pos: r.position_short_label || 'CM', age, ovr, pot,
        v: val, w: Math.round(wage * 10) / 10,
        nat: iso[nat] || (nat || 'UN').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase(),
        natName: nat, foot: r.preferred_foot === 'Left' ? 'L' : 'R',
        pac: Number(r.stat_pac) || 60, sho: Number(r.stat_sho) || 55, pas: Number(r.stat_pas) || 58,
        dri: Number(r.stat_dri) || 58, def: Number(r.stat_def) || 50, phy: Number(r.stat_phy) || 60,
        gk: ['GK'].includes(r.position_short_label) ? ovr : 12,
      })
      if (players.length >= 16) break
    }
    if (players.length >= 11) {
      teams.push({ id: `${lid}-${slug(name)}`, name, players })
    }
  }
  out.push({ id: lid, nameEn: leagueEn, teams })
  console.log(lid, teams.length, 'teams', teams.reduce((s, t) => s + t.players.length, 0), 'players')
}
mkdirSync('src/data', { recursive: true })
writeFileSync('src/data/fc25.json', JSON.stringify(out))
console.log('written', (JSON.stringify(out).length / 1024).toFixed(0) + 'KB')
