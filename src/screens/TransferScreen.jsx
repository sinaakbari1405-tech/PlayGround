import { useMemo, useState } from 'react'
import { ArrowLeftRight, Search, Coins, Star, Clock, Check, Shield, Filter, TrendingUp, History, UserPlus, MapPin } from 'lucide-react'
import { Crest, Panel, Btn, Tabs, Empty, fa, valFmt, wageFmt } from '../components/ui.jsx'
import { LEAGUES, LEAGUE_INDEX, TEAM_INDEX } from '../data/football.js'
import { getNation } from '../data/nations.js'
import { generateOffers, acceptOffer, getMarketPlayers, transferWindowOpen, teamLabel } from '../engine/career.js'

const POSITIONS = ['all', 'GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST']

export default function TransferScreen({ game, act }) {
  const p = game.player
  const [tab, setTab] = useState('offers')
  const [nonce, setNonce] = useState(0)
  const [leagueId, setLeagueId] = useState('all')
  const [pos, setPos] = useState('all')
  const [sort, setSort] = useState('value')
  const inWindow = transferWindowOpen(game)
  const offers = useMemo(() => generateOffers(game), [game.player.clubId, game.week, game.seasonStart, game.player.ovr, game.player.fame, nonce])
  const market = useMemo(() => getMarketPlayers({ leagueId, pos, sort, limit: 60 }), [leagueId, pos, sort])

  const accept = offer => act(g => acceptOffer(g, offer))
  const refresh = () => { setNonce(n => n + 1); act(g => { g.week = g.week; return { ok: true, msg: 'پیشنهادهای جدید دریافت شد.' } }) }

  return (
    <div className="content">
      <Panel>
        <div className="row wrap gap6">
          <span className="chip chip-lime"><ArrowLeftRight size={11} /> فصل انتقالات {game.seasonLabel}</span>
          <span className={`chip ${inWindow ? 'chip-green' : 'chip-gold'}`}><Clock size={11} /> {inWindow ? 'پنجره انتقالات باز است' : 'پنجره انتقالات بسته است (انتقال اضطراری ممکن است)'}</span>
          <span className="chip"><Coins size={11} /> موجودی: {valFmt(p.balance)}</span>
          <span className="chip"><Star size={11} /> شهرت: {fa(Math.round(p.fame))}</span>
          <span className="chip"><Shield size={11} /> باشگاه فعلی: {p.teamName}</span>
        </div>
      </Panel>

      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'offers', label: 'پیشنهادهای باشگاه‌ها', icon: <UserPlus size={14} />, count: offers.length },
        { id: 'market', label: 'بازار بازیکنان', icon: <Search size={14} /> },
        { id: 'history', label: 'تاریخچه انتقالات', icon: <History size={14} /> },
      ]} />

      {tab === 'offers' && (
        <>
          <div className="row-between wrap gap6">
            <p className="muted small">باشگاه‌ها بر اساس توانایی، شهرت و عملکرد تو پیشنهاد می‌دهند. با پذیرش پیشنهاد، فوراً به باشگاه جدید منتقل می‌شوی.</p>
            <Btn size="sm" variant="cyan" onClick={refresh}><Search size={13} /> بررسی مجدد بازار</Btn>
          </div>
          <div className="home-col">
            {offers.map(o => {
              const t = TEAM_INDEX[o.clubId]
              return (
                <div key={o.id} className={`offer-card ${o.renew ? 'renew' : ''}`}>
                  <Crest id={o.clubId} size={48} />
                  <div className="offer-info">
                    <b>{t?.nameFa} {o.renew && <span className="chip chip-gold tiny">تمدید قرارداد</span>}</b>
                    <small>{LEAGUE_INDEX[t?.leagueId]?.name} • قدرت تیم {fa(o.strength || t?.rating)} • {o.role}</small>
                    <div className="offer-terms mt6">
                      <span className="chip chip-lime">دستمزد {wageFmt(o.wage)} / هفته</span>
                      <span className="chip">{fa(o.years)} سال</span>
                      {!o.renew && <span className="chip chip-gold">هزینه انتقال {valFmt(o.fee)}</span>}
                      <span className="chip chip-cyan">پاداش امضا {valFmt(o.signOn)}</span>
                      {!o.renew && <span className="chip">احتمال توافق {fa(o.chance)}٪</span>}
                    </div>
                  </div>
                  <Btn variant={o.renew ? 'gold' : 'primary'} onClick={() => accept(o)}>{o.renew ? <><Check size={15} /> تمدید قرارداد</> : <><ArrowLeftRight size={15} /> پیوستن به باشگاه</>}</Btn>
                </div>
              )
            })}
            {!offers.length && <Empty>در حال حاضر پیشنهادی وجود ندارد.</Empty>}
          </div>
        </>
      )}

      {tab === 'market' && (
        <>
          <Panel>
            <div className="row wrap gap6" style={{ alignItems: 'flex-end' }}>
              <div className="field grow" style={{ minWidth: 150 }}>
                <label>لیگ</label>
                <select className="input" value={leagueId} onChange={e => setLeagueId(e.target.value)}>
                  <option value="all">همه لیگ‌ها</option>
                  {LEAGUES.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </div>
              <div className="field" style={{ minWidth: 110 }}>
                <label>پست</label>
                <select className="input" value={pos} onChange={e => setPos(e.target.value)}>
                  {POSITIONS.map(x => <option key={x} value={x}>{x === 'all' ? 'همه پست‌ها' : x}</option>)}
                </select>
              </div>
              <div className="field" style={{ minWidth: 130 }}>
                <label>مرتب‌سازی</label>
                <select className="input" value={sort} onChange={e => setSort(e.target.value)}>
                  <option value="value">بیشترین ارزش</option>
                  <option value="ovr">بیشترین توانایی</option>
                  <option value="potential">بیشترین پتانسیل</option>
                  <option value="age">کم‌سن‌ترین</option>
                </select>
              </div>
            </div>
            <p className="muted tiny mt10">بازار جهانی: بازیکنان آسیایی و آفریقایی (به‌ویژه جوانان) با ارزش کمتر و فرصت بازی محدودتر ارزیابی می‌شوند.</p>
          </Panel>
          <Panel title="بازار نقل‌وانتقالات" icon={<Search size={16} />} action={<span className="chip">{fa(market.length)} بازیکن</span>}>
            <div className="table-wrap">
              <table className="tbl">
                <thead><tr><th>بازیکن</th><th>باشگاه</th><th>پست</th><th>سن</th><th>توانایی</th><th>پتانسیل</th><th>ارزش</th></tr></thead>
                <tbody>
                  {market.map(pl => (
                    <tr key={pl.id}>
                      <td style={{ textAlign: 'right' }}><b>{pl.name}</b><div className="muted tiny">{getNation(pl.nat)?.name || pl.natName}</div></td>
                      <td><div className="team-cell" style={{ minWidth: 120 }}><Crest id={pl.teamId} size={20} /><span>{teamLabel(pl.teamId)}</span></div></td>
                      <td><span className={`pos-tag pos-${pl.pos}`}>{pl.pos}</span></td>
                      <td>{fa(pl.age)}</td>
                      <td><b className="lime">{fa(pl.ovr)}</b></td>
                      <td>{fa(pl.pot)}</td>
                      <td>{valFmt(pl.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!market.length && <Empty>بازیکنی با این فیلترها پیدا نشد.</Empty>}
          </Panel>
        </>
      )}

      {tab === 'history' && (
        <div className="two-col">
          <Panel title="انتقال‌های حرفه‌ای من" icon={<History size={16} />}>
            {(game.transferHistory || []).length === 0 ? <Empty>هنوز انتقالی ثبت نشده است.</Empty> : (
              <div className="player-list">
                {[...game.transferHistory].reverse().map((t, i) => (
                  <div key={i} className="player-row">
                    <span className="chip">{t.season}</span>
                    <span className="nm">{t.from} <ArrowLeftRight size={12} style={{ verticalAlign: 'middle' }} /> {t.to}</span>
                    <span className="chip chip-gold">{valFmt(t.fee)}</span>
                    <span className="chip">{wageFmt(t.wage)}</span>
                    <span className="muted tiny">هفته {fa(t.week + 1)}</span>
                  </div>
                ))}
              </div>
            )}
          </Panel>
          <Panel title="فصل‌های حرفه‌ای" icon={<TrendingUp size={16} />}>
            {(p.seasonHistory || []).length === 0 ? <Empty>هنوز فصلی کامل نکرده‌ای.</Empty> : (
              <div className="player-list">
                {[...p.seasonHistory].reverse().map((h, i) => (
                  <div key={i} className="player-row">
                    <span className="chip">{h.season}</span>
                    <span className="nm">{h.club}<small>رتبه {fa(h.rank)} • {h.trophies?.length ? h.trophies.join('، ') : 'بدون جام'}</small></span>
                    <span className="ovr">{fa(h.stats.goals)}</span>
                    <span className="muted tiny">گل / {fa(h.stats.assists)} پاس گل</span>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      )}
    </div>
  )
}
