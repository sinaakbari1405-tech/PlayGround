const pairs = `Tehran=تهران|Isfahan=اصفهان|Tabriz=تبریز|Ahvaz=اهواز|Sirjan=سیرجان|Arak=اراک|Rafsanjan=رفسنجان|Qazvin=قزوین|Bandar Anzali=بندر انزلی|Qaem Shahr=قائم‌شهر|Khorramabad=خرم‌آباد|Mashhad=مشهد|Shiraz=شیراز|London=لندن|Manchester=منچستر|Liverpool=لیورپول|Birmingham=بیرمنگام|Brighton=براینتون|Southampton=ساوتهمپتون|Leicester=لسترسیتی|Nottingham=ناتینگهام|Wolverhampton=ولورهمپتون|Ipswich=ایپسویچ|Bournemouth=بورنموث|Newcastle=نیوکاسل|Madrid=مادرید|Barcelona=بارسلونا|Seville=سویا|Valencia=والنسیا|Bilbao=بیلبائو|Vigo=ویگو|Girona=خیرونا|Pamplona=پامپلونا|Palma=پالما|Las Palmas=لاس‌پالماس|Vitoria-Gasteiz=ویتوریا|Leganés=لگانس|Getafe=ختافه|Valladolid=وایادولید|Villarreal=ویارئال|San Sebastián=سن‌سباستین|Rome=رم|Milan=میلان|Turin=تورین|Naples=ناپل|Bergamo=برگامو|Florence=فلورانس|Bologna=بولونیا|Genoa=جنوا|Verona=ورونا|Udine=اودینزه|Venice=ونیز|Cagliari=کالیاری|Como=کومو|Empoli=امپولی|Lecce=لچه|Monza=مونتزا|Parma=پارما|Munich=مونیخ|Dortmund=دورتموند|Berlin=برلین|Hamburg=هامبورگ|Frankfurt=فرانکفورت|Stuttgart=اشتوتگارت|Leipzig=لایپزیگ|Leverkusen=لورکوزن|Bremen=بریمن|Freiburg=فرایبورگ|Mainz=ماینتس|Augsburg=آگسبورگ|Wolfsburg=وولفسبورگ|Bochum=بوخوم|Kiel=کیل|Sinsheim=زینسهایم|Heidenheim=هایدنهایم|Mönchengladbach=مونشن‌گلادباخ|Paris=پاریس|Marseille=مارسی|Lyon=لیون|Monaco=موناکو|Lille=لیل|Nice=نیس|Nantes=نانت|Rennes=رن|Lens=لانس|Reims=رنس|Strasbourg=استراسبورگ|Montpellier=مونپلیه|Toulouse=تولوز|Brest=برست|Angers=آنژه|Auxerre=اوسر|Le Havre=لوهاور|Saint-Étienne=سنت‌اتین|Amsterdam=آمستردام|Rotterdam=روتردام|Eindhoven=آیندهوون|Alkmaar=آلکمار|Utrecht=اوترخت|Enschede=انسخده|Groningen=خرونینگن|Tilburg=تیلبورگ|Breda=بردا|Deventer=دِوِنتر|Almelo=آلملو|Almere=آلمیره|Sittard=سیتارد|Waalwijk=والویک|Heerenveen=هیرنفین|Zwolle=زووله|Nijmegen=نایمخن|Lisbon=لیزبون|Porto=پورتو|Braga=براگا|Guimarães=گیمارش|Arouca=آرئوکا|Faro=فارو|Estoril=استوریل|Amadora=آمادورا|Barcelos=بارسلوش|Madeira=مادیرا|Ponta Delgada=پونتا دلگادا|Vila do Conde=ویلا دو کنده|Vila das Aves=ویلا داس آوس|Moreira de Cónegos=موریرا|Istanbul=استانبول|Trabzon=طرابزون|Antalya=آناتالیا|Adana=آدانا|Konya=قونیه|Kayseri=قیصری|Samsun=سامسون|Sivas=سیواس|Gaziantep=غازیانتپ|Alanya=آلانیا|Rize=ریزه|Antakya=آنتاکیا|Riyadh=ریاض|Jeddah=جده|Dammam=دمام|Khobar=خُبر|Mecca=مکه|Buraidah=بریده|Najran=نجران|Sakaka=سکاکا|Al-Hasa=احساء|Khamis Mushait=خمیس‌مشیت|Saihat=صیهات|Ar Rass=الرص|Al Majma'ah=المجمعه|Miami=میامی|Los Angeles=لس‌آنجلس|New York=نیویورک|Seattle=سیاتل|Atlanta=آتلانتا|Chicago=شیکاگو|Houston=هیوستون|Frisco=فریسکو|Austin=آستین|Charlotte=شارلوت|Nashville=نشویل|Orlando=اورلاندو|Philadelphia=فیلادلفیا|Portland=پورتلند|Washington=واشنگتن|Foxborough=فاکسبورو|Saint Paul=سنت‌پل|Columbus=کلمبوس|Cincinnati=سینسیناتی`
export const CITY_FA = Object.fromEntries(pairs.split('|').map(s => s.split('=')))
export const cityFa = c => CITY_FA[c] || c || 'شهر'

