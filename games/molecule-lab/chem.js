// 물질 데이터와 반응 규칙. 화면 코드 없이 node로 테스트한다.
// 원자 번호 순서
const SYMBOLS = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const NAMES = '수소 헬륨 리튬 베릴륨 붕소 탄소 질소 산소 플루오린 네온 나트륨 마그네슘 알루미늄 규소 인 황 염소 아르곤 칼륨 칼슘 스칸듐 타이타늄 바나듐 크로뮴 망가니즈 철 코발트 니켈 구리 아연 갈륨 저마늄 비소 셀레늄 브로민 크립톤 루비듐 스트론튬 이트륨 지르코늄 나이오븀 몰리브데넘 테크네튬 루테늄 로듐 팔라듐 은 카드뮴 인듐 주석 안티모니 텔루륨 아이오딘 제논 세슘 바륨 란타넘 세륨 프라세오디뮴 네오디뮴 프로메튬 사마륨 유로퓸 가돌리늄 터븀 디스프로슘 홀뮴 어븀 툴륨 이터븀 루테튬 하프늄 탄탈럼 텅스텐 레늄 오스뮴 이리듐 백금 금 수은 탈륨 납 비스무트 폴로늄 아스타틴 라돈 프랑슘 라듐 악티늄 토륨 프로트악티늄 우라늄 넵투늄 플루토늄 아메리슘 퀴륨 버클륨 캘리포늄 아인슈타이늄 페르뮴 멘델레븀 노벨륨 로렌슘 러더포듐 더브늄 시보귬 보륨 하슘 마이트너륨 다름슈타튬 뢴트게늄 코페르니슘 니호늄 플레로븀 모스코븀 리버모륨 테네신 오가네손'.split(' ');
export const KINDS = {
  metal: { name: '금속', color: '#9fb0bd' },
  metalloid: { name: '준금속', color: '#6fb3a6' },
  nonmetal: { name: '비금속', color: '#f0a35c' },
  halogen: { name: '할로젠', color: '#8fcf5a' },
  noble: { name: '비활성 기체', color: '#bfeef0' },
  heavy: { name: '초중원소', color: '#b9a6c9' },
};
const KIND_OF = { metalloid: 'B Si Ge As Sb Te', nonmetal: 'H C N O P S Se', halogen: 'F Cl Br I At', noble: 'He Ne Ar Kr Xe Rn' };
const kindOf = (el, n) => (n >= 104 ? 'heavy' : Object.keys(KIND_OF).find((k) => KIND_OF[k].split(' ').includes(el)) ?? 'metal');
// 주기율표 칸 [열, 행]. 란타넘족과 악티늄족은 아래 두 줄로 뺀다
function place(n) {
  if (n >= 57 && n <= 71) return [n - 55, 7];
  if (n >= 89 && n <= 103) return [n - 87, 8];
  const starts = [1, 3, 11, 19, 37, 55, 87], row = starts.findLastIndex((s) => n >= s), i = n - starts[row];
  return [row === 0 ? i * 17 : i < 2 || row === 3 || row === 4 ? i : row < 3 ? i + 10 : i - 14, row];
}
// 물질을 이루는 원소의 모형용 색·반지름·원자가 전자 수
const DETAIL = {
  H: { color: '#f4f7f8', r: 0.3, val: 1 },
  He: { color: '#bfeef0', r: 0.3, val: 8 },
  C: { color: '#3d4449', r: 0.42, val: 4 },
  N: { color: '#3f63e6', r: 0.41, val: 5 },
  O: { color: '#e23b30', r: 0.4, val: 6 },
  F: { color: '#a6e35a', r: 0.38, val: 7 },
  Na: { color: '#a862e8', r: 0.52, val: 1 },
  Mg: { color: '#7fae8d', r: 0.5, val: 2 },
  S: { color: '#f3cc2b', r: 0.47, val: 6 },
  Cl: { color: '#35bd4f', r: 0.46, val: 7 },
  K: { color: '#7b45cf', r: 0.56, val: 1 },
  Ca: { color: '#aeb6ba', r: 0.54, val: 2 },
  Fe: { color: '#c96a35', r: 0.5, val: 8 },
};
Object.assign(DETAIL, { Cu: { color: '#c9773f' }, Au: { color: '#e8b923' } });
export const ELEMENTS = Object.fromEntries(SYMBOLS.map((el, i) => {
  const n = i + 1, kind = kindOf(el, n);
  return [el, { n, name: NAMES[i], kind, metal: kind === 'metal', color: KINDS[kind].color, r: 0.5, at: place(n), ...DETAIL[el] }];
}));
// 실온(25°C)에서의 상태. 초중원소는 너무 빨리 붕괴해서 확인되지 않았다
export function roomState({ n, kind }) {
  if (kind === 'heavy') return null;
  if (n === 35 || n === 80) return 'liquid';
  return kind === 'noble' || [1, 7, 8, 9, 17].includes(n) ? 'gas' : 'solid';
}

