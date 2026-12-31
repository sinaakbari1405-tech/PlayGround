// Formation slots: [position, x 0..1 (left→right), y 0..1 (own goal→opponent goal)]
const F = (id, name, desc, slots) => ({ id, name, desc, slots: slots.map(([pos, x, y]) => ({ pos, x, y })) })
export const FORMATIONS = [
  F('433','۴-۳-۳','تهاجمی و پرسرعت؛ سه مهاجم برای فشار روی دفاع حریف.', [['GK',.5,.07],['LB',.14,.24],['CB',.36,.22],['CB',.64,.22],['RB',.86,.24],['CM',.28,.5],['CM',.5,.45],['CM',.72,.5],['LW',.18,.8],['ST',.5,.86],['RW',.82,.8]]),
  F('442','۴-۴-۲','متعادل و کلاسیک؛ دو مهاجم کنار هم و میانه چهارنفره.', [['GK',.5,.07],['LB',.13,.24],['CB',.36,.22],['CB',.64,.22],['RB',.87,.24],['LM',.14,.56],['CM',.38,.5],['CM',.62,.5],['RM',.86,.56],['ST',.4,.84],['ST',.6,.84]]),
  F('4231','۴-۲-۳-۱','کنترل میانه میدان با هافبک خلاق پشت مهاجم نوک.', [['GK',.5,.07],['LB',.13,.25],['CB',.36,.22],['CB',.64,.22],['RB',.87,.25],['CDM',.36,.44],['CDM',.64,.44],['LW',.17,.72],['CAM',.5,.67],['RW',.83,.72],['ST',.5,.87]]),
  F('352','۳-۵-۲','برتری عددی در میانه میدان و حمله از جناحین با لترال‌ها.', [['GK',.5,.07],['CB',.28,.22],['CB',.5,.2],['CB',.72,.22],['LM',.1,.55],['CM',.32,.5],['CM',.5,.45],['CM',.68,.5],['RM',.9,.55],['ST',.4,.85],['ST',.6,.85]]),
  F('343','۳-۴-۳','فشار بالا با سه مهاجم و دو بال تهاجمی.', [['GK',.5,.07],['CB',.28,.22],['CB',.5,.2],['CB',.72,.22],['LM',.12,.54],['CM',.38,.48],['CM',.62,.48],['RM',.88,.54],['LW',.2,.8],['ST',.5,.86],['RW',.8,.8]]),
  F('532','۵-۳-۲','دفاع مستحکم پنج‌نفره و ضدحمله سریع.', [['GK',.5,.07],['LB',.1,.36],['CB',.3,.2],['CB',.5,.18],['CB',.7,.2],['RB',.9,.36],['CM',.3,.52],['CM',.5,.46],['CM',.7,.52],['ST',.4,.82],['ST',.6,.82]]),
  F('4141','۴-۱-۴-۱','مالکیت توپ و پشتیبانی گسترده از مهاجم نوک.', [['GK',.5,.07],['LB',.13,.25],['CB',.36,.22],['CB',.64,.22],['RB',.87,.25],['CDM',.5,.4],['LM',.14,.65],['CM',.38,.6],['CM',.62,.6],['RM',.86,.65],['ST',.5,.86]]),
  F('4222','۴-۲-۲-۲','دو هافبک خلاق و دو مهاجم؛ فشار همه‌جانبه.', [['GK',.5,.07],['LB',.13,.25],['CB',.36,.22],['CB',.64,.22],['RB',.87,.25],['CDM',.36,.44],['CDM',.64,.44],['CAM',.28,.7],['CAM',.72,.7],['ST',.4,.86],['ST',.6,.86]]),
]
export const FORMATION_INDEX = Object.fromEntries(FORMATIONS.map(f => [f.id, f]))

export const PLAY_STYLES = [
  { id:'tiki', name:'تیکی‌تاکا', desc:'پاس‌های کوتاه و مالکیت توپ' },
  { id:'counter', name:'ضدحمله', desc:'دفاع فشرده و انتقال سریع' },
  { id:'gegen', name:'پرسینگ بالا', desc:'فشار شدید روی توپ حریف' },
  { id:'direct', name:'بازی مستقیم', desc:'پاس بلند و نبرد هوایی' },
  { id:'wing', name:'حمله از جناحین', desc:'سانتر و نفوذ از کناره‌ها' },
]

