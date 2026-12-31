const raw = [
  // code, Persian name, confederation, rating, region for sponsors/shop
  ['AR','آرژانتین','CONMEBOL',95,'argentina'],['FR','فرانسه','UEFA',94,'europe'],['ES','اسپانیا','UEFA',93,'europe'],['EN','انگلیس','UEFA',92,'europe'],
  ['BR','برزیل','CONMEBOL',91,'brazil'],['PT','پرتغال','UEFA',89,'portugal'],['NL','هلند','UEFA',88,'europe'],['DE','آلمان','UEFA',87,'europe'],
  ['IT','ایتالیا','UEFA',86,'europe'],['BE','بلژیک','UEFA',85,'europe'],['HR','کرواسی','UEFA',85,'europe'],['UY','اروگوئه','CONMEBOL',84,'europe'],
  ['CO','کلمبیا','CONMEBOL',83,'europe'],['MA','مراکش','CAF',83,'africa'],['JP','ژاپن','AFC',82,'japan'],['SN','سنگال','CAF',81,'africa'],
  ['US','آمریکا','CONCACAF',81,'usa'],['MX','مکزیک','CONCACAF',81,'usa'],['CH','سوئیس','UEFA',81,'europe'],['DK','دانمارک','UEFA',81,'europe'],
  ['IR','ایران','AFC',80,'iran'],['KR','کره جنوبی','AFC',80,'korea'],['AT','اتریش','UEFA',80,'europe'],['NO','نروژ','UEFA',79,'europe'],
  ['UA','اوکراین','UEFA',79,'europe'],['TR','ترکیه','UEFA',79,'europe'],['EC','اکوادور','CONMEBOL',79,'europe'],['SE','سوئد','UEFA',78,'europe'],
  ['EG','مصر','CAF',78,'africa'],['DZ','الجزایر','CAF',77,'africa'],['NG','نیجریه','CAF',77,'africa'],['CI','ساحل عاج','CAF',77,'africa'],
  ['AU','استرالیا','AFC',77,'europe'],['PL','لهستان','UEFA',77,'europe'],['RS','صربستان','UEFA',77,'europe'],['CM','کامرون','CAF',76,'africa'],
  ['ML','مالی','CAF',76,'africa'],['GH','غنا','CAF',76,'africa'],['CL','شیلی','CONMEBOL',76,'europe'],['PY','پاراگوئه','CONMEBOL',76,'europe'],
  ['CA','کانادا','CONCACAF',76,'usa'],['SCO','اسکاتلند','UEFA',76,'europe'],['WA','ولز','UEFA',76,'europe'],['CZ','چک','UEFA',76,'europe'],
  ['TN','تونس','CAF',75,'africa'],['HU','مجارستان','UEFA',75,'europe'],['GR','یونان','UEFA',75,'europe'],['PE','پرو','CONMEBOL',75,'europe'],
  ['IE','ایرلند','UEFA',74,'europe'],['SK','اسلواکی','UEFA',73,'europe'],['SI','اسلوونی','UEFA',74,'europe'],['RO','رومانی','UEFA',73,'europe'],
  ['AL','آلبانی','UEFA',73,'europe'],['GE','گرجستان','UEFA',74,'europe'],['BF','بورکینافاسو','CAF',73,'africa'],['CD','کنگو','CAF',73,'africa'],
  ['VE','ونزوئلا','CONMEBOL',73,'europe'],['SA','عربستان','AFC',73,'saudi'],['QA','قطر','AFC',71,'saudi'],['AE','امارات','AFC',69,'saudi'],
  ['IQ','عراق','AFC',69,'saudi'],['UZ','ازبکستان','AFC',70,'saudi'],['JO','اردن','AFC',69,'saudi'],['CN','چین','AFC',66,'saudi'],
  ['IN','هند','AFC',61,'saudi'],['ZA','آفریقای جنوبی','CAF',71,'africa'],['KE','کنیا','CAF',64,'africa'],['CR','کاستاریکا','CONCACAF',71,'usa'],
  ['PA','پاناما','CONCACAF',70,'usa'],['JM','جامائیکا','CONCACAF',69,'usa'],['HN','هندوراس','CONCACAF',68,'usa'],['NZ','نیوزیلند','OFC',68,'usa'],
  ['FJ','فیجی','OFC',60,'usa'],['BA','بوسنی','UEFA',72,'europe'],['ME','مونته‌نگرو','UEFA',70,'europe'],['FI','فنلاند','UEFA',71,'europe'],
  ['IS','ایسلند','UEFA',69,'europe'],['MK','مقدونیه شمالی','UEFA',70,'europe'],['XK','کوزوو','UEFA',71,'europe'],['IL','اسرائیل','UEFA',71,'europe'],
  ['NI','ایرلند شمالی','UEFA',69,'europe'],['BO','بولیوی','CONMEBOL',69,'europe'],
]
export const CONFEDS = {
  UEFA: { name:'اروپا', fa:'یوفا', code:'UEFA' }, AFC: { name:'آسیا', fa:'ای‌اف‌سی', code:'AFC' },
  CAF: { name:'آفریقا', fa:'کی‌اف', code:'CAF' }, CONMEBOL: { name:'آمریکای جنوبی', fa:'کونمبول', code:'CONMEBOL' },
  CONCACAF: { name:'آمریکای شمالی', fa:'کونکاکاف', code:'CONCACAF' }, OFC: { name:'اقیانوسیه', fa:'او‌اف‌سی', code:'OFC' },
}
export const NATIONS = raw.map(([code, name, confed, rating, region], i) => ({ code, name, confed, rating, region, rank: i + 1 }))
  .sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name, 'fa'))
  .map((n, i) => ({ ...n, rank: i + 1 }))
export const NATION_INDEX = Object.fromEntries(NATIONS.map(n => [n.code, n]))
export const getNation = code => NATION_INDEX[code] || { code, name: code, confed: 'UEFA', rating: 70, region: 'europe', rank: 99 }
export const nationName = code => getNation(code).name
// World Cup 48-team slot allocation (plus two inter-confederation play-off places).
export const WC_SLOTS = { UEFA: 16, AFC: 8, CAF: 9, CONMEBOL: 6, CONCACAF: 6, OFC: 1 }
export const WC_PLAYOFF_CONFEDS = ['AFC', 'CAF', 'CONMEBOL', 'OFC']