// 쌓음 원리로 채운 뒤, 실제 배치가 다른 원소만 전자를 옮긴다. [껍질에서, 껍질로, 개수]는 바깥 껍질 기준 거리
const ORDER = '1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p'.split(' ');
const ROOM = { s: 2, p: 6, d: 10, f: 14 };
const MOVES = { Pd: [0, 1, 2], Th: [2, 1, 2], Lr: [1, 0, 1] };
for (const el of ['Cr', 'Cu', 'Nb', 'Mo', 'Ru', 'Rh', 'Ag', 'Pt', 'Au']) MOVES[el] = [0, 1, 1];
for (const el of ['La', 'Ce', 'Gd', 'Ac', 'Pa', 'U', 'Np', 'Cm']) MOVES[el] = [2, 1, 1];
export function shells(el) {
  let left = ELEMENTS[el].n;
  const out = [];
  for (const o of ORDER) {
    const k = Math.min(left, ROOM[o[1]]), i = o[0] - 1;
    if (!k) break;
    out[i] = (out[i] ?? 0) + k; left -= k;
  }
  const last = out.length - 1, [from, to, k] = MOVES[el] ?? [0, 0, 0];
  out[last - from] -= k; out[last - to] += k;
  return out.filter(Boolean);
}
// 바깥 전자 수로 본 결합 방법
export function bonding(el) {
  const { n, kind, at: [col, row] } = ELEMENTS[el], outer = shells(el).at(-1);
  if (kind === 'heavy') return '너무 빨리 사라져서 어떻게 결합하는지는 대부분 이론으로만 예측해요.';
  if (kind === 'noble') return '바깥 껍질이 이미 안정해서 거의 결합하지 않아요.';
  if (n === 1) return '첫 껍질은 2개면 가득 차요. 1개가 모자라서 결합을 1개 해요.';
  if (n === 5) return '바깥 전자 3개를 하나씩 나누어 보통 결합을 3개 해요.';
  if (kind !== 'metal') return `8개를 채우려면 ${8 - outer}개가 모자라요. 그래서 보통 결합을 ${8 - outer}개 해요.${row > 1 && outer > 4 ? ' 더 많이 할 때도 있어요.' : ''}`;
  if (col < 2 || n === 13) return `바깥 전자 ${outer}개를 내주고 +${outer} 이온이 되기 쉬워요. 전자를 받을 짝을 찾아요.`;
  if (col > 11 && row < 7) return `바깥 전자 ${outer}개 가운데 일부나 전부를 써서 결합해요.`;
  return '바깥 전자와 함께 안쪽 껍질의 전자도 쓸 수 있어서, 결합에 쓰는 전자 수가 여러 가지일 수 있어요.';
}

