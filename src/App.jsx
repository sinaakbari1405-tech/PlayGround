import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Home, Users, Shield, Calendar, ArrowLeftRight, Dumbbell, ClipboardList, Flag, Heart, Trophy,
  Save, Settings, LogOut, Zap, Coins, Star, Play, Trash2, FolderOpen, X, Plus, Check, Clock,
  Menu as MenuIcon, Volume2, Smartphone, Info, RotateCcw, ChevronLeft, Gamepad2,
} from 'lucide-react'
import MenuScreen from './screens/MenuScreen.jsx'
import CreateScreen from './screens/CreateScreen.jsx'
import HomeScreen from './screens/HomeScreen.jsx'
import SquadScreen from './screens/SquadScreen.jsx'
import LeagueScreen from './screens/LeagueScreen.jsx'
import CalendarScreen from './screens/CalendarScreen.jsx'
import TrainingScreen from './screens/TrainingScreen.jsx'
import TacticsScreen from './screens/TacticsScreen.jsx'
import TransferScreen from './screens/TransferScreen.jsx'
import NationalScreen from './screens/NationalScreen.jsx'
import LifeScreen from './screens/LifeScreen.jsx'
import AwardsScreen from './screens/AwardsScreen.jsx'
import MatchCenter from './components/MatchCenter.jsx'
import { Toast, Modal, Btn, Tabs, fa, valFmt, wageFmt } from './components/ui.jsx'
import { clone, getNation } from './engine/core.js'
import { TEAM_INDEX, LEAGUE_INDEX } from './data/football.js'
import {
  newCareer, simulateUserMatch, finalizeWeek, writeSave, listSaves, deleteSave, readSave,
  getWeekFixtures, faNum, startNextSeason,
} from './engine/career.js'

const NAV = [
  { id: 'home', label: 'خانه', icon: Home, group: 'main' },
  { id: 'squad', label: 'تیم و باشگاه', icon: Users, group: 'main' },
  { id: 'league', label: 'جدول لیگ', icon: Shield, group: 'main' },
  { id: 'calendar', label: 'تقویم', icon: Calendar, group: 'main' },
  { id: 'training', label: 'تمرین', icon: Dumbbell, group: 'career' },
  { id: 'tactics', label: 'تاکتیک', icon: ClipboardList, group: 'career' },
  { id: 'transfers', label: 'انتقالات', icon: ArrowLeftRight, group: 'career' },
  { id: 'national', label: 'تیم ملی', icon: Flag, group: 'career' },
  { id: 'life', label: 'زندگی', icon: Heart, group: 'career' },
  { id: 'awards', label: 'جوایز', icon: Trophy, group: 'career' },
]
const TAB_META = {
  home: ['مرکز فرماندهی', 'خلاصه وضعیت حرفه، بازی بعدی و اخبار'],
  squad: ['تیم و باشگاه', 'فهرست بازیکنان، ورزشگاه و پروفایل تو'],
  league: ['جدول و آمار لیگ', 'رده‌بندی، آقای گل و نتایج'],
  calendar: ['تقویم مسابقات', 'برنامه لیگ، جام حذفی و رقابت‌های قاره‌ای'],
  training: ['تمرین و توسعه', '۲۷ تمرین تخصصی، مربیان شخصی و ریکاوری'],
  tactics: ['تاکتیک و ترکیب', 'آرایش، سبک بازی و ترکیب اصلی'],
  transfers: ['نقل‌وانتقالات', 'پیشنهاد باشگاه‌ها، بازار بازیکنان و تاریخچه'],
  national: ['تیم ملی', 'دعوت ملی، مقدماتی جام جهانی و جام جهانی'],
  life: ['زندگی ستاره', 'خانه، فروشگاه، اسپانسرها و سبک زندگی'],
  awards: ['جوایز و افتخارات', 'توپ طلا، برندگان و کارنامه فصل'],
}

async function tryVibrate(ms = 8) { try { navigator.vibrate?.(ms) } catch { /* ignore */ } }