// 27 specialist training drills.
export const DRILLS = [
  { id:'st_finish', name:'شوت‌زنی و تمام‌کنندگی', attr:'sho', icon:'target', group:'مهاجم', xp:24, energy:9, desc:'تمرین ضربه‌های محوطه جریمه و گلزنی.' },
  { id:'st_head', name:'ضربه سر', attr:'sho', icon:'move-up', group:'مهاجم', xp:18, energy:8, desc:'زمان‌بندی پرش و ضربه سر دقیق.' },
  { id:'st_volley', name:'شوت از راه دور', attr:'sho', icon:'zap', group:'مهاجم', xp:20, energy:9, desc:'شوت‌های محکم از پشت محوطه.' },
  { id:'st_fk', name:'ضربات ایستگاهی', attr:'sho', icon:'sparkles', group:'مهاجم', xp:18, energy:7, desc:'پیچ و دقت روی توپ‌های ایستگاهی.' },
  { id:'st_pen', name:'پنالتی', attr:'sho', icon:'circle-dot', group:'مهاجم', xp:14, energy:6, desc:'تمرین تمرکز از نقطه پنالتی.' },
  { id:'st_1v1', name:'تک‌به‌تک', attr:'dri', icon:'swords', group:'مهاجم', xp:20, energy:9, desc:'عبور از مدافع در موقعیت یک‌به‌یک.' },
  { id:'mf_pass', name:'پاس‌کاری', attr:'pas', icon:'share-2', group:'هافبک', xp:22, energy:8, desc:'دقت و سرعت انتقال توپ.' },
  { id:'mf_deep', name:'پاس عمقی', attr:'pas', icon:'git-commit', group:'هافبک', xp:20, energy:8, desc:'شکافتن خط دفاع با پاس‌های نفوذی.' },
  { id:'mf_vision', name:'سرعت تصمیم‌گیری', attr:'pas', icon:'brain', group:'هافبک', xp:18, energy:7, desc:'تصمیم سریع در فضاهای بسته.' },
  { id:'mf_dribble', name:'دریبل', attr:'dri', icon:'wind', group:'هافبک', xp:22, energy:9, desc:'کنترل توپ زیر فشار و تغییر جهت.' },
  { id:'mf_touch', name:'کنترل توپ', attr:'dri', icon:'hand', group:'هافبک', xp:18, energy:7, desc:'لمس اول عالی و مهار توپ‌های سخت.' },
  { id:'mf_cross', name:'ارسال از جناحین', attr:'pas', icon:'corner-down-right', group:'هافبک', xp:18, energy:8, desc:'سانترهای دقیق از کناره‌ها.' },
  { id:'mf_possess', name:'حفظ مالکیت', attr:'pas', icon:'repeat', group:'هافبک', xp:16, energy:7, desc:'راندو و حفظ توپ زیر پرس.' },
  { id:'df_tackle', name:'تکل‌زنی', attr:'def', icon:'shield', group:'مدافع', xp:22, energy:9, desc:'زمان‌بندی تکل و گرفتن توپ.' },
  { id:'df_zone', name:'دفاع منطقه‌ای', attr:'def', icon:'layout-grid', group:'مدافع', xp:18, energy:7, desc:'پوشش فضا و جابه‌جایی هماهنگ.' },
  { id:'df_man', name:'دفاع نفر به نفر', attr:'def', icon:'user-check', group:'مدافع', xp:18, energy:8, desc:'مهار مستقیم مهاجم حریف.' },
  { id:'df_line', name:'هماهنگی خط دفاع', attr:'def', icon:'align-horizontal-distribute-center', group:'مدافع', xp:16, energy:7, desc:'خط دفاع فشرده و آفسایدگیری.' },
  { id:'df_aerial', name:'بازی هوایی', attr:'phy', icon:'move-up', group:'مدافع', xp:18, energy:9, desc:'نبردهای هوایی و دفع توپ.' },
  { id:'df_position', name:'جای‌گیری دفاعی', attr:'def', icon:'map-pin', group:'مدافع', xp:18, energy:7, desc:'خواندن بازی و بستن مسیر پاس.' },
  { id:'gk_reflex', name:'واکنش دروازه‌بان', attr:'gk', icon:'hand-metal', group:'دروازه‌بان', xp:24, energy:9, desc:'واکنش سریع روی شوت‌های نزدیک.' },
  { id:'gk_exit', name:'خروج دروازه‌بان', attr:'gk', icon:'log-out', group:'دروازه‌بان', xp:18, energy:8, desc:'خروج از دروازه و کنترل محوطه.' },
  { id:'gk_dist', name:'پخش توپ دروازه‌بان', attr:'pas', icon:'footprints', group:'دروازه‌بان', xp:16, energy:7, desc:'شروع حمله با پاس دقیق.' },
  { id:'tm_press', name:'پرسینگ تیمی', attr:'def', icon:'flame', group:'تاکتیکی', xp:18, energy:10, desc:'فشار هماهنگ روی خط دفاع حریف.' },
  { id:'tm_counter', name:'ضدحمله', attr:'pac', icon:'fast-forward', group:'تاکتیکی', xp:18, energy:9, desc:'انتقال سریع از دفاع به حمله.' },
  { id:'tm_build', name:'خروج از فشار', attr:'pas', icon:'route', group:'تاکتیکی', xp:18, energy:9, desc:'بازی‌سازی از عقب زمین.' },
  { id:'ph_speed', name:'سرعت و انفجار', attr:'pac', icon:'gauge', group:'بدنسازی', xp:22, energy:10, desc:'اسپرینت، چابکی و قدرت انفجاری.' },
  { id:'ph_stamina', name:'استقامت بدنی', attr:'phy', icon:'heart-pulse', group:'بدنسازی', xp:24, energy:12, desc:'افزایش توان هوازی و قدرت عضلانی.' },
]
export const DRILL_INDEX = Object.fromEntries(DRILLS.map(d => [d.id, d]))
export const ATTR_FA = { pace:'سرعت', shooting:'شوت‌زنی', passing:'پاس', dribbling:'دریبل', defending:'دفاع', physical:'فیزیک', goalkeeping:'دروازه‌بانی' }