// landmark decides which procedural 3D skyline the city scene builds.
const P = (fa, landmark, sky, ground, accent, style = 'modern') => ({ fa, landmark, sky, ground, accent, style })
export const CITY_PROFILES = {
  Tehran: P('تهران','tehran',['#101b3a','#3b2a5e','#f08a5d'],'#1b2a2f','#ffd166','iran'),
  Isfahan: P('اصفهان','isfahan',['#13233f','#5b3b7a','#f4b183'],'#1e2d2a','#4cc9f0','iran'),
  Tabriz: P('تبریز','tabriz',['#0f2740','#2d5f7a','#f6bd60'],'#182a2d','#48cae4','iran'),
  Ahvaz: P('اهواز','ahvaz',['#2a1b3d','#8a4f3d','#f4a261'],'#2b241c','#ffb703','iran'),
  Mashhad: P('مشهد','mosque',['#111c36','#3a2f63','#e6a57e'],'#1d2b2a','#ffd166','iran'),
  London: P('لندن','london',['#0d1b2a','#1b3a5c','#e07a5f'],'#172a26','#f4d35e','europe'),
  Manchester: P('منچستر','manchester',['#0e1a2b','#263b59','#c97b63'],'#162722','#ef476f','europe'),
  Liverpool: P('لیورپول','liverpool',['#0b1b2c','#243b5e','#d97757'],'#14251f','#c8102e','europe'),
  Madrid: P('مادرید','madrid',['#0f1c3f','#4c3a7a','#ff9f68'],'#1b2926','#ffd60a','europe'),
  Barcelona: P('بارسلونا','barcelona',['#0a2140','#3b4f9e','#f4978e'],'#162a2b','#f72585','europe'),
  Seville: P('سویا','seville',['#1b1a3a','#7a3b59','#ffb56b'],'#22261f','#ffb703','europe'),
  Valencia: P('والنسیا','valencia',['#0c2340','#2c5d8f','#f9a03f'],'#172823','#f77f00','europe'),
  Paris: P('پاریس','paris',['#10143a','#3a2f73','#f4978e'],'#1a2429','#ffd166','europe'),
  Marseille: P('مارسی','marseille',['#0b2545','#2a6f97','#f4a261'],'#152a2a','#2faee0','europe'),
  Lyon: P('لیون','lyon',['#0e1f3a','#3a4a7a','#f28482'],'#172823','#e63946','europe'),
  Monaco: P('موناکو','monaco',['#0a1d3a','#2e5c8a','#ffd6a5'],'#132a2b','#e51b22','europe'),
  Munich: P('مونیخ','munich',['#0d1b3a','#3c3a78','#f6bd60'],'#162823','#dc052d','europe'),
  Dortmund: P('دورتموند','dortmund',['#111a33','#3b3f6b','#f4a261'],'#19261f','#fde100','europe'),
  Berlin: P('برلین','berlin',['#101a30','#393c66','#ef8354'],'#1a2924','#22d3ee','europe'),
  Milan: P('میلان','milan',['#12122e','#3c3166','#e9c46a'],'#1b2623','#fb090b','europe'),
  Turin: P('تورین','turin',['#101b30','#38325f','#f4a261'],'#182522','#ffffff','europe'),
  Naples: P('ناپل','naples',['#0e2140','#29527a','#f6bd60'],'#172723','#12a0d7','europe'),
  Rome: P('رم','rome',['#1b1630','#6a3d5a','#f4a261'],'#22251e','#f0bc42','europe'),
  Amsterdam: P('آمستردام','amsterdam',['#0c1f38','#2f5878','#f6bd60'],'#162722','#ff6b6b','europe'),
  Lisbon: P('لیزبون','lisbon',['#0a1e3a','#31557c','#f4978e'],'#162924','#ffd166','europe'),
  Porto: P('پورتو','porto',['#0b1e36','#2f4d78','#f4a261'],'#142522','#3a86ff','europe'),
  Istanbul: P('استانبول','istanbul',['#141433','#4a3a70','#e07a5f'],'#182626','#ffd166','europe'),
  Riyadh: P('ریاض','riyadh',['#1a1535','#5b3a6a','#f4a261'],'#2b261d','#ffd166','desert'),
  Jeddah: P('جده','jeddah',['#0b2447','#2b5d8a','#f4a261'],'#1b2b2b','#48cae4','desert'),
  Miami: P('میامی','miami',['#101a45','#5b3f8a','#ff8fab'],'#162a2c','#f7b5cd','america'),
  'Los Angeles': P('لس‌آنجلس','losangeles',['#11163a','#4a3a7a','#ff9e7a'],'#1c2a25','#ffd166','america'),
  'New York': P('نیویورک','newyork',['#0d1830','#2c4268','#f4978e'],'#172623','#ffd166','america'),
  Seattle: P('سیاتل','skyline',['#0d1f35','#2c4c6a','#f4a261'],'#15281f','#5d9741','america'),
  Atlanta: P('آتلانتا','skyline',['#121a38','#413a6e','#f4978e'],'#1a2622','#e63946','america'),
  Chicago: P('شیکاگو','skyline',['#0f1c38','#3b426a','#f4a261'],'#172623','#60a5fa','america'),
}
export function getCityProfile(city, team, country) {
  if (CITY_PROFILES[city]) return CITY_PROFILES[city]
  const palettes = {
    europe: ['#0f1c3a','#3b3f70','#f4978e','#172623','#ffd166','europe'],
    iran: ['#121c38','#47386b','#f4a261','#1d2b25','#22c55e','iran'],
    desert: ['#1a1635','#5a3d68','#f4a261','#2b261e','#ffd166','desert'],
    america: ['#101a40','#413b7a','#f4978e','#172623','#60a5fa','america'],
  }
  const p = palettes[team?.style] || (country === 'ایران' ? palettes.iran : ['#101c3a','#3d3d70','#f4978e','#172623','#ffd166','europe'])
  const landmarks = { europe: ['skyline','stadium','wheel','tower','bridge'], iran: ['tehran','mosque','tower','isfahan'], desert: ['riyadh','mosque','skyline'], america: ['skyline','losangeles','stadium'] }
  const list = landmarks[p[5]] || landmarks.europe
  const hash = [...String(city || 'city')].reduce((s, c) => s + c.charCodeAt(0), 0)
  return { fa: cityFa(city), landmark: list[hash % list.length], sky: p.slice(0, 3), ground: p[3], accent: p[4], style: p[5] }
}