export default function App() {
  const [view, setView] = useState('menu')
  const [game, setGame] = useState(null)
  const [tab, setTab] = useState('home')
  const [match, setMatch] = useState(null)
  const [savesOpen, setSavesOpen] = useState(false)
  const [savesTab, setSavesTab] = useState('saves')
  const [saves, setSaves] = useState(() => listSaves())
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  const showToast = useCallback((msg, type = 'ok') => {
    setToast({ msg, type })
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 3200)
  }, [])
  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const refreshSaves = () => setSaves(listSaves())

  const persistAuto = g => {
    if (!g?.settings?.autoSave) return
    writeSave(g, 'auto')
    refreshSaves()
  }

  // ── menu actions ──
  const handleCreate = (setup, clubId) => {
    try {
      const g = newCareer(setup, clubId)
      persistAuto(g)
      setGame(g); setTab('home'); setView('game'); setMatch(null)
      window.scrollTo({ top: 0, behavior: 'auto' })
      showToast(`${g.player.name} با ${g.player.teamName} وارد فصل ${g.seasonLabel} شد!`)
      tryVibrate(15)
    } catch (e) {
      console.error(e)
      showToast('ساخت حرفه با خطا مواجه شد: ' + (e?.message || ''), 'error')
    }
  }

  const handleLoad = id => {
    const g = readSave(id)
    if (!g) { showToast('ذخیره پیدا نشد.', 'error'); refreshSaves(); return }
    setGame(g); setView('game'); setTab('home'); setMatch(null); setSavesOpen(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
    showToast(`بازی ${g.player.name} — ${g.player.teamName} بارگذاری شد.`)
    tryVibrate(10)
  }

  const handleDelete = id => {
    deleteSave(id); refreshSaves()
    showToast('ذخیره حذف شد.', 'info')
  }

  const handleSaveNew = () => {
    if (!game) return
    const entry = writeSave(game, null, { name: game.player.name })
    refreshSaves(); setSavesTab('saves')
    showToast(`بازی در ${fa(new Date(entry.savedAt).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }))} ذخیره شد.`)
  }

  const exitToMenu = () => {
    if (game) persistAuto(game)
    setView('menu'); setMatch(null); refreshSaves()
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  // ── game mutation helpers ──
  const act = useCallback(fn => {
    if (!game) return null
    const g = clone(game)
    let res
    try { res = fn(g) } catch (e) { console.error(e); showToast('خطا در انجام عملیات: ' + (e?.message || ''), 'error'); return null }
    setGame(g)
    if (res && res.msg) showToast(res.msg, res.ok === false ? 'error' : 'ok')
    return res
  }, [game, showToast])

  const openMatch = fixture => {
    if (!fixture) return
    tryVibrate(8)
    setMatch({ fixture, phase: 'pre' })
  }

  const resolveMatch = useCallback((fixture, options = {}) => {
    if (!game) return
    const g = clone(game)
    let res
    try {
      res = simulateUserMatch(g, fixture, options)
    } catch (e) {
      console.error(e); showToast('خطا در شبیه‌سازی مسابقه: ' + (e?.message || ''), 'error'); return
    }
    persistAuto(g)
    setGame(g)
    setMatch({ fixture, phase: 'post', result: res })
    const tone = res.teamWon ? (res.userGoals >= 2 ? 'hat-trick!' : 'ok') : res.draw ? 'info' : 'error'
    void tone
    tryVibrate(12)
  }, [game, showToast])

  const quickSim = fixture => {
    if (!fixture) return
    resolveMatch(fixture)
  }

  const closeMatch = () => setMatch(null)

  const onOpenNext = fixture => setMatch({ fixture, phase: 'pre' })

  const onAdvanceWeek = () => {
    if (!game) return
    const g = clone(game)
    try { finalizeWeek(g) } catch (e) { console.error(e); showToast('خطا در پایان هفته: ' + (e?.message || ''), 'error'); return }
    persistAuto(g)
    setGame(g)
    if (g.phase === 'seasonEnd') {
      showToast(`فصل ${g.seasonLabel} به پایان رسید! به صفحه جوایز برو.`, 'ok')
      setTab('awards')
    } else {
      showToast(`هفته ${fa(g.week + 1)} آغاز شد — بازی بعدی: ${getWeekFixtures(g)[0]?.title || 'در انتظار برنامه'}`)
    }
    tryVibrate(10)
  }

  const updateSettings = patch => {
    if (!game) return
    const g = clone(game); g.settings = { ...g.settings, ...patch }; setGame(g)
    if (patch.autoSave) { writeSave(g, 'auto'); refreshSaves() }
  }

  if (view === 'menu') {
    return (
      <div className="app-bg">
        <MenuScreen
          saves={saves}
          onNew={() => setView('create')}
          onContinue={() => { if (saves[0]) handleLoad(saves[0].id) }}
          onLoad={handleLoad}
          onOpenSaves={() => { refreshSaves(); setSavesTab('saves'); setSavesOpen(true) }}
          onOpenSettings={() => { setSavesTab('settings'); setSavesOpen(true) }}
        />
        <SavesModal open={savesOpen} onClose={() => setSavesOpen(false)} tab={savesTab} setTab={setSavesTab}
          saves={saves} game={game} onLoad={handleLoad} onDelete={handleDelete} onSaveNew={handleSaveNew}
          onUpdateSettings={updateSettings} showToast={showToast} />
        <Toast toast={toast} />
      </div>
    )
  }

  if (view === 'create' || !game) {
    return (
      <div className="app-bg">
        <CreateScreen onBack={() => setView(game ? 'game' : 'menu')} onCreate={handleCreate} />
        <Toast toast={toast} />
      </div>
    )
  }

  const p = game.player
  const [title, subtitle] = TAB_META[tab] || TAB_META.home
  const pending = getWeekFixtures(game).length
  const changeTab = id => { setTab(id); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <div className="app-bg">
      <div className="shell">
        <aside className="sidebar">
          <div className="side-brand">
            <span className="brand-mark"><Gamepad2 size={18} /></span>
            <div><b style={{ fontSize: 13 }}>فوتبال پیکسلی</b><small>مسیر ستاره</small></div>
          </div>
          <div className="side-player">
            <span className="crest" style={{ width: 34, height: 34, fontSize: 12, background: `linear-gradient(135deg, ${p.teamColors?.[0] || '#22c55e'} 0 55%, ${p.teamColors?.[1] || '#fff'} 55% 100%)` }}>{TEAM_INDEX[p.clubId]?.short || p.pos}</span>
            <div className="grow">
              <b className="truncate">{p.name}</b>
              <small className="truncate">{p.teamName} • OVR {fa(p.ovr)}</small>
            </div>
          </div>
          <nav className="nav-list">
            {NAV.filter(n => n.group === 'main').map(n => (
              <button key={n.id} className={`nav-item ${tab === n.id ? 'active' : ''}`} onClick={() => changeTab(n.id)}>
                <n.icon size={16} /><span>{n.label}</span>
                {n.id === 'home' && pending > 0 && <em>{fa(pending)}</em>}
              </button>
            ))}
            <div className="nav-sep">حرفه و زندگی</div>
            {NAV.filter(n => n.group === 'career').map(n => (
              <button key={n.id} className={`nav-item ${tab === n.id ? 'active' : ''}`} onClick={() => changeTab(n.id)}>
                <n.icon size={16} /><span>{n.label}</span>
                {n.id === 'awards' && game.phase === 'seasonEnd' && <em>!</em>}
              </button>
            ))}
          </nav>
          <div className="side-actions">
            <Btn size="sm" variant="ghost" onClick={() => { refreshSaves(); setSavesTab('saves'); setSavesOpen(true) }} title="ذخیره و بارگذاری"><Save size={14} /> ذخیره</Btn>
            <Btn size="sm" variant="ghost" onClick={exitToMenu} title="بازگشت به منو"><LogOut size={14} /> منو</Btn>
          </div>
        </aside>

        <div className="main-col">
          <header className="topbar">
            <div className="topbar-title">
              <div className="topbar-title-text">
                <span>{title}</span>
                <small>{subtitle}</small>
              </div>
            </div>
            <div className="topbar-stats">
              <span className="tb-pill hide-mobile"><Calendar size={12} /> {game.seasonLabel} • هفته {fa(Math.min(game.week + 1, 38))}</span>
              <span className="tb-pill"><Star size={12} /> OVR {fa(p.ovr)}</span>
              <span className="tb-pill"><Coins size={12} /> {valFmt(p.balance)}</span>
              <span className="tb-pill hide-mobile"><Zap size={12} /> {fa(Math.round(p.energy))}٪</span>
              <button className="icon-btn" title="ذخیره، بارگذاری و تنظیمات" onClick={() => { refreshSaves(); setSavesTab('saves'); setSavesOpen(true) }}><Save size={15} /></button>
            </div>
          </header>

          <main>
            {tab === 'home' && <HomeScreen game={game} act={act} setTab={changeTab} openMatch={openMatch} quickSim={quickSim} onAdvanceWeek={onAdvanceWeek} />}
            {tab === 'squad' && <SquadScreen game={game} act={act} />}
            {tab === 'league' && <LeagueScreen game={game} />}
            {tab === 'calendar' && <CalendarScreen game={game} openMatch={openMatch} quickSim={quickSim} setTab={changeTab} />}
            {tab === 'training' && <TrainingScreen game={game} act={act} />}
            {tab === 'tactics' && <TacticsScreen game={game} act={act} />}
            {tab === 'transfers' && <TransferScreen game={game} act={act} />}
            {tab === 'national' && <NationalScreen game={game} act={act} />}
            {tab === 'life' && <LifeScreen game={game} act={act} />}
            {tab === 'awards' && <AwardsScreen game={game} act={act} onNav={changeTab} />}
          </main>
        </div>
      </div>

      <nav className="mobile-nav">
        {NAV.map(n => (
          <button key={n.id} className={`nav-item ${tab === n.id ? 'active' : ''}`} onClick={() => changeTab(n.id)}>
            <n.icon size={17} /><span>{n.label}</span>
            {n.id === 'home' && pending > 0 && <em>{fa(pending)}</em>}
            {n.id === 'awards' && game.phase === 'seasonEnd' && <em>!</em>}
          </button>
        ))}
      </nav>

      {match && (
        <MatchCenter game={game} match={match} onClose={closeMatch} resolveMatch={resolveMatch} onOpenNext={onOpenNext} />
      )}

      <SavesModal open={savesOpen} onClose={() => setSavesOpen(false)} tab={savesTab} setTab={setSavesTab}
        saves={saves} game={game} onLoad={handleLoad} onDelete={handleDelete} onSaveNew={handleSaveNew}
        onUpdateSettings={updateSettings} showToast={showToast} />

      <Toast toast={toast} />
    </div>
  )
}

function SavesModal({ open, onClose, tab, setTab, saves, game, onLoad, onDelete, onSaveNew, onUpdateSettings, showToast }) {
  const [confirmId, setConfirmId] = useState(null)
  return (
    <Modal open={open} onClose={() => { setConfirmId(null); onClose() }} title="ذخیره‌ها و تنظیمات" size="lg">
      <Tabs value={tab} onChange={t => { setConfirmId(null); setTab(t) }} tabs={[
        { id: 'saves', label: 'ذخیره‌های من', icon: <FolderOpen size={14} />, count: saves.length },
        { id: 'settings', label: 'تنظیمات', icon: <Settings size={14} /> },
      ]} />
      <div className="mt14">
        {tab === 'saves' && (
          <>
            <div className="row-between wrap gap6 mb10">
              <p className="muted small">بازی‌ها در مرورگر تو ذخیره می‌شوند. علاوه بر ذخیره دستی، بازی پس از هر مسابقه و پایان هفته به‌صورت خودکار ذخیره می‌شود.</p>
              {game && <Btn size="sm" variant="primary" onClick={onSaveNew}><Plus size={14} /> ذخیره بازی فعلی در جایگاه جدید</Btn>}
            </div>
            <div className="home-col" style={{ gap: 8 }}>
              {saves.map(s => (
                <div key={s.id} className={`save-card ${s.auto ? 'active' : ''}`}>
                  <span className="club-badge-big" style={{ width: 40, height: 40, fontSize: 12, background: `linear-gradient(135deg, ${TEAM_INDEX[s.clubId]?.colors?.[0] || '#22c55e'} 0 55%, ${TEAM_INDEX[s.clubId]?.colors?.[1] || '#fff'} 55% 100%)` }}>{TEAM_INDEX[s.clubId]?.short || '⚽'}</span>
                  <div className="save-info">
                    <b>{s.name} {s.auto && <span className="chip chip-lime tiny">ذخیره خودکار</span>}</b>
                    <small>{s.club} • فصل {s.season} • هفته {fa(Math.min((s.week ?? 0) + 1, 38))} • OVR {fa(s.ovr)} • {fa(s.age)} ساله</small>
                    <small>{new Date(s.savedAt).toLocaleString('fa-IR', { dateStyle: 'medium', timeStyle: 'short' })}</small>
                  </div>
                  <div className="row gap4">
                    <Btn size="sm" variant="primary" onClick={() => { setConfirmId(null); onLoad(s.id) }}><Play size={13} /> بارگذاری</Btn>
                    {confirmId === s.id ? (
                      <Btn size="sm" variant="danger" onClick={() => { onDelete(s.id); setConfirmId(null) }}><Trash2 size={13} /> مطمئنم، حذف کن</Btn>
                    ) : (
                      <Btn size="sm" variant="ghost" onClick={() => setConfirmId(s.id)}><Trash2 size={13} /> حذف</Btn>
                    )}
                  </div>
                </div>
              ))}
              {!saves.length && <div className="empty">هنوز ذخیره‌ای وجود ندارد. یک حرفه جدید شروع کن!</div>}
            </div>
          </>
        )}
        {tab === 'settings' && (
          <div>
            <div className="setting-row">
              <div><b>ذخیره خودکار</b><small>پس از هر مسابقه، انتقال و پایان هفته بازی به‌طور خودکار ذخیره می‌شود.</small></div>
              <button className={`switch ${game?.settings?.autoSave !== false ? 'on' : ''}`} disabled={!game} onClick={() => game && onUpdateSettings({ autoSave: !(game.settings?.autoSave !== false) })}><i /></button>
            </div>
            <div className="setting-row">
              <div><b>مدت واقعی هر مسابقه زنده</b><small>بازی زنده ۹۰ دقیقه‌ای را در چند ثانیه واقعی تجربه کن (از ۱ تا ۹۰ ثانیه قابل تغییر در زمین).</small></div>
              <select className="input" style={{ width: 150 }} disabled={!game} value={game?.settings?.matchDuration || 12} onChange={e => onUpdateSettings({ matchDuration: Number(e.target.value) })}>
                {[1, 3, 6, 12, 24, 45, 90].map(s => <option key={s} value={s}>{fa(s)} ثانیه</option>)}
              </select>
            </div>
            <div className="setting-row">
              <div><b>راهنمای کنترل بازی زنده</b><small>در بازی زنده با دکمه‌های شوت، پاس عمقی، دریبل و پاس حمله کن؛ در موقعیت‌های دفاعی تکل بزن، توپ را قطع کن یا دفع کن. دوربین را بین چشم بازیکن، تاکتیکی و تلویزیونی عوض کن.</small></div>
              <Gamepad2 size={22} color="var(--lime)" />
            </div>
            <div className="setting-row">
              <div><b>نمایش در موبایل</b><small>رابط کاربری برای لمس در گوشی و تبلت بهینه شده است؛ نوار ناوبری پایین صفحه همیشه در دسترس است.</small></div>
              <Smartphone size={22} color="var(--cyan)" />
            </div>
            <div className="setting-row">
              <div><b>زبان</b><small>تمام متن‌ها، نام باشگاه‌ها، شهرها و گزارش‌ها به زبان فارسی هستند.</small></div>
              <span className="chip chip-lime">فارسی</span>
            </div>
            <p className="muted tiny mt10">داده‌های بازیکنان بر اساس مجموعه FC25 و ارزش‌های بازار FIFA 23 تنظیم شده و برای هر حرفه به‌صورت پویا شبیه‌سازی می‌شود.</p>
          </div>
        )}
      </div>
    </Modal>
  )
}
