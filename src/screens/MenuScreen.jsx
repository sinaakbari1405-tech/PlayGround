import { Play, FolderOpen, Settings, Trophy, Users, Globe, Dumbbell, ArrowLeftRight, Heart, Shield, Star, Gamepad2, ChevronLeft, Save } from 'lucide-react'
import Scene3D from '../components/Scene3D.jsx'
import { Btn, fa } from '../components/ui.jsx'
import { CITY_PROFILES } from '../data/cities.js'
import { LEAGUES, TEAMS, PLAYER_INDEX } from '../data/football.js'
import { NATIONS } from '../data/nations.js'

const profile = CITY_PROFILES.London

export default function MenuScreen({ saves, onNew, onContinue, onLoad, onOpenSaves, onOpenSettings }) {
  const last = saves.find(s => s.auto) || saves[0]
  const features = [
    { icon: <Trophy size={15} />, title: '۱۱ لیگ معتبر', desc: 'لیگ برتر انگلیس تا خلیج فارس با ۲۰۴ باشگاه واقعی' },
    { icon: <Users size={15} />, title: '۳۱۸۲ بازیکن واقعی', desc: 'بر پایه داده‌های FC25 و ارزش‌های بازار FIFA' },
    { icon: <Dumbbell size={15} />, title: '۲۷ تمرین تخصصی', desc: 'رشد ویژگی‌ها، مربیان شخصی و پتانسیل پویا' },
    { icon: <Gamepad2 size={15} />, title: 'بازی زنده', desc: 'کنترل بازیکن با دوربین چشم بازیکن و ۱ تا ۹۰ ثانیه' },
    { icon: <ArrowLeftRight size={15} />, title: 'نقل‌وانتقالات', desc: 'پیشنهاد باشگاه‌ها، بازار جهانی و قراردادها' },
    { icon: <Globe size={15} />, title: 'تیم ملی و جام جهانی', desc: 'مقدماتی، دعوت ملی و جام جهانی ۴۸ تیمی' },
    { icon: <Heart size={15} />, title: 'زندگی ستاره', desc: 'خانه، خودرو، فروشگاه، اسپانسر و شهرت' },
    { icon: <Star size={15} />, title: 'توپ طلا و جوایز', desc: '۳۰ نامزد، مراسم پایان فصل و افتخارات' },
  ]
  return (
    <div className="landing app-bg">
      <div className="landing-scene">
        <Scene3D variant="stadium" profile={profile} colors={['#c7ff3e', '#0e1730']} awayColors={['#ff5d8f', '#101a3a']} />
      </div>
      <div className="landing-content">
        <div className="brand-row">
          <div className="brand">
            <span className="brand-mark"><Gamepad2 size={21} /></span>
            <div><b style={{ fontSize: 15 }}>فوتبال پیکسلی</b><small style={{ display: 'block', color: 'var(--muted)', fontSize: 10, fontWeight: 500 }}>PIXEL FOOTBALL: STAR PATH</small></div>
          </div>
          <div className="row gap6">
            <Btn variant="ghost" size="sm" onClick={onOpenSaves}><FolderOpen size={14} /> بارگذاری</Btn>
            <Btn variant="ghost" size="sm" onClick={onOpenSettings}><Settings size={14} /> تنظیمات</Btn>
          </div>
        </div>

        <div className="landing-hero">
          <span className="landing-kicker"><Star size={13} /> شبیه‌ساز زندگی و حرفه‌ای فوتبال • دنیای پیکسلی سه‌بعدی</span>
          <h1 className="landing-title">از آکادمی تا<br /><em>اوج جهان</em></h1>
          <p className="landing-sub">مسیرت را از لیگ ایران یا بزرگ‌ترین لیگ‌های اروپا شروع کن؛ تمرین کن، گل بزن، جایزه بگیر، به تیم ملی برس و برای توپ طلا بجنگ. همه‌چیز در یک دنیای پیکسلی زنده با صحنه‌های سه‌بعدی.</p>
          <div className="landing-actions">
            <Btn variant="primary" size="lg" onClick={onNew}><Play size={18} /> شروع حرفه جدید</Btn>
            {last && <Btn variant="cyan" size="lg" onClick={() => onLoad(last.id)}><ChevronLeft size={18} /> ادامه: {last.name} — {last.club} ({last.season})</Btn>}
            {saves.length > 0 && <Btn variant="ghost" size="lg" onClick={onOpenSaves}><Save size={17} /> {fa(saves.length)} ذخیره موجود</Btn>}
          </div>
          <div className="landing-feats">
            {features.map(f => <div className="feat" key={f.title}><b>{f.icon}{f.title}</b><span>{f.desc}</span></div>)}
          </div>
        </div>
      </div>
      <div className="landing-foot">
        <span>{fa(LEAGUES.length)} لیگ • {fa(TEAMS.length)} باشگاه • {fa(Object.keys(PLAYER_INDEX).length)} بازیکن • {fa(NATIONS.length)} کشور</span>
        <span>ساخته‌شده با React، Three.js و عشق به فوتبال پیکسلی ⚽</span>
      </div>
    </div>
  )
}
