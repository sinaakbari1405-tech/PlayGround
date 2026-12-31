import { useState } from 'react'
import {
  Home as HomeIcon, ShoppingBag, Megaphone, User, Coins, Heart, Star, Check, Lock, ArrowUpRight,
  Gamepad2, Tv, Watch, Bike, Car, Waves, HeartHandshake, Landmark, Coffee, Gem, Shirt, Sparkles, Bot, Disc3, ShoppingCart, X, TrendingUp, Building2,
} from 'lucide-react'
import Scene3D from '../components/Scene3D.jsx'
import { Panel, Btn, Tabs, Bar, Empty, fa, valFmt, wageFmt } from '../components/ui.jsx'
import { LEAGUE_INDEX, TEAM_INDEX } from '../data/football.js'
import { SPONSORS, SPONSOR_REGIONS, HOUSE_LEVELS, SHOP_ITEMS } from '../data/life.js'
import { getCityProfile } from '../data/cities.js'
import { getNation } from '../data/nations.js'
import { upgradeHouse, buyItem, signSponsor, cancelSponsor, sponsorAvailable, teamLabel } from '../engine/career.js'

const ICONS = {
  'gamepad-2': Gamepad2, tv: Tv, watch: Watch, bike: Bike, car: Car, waves: Waves, 'heart-handshake': HeartHandshake,
  landmark: Landmark, coffee: Coffee, gem: Gem, shirt: Shirt, sparkles: Sparkles, bot: Bot, disc: Disc3, 'cup-soda': Coffee,
}