// s: SMILES 축약형. C·N·O는 빈 자리를 수소로 채우고, [대괄호]는 채우지 않는다. ~ 는 이온 결합.
// mp/bp 녹는점/끓는점, sub 승화점, dec 분해 온도 (1기압, °C)
const M = (id, name, s, temps, color, q, fact, extra) => [id, { id, name, s, ...temps, color, q, fact, ...extra }];
export const MOLECULES = Object.fromEntries([
  M('H2', '수소 기체', '[H][H]', { mp: -259, bp: -253 }, '#eaf6ff', '세상에서 가장 가벼운 기체예요. 같은 원자 둘이 손을 잡아요.', '우주에서 가장 흔한 원소예요. 태우면 물만 남아서 로켓 연료와 수소차에 써요.'),
  M('O2', '산소 기체', 'O=O', { mp: -219, bp: -183 }, '#bfe0ff', '숨 쉴 때 꼭 필요한 기체예요.', '공기의 약 21%예요. 영하 183°C 아래에서는 연한 파란색 액체가 돼요.'),
  M('H2O', '물', 'O', { mp: 0, bp: 100 }, '#4aa8ee', '마시고, 씻고, 얼려 먹는 바로 그것!', '굽은 모양 덕분에 서로 잘 달라붙어서, 비슷한 크기의 분자보다 훨씬 높은 온도에서 끓어요.'),
  M('N2', '질소 기체', 'N#N', { mp: -210, bp: -196 }, '#d5dcff', '공기에서 가장 많은 기체예요. 삼중 결합으로 단단히 묶여 있어요.', '공기의 약 78%예요. 과자 봉지를 채우고, 액체 질소는 물건을 순식간에 얼려요.'),
  M('CO2', '이산화 탄소', 'O=C=O', { sub: -78.5 }, '#e3ebee', '숨을 내쉴 때 나오고, 얼리면 드라이아이스가 돼요.', '1기압에서는 액체를 거치지 않고 고체에서 바로 기체가 돼요. 이걸 승화라고 해요.'),
  M('CH4', '메테인', 'C', { mp: -182, bp: -161.5 }, '#d7ecff', '가스레인지에서 타는 천연가스의 주인공이에요. 탄소 하나를 수소가 둘러싸요.', '정사면체 모양이에요. 이산화 탄소보다 강한 온실가스이기도 해요.'),
  M('NaCl', '염화 나트륨 (소금)', 'Na~Cl', { mp: 801, bp: 1465 }, '#ffffff', '물에 닿으면 터지는 금속과 독한 기체가 만나 맛있는 가루가 돼요.', '나트륨이 염소에게 전자를 주고 서로 끌어당겨요. 녹이려면 801°C가 필요해요.', { lattice: true }),
  M('CO', '일산화 탄소', '[C]#[O]', { mp: -205, bp: -191.5 }, '#dfe5e8', '이산화 탄소에서 산소가 하나 모자라요. 아주 위험해요.', '색도 냄새도 없는데 피가 산소를 나르지 못하게 막아요. 그래서 경보기가 필요해요.', { toxic: true }),
  M('NH3', '암모니아', 'N', { mp: -78, bp: -33 }, '#dbe6ff', '코를 찌르는 냄새의 기체예요. 질소 하나와 수소 셋이에요.', '비료를 만드는 데 꼭 필요해서 전 세계 인구를 먹여 살리는 분자로 불려요.', { toxic: true }),
  M('Cl2', '염소 기체', 'Cl[Cl]', { mp: -101.5, bp: -34 }, '#c5e34a', '황록색의 독한 기체예요. 수영장 냄새를 떠올려 봐요.', '아주 적은 양으로 수돗물을 소독해요. 많이 마시면 폐를 다쳐요.', { toxic: true }),
  M('HCl', '염화 수소', '[H]Cl', { mp: -114, bp: -85 }, '#e6efe4', '물에 녹으면 염산이 돼요. 위 속에도 있어요.', '위액에 든 염산이 음식을 소화하고 세균을 없애요.', { toxic: true }),
  M('NaOH', '수산화 나트륨', 'Na~[O][H]', { mp: 318, bp: 1388 }, '#f7f7f2', '비누를 만들 때 쓰는 강한 염기예요. 세 가지 원소가 하나씩!', '단백질을 녹여서 피부에 닿으면 위험해요. 하수구 청소제에도 들어 있어요.'),
  M('H2O2', '과산화 수소', 'OO', { mp: -0.4, bp: 150 }, '#a9d8f5', '물에 산소를 하나 더! 상처를 소독할 때 거품이 나요.', '천천히 물과 산소로 나뉘어요. 약국의 소독약은 약 3%로 묽힌 거예요.'),
  M('O3', '오존', 'O=[O][O]', { mp: -192, bp: -112 }, '#8fb8f7', '산소 원자 셋! 하늘 높은 곳에서 자외선을 막아요.', '하늘 위에서는 우리를 지켜 주지만, 땅 가까이에서는 숨쉬기에 해로워요.', { toxic: true }),
  M('MgO', '산화 마그네슘', 'Mg~[O]', { mp: 2852 }, '#ffffff', '눈부신 흰빛을 내며 타고 남는 하얀 가루예요.', '2852°C에서야 녹아서 용광로 벽돌로 써요. 이 실험실의 불로는 녹지 않아요.', { lattice: true }),
  M('CaO', '산화 칼슘 (생석회)', 'Ca~[O]', { mp: 2613 }, '#f1efe8', '물을 부으면 뜨거워지는 흰 덩어리예요. 칼슘과 산소!', '물과 만나면 열이 나서 불 없이 데우는 발열팩에 쓰여요.', { lattice: true }),
  M('Ca(OH)2', '수산화 칼슘', '[H][O]~Ca~[O][H]', { dec: 580 }, '#f4f4ef', '물에 녹이면 석회수가 돼요. OH가 두 개 붙어요.', '석회수에 숨을 불어 넣으면 뿌옇게 흐려져서 이산화 탄소를 찾아낼 수 있어요.'),
  M('CaCO3', '탄산 칼슘', 'Ca~[O]C(=O)[O]', { dec: 840 }, '#f6f3ea', '조개껍데기, 달걀 껍데기, 대리석의 정체예요.', '높은 온도에서는 녹기 전에 산화 칼슘과 이산화 탄소로 분해돼요.'),
  M('CaCl2', '염화 칼슘', 'Cl~Ca~Cl', { mp: 772, bp: 1935 }, '#f5f8fa', '겨울 도로에 뿌리는 제설제예요.', '물에 녹으며 열을 내고, 물의 어는점을 낮춰서 눈을 녹여요.'),
  M('Fe2O3', '산화 철 (녹)', '[O]~Fe~[O]~Fe~[O]', { mp: 1565 }, '#b4502a', '오래된 못이 붉게 변했어요. 철 둘과 산소 셋이에요.', '화성이 붉은 것도 땅에 산화 철이 많아서예요.'),
  M('FeS', '황화 철', 'Fe~[S]', { mp: 1194 }, '#6b6250', '철 가루와 노란 가루를 하나씩 섞어 가열해요.', '철과 황을 섞기만 하면 자석으로 나눌 수 있지만, 화합물이 되면 나눌 수 없어요.'),
  M('H2S', '황화 수소', '[H]S[H]', { mp: -85.5, bp: -60 }, '#efe9b8', '달걀 썩는 냄새! 물의 산소 자리에 황이 있어요.', '화산과 온천에서 나와요. 농도가 높으면 냄새를 못 느끼게 해서 더 위험해요.', { toxic: true }),
  M('SO2', '이산화 황', 'O=S=O', { mp: -72, bp: -10 }, '#ece8d2', '노란 황이 탈 때 나오는 매캐한 기체예요.', '화산과 공장에서 나오고, 비에 녹으면 산성비의 원인이 돼요.', { toxic: true }),
  M('SO3', '삼산화 황', 'O=S(=O)=O', { mp: 17, bp: 45 }, '#f0eee6', '이산화 황에 산소를 하나 더해요.', '물과 만나면 많은 열을 내며 황산이 돼요.', { toxic: true }),
  M('H2SO4', '황산', 'OS(=O)(=O)O', { mp: 10, bp: 337 }, '#e9dfae', '자동차 배터리에 들어 있는 강한 산이에요. 산소가 넷!', '세계에서 가장 많이 만드는 화학 물질 중 하나예요. 물을 빨아들이는 힘이 아주 세요.', { toxic: true }),
  M('NO', '일산화 질소', '[N]=O', { mp: -164, bp: -152 }, '#dfe6f5', '번개가 치면 질소와 산소가 하나씩 만나요.', '몸속에서는 혈관을 넓히라는 신호로 쓰여요.', { toxic: true }),
  M('NO2', '이산화 질소', 'O=[N][O]', { mp: -11, bp: 21 }, '#b0522a', '자동차 매연 속 적갈색 기체예요.', '도시의 뿌연 갈색 하늘을 만들어요. 차갑게 하면 둘씩 짝지어 색이 옅어져요.', { toxic: true }),
  M('N2O', '아산화 질소', '[N]=[N]=O', { mp: -91, bp: -88 }, '#e4ebf7', '웃음 가스라고 불려요. 질소가 둘이에요.', '치과에서 마취를 돕는 데 쓰고, 휘핑크림을 부풀리기도 해요.'),
  M('HNO3', '질산', 'ON(=O)=O', { mp: -42, bp: 83 }, '#f0dc8c', '비료의 원료가 되는 강한 산이에요. 산소가 셋!', '햇빛을 받으면 조금씩 분해돼서 노랗게 변해요. 그래서 갈색 병에 담아요.', { toxic: true }),
  M('NH4Cl', '염화 암모늄', 'Cl~[N]([H])([H])([H])[H]', { sub: 338 }, '#fafafa', '두 기체가 만나 하얀 연기가 돼요. 건전지에도 들어가요.', '가열하면 암모니아와 염화 수소로 나뉘었다가, 식으면 다시 하얀 고체가 돼요.'),
  M('HF', '플루오린화 수소', '[H]F', { mp: -84, bp: 19.5 }, '#e5f1d8', '유리까지 녹이는 무서운 물질이에요. 원자는 딱 둘!', '물에 녹인 불산은 유리를 녹여서 무늬를 새길 때 써요. 몸에 닿으면 아주 위험해요.', { toxic: true }),
  M('KCl', '염화 칼륨', 'K~Cl', { mp: 770, bp: 1420 }, '#fdf7fb', '소금의 사촌! 나트륨 대신 칼륨이에요.', '저염 소금과 비료에 들어가요. 바나나에 많은 그 칼륨이에요.', { lattice: true }),
  M('KOH', '수산화 칼륨', 'K~[O][H]', { mp: 406, bp: 1327 }, '#f7f4f8', '물비누를 만드는 염기예요. 칼륨이 들어가요.', '수산화 나트륨은 굳은 비누, 수산화 칼륨은 물비누를 만들어요.'),
  M('NaHCO3', '탄산수소 나트륨 (베이킹 소다)', 'Na~[O]C(=O)O', { dec: 100 }, '#ffffff', '빵을 부풀리는 하얀 가루예요. 나트륨, 수소, 탄소가 하나씩!', '열을 받으면 이산화 탄소를 내보내요. 그 거품이 빵을 부풀려요.'),
  M('C2H4', '에틸렌', 'C=C', { mp: -169, bp: -104 }, '#dff0e4', '과일을 익게 하는 기체예요. 탄소 둘이 이중 결합을 해요.', '수없이 이어 붙이면 비닐봉지의 폴리에틸렌이 돼요.'),
  M('C2H2', '아세틸렌', 'C#C', { sub: -84 }, '#eef0dc', '금속을 자르는 뜨거운 불꽃의 연료예요. 탄소와 수소가 둘씩!', '산소와 함께 태우면 3000°C가 넘어서 철도 자를 수 있어요.'),
  M('C3H8', '프로페인', 'CCC', { mp: -188, bp: -42 }, '#dcebf5', '캠핑용 가스통에 들어 있어요. 탄소가 셋이에요.', '압력을 주면 쉽게 액체가 돼서 통에 많이 담을 수 있어요.'),
  M('C2H5OH', '에탄올', 'CCO', { mp: -114, bp: 78 }, '#cfe6f2', '손 소독제의 주성분이에요. 탄소 2, 수소 6, 산소 1.', '물보다 먼저 끓어요. 원자 수가 같아도 연결이 다르면 다이메틸 에테르라는 다른 물질이 돼요.'),
  M('CH3COOH', '아세트산 (식초)', 'CC(=O)O', { mp: 16.6, bp: 118 }, '#e6efdb', '식초의 신맛! 탄소 2, 수소 4, 산소 2.', '식초에는 5% 정도 들어 있어요. 순수하면 서늘한 방에서도 얼음처럼 얼어요.'),
  M('CH3COONa', '아세트산 나트륨', 'Na~[O]C(=O)C', { mp: 324, dec: 465 }, '#fbfbfb', '똑딱이 손난로 속 물질이에요. 식초의 수소 하나가 나트륨으로 바뀌었어요.', '손난로 속 액체가 굳으면서 열을 내요. 끓는 물에 데우면 다시 쓸 수 있어요.'),
  M('CO(NH2)2', '요소', 'NC(=O)N', { mp: 133, dec: 160 }, '#fdfdfa', '소변과 비료에 있어요. 탄소 1, 산소 1, 질소 2, 수소 4.', '1828년 뵐러가 실험실에서 만들어서, 생명체의 물질도 사람이 만들 수 있음을 보여 줬어요.'),
  M('CCl4', '사염화 탄소', 'ClC(Cl)(Cl)Cl', { mp: -23, bp: 77 }, '#e2eae6', '메테인의 수소를 모두 염소로 바꿔요.', '옛날에는 소화기에 썼지만, 간을 다치게 하고 오존층을 해쳐서 이제 쓰지 않아요.', { toxic: true }),
  M('CS2', '이황화 탄소', 'S=C=S', { mp: -112, bp: 46 }, '#ece6b4', '이산화 탄소의 산소를 황으로 바꿔요.', '불이 아주 쉽게 붙는 액체예요. 레이온 섬유를 만들 때 써요.', { toxic: true }),
  M('C6H6', '벤젠', 'C1=CC=CC=C1', { mp: 5.5, bp: 80 }, '#e8e6d0', '탄소 여섯이 육각형 고리를 만들어요. 수소도 여섯!', '실제로는 여섯 결합의 길이가 모두 같아요. 암을 일으킬 수 있는 물질이에요.', { toxic: true }),
  M('C6H12O6', '포도당', 'OCC1OC(O)C(O)C(O)C1O', { mp: 146, dec: 200 }, '#fff8e8', '우리 몸의 에너지! 탄소 6, 수소 12, 산소 6.', '식물이 햇빛으로 만들어요. 세게 가열하면 갈색으로 변하며 캐러멜처럼 분해돼요.'),
  M('NCl3', '삼염화 질소', 'Cl[N](Cl)Cl', { mp: -40, bp: 71 }, '#e8c62e', '⚠ 질소 하나에 염소 셋. 아주 불안정해요!', '작은 충격이나 빛에도 폭발해요. 발견한 과학자 뒬롱은 손가락과 눈을 다쳤어요.', { boom: true, toxic: true }),
  M('C3H5N3O9', '나이트로글리세린', 'C(ON(=O)=O)C(ON(=O)=O)CON(=O)=O', { mp: 14, dec: 50 }, '#f2e29a', '⚠ 탄소 3, 수소 5, 질소 3, 산소 9. 노벨이 다룬 액체예요.', '흔들리기만 해도 폭발해요. 노벨은 이것을 안정하게 만들어 다이너마이트를 발명했고, 심장약으로도 쓰여요.', { boom: true }),
]);