// Personal staff / coaching market. specialty = attribute trained, or 'all'.
export const STAFF = [
  { id:'ancelotti', name:'کارلو آنچلوتی', role:'سرمربی شخصی', specialty:'all', rating:92, cost:1.8, wage:95, desc:'مدیریت آرام و تجربه بالا؛ تمام تمرین‌ها را تقویت می‌کند.' },
  { id:'guardiola', name:'پپ گواردیولا', role:'مربی تاکتیکی', specialty:'pas', rating:93, cost:2.2, wage:110, desc:'پاس و مالکیت توپ را در سطح جهانی تمرین می‌دهد.' },
  { id:'klopp', name:'یورگن کلوپ', role:'مربی انگیزشی', specialty:'phy', rating:90, cost:1.5, wage:85, desc:'فیزیک و شدت بازی را بالا می‌برد.' },
  { id:'mourinho', name:'ژوزه مورینیو', role:'مربی دفاع', specialty:'def', rating:89, cost:1.3, wage:80, desc:'سازمان دفاعی و روحیه رقابتی.' },
  { id:'wenger', name:'آرسن ونگر', role:'استعدادیاب ارشد', specialty:'mental', rating:88, cost:0.9, wage:45, desc:'رشد پتانسیل و تصمیم‌گیری را بهبود می‌دهد.' },
  { id:'buffon', name:'جیانلوییجی بوفون', role:'مربی دروازه‌بان‌ها', specialty:'gk', rating:89, cost:0.8, wage:40, desc:'تکنیک و جای‌گیری دروازه‌بان.' },
  { id:'puyol', name:'کارلس پویول', role:'مربی مدافعان', specialty:'def', rating:87, cost:0.7, wage:35, desc:'تکل، جنگندگی و دفاع خط.' },
  { id:'pirlo', name:'آندره‌آ پیرلو', role:'مربی هافبک‌ها', specialty:'pas', rating:88, cost:0.8, wage:40, desc:'دید بازی و پاس‌های عمقی.' },
  { id:'drogba', name:'دیدیه دروگبا', role:'مربی مهاجمان', specialty:'sho', rating:89, cost:0.8, wage:40, desc:'تمام‌کنندگی و ضربات سر.' },
  { id:'henry', name:'تیری آنری', role:'مربی سرعتی‌ها', specialty:'pac', rating:88, cost:0.7, wage:35, desc:'سرعت، دریبل و حرکت بدون توپ.' },
  { id:'ronaldinho', name:'رونالدینیو', role:'مربی مهارت‌ها', specialty:'dri', rating:90, cost:1.0, wage:50, desc:'دریبل و خلاقیت فردی.' },
]
export const STAFF_INDEX = Object.fromEntries(STAFF.map(s => [s.id, s]))
export const POS_FA = { GK:'دروازه‌بان', CB:'مدافع میانی', LB:'دفاع چپ', RB:'دفاع راست', CDM:'هافبک دفاعی', CM:'هافبک مرکزی', CAM:'هافبک هجومی', LM:'هافبک چپ', RM:'هافبک راست', LW:'وینگر چپ', RW:'وینگر راست', ST:'مهاجم نوک' }