export default function LifeScreen({ game, act }) {
  const p = game.player
  const [tab, setTab] = useState('house')
  const club = TEAM_INDEX[p.clubId]
  const league = LEAGUE_INDEX[p.leagueId]
  const profile = getCityProfile(club?.city, { style: league?.confed === 'UEFA' ? 'europe' : league?.id === 'saudi' ? 'desert' : league?.id === 'mls' ? 'america' : 'iran' }, league?.country)
  const level = p.houseLevel || 1
  const house = HOUSE_LEVELS.find(h => h.level === level) || HOUSE_LEVELS[0]
  const nextHouse = HOUSE_LEVELS.find(h => h.level === level + 1)
  const activeSponsors = (p.sponsors || []).map(id => SPONSORS.find(s => s.id === id)).filter(Boolean)
  const weeklySponsor = activeSponsors.reduce((s, x) => s + x.weekly, 0)

  return (
    <div className="content">
      <div className="life-summary">
        <div className="mini-stat"><b className="lime">{valFmt(p.balance)}</b><small>موجودی نقدی</small></div>
        <div className="mini-stat"><b>{wageFmt(p.contract.wage)}</b><small>دستمزد هفتگی</small></div>
        <div className="mini-stat"><b>{wageFmt(weeklySponsor)}</b><small>درآمد اسپانسر</small></div>
        <div className="mini-stat"><b>{fa(Math.round(p.fame))}</b><small>شهرت</small></div>
      </div>

      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'house', label: 'خانه و املاک', icon: <HomeIcon size={14} /> },
        { id: 'shop', label: 'فروشگاه', icon: <ShoppingBag size={14} />, count: (p.items || []).length },
        { id: 'sponsors', label: 'اسپانسرها', icon: <Megaphone size={14} />, count: activeSponsors.length },
        { id: 'life', label: 'سبک زندگی', icon: <User size={14} /> },
      ]} />

      {tab === 'house' && (
        <div className="two-col">
          <Panel title="خانه من" icon={<HomeIcon size={16} />} action={<span className="chip chip-gold">سطح {fa(level)} از ۴</span>}>
            <div className="house-scene">
              <Scene3D variant="house" profile={profile} houseLevel={level} colors={club?.colors} />
              <div className="house-info">
                <b>{house.name}</b>
                <div className="muted small">{profile.fa} • {club?.city}</div>
              </div>
            </div>
            <p className="muted small mt10">{house.desc}</p>
            {nextHouse ? (
              <div className="offer-card mt10">
                <div className="offer-info">
                  <b>ارتقا به {nextHouse.name}</b>
                  <small>{nextHouse.desc}</small>
                </div>
                <div className="offer-terms">
                  <span className="chip chip-gold"><Coins size={11} /> {valFmt(nextHouse.cost)}</span>
                  <Btn variant="gold" disabled={p.balance < nextHouse.cost} onClick={() => act(g => upgradeHouse(g))}><ArrowUpRight size={14} /> ارتقای خانه</Btn>
                </div>
              </div>
            ) : <div className="chip chip-gold mt10"><Star size={11} /> در بالاترین سطح خانه هستی!</div>}
          </Panel>
          <div className="home-col">
            <Panel title="مراحل خانه" icon={<Building2 size={16} />}>
              <div className="player-list">
                {HOUSE_LEVELS.map(h => (
                  <div key={h.level} className={`player-row ${h.level === level ? 'me' : ''}`}>
                    <span className="chip">{fa(h.level)}</span>
                    <span className="nm">{h.name}<small>{h.desc}</small></span>
                    {h.level === level ? <span className="chip chip-lime tiny">خانه فعلی</span> : h.level < level ? <span className="chip chip-green tiny"><Check size={10} /> ساخته شده</span> : <span className="chip"><Lock size={10} /> {valFmt(h.cost)}</span>}
                  </div>
                ))}
              </div>
            </Panel>
            <Panel title="اثاثیه و دارایی‌ها" icon={<ShoppingBag size={16} />}>
              {(p.items || []).length === 0 ? <Empty>هنوز چیزی نخریده‌ای.</Empty> : (
                <div className="row wrap gap6">{p.items.map(id => { const it = SHOP_ITEMS.find(x => x.id === id); const Ic = ICONS[it?.icon] || ShoppingBag; return it ? <span key={id} className="chip"><Ic size={11} /> {it.name}</span> : null })}</div>
              )}
            </Panel>
          </div>
        </div>
      )}

      {tab === 'shop' && (
        <>
          <Panel>
            <div className="row wrap gap6">
              <span className="chip chip-lime"><Coins size={11} /> موجودی: {valFmt(p.balance)}</span>
              <span className="chip"><Heart size={11} /> روحیه: {fa(Math.round(p.morale))}٪</span>
              <span className="chip"><Star size={11} /> شهرت: {fa(Math.round(p.fame))}</span>
              <span className="muted small">خرید کالاها روحیه و شهرت را افزایش می‌دهد؛ اقلام ملیتی مربوط به کشور یا منطقه تو ارزان‌تر و خاص‌ترند.</span>
            </div>
          </Panel>
          <div className="shop-grid">
            {SHOP_ITEMS.map(it => {
              const Ic = ICONS[it.icon] || ShoppingBag
              const owned = (p.items || []).includes(it.id)
              const regionMatch = it.region === 'all' || it.region === 'iran' && p.nationality === 'IR' || it.region === getNation(p.nationality).region
              return (
                <div key={it.id} className={`shop-item ${owned ? 'owned' : ''}`}>
                  <div className="row-between"><span className="si-icon"><Ic size={18} /></span><span className="chip tiny">{it.region === 'all' ? 'همگانی' : (SPONSOR_REGIONS[it.region] || it.region)}</span></div>
                  <b>{it.name}</b>
                  <p>{it.desc}</p>
                  <div className="row wrap gap4">
                    {it.happy > 0 && <span className="chip chip-pink tiny">روحیه +{fa(it.happy)}</span>}
                    {it.fame > 0 && <span className="chip chip-gold tiny">شهرت +{fa(it.fame)}</span>}
                    {regionMatch && it.region !== 'all' && <span className="chip chip-cyan tiny">ملیتی</span>}
                  </div>
                  <div className="row-between mt6">
                    <b className="small">{valFmt(it.price)}</b>
                    <Btn size="sm" variant={owned ? 'ghost' : 'primary'} disabled={owned || p.balance < it.price} onClick={() => act(g => buyItem(g, it.id))}>{owned ? <><Check size={13} /> خریداری شده</> : <><ShoppingCart size={13} /> خرید</>}</Btn>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {tab === 'sponsors' && (
        <div className="two-col">
          <Panel title="قراردادهای فعال" icon={<Megaphone size={16} />} action={<span className="chip">{fa(activeSponsors.length)} از ۳</span>}>
            {activeSponsors.length === 0 ? <Empty>هنوز قرارداد تبلیغاتی نداری. با افزایش شهرت، برندهای بزرگ‌تری سراغت می‌آیند.</Empty> : (
              <div className="player-list">
                {activeSponsors.map(s => (
                  <div key={s.id} className="player-row">
                    <span className="club-badge-big" style={{ width: 34, height: 34, fontSize: 10, background: 'linear-gradient(135deg,#ff5d8f,#ffd166)' }}>{s.weekly}</span>
                    <span className="nm">{s.name}<small>{s.category} • {SPONSOR_REGIONS[s.region] || s.region}</small></span>
                    <span className="chip chip-lime">{wageFmt(s.weekly)} / هفته</span>
                    <Btn size="xs" variant="danger" onClick={() => act(g => cancelSponsor(g, s.id))}><X size={12} /> فسخ</Btn>
                  </div>
                ))}
              </div>
            )}
            <p className="muted small mt10">درآمد اسپانسر هر هفته همراه دستمزد به حساب تو واریز می‌شود. امضای قرارداد پاداش نقدی هم دارد.</p>
          </Panel>
          <Panel title="پیشنهادهای اسپانسری" icon={<Star size={16} />} action={<span className="chip">شهرت تو: {fa(Math.round(p.fame))}</span>}>
            <div className="player-list">
              {[...SPONSORS].sort((a, b) => a.minFame - b.minFame).map(s => {
                const active = (p.sponsors || []).includes(s.id)
                const avail = sponsorAvailable(game, s)
                const needsFame = p.fame < s.minFame
                const regionOk = avail || active || ((p.sponsors || []).length >= 3)
                return (
                  <div key={s.id} className="player-row" style={{ opacity: active ? .7 : (avail || needsFame) ? 1 : .55 }}>
                    <span className="club-badge-big" style={{ width: 36, height: 36, fontSize: 10, background: needsFame ? 'linear-gradient(135deg,#3a466f,#222c52)' : 'linear-gradient(135deg,#45d6ff,#9b7bff)' }}>{needsFame ? <Lock size={13} /> : s.name.slice(0, 2)}</span>
                    <span className="nm">{s.name}<small>{s.category} • {s.desc}</small></span>
                    <span className="chip">{SPONSOR_REGIONS[s.region] || s.region}</span>
                    <span className="chip chip-lime">{wageFmt(s.weekly)} / هفته</span>
                    {active ? <span className="chip chip-green tiny"><Check size={10} /> فعال</span> : !regionOk && !needsFame ? <span className="chip tiny">منطقه نامناسب</span> : <Btn size="xs" variant="primary" disabled={!avail} onClick={() => act(g => signSponsor(g, s.id))}>{needsFame ? `شهرت ${fa(s.minFame)}+` : 'امضا'}</Btn>}
                  </div>
                )
              })}
            </div>
          </Panel>
        </div>
      )}

      {tab === 'life' && (
        <div className="two-col">
          <Panel title="سبک زندگی ستاره" icon={<User size={16} />}>
            <div className="attr-grid">
              <Bar label="روحیه" value={p.morale} color="cyan" showVal />
              <Bar label="محبوبیت نزد هواداران" value={p.fanRating} color="pink" showVal />
              <Bar label="شهرت" value={p.fame} color="gold" showVal />
              <Bar label="انرژی" value={p.energy} color="lime" showVal />
            </div>
            <div className="player-list mt14">
              <div className="row-between"><span className="muted small">باشگاه</span><b className="small">{p.teamName}</b></div>
              <div className="row-between"><span className="muted small">خانه</span><b className="small">{house.name}</b></div>
              <div className="row-between"><span className="muted small">کالاهای خریداری‌شده</span><b className="small">{fa((p.items || []).length)} عدد</b></div>
              <div className="row-between"><span className="muted small">قراردادهای اسپانسری</span><b className="small">{fa(activeSponsors.length)} قرارداد</b></div>
              <div className="row-between"><span className="muted small">مربیان شخصی</span><b className="small">{fa((p.staff || []).length)} نفر</b></div>
              <div className="row-between"><span className="muted small">موجودی</span><b className="small lime">{valFmt(p.balance)}</b></div>
            </div>
          </Panel>
          <Panel title="زندگی در شهر" icon={<TrendingUp size={16} />}>
            <div className="news-list">
              <div className="news-item"><span className="news-icon"><Heart size={14} /></span><div><b>محبوبیت هواداران</b><p>هرچه گل‌ها و نمایش‌های بهتری داشته باشی، محبوبیت تو بیشتر و پیشنهادهای اسپانسری جذاب‌تر می‌شوند.</p></div></div>
              <div className="news-item"><span className="news-icon"><Star size={14} /></span><div><b>شهرت</b><p>گل‌های ملی، جوایز فردی و انتقال به لیگ‌های بزرگ شهرت تو را افزایش می‌دهد.</p></div></div>
              <div className="news-item"><span className="news-icon"><HomeIcon size={14} /></span><div><b>خانه رویایی</b><p>ارتقای خانه روحیه‌ات را بالا می‌برد و در مسیر تبدیل شدن به یک ستاره جهانی، حس موفقیت می‌دهد.</p></div></div>
            </div>
          </Panel>
        </div>
      )}
    </div>
  )
}