const countIn = (formula) => {
  const stack = [{}];
  for (const [, el, n, open, close, m] of formula.matchAll(/([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)/g)) {
    if (el) stack.at(-1)[el] = (stack.at(-1)[el] ?? 0) + (+n || 1);
    else if (open) stack.push({});
    else if (close) for (const [e, k] of Object.entries(stack.pop())) stack.at(-1)[e] = (stack.at(-1)[e] ?? 0) + k * (+m || 1);
  }
  return stack[0];
};
export { countIn };

// 반응물과 생성물은 화학 반응식에서 읽는다. minT: 반응이 시작되는 대략의 온도(°C)
const R = (eq, title, q, note, extra) => {
  const side = (text) => text.split(' + ').map((t) => { const [, k, id] = t.match(/^(\d*)(.+)$/); return { k: +k || 1, id }; });
  const [from, to] = eq.split(' → ').map(side);
  return { eq, title, q, note, from, to, key: from.map((x) => x.id).sort().join('+'), ...extra };
};
export const REACTIONS = Object.fromEntries([
  R('2H2 + O2 → 2H2O', '수소 폭발', '수소 기체와 산소 기체를 섞고 온도를 500°C 넘게 올려 봐요.', '섞여만 있던 두 기체가 불꽃을 만나면 한꺼번에 물이 되면서 큰 에너지를 내요.', { minT: 500, fx: 'boom' }),
  R('2Na + 2H2O → 2NaOH + H2', '나트륨과 물', '나트륨을 물에 넣으면…?', '물에서 나온 수소에 불이 붙어 폭발해요. 그래서 나트륨은 기름 속에 보관해요.', { fx: 'boom' }),
  R('2K + 2H2O → 2KOH + H2', '칼륨과 물', '나트륨보다 더 사나운 칼륨을 물에 넣어 봐요.', '칼륨은 전자를 더 쉽게 내놓아서 더 격렬해요. 불꽃은 보라색이에요.', { fx: 'boom', flame: '#b06bff' }),
  R('H2 + Cl2 → 2HCl', '수소와 염소', '수소 기체와 염소 기체를 섞어요. 빛만 받아도 위험해요!', '강한 빛이 염소 분자를 쪼개면 반응이 줄줄이 이어져 폭발해요.', { fx: 'boom' }),
  R('2Na + Cl2 → 2NaCl', '불꽃 속의 소금', '나트륨을 염소 기체에 넣어 소금을 만들어요.', '노란 불꽃을 내며 타고, 위험한 두 물질이 먹을 수 있는 소금이 돼요.', { fx: 'fire' }),
  R('CH4 + 2O2 → CO2 + 2H2O', '메테인 연소', '메테인과 산소를 섞고 540°C 넘게 가열해요.', '가스레인지의 불꽃이 바로 이 반응이에요. 밀폐된 곳에 모이면 폭발해요.', { minT: 540, fx: 'boom' }),
  R('C3H8 + 5O2 → 3CO2 + 4H2O', '프로페인 연소', '캠핑 가스와 산소를 섞고 470°C 넘게 가열해요.', '산소가 충분하면 이산화 탄소와 물만 남아요. 부족하면 일산화 탄소가 생겨요.', { minT: 470, fx: 'boom' }),
  R('C2H5OH + 3O2 → 2CO2 + 3H2O', '알코올 램프', '에탄올과 산소를 섞고 370°C 넘게 가열해요.', '알코올 램프의 불꽃이에요. 손 소독제를 불 가까이 두면 안 되는 이유예요.', { minT: 370, fx: 'fire' }),
  R('2Mg + O2 → 2MgO', '마그네슘 불꽃', '마그네슘과 산소를 섞고 480°C 넘게 가열해요.', '눈부신 흰빛을 내요. 옛날 카메라 플래시와 불꽃놀이에 써요. 직접 보면 눈을 다쳐요.', { minT: 480, fx: 'fire', flame: '#ffffff' }),
  R('4Fe + 3O2 → 2Fe2O3', '철이 녹슬다', '철과 산소 기체를 함께 둬요.', '실제로는 물기가 있어야 하고 아주 천천히 일어나요. 게임에서는 시간을 빨리 감았어요.'),
  R('HCl + NaOH → NaCl + H2O', '중화 반응', '강한 산과 강한 염기를 섞으면 소금물이 돼요.', '산의 H⁺와 염기의 OH⁻가 만나 물이 되고 열이 나요.', { fx: 'warm' }),
  R('CH3COOH + NaHCO3 → CO2 + H2O + CH3COONa', '베이킹 소다 화산', '식초와 베이킹 소다로 화산을 만들어요!', '이산화 탄소가 한꺼번에 나와 부글부글 넘쳐요. 집에서도 해 볼 수 있어요.', { fx: 'fizz' }),
  R('CaCO3 + 2HCl → CaCl2 + CO2 + H2O', '녹는 조개껍데기', '탄산 칼슘에 염화 수소를 넣어요.', '산성비가 대리석 조각을 녹이는 것과 같은 종류의 반응이에요.', { fx: 'fizz' }),
  R('CaO + H2O → Ca(OH)2', '불 없는 발열', '생석회에 물을 부어요.', '불이 없어도 물이 끓을 만큼 뜨거워져요. 발열 도시락의 원리예요.', { fx: 'warm' }),
  R('Ca(OH)2 + CO2 → CaCO3 + H2O', '흐려지는 석회수', '수산화 칼슘에 이산화 탄소를 넣어요.', '물에 녹지 않는 탄산 칼슘이 생겨서 뿌옇게 흐려져요.'),
  R('NH3 + HCl → NH4Cl', '하얀 연기', '냄새 나는 두 기체, 암모니아와 염화 수소를 섞어요.', '기체 둘이 만나 아주 작은 고체 알갱이가 되어 연기처럼 보여요.', { fx: 'smoke' }),
  R('N2 + 3H2 → 2NH3', '하버의 비료', '질소와 수소를 섞고 400°C 넘게 가열해요.', '실제 공장에서는 철 촉매와 높은 압력도 필요해요.', { minT: 400, fx: 'warm' }),
  R('SO3 + H2O → H2SO4', '산성비의 탄생', '삼산화 황에 물을 더해요.', '많은 열이 나요. 대기에서 일어나면 산성비가 돼요.', { fx: 'warm' }),
].map((r) => [r.key, r]));

// 다음 목표로 보여 주는 순서: 만들기 쉬운 것부터, 반응은 재료가 나온 뒤에.
export const QUESTS = ['H2', 'O2', 'H2O', 'H2+O2', 'CO2', 'NaCl', 'H2O+Na', 'N2', 'CH4', 'CH4+O2', 'NH3', 'Cl2', 'HCl', 'Cl2+Na', 'NaOH', 'HCl+NaOH', 'CO', 'H2O2', 'O3', 'H2O+K', 'KOH', 'Cl2+H2', 'MgO', 'Mg+O2', 'Fe2O3', 'Fe+O2', 'CaO', 'CaO+H2O', 'Ca(OH)2', 'CO2+Ca(OH)2', 'CaCO3', 'CaCO3+HCl', 'CaCl2', 'NaHCO3', 'CH3COOH', 'CH3COOH+NaHCO3', 'CH3COONa', 'NCl3', 'C2H5OH', 'C2H5OH+O2', 'C3H8', 'C3H8+O2', 'H2+N2', 'HCl+NH3', 'NH4Cl', 'FeS', 'H2S', 'SO2', 'SO3', 'H2O+SO3', 'H2SO4', 'NO', 'NO2', 'N2O', 'HNO3', 'KCl', 'HF', 'C2H4', 'C2H2', 'CO(NH2)2', 'CCl4', 'CS2', 'C6H6', 'C6H12O6', 'C3H5N3O9'].map((k) => k.split('+').sort().join('+'));

export function parse(s) {
  const atoms = [], bonds = [], stack = [], rings = {};
  let prev = null, order = 1;
  const link = (a, b, o) => bonds.push({ a, b, o });
  for (const [tok, br, inBr, el] of s.matchAll(/(\[([A-Z][a-z]?)\])|(Cl|Na|Mg|Ca|Fe|He|[HCNOFSK])|[=#~()\d]/g)) {
    if (tok === '(') stack.push(prev);
    else if (tok === ')') prev = stack.pop();
    else if (tok === '=') order = 2;
    else if (tok === '#') order = 3;
    else if (tok === '~') order = 0;
    else if (/^\d$/.test(tok)) {
      if (rings[tok] === undefined) rings[tok] = prev;
      else { link(rings[tok], prev, order); order = 1; delete rings[tok]; }
    } else {
      const i = atoms.push({ el: inBr ?? el, open: !br }) - 1;
      if (prev !== null) link(prev, i, order);
      prev = i; order = 1;
    }
  }
  const used = (i) => bonds.reduce((n, b) => n + (b.a === i || b.b === i ? b.o : 0), 0);
  atoms.slice().forEach((atom, i) => {
    const want = atom.open ? { C: 4, N: 3, O: 2 }[atom.el] ?? 0 : 0;
    for (let k = want - used(i); k > 0; k--) link(i, atoms.push({ el: 'H' }) - 1, 1);
  });
  return { atoms, bonds, used };
}

const tally = (els) => els.reduce((c, e) => ((c[e] = (c[e] ?? 0) + 1), c), {});
const keyOf = (counts) => Object.keys(counts).sort().map((e) => e + counts[e]).join('');
for (const m of Object.values(MOLECULES)) m.counts = tally(parse(m.s).atoms.map((a) => a.el));
export const USABLE = new Set(Object.values(MOLECULES).flatMap((m) => Object.keys(m.counts)));
const BY_COUNTS = new Map(Object.values(MOLECULES).map((m) => [keyOf(m.counts), m]));

// 모형의 결합선으로 센 전자: 막대 하나가 전자 2개(한 쌍)
export function sharing(m) {
  const { bonds } = parse(m.s), pairs = bonds.reduce((n, b) => n + b.o, 0);
  return [bonds.some((b) => !b.o) && '이온 결합: 전자를 주고받아 +와 −가 되어 끌어당겨요.', pairs && `공유 결합: 전자 ${pairs}쌍(${pairs * 2}개)을 함께 나눠 가져요.`].filter(Boolean).join(' ');
}

export function stateAt(m, t) {
  if (m.sub !== undefined) return t < m.sub ? 'solid' : 'gas';
  if (m.dec !== undefined && t >= m.dec) return 'dec';
  if (t < (m.mp ?? Infinity)) return 'solid';
  return t < (m.bp ?? Infinity) ? 'liquid' : 'gas';
}

function nearHint(counts) {
  const els = Object.keys(counts), idle = els.filter((e) => !USABLE.has(e));
  if (idle.length) return `${idle.map((e) => `${ELEMENTS[e].name}(${e})`).join(', ')}: 이 원소가 들어간 물질은 아직 이 실험실에 없어요.`;
  const label = (e, n) => `${ELEMENTS[e].name} ${Math.abs(n)}개`;
  let best = null;
  for (const m of Object.values(MOLECULES)) {
    if (Object.keys(m.counts).length !== els.length || !els.every((e) => m.counts[e])) continue;
    const diff = els.map((e) => [e, m.counts[e] - counts[e]]).filter(([, d]) => d);
    const size = diff.reduce((n, [, d]) => n + Math.abs(d), 0);
    if (!best || size < best.size) best = { diff, size };
  }
  if (!best) return '이 원소들만으로는 만들 수 있는 물질이 없어요. 원소를 바꿔 보세요.';
  const more = best.diff.filter(([, d]) => d > 0).map(([e, d]) => label(e, d));
  const less = best.diff.filter(([, d]) => d < 0).map(([e, d]) => label(e, d));
  return `아깝다! ${[more.length && `더 필요한 원자: ${more.join(', ')}.`, less.length && `빼야 할 원자: ${less.join(', ')}.`].filter(Boolean).join(' ')}`;
}

export const canMix = (a, b) => Object.values(REACTIONS).some((r) => a !== b && r.from.some((x) => x.id === a) && r.from.some((x) => x.id === b));

// items: 플라스크에 든 원소 기호와 물질 id 목록
export function combine(items, temp) {
  const kinds = [...new Set(items)];
  const reaction = REACTIONS[kinds.slice().sort().join('+')];
  if (reaction) {
    if (temp < (reaction.minT ?? -Infinity)) return { type: 'cold', reaction };
    return { type: 'reaction', reaction, products: reaction.to.map((x) => MOLECULES[x.id]) };
  }
  if (kinds.some((k) => MOLECULES[k])) return { type: 'none', text: kinds.length > 1 ? '섞였지만 반응하지 않아요. 다른 짝을 찾아보세요.' : '한 가지 물질뿐이에요. 온도를 바꾸거나 다른 물질을 섞어 보세요.' };
  const noble = kinds.find((k) => ELEMENTS[k].kind === 'noble');
  if (noble) return { type: 'none', text: `${ELEMENTS[noble].name}: 비활성 기체예요. 바깥 전자가 꽉 차 있어서 다른 원자와 거의 결합하지 않아요.` };
  if (!items.length || (items.length < 2 && USABLE.has(items[0]))) return { type: 'none', text: '원자가 하나뿐이에요. 결합하려면 원자가 더 필요해요.' };
  const counts = tally(items);
  for (let d = 1; d <= Math.min(...Object.values(counts)); d++) { // 정확히 맞는 분자가 먼저
    if (Object.values(counts).some((n) => n % d)) continue;
    const m = BY_COUNTS.get(keyOf(Object.fromEntries(Object.entries(counts).map(([e, n]) => [e, n / d]))));
    if (m) return { type: 'molecule', products: [m], amount: d };
  }
  return { type: 'none', text: nearHint(counts) };
}

// 공·막대 모형 좌표. 결합 길이는 고정하고, 같은 원자에 붙은 이웃과 비공유 전자쌍이 서로 밀어내게 해서
// 물은 굽고 이산화 탄소는 곧은 모양이 나온다. shortcut: 결합각은 근삿값, 정확한 각도가 필요하면 실측 좌표로 교체.
export function layout(m) {
  const { atoms, bonds, used } = parse(m.s);
  if (m.lattice) {
    const [a, b] = atoms, out = [];
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) out.push({ el: ((x + y + z) & 1 ? a : b).el, p: [x * 1.05, y * 1.05, z * 1.05] });
    return { atoms: out, bonds: [] };
  }
  const links = bonds.map((b) => ({ ...b, len: b.o === 0 ? 1.3 : atoms[b.a].el === 'H' || atoms[b.b].el === 'H' ? 0.88 : 1.2 - b.o * 0.04 }));
  const total = atoms.map((a) => a.el);
  atoms.forEach((a, i) => {
    const near = links.filter((l) => l.a === i || l.b === i).length;
    const lone = near > 1 && !ELEMENTS[a.el].metal ? Math.floor((ELEMENTS[a.el].val - used(i)) / 2) : 0;
    for (let k = 0; k < lone; k++) links.push({ a: i, b: total.push('') - 1, len: 0.8 });
  });
  const adj = total.map((_, i) => links.filter((l) => l.a === i || l.b === i).map((l) => (l.a === i ? l.b : l.a)));
  const flat = adj.every((n) => n.length <= 3);
  let best = null;
  for (let seed = 1; seed <= 12; seed++) {
    let r = seed * 7919;
    const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
    const p = total.map(() => [rnd() * 2, rnd() * 2, rnd() * 2]);
    const push = (i, j, f) => {
      const d = p[i].map((v, k) => v - p[j][k]), len = Math.hypot(...d) || 1e-3, s = f(len) / len;
      for (let k = 0; k < 3; k++) { p[i][k] += d[k] * s; p[j][k] -= d[k] * s; }
    };
    for (let step = 0; step < 500; step++) {
      const heat = 1 - step / 500;
      if (flat) for (const q of p) q[2] *= step < 400 ? 0.985 : 0; // 3차원에서 엉킴을 푼 뒤 평면으로 누른다
      for (const n of adj) for (let x = 0; x < n.length; x++) for (let y = 0; y < x; y++) push(n[x], n[y], (d) => Math.min(0.12, (0.05 * heat + 0.01) / (d * d)));
      for (let i = 0; i < atoms.length; i++) for (let j = 0; j < i; j++) push(i, j, (d) => (d < 1.7 && !adj[i].some((n) => n === j || adj[n].includes(j)) ? 0.02 * (1.7 - d) : 0));
      for (let k = 0; k < 4; k++) for (const l of links) push(l.a, l.b, (d) => (l.len - d) / 2);
    }
    let gap = 9;
    for (let i = 0; i < atoms.length; i++) for (let j = 0; j < i; j++) if (!adj[i].includes(j)) gap = Math.min(gap, Math.hypot(...p[i].map((v, k) => v - p[j][k])));
    if (!best || gap > best.gap + 0.02) best = { gap, p };
    if (gap > 1.25) break;
  }
  const real = best.p.slice(0, atoms.length);
  const mid = [0, 1, 2].map((k) => real.reduce((n, q) => n + q[k], 0) / real.length);
  return { atoms: atoms.map((a, i) => ({ el: a.el, p: real[i].map((v, k) => v - mid[k]) })), bonds };
}
