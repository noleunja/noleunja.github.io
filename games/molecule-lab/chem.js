// 물질 데이터와 반응 규칙. 화면 코드 없이 node로 테스트한다.
// 원자 번호 순서
const SYMBOLS = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const NAMES = '수소 헬륨 리튬 베릴륨 붕소 탄소 질소 산소 플루오린 네온 나트륨 마그네슘 알루미늄 규소 인 황 염소 아르곤 칼륨 칼슘 스칸듐 타이타늄 바나듐 크로뮴 망가니즈 철 코발트 니켈 구리 아연 갈륨 저마늄 비소 셀레늄 브로민 크립톤 루비듐 스트론튬 이트륨 지르코늄 나이오븀 몰리브데넘 테크네튬 루테늄 로듐 팔라듐 은 카드뮴 인듐 주석 안티모니 텔루륨 아이오딘 제논 세슘 바륨 란타넘 세륨 프라세오디뮴 네오디뮴 프로메튬 사마륨 유로퓸 가돌리늄 터븀 디스프로슘 홀뮴 어븀 툴륨 이터븀 루테튬 하프늄 탄탈럼 텅스텐 레늄 오스뮴 이리듐 백금 금 수은 탈륨 납 비스무트 폴로늄 아스타틴 라돈 프랑슘 라듐 악티늄 토륨 프로트악티늄 우라늄 넵투늄 플루토늄 아메리슘 퀴륨 버클륨 캘리포늄 아인슈타이늄 페르뮴 멘델레븀 노벨륨 로렌슘 러더포듐 더브늄 시보귬 보륨 하슘 마이트너륨 다름슈타튬 뢴트게늄 코페르니슘 니호늄 플레로븀 모스코븀 리버모륨 테네신 오가네손'.split(' ');
export const MAX_ITEMS = 100; // 플라스크에 넣을 수 있는 원자와 물질 수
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
Object.assign(DETAIL, {
  Li: { color: '#c77df0' }, B: { color: '#e8a58f', r: 0.42 }, Al: { color: '#b8c2c9' }, Si: { color: '#c9a67a' }, P: { color: '#f08a24', r: 0.47 },
  Cu: { color: '#c9773f' }, Br: { color: '#a5371f' }, Ag: { color: '#d5dbe0' }, I: { color: '#6b3fa0', r: 0.54 }, Xe: { color: '#4fa3b8' },
  Ni: { color: '#8aa882' }, Cs: { color: '#5b2fa3', r: 0.58 }, Au: { color: '#e8b923' }, Pb: { color: '#5d6470' }, U: { color: '#4f9a4a' },
});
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
// via 원자로는 못 만들고 이 반응으로만 만드는 물질. poly 고분자
// alloy 합금: 분자가 아니라 금속을 녹여 섞은 것이라 구조 없이 원자 비율만 쓴다
// ignite 발화점: 공기 중에서 불꽃 없이도 스스로 불이 붙는 온도. flame 불꽃색(없으면 주황)
const M = (id, name, s, temps, color, q, fact, extra) => [id, { id, name, s, ...temps, color, q, fact, ...extra }];
export const MOLECULES = Object.fromEntries([
  M('H2', '수소 기체', '[H][H]', { mp: -259, bp: -253, ignite: 500 }, '#eaf6ff', '세상에서 가장 가벼운 기체예요. 같은 원자 둘이 손을 잡아요.', '우주에서 가장 흔한 원소예요. 태우면 물만 남아서 로켓 연료와 수소차에 써요.'),
  M('O2', '산소 기체', 'O=O', { mp: -219, bp: -183 }, '#bfe0ff', '숨 쉴 때 꼭 필요한 기체예요.', '공기의 약 21%예요. 영하 183°C 아래에서는 연한 파란색 액체가 돼요.'),
  M('H2O', '물', 'O', { mp: 0, bp: 100 }, '#4aa8ee', '마시고, 씻고, 얼려 먹는 바로 그것!', '굽은 모양 덕분에 서로 잘 달라붙어서, 비슷한 크기의 분자보다 훨씬 높은 온도에서 끓어요.'),
  M('N2', '질소 기체', 'N#N', { mp: -210, bp: -196 }, '#d5dcff', '공기에서 가장 많은 기체예요. 삼중 결합으로 단단히 묶여 있어요.', '공기의 약 78%예요. 과자 봉지를 채우고, 액체 질소는 물건을 순식간에 얼려요.'),
  M('CO2', '이산화 탄소', 'O=C=O', { sub: -78.5 }, '#e3ebee', '숨을 내쉴 때 나오고, 얼리면 드라이아이스가 돼요.', '1기압에서는 액체를 거치지 않고 고체에서 바로 기체가 돼요. 이걸 승화라고 해요.'),
  M('CH4', '메테인', 'C', { mp: -182, bp: -161.5, ignite: 537, flame: '#5a8cff' }, '#d7ecff', '가스레인지에서 타는 천연가스의 주인공이에요. 탄소 하나를 수소가 둘러싸요.', '정사면체 모양이에요. 이산화 탄소보다 강한 온실가스이기도 해요.'),
  M('NaCl', '염화 나트륨 (소금)', 'Na~Cl', { mp: 801, bp: 1465 }, '#ffffff', '물에 닿으면 터지는 금속과 독한 기체가 만나 맛있는 가루가 돼요.', '나트륨이 염소에게 전자를 주고 서로 끌어당겨요. 녹이려면 801°C가 필요해요.', { lattice: true }),
  M('CO', '일산화 탄소', '[C]#[O]', { mp: -205, bp: -191.5, ignite: 609, flame: '#5a8cff' }, '#dfe5e8', '이산화 탄소에서 산소가 하나 모자라요. 아주 위험해요.', '색도 냄새도 없는데 피가 산소를 나르지 못하게 막아요. 그래서 경보기가 필요해요.', { toxic: true }),
  M('NH3', '암모니아', 'N', { mp: -78, bp: -33, ignite: 651 }, '#dbe6ff', '코를 찌르는 냄새의 기체예요. 질소 하나와 수소 셋이에요.', '비료를 만드는 데 꼭 필요해서 전 세계 인구를 먹여 살리는 분자로 불려요.', { toxic: true }),
  M('Cl2', '염소 기체', 'Cl[Cl]', { mp: -101.5, bp: -34 }, '#c5e34a', '황록색의 독한 기체예요. 수영장 냄새를 떠올려 봐요.', '아주 적은 양으로 수돗물을 소독해요. 많이 마시면 폐를 다쳐요.', { toxic: true }),
  M('HCl', '염화 수소', '[H]Cl', { mp: -114, bp: -85 }, '#e6efe4', '물에 녹으면 염산이 돼요. 위 속에도 있어요.', '위액에 든 염산이 음식을 소화하고 세균을 없애요.', { toxic: true }),
  M('NaOH', '수산화 나트륨', 'Na~[O][H]', { mp: 318, bp: 1388 }, '#f7f7f2', '비누를 만들 때 쓰는 강한 염기예요. 세 가지 원소가 하나씩!', '단백질을 녹여서 피부에 닿으면 위험해요. 하수구 청소제에도 들어 있어요.'),
  M('H2O2', '과산화 수소', 'OO', { mp: -0.4, dec: 150 }, '#a9d8f5', '물에 산소를 하나 더! 상처를 소독할 때 거품이 나요.', '천천히 물과 산소로 나뉘어요. 약국의 소독약은 약 3%로 묽힌 거예요.'),
  M('O3', '오존', 'O=[O][O]', { mp: -192, bp: -112 }, '#8fb8f7', '산소 원자 셋! 하늘 높은 곳에서 자외선을 막아요.', '하늘 위에서는 우리를 지켜 주지만, 땅 가까이에서는 숨쉬기에 해로워요.', { toxic: true }),
  M('MgO', '산화 마그네슘', 'Mg~[O]', { mp: 2852 }, '#ffffff', '눈부신 흰빛을 내며 타고 남는 하얀 가루예요.', '2852°C에서야 녹아서 용광로 벽돌로 써요. 이 실험실의 불로는 녹지 않아요.', { lattice: true }),
  M('CaO', '산화 칼슘 (생석회)', 'Ca~[O]', { mp: 2613 }, '#f1efe8', '물을 부으면 뜨거워지는 흰 덩어리예요. 칼슘과 산소!', '물과 만나면 열이 나서 불 없이 데우는 발열팩에 쓰여요.', { lattice: true }),
  M('Ca(OH)2', '수산화 칼슘', '[H][O]~Ca~[O][H]', { dec: 580 }, '#f4f4ef', '물에 녹이면 석회수가 돼요. OH가 두 개 붙어요.', '석회수에 숨을 불어 넣으면 뿌옇게 흐려져서 이산화 탄소를 찾아낼 수 있어요.'),
  M('CaCO3', '탄산 칼슘', 'Ca~[O]C(=O)[O]', { dec: 840 }, '#f6f3ea', '조개껍데기, 달걀 껍데기, 대리석의 정체예요.', '높은 온도에서는 녹기 전에 산화 칼슘과 이산화 탄소로 분해돼요.'),
  M('CaCl2', '염화 칼슘', 'Cl~Ca~Cl', { mp: 772, bp: 1935 }, '#f5f8fa', '겨울 도로에 뿌리는 제설제예요.', '물에 녹으며 열을 내고, 물의 어는점을 낮춰서 눈을 녹여요.'),
  M('Fe2O3', '산화 철 (녹)', '[O]~Fe~[O]~Fe~[O]', { mp: 1565 }, '#b4502a', '오래된 못이 붉게 변했어요. 철 둘과 산소 셋이에요.', '화성이 붉은 것도 땅에 산화 철이 많아서예요.'),
  M('FeS', '황화 철', 'Fe~[S]', { mp: 1194 }, '#6b6250', '철 가루와 노란 가루를 하나씩 섞어 가열해요.', '철과 황을 섞기만 하면 자석으로 나눌 수 있지만, 화합물이 되면 나눌 수 없어요.'),
  M('H2S', '황화 수소', '[H]S[H]', { mp: -85.5, bp: -60, ignite: 260, flame: '#5a8cff' }, '#efe9b8', '달걀 썩는 냄새! 물의 산소 자리에 황이 있어요.', '화산과 온천에서 나와요. 농도가 높으면 냄새를 못 느끼게 해서 더 위험해요.', { toxic: true }),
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
  M('C2H4', '에틸렌', 'C=C', { mp: -169, bp: -104, ignite: 450 }, '#dff0e4', '과일을 익게 하는 기체예요. 탄소 둘이 이중 결합을 해요.', '수없이 이어 붙이면 비닐봉지의 폴리에틸렌이 돼요.'),
  M('C2H2', '아세틸렌', 'C#C', { sub: -84, ignite: 305 }, '#eef0dc', '금속을 자르는 뜨거운 불꽃의 연료예요. 탄소와 수소가 둘씩!', '산소와 함께 태우면 3000°C가 넘어서 철도 자를 수 있어요.'),
  M('C3H8', '프로페인', 'CCC', { mp: -188, bp: -42, ignite: 470 }, '#dcebf5', '캠핑용 가스통에 들어 있어요. 탄소가 셋이에요.', '압력을 주면 쉽게 액체가 돼서 통에 많이 담을 수 있어요.'),
  M('C2H5OH', '에탄올', 'CCO', { mp: -114, bp: 78, ignite: 365, flame: '#5a8cff' }, '#cfe6f2', '손 소독제의 주성분이에요. 탄소 2, 수소 6, 산소 1.', '물보다 먼저 끓어요. 원자 수가 같아도 연결이 다르면 다이메틸 에테르라는 다른 물질이 돼요.'),
  M('CH3COOH', '아세트산 (식초)', 'CC(=O)O', { mp: 16.6, bp: 118, ignite: 427 }, '#e6efdb', '식초의 신맛! 탄소 2, 수소 4, 산소 2.', '식초에는 5% 정도 들어 있어요. 순수하면 서늘한 방에서도 얼음처럼 얼어요.'),
  M('CH3COONa', '아세트산 나트륨', 'Na~[O]C(=O)C', { mp: 324, dec: 465 }, '#fbfbfb', '똑딱이 손난로 속 물질이에요. 식초의 수소 하나가 나트륨으로 바뀌었어요.', '손난로 속 액체가 굳으면서 열을 내요. 끓는 물에 데우면 다시 쓸 수 있어요.'),
  M('CO(NH2)2', '요소', 'NC(=O)N', { mp: 133, dec: 160 }, '#fdfdfa', '소변과 비료에 있어요. 탄소 1, 산소 1, 질소 2, 수소 4.', '1828년 뵐러가 실험실에서 만들어서, 생명체의 물질도 사람이 만들 수 있음을 보여 줬어요.'),
  M('CCl4', '사염화 탄소', 'ClC(Cl)(Cl)Cl', { mp: -23, bp: 77 }, '#e2eae6', '메테인의 수소를 모두 염소로 바꿔요.', '옛날에는 소화기에 썼지만, 간을 다치게 하고 오존층을 해쳐서 이제 쓰지 않아요.', { toxic: true }),
  M('CS2', '이황화 탄소', 'S=C=S', { mp: -112, bp: 46, ignite: 90, flame: '#5a8cff' }, '#ece6b4', '이산화 탄소의 산소를 황으로 바꿔요.', '불이 아주 쉽게 붙는 액체예요. 레이온 섬유를 만들 때 써요.', { toxic: true }),
  M('C6H6', '벤젠', 'C1=CC=CC=C1', { mp: 5.5, bp: 80, ignite: 498 }, '#e8e6d0', '탄소 여섯이 육각형 고리를 만들어요. 수소도 여섯!', '실제로는 여섯 결합의 길이가 모두 같아요. 암을 일으킬 수 있는 물질이에요.', { toxic: true }),
  M('C6H12O6', '포도당', 'OCC1OC(O)C(O)C(O)C1O', { mp: 146, dec: 200 }, '#fff8e8', '우리 몸의 에너지! 탄소 6, 수소 12, 산소 6.', '식물이 햇빛으로 만들어요. 세게 가열하면 갈색으로 변하며 캐러멜처럼 분해돼요.'),
  M('C12H20O10', '캐러멜', 'OCC1OC2(COC3(CO2)OC(CO)C(O)C3O)C(O)C1O', { mp: 160, dec: 200 }, '#b5651d', '달콤하고 쌉싸름한 갈색! 포도당을 천천히 가열해 보세요.', '캐러멜은 한 가지 분자가 아니라 수많은 물질이 섞인 거예요. 모형은 그중 하나(다이프럭토스 이무수물)예요. 실제로는 서서히 말랑해져요.', { via: '+C6H12O6' }),
  M('C6H8O6', '아스코르브산 (비타민 C)', 'OCC(O)C1OC(=O)C(O)=C1O', { dec: 190 }, '#fdfdf2', '귤과 딸기에 많은 새콤한 비타민이에요. 탄소 6, 수소 8, 산소 6.', '모자라면 잇몸에서 피가 나는 괴혈병에 걸려요. 사람은 몸에서 만들지 못해서 꼭 먹어야 해요.'),
  M('C6H5NO2', '나이아신 (비타민 B3)', 'OC(=O)C1=CC=CN=C1', { mp: 237, dec: 260 }, '#fbfbf6', '고기와 땅콩에 든 비타민이에요. 탄소 6, 수소 5, 질소 1, 산소 2.', '음식에서 에너지를 꺼내는 일을 도와요. 모자라면 피부가 거칠어지는 펠라그라에 걸려요.'),
  M('C8H11NO3', '피리독신 (비타민 B6)', 'CC1=NC=C(CO)C(CO)=C1O', { mp: 160, dec: 210 }, '#fbfaf2', '바나나와 닭고기에 든 비타민이에요. 탄소 8, 수소 11, 질소 1, 산소 3.', '몸이 단백질을 쓰고 신경 신호 물질을 만드는 일을 도와요.'),
  M('C20H30O', '레티놀 (비타민 A)', 'CC1=C(C(CCC1)(C)C)C=CC(C)=CC=CC(C)=CCO', { mp: 63, dec: 200 }, '#f3d35a', '당근을 먹으면 몸에서 만들어지는 비타민이에요. 탄소 20, 수소 30, 산소 1.', '어두운 곳에서 보는 일을 도와요. 모자라면 밤에 잘 안 보이는 야맹증에 걸리고, 너무 많이 먹어도 해로워요.'),
  M('C27H44O', '콜레칼시페롤 (비타민 D3)', 'CC(C)CCCC(C)C1CCC2C1(CCCC2=CC=C3CC(O)CCC3=C)C', { mp: 85, dec: 200 }, '#fbfaf0', '햇볕을 쬐면 피부에서 만들어지는 비타민이에요. 탄소 27, 수소 44, 산소 1.', '칼슘을 흡수하게 도와 뼈를 튼튼하게 해요. 모자라면 뼈가 휘는 구루병에 걸려요.'),
  M('C29H50O2', '토코페롤 (비타민 E)', 'CC(C)CCCC(C)CCCC(C)CCCC1(C)CCC2=C(C)C(O)=C(C)C(C)=C2O1', { mp: 3, dec: 220 }, '#e6c860', '아몬드와 식물 기름에 든 비타민이에요. 탄소 29, 수소 50, 산소 2.', '세포의 기름 성분이 산소와 만나 상하는 것을 막아 줘요. 그래서 식용유와 화장품에도 넣어요.'),
  M('SiO2', '이산화 규소 (모래)', 'O=[Si]=O', { mp: 1713, bp: 2950 }, '#e9d9b4', '바닷가 모래와 유리의 주성분이에요. 규소 하나에 산소 둘!', '실제로는 규소와 산소가 그물처럼 끝없이 이어져 있어요. 모형은 화학식만큼만 보여 줘요.'),
  M('Al2O3', '산화 알루미늄', '[O]~[Al]~[O]~[Al]~[O]', { mp: 2072 }, '#f4f4f6', '루비와 사파이어의 바탕이에요. 알루미늄 둘, 산소 셋.', '알루미늄 겉에 얇게 생겨서 속까지 녹슬지 않게 막아 줘요. 불순물이 조금 섞이면 루비가 돼요.'),
  M('NaF', '플루오린화 나트륨', 'Na~F', { mp: 993, bp: 1704 }, '#fbfcff', '치약에 들어 있어요. 나트륨과 플루오린이 하나씩!', '이의 겉면을 산에 더 잘 견디게 해서 충치를 막아요. 많이 먹으면 해로워요.', { lattice: true, toxic: true }),
  M('SnF2', '플루오린화 주석', 'F~[Sn]~F', { mp: 215, bp: 850 }, '#f7f7f4', '이것도 치약 성분이에요. 주석 하나에 플루오린 둘.', '플루오린이 이를 튼튼하게 하고, 주석이 입속 세균을 줄여 줘요.'),
  M('Li2CO3', '탄산 리튬', '[Li]~[O]C(=O)[O]~[Li]', { mp: 723, dec: 1310 }, '#fafafa', '휴대폰 배터리의 원료예요. 리튬 2, 탄소 1, 산소 3.', '리튬 이온 배터리를 만드는 데 쓰고, 마음의 병을 다스리는 약으로도 써요.'),
  M('LiCl', '염화 리튬', '[Li]~Cl', { mp: 605, bp: 1382 }, '#fbfbfb', '소금의 나트륨을 리튬으로 바꿔요. 리튬과 염소 하나씩!', '물기를 아주 잘 빨아들여서 공기를 말리는 데 써요. 녹인 뒤 전기를 흘려 리튬 금속을 얻어요.', { lattice: true }),
  M('LiFePO4', '리튬인산철 (LFP)', '[Li]~[O]P(=O)([O])[O]~[Fe]', { mp: 960 }, '#5d625f', '전기차 배터리의 양극 재료예요. 리튬 1, 철 1, 인 1, 산소 4.', '충전하면 리튬 이온이 빠져나가고, 쓰면 다시 돌아와요. 열에 잘 견뎌서 불이 날 위험이 비교적 적어요.'),
  M('LiOH', '수산화 리튬', '[Li]~[O][H]', { mp: 462, dec: 924 }, '#f6f6f8', '우주선에서 이산화 탄소를 없애 줘요. 리튬, 산소, 수소 하나씩.', '우주 비행사가 내쉰 이산화 탄소를 빨아들여요. 가벼워서 우주선에 알맞아요.'),
  M('CsOH', '수산화 세슘', '[Cs]~[O][H]', { mp: 272, bp: 990 }, '#f8f3dc', '나트륨보다 훨씬 사나운 세슘이 들어간 염기예요.', '아주 강한 염기라서 유리도 천천히 녹여요.'),
  M('H3BO3', '붕산', '[B]([O][H])([O][H])[O][H]', { dec: 171 }, '#fbfbfb', '바퀴벌레 약에 들어가요. 붕소 1, 수소 3, 산소 3.', '아주 약한 산이에요. 잘 깨지지 않는 내열 유리를 만드는 원료이기도 해요.'),
  M('H3PO4', '인산', 'O=P(O)(O)O', { mp: 42, dec: 213 }, '#f1efe2', '콜라의 톡 쏘는 신맛! 수소 3, 인 1, 산소 4.', '비료의 원료예요. 인은 우리 뼈와 DNA에도 꼭 필요해요.'),
  M('TiO2', '이산화 타이타늄', '[O]~[Ti]~[O]', { mp: 1843 }, '#ffffff', '자외선 차단제와 흰 페인트에 들어 있어요.', '빛을 잘 튕겨 내서 아주 하얗게 보여요. 종이와 페인트를 하얗게 만들어요.'),
  M('ZnO', '산화 아연', '[Zn]~[O]', { mp: 1974 }, '#fdfdf6', '피부에 바르는 하얀 연고예요. 아연과 산소 하나씩!', '자외선을 막고 피부를 보호해요. 가열하면 노랗게 변했다가 식으면 다시 하얘져요.'),
  M('ZnCl2', '염화 아연', 'Cl~[Zn]~Cl', { mp: 290, bp: 732 }, '#f6f8f8', '건전지와 납땜에 써요. 아연 하나에 염소 둘.', '공기 속 물기를 빨아들여 스스로 녹을 만큼 물을 좋아해요.'),
  M('Cr2O3', '산화 크로뮴', '[O]~[Cr]~[O]~[Cr]~[O]', { mp: 2435 }, '#3f7d4a', '초록색 물감이에요. 크로뮴 둘, 산소 셋.', '스테인리스강 겉에 얇게 생겨서 녹을 막아 줘요.'),
  M('MnO2', '이산화 망가니즈', '[O]~[Mn]~[O]', { dec: 535 }, '#3a3532', '건전지 속 검은 가루예요. 망가니즈 하나에 산소 둘.', '과산화 수소를 빠르게 분해시키면서 자신은 변하지 않아요. 이런 물질을 촉매라고 해요.'),
  M('KMnO4', '과망가니즈산 칼륨', 'K~[O][Mn](=O)(=O)=O', { dec: 240 }, '#6a1f6e', '물에 녹으면 진한 보라색! 칼륨 1, 망가니즈 1, 산소 4.', '아주 조금만 넣어도 물이 보라색이 돼요. 물을 깨끗하게 하는 데도 써요.'),
  M('CoCl2', '염화 코발트', 'Cl~[Co]~Cl', { mp: 735, bp: 1049 }, '#3f6fd0', '물이 있는지 알려 주는 파란 종이예요. 코발트 하나에 염소 둘.', '마르면 파란색, 물을 만나면 분홍색이 돼요. 염화 코발트 종이로 물을 찾아내요.', { toxic: true }),
  M('CuO', '산화 구리', '[Cu]~[O]', { mp: 1326 }, '#33302f', '구리를 불에 달구면 겉이 검게 변해요.', '붉은 구리가 산소와 만나 검은 산화 구리가 돼요.'),
  M('CuSO4', '황산 구리', '[Cu]~[O]S(=O)(=O)[O]', { dec: 560 }, '#eef2f5', '물을 만나면 파란 결정이 돼요. 구리 1, 황 1, 산소 4.', '물기가 없으면 흰색이고 물을 머금으면 파란색이에요. 과학실의 파란 결정이 바로 이것이에요.', { toxic: true }),
  M('NiO', '산화 니켈', '[Ni]~[O]', { mp: 1955 }, '#6f9a5c', '유리와 도자기를 물들이는 초록 가루예요. 니켈과 산소 하나씩!', '배터리와 연료 전지의 재료로도 써요. 가루를 들이마시면 폐에 해로워요.', { lattice: true, toxic: true }),
  M('NiCl2', '염화 니켈', 'Cl~[Ni]~Cl', { mp: 1001 }, '#d9b83a', '마르면 노란색, 물을 머금으면 초록색! 니켈 하나에 염소 둘.', '다른 금속 겉에 니켈을 얇게 입히는 도금에 써요.', { toxic: true }),
  M('NiSO4', '황산 니켈', '[Ni]~[O]S(=O)(=O)[O]', { dec: 840 }, '#d8cf6a', '전기차 배터리의 니켈은 여기서 와요. 니켈 1, 황 1, 산소 4.', '물을 머금으면 청록색 결정이 돼요. 배터리 양극 재료와 도금에 써요.', { toxic: true }),
  M('Ni(OH)2', '수산화 니켈', '[H][O]~[Ni]~[O][H]', { dec: 230 }, '#8fc48a', '충전해서 다시 쓰는 건전지 속 연두색 가루예요. 니켈 하나에 OH가 둘.', '니켈 수소 전지의 양극 재료예요. 충전하면 수소 이온을 하나 내놓아요.', { toxic: true }),
  M('Fe7Cr2Ni', '스테인리스강', null, { mp: 1450 }, '#c3cad0', '숟가락과 냄비를 만드는 녹슬지 않는 강철이에요. 철 7, 크로뮴 2, 니켈 1을 녹여 섞어요.', '크로뮴이 겉에 얇은 산화막을 만들어 녹을 막고, 니켈이 잘 휘고 질기게 해 줘요. 실제로는 탄소 같은 원소도 조금 들어가요.', { alloy: true }),
  M('Ni4Cr', '니크롬', null, { mp: 1400 }, '#b3b6ad', '토스터와 헤어드라이어 속 빨갛게 달아오르는 선이에요. 니켈 4, 크로뮴 1을 녹여 섞어요.', '전기가 흐르기 조금 어려워서 뜨거워지고, 뜨거워도 잘 녹슬지 않아요.', { alloy: true }),
  M('Cu3Ni', '백동', null, { mp: 1240 }, '#cfcac0', '100원과 500원 동전의 금속이에요. 구리 3, 니켈 1을 녹여 섞어요.', '구리가 더 많은데도 은빛이에요. 바닷물에도 잘 견뎌서 배의 관에도 써요.', { alloy: true }),
  M('NiTi', '니티놀 (형상 기억 합금)', null, { mp: 1310 }, '#a9b0b8', '구부려도 데우면 원래 모양으로 돌아와요. 니켈 1, 타이타늄 1을 녹여 섞어요.', '모양을 기억하는 금속이에요. 안경테, 치아 교정 철사, 혈관을 넓히는 스텐트에 써요.', { alloy: true }),
  M('Br2', '브로민', 'Br[Br]', { mp: -7.2, bp: 58.8 }, '#9c2f16', '실온에서 액체인 단 두 원소 가운데 하나예요. 적갈색이에요.', '실온에서 액체인 원소는 브로민과 수은뿐이에요. 증기가 독해서 조심해야 해요.', { toxic: true }),
  M('I2', '아이오딘', 'I[I]', { mp: 113.7, bp: 184 }, '#54307a', '가열하면 보라색 기체가 나와요. 녹말을 만나면 청람색!', '고체에서도 보라색 기체가 조금씩 나와요. 감자에 아이오딘 용액을 떨어뜨리면 청람색이 돼요.', { toxic: true }),
  M('KI', '아이오딘화 칼륨', 'K~I', { mp: 681, bp: 1330 }, '#fdfdf5', '소금에 넣어 갑상샘을 지켜 줘요. 칼륨과 아이오딘 하나씩!', '아이오딘은 갑상샘 호르몬을 만드는 데 필요해요. 미역과 다시마에도 많아요.', { lattice: true }),
  M('AgBr', '브로민화 은', '[Ag]~Br', { mp: 432, bp: 1502 }, '#efe8b8', '옛날 사진 필름에 발랐어요. 은과 브로민 하나씩!', '빛을 받으면 은 알갱이가 생겨 검게 변해요. 그래서 필름에 그림이 남아요.', { lattice: true }),
  M('Ag2S', '황화 은', '[Ag]~[S]~[Ag]', { mp: 836 }, '#3b3a3d', '은 숟가락이 까맣게 변했어요. 은 둘에 황 하나.', '공기나 달걀 속의 황 성분이 은과 만나 생겨요. 녹이 아니라 황과 결합한 거예요.'),
  M('SrCl2', '염화 스트론튬', 'Cl~[Sr]~Cl', { mp: 874, bp: 1250 }, '#fafafa', '빨간 불꽃놀이의 비밀! 스트론튬 하나에 염소 둘.', '스트론튬은 불꽃 속에서 빨간색을 내요. 금속마다 불꽃색이 달라서 원소를 구별할 수 있어요.'),
  M('BaSO4', '황산 바륨', '[Ba]~[O]S(=O)(=O)[O]', { mp: 1580 }, '#ffffff', '위 엑스레이를 찍기 전에 마시는 하얀 약이에요. 바륨 1, 황 1, 산소 4.', '바륨은 독이 있지만 황산 바륨은 물에 거의 녹지 않아서 몸에 흡수되지 않아요.'),
  M('AuCl3', '염화 금', 'Cl[Au](Cl)Cl', { dec: 254 }, '#a8431f', '좀처럼 변하지 않는 금도 염소 셋과는 결합해요.', '가열하면 다시 금과 염소로 나뉘어요. 실제로는 두 분자가 짝을 지어 있어요.', { toxic: true }),
  M('HgO', '산화 수은', '[Hg]~[O]', { dec: 500 }, '#d2542a', '산소를 발견하게 해 준 주황색 가루예요. 수은과 산소 하나씩!', '1774년 프리스틀리가 이것을 햇빛으로 가열해서 산소를 얻었어요.', { toxic: true }),
  M('PbS', '황화 납', '[Pb]~[S]', { mp: 1114, bp: 1281 }, '#5a5f68', '반짝이는 네모난 광석, 방연석이에요. 납과 황 하나씩!', '납을 얻는 가장 중요한 광석이에요. 납은 몸에 쌓이면 뇌와 신경을 해쳐요.', { lattice: true, toxic: true }),
  M('UO2', '이산화 우라늄', '[O]~[U]~[O]', { mp: 2865 }, '#3c3a36', '원자력 발전소의 연료예요. 우라늄 하나에 산소 둘.', '작은 알약 모양으로 구워서 써요. 이 열은 화학 결합이 아니라 원자핵이 쪼개지면서 나와요.', { toxic: true }),
  M('XeF2', '플루오린화 제논', 'F[Xe]F', { sub: 114 }, '#f4f8fa', '비활성 기체도 결합할 수 있어요! 제논 하나에 플루오린 둘.', '1962년까지는 비활성 기체가 결합하지 않는다고 믿었어요. 힘센 플루오린이 그 생각을 깼어요.', { toxic: true }),
  M('Na2CO3', '탄산 나트륨', 'Na~[O]C(=O)[O]~Na', { mp: 851 }, '#fbfbf8', '유리와 세제의 원료예요. 나트륨 2, 탄소 1, 산소 3.', '베이킹 소다를 가열하면 이것이 남아요. 빨래할 때 쓰는 워싱 소다예요.'),
  M('CH3COCH3', '아세톤', 'CC(=O)C', { mp: -95, bp: 56, ignite: 465 }, '#e4eef0', '매니큐어를 지우는 액체예요. 탄소 3, 수소 6, 산소 1.', '금방 증발하면서 열을 빼앗아 손이 시원해져요. 불이 아주 잘 붙어요.'),
  M('CH3COOC2H3', '아세트산 바이닐', 'CC(=O)OC=C', { mp: -93, bp: 72.7, ignite: 402 }, '#e3edf2', '목공풀의 재료가 되는 액체예요. 탄소 4, 수소 6, 산소 2.', '탄소 이중 결합이 하나 있어요. 이 결합이 열리면서 옆 분자와 손을 잡으면 길게 이어져요.'),
  M('(C4H6O2)n', '폴리아세트산 바이닐 (PVAc, 목공풀)', '[C]([H])([H])C(OC(=O)C)CC(OC(=O)C)C[C]([H])OC(=O)C', { dec: 250 }, '#fbf8ec', '하얀 목공풀의 주성분이에요. 아세트산 바이닐을 길게 이어 보세요.', '아세트산 바이닐 수백~수천 개가 이어진 고분자예요. 모형은 세 토막만 보여 줘요. 30~45°C부터 말랑해지고, 목공풀은 물이 마르면서 굳어요.', { via: '+CH3COOC2H3', poly: true }),
  M('CH2C(CN)COOC2H5', '에틸 시아노아크릴레이트 (순간접착제)', 'C=C(C#N)C(=O)OCC', { mp: -22, dec: 180 }, '#eaf3f5', '몇 초 만에 붙는 순간접착제예요. 탄소 6, 수소 7, 질소 1, 산소 2.', '공기나 피부의 물기를 만나면 분자들이 순식간에 길게 이어져 굳어요. 손가락이 붙으면 억지로 떼지 말고 따뜻한 비눗물에 담가요.'),
  M('Li2O', '산화 리튬', '[Li]~[O]~[Li]', { mp: 1438 }, '#f8f8f8', '리튬 둘이 산소 하나를 사이에 두고 있어요.', '특수 유리와 도자기 유약에 넣어요.'),
  M('B2O3', '산화 붕소', 'O=[B]O[B]=O', { mp: 450, bp: 1860 }, '#f1f4f4', '내열 유리에 들어가요. 붕소 둘에 산소 셋.', '유리에 넣으면 뜨거워져도 잘 늘어나지 않아서, 갑자기 식혀도 깨지지 않아요.'),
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

// 합성 방법. by가 없는 반응은 섞기만 해도 일어난다. by의 heat는 버튼 없이 온도가 minT를 넘으면 일어난다
export const JOINS = { mix: '그냥 섞기', spark: '불꽃 튀기기', light: '빛 쪼이기', catalyst: '촉매 넣기' };
// 반응물과 생성물은 화학 반응식에서 읽는다. minT: 가열이나 촉매로 반응이 시작되는 대략의 온도(°C)
// 한 물질끼리 이어지는 반응은 물질 id와 겹치지 않게 +를 앞에 붙인다
const keyFor = (ids) => (ids.length === 1 ? `+${ids[0]}` : ids.slice().sort().join('+'));
const R = (eq, title, q, note, extra) => {
  const side = (text) => text.split(' + ').map((t) => { const [, k, id] = t.match(/^(\d+|n)?(.+)$/); return { k: +k || 1, id }; });
  const [from, to] = eq.split(' → ').map(side);
  return { eq, title, q, note, from, to, key: keyFor(from.map((x) => x.id)), ...extra };
};
export const REACTIONS = Object.fromEntries([
  R('2H2 + O2 → 2H2O', '수소 폭발', '수소 기체와 산소 기체를 섞고 온도를 500°C 넘게 올려 봐요.', '섞여만 있던 두 기체가 불꽃을 만나면 한꺼번에 물이 되면서 큰 에너지를 내요.', { by: ['heat', 'spark'], minT: 500, fx: 'boom' }),
  R('2Na + 2H2O → 2NaOH + H2', '나트륨과 물', '나트륨을 물에 넣으면…?', '물에서 나온 수소에 불이 붙어 폭발해요. 그래서 나트륨은 기름 속에 보관해요.', { fx: 'boom' }),
  R('2K + 2H2O → 2KOH + H2', '칼륨과 물', '나트륨보다 더 사나운 칼륨을 물에 넣어 봐요.', '칼륨은 전자를 더 쉽게 내놓아서 더 격렬해요. 불꽃은 보라색이에요.', { fx: 'boom', flame: '#b06bff' }),
  R('H2 + Cl2 → 2HCl', '수소와 염소', '수소 기체와 염소 기체를 섞어요. 빛만 받아도 위험해요!', '강한 빛이 염소 분자를 쪼개면 반응이 줄줄이 이어져 폭발해요.', { by: ['light', 'spark'], fx: 'boom' }),
  R('2Na + Cl2 → 2NaCl', '불꽃 속의 소금', '나트륨을 염소 기체에 넣어 소금을 만들어요.', '노란 불꽃을 내며 타고, 위험한 두 물질이 먹을 수 있는 소금이 돼요.', { fx: 'fire' }),
  R('CH4 + 2O2 → CO2 + 2H2O', '메테인 연소', '메테인과 산소를 섞고 540°C 넘게 가열해요.', '가스레인지의 불꽃이 바로 이 반응이에요. 밀폐된 곳에 모이면 폭발해요.', { by: ['heat', 'spark'], minT: 540, fx: 'boom' }),
  R('C3H8 + 5O2 → 3CO2 + 4H2O', '프로페인 연소', '캠핑 가스와 산소를 섞고 470°C 넘게 가열해요.', '산소가 충분하면 이산화 탄소와 물만 남아요. 부족하면 일산화 탄소가 생겨요.', { by: ['heat', 'spark'], minT: 470, fx: 'boom' }),
  R('C2H5OH + 3O2 → 2CO2 + 3H2O', '알코올 램프', '에탄올과 산소를 섞고 370°C 넘게 가열해요.', '알코올 램프의 불꽃이에요. 손 소독제를 불 가까이 두면 안 되는 이유예요.', { by: ['heat', 'spark'], minT: 370, fx: 'fire' }),
  R('2Mg + O2 → 2MgO', '마그네슘 불꽃', '마그네슘과 산소를 섞고 480°C 넘게 가열해요.', '눈부신 흰빛을 내요. 옛날 카메라 플래시와 불꽃놀이에 써요. 직접 보면 눈을 다쳐요.', { by: ['heat', 'spark'], minT: 480, fx: 'fire', flame: '#ffffff' }),
  R('4Fe + 3O2 → 2Fe2O3', '철이 녹슬다', '철과 산소 기체를 함께 둬요.', '실제로는 물기가 있어야 하고 아주 천천히 일어나요. 게임에서는 시간을 빨리 감았어요.'),
  R('HCl + NaOH → NaCl + H2O', '중화 반응', '강한 산과 강한 염기를 섞으면 소금물이 돼요.', '산의 H⁺와 염기의 OH⁻가 만나 물이 되고 열이 나요.', { fx: 'warm' }),
  R('CH3COOH + NaHCO3 → CO2 + H2O + CH3COONa', '베이킹 소다 화산', '식초와 베이킹 소다로 화산을 만들어요!', '이산화 탄소가 한꺼번에 나와 부글부글 넘쳐요. 집에서도 해 볼 수 있어요.', { fx: 'fizz' }),
  R('CaCO3 + 2HCl → CaCl2 + CO2 + H2O', '녹는 조개껍데기', '탄산 칼슘에 염화 수소를 넣어요.', '산성비가 대리석 조각을 녹이는 것과 같은 종류의 반응이에요.', { fx: 'fizz' }),
  R('CaO + H2O → Ca(OH)2', '불 없는 발열', '생석회에 물을 부어요.', '불이 없어도 물이 끓을 만큼 뜨거워져요. 발열 도시락의 원리예요.', { fx: 'warm' }),
  R('Ca(OH)2 + CO2 → CaCO3 + H2O', '흐려지는 석회수', '수산화 칼슘에 이산화 탄소를 넣어요.', '물에 녹지 않는 탄산 칼슘이 생겨서 뿌옇게 흐려져요.'),
  R('NH3 + HCl → NH4Cl', '하얀 연기', '냄새 나는 두 기체, 암모니아와 염화 수소를 섞어요.', '기체 둘이 만나 아주 작은 고체 알갱이가 되어 연기처럼 보여요.', { fx: 'smoke' }),
  R('N2 + 3H2 → 2NH3', '하버의 비료', '질소와 수소를 섞고 400°C 넘게 가열한 뒤 촉매를 넣어요.', '철 촉매가 단단한 질소의 삼중 결합을 끊기 쉽게 도와요. 공장에서는 높은 압력도 써요.', { by: ['catalyst'], minT: 400, fx: 'warm' }),
  R('N2 + O2 → 2NO', '번개가 하는 일', '공기 속 질소와 산소는 평소에 반응하지 않아요. 번개가 치면?', '번개의 큰 에너지가 질소의 삼중 결합을 끊어요. 이렇게 생긴 물질이 비에 녹아 땅의 비료가 돼요.', { by: ['spark'], fx: 'spark' }),
  R('2SO2 + O2 → 2SO3', '황산 공장', '이산화 황과 산소를 450°C 넘게 가열하고 촉매를 넣어요.', '산화 바나듐 촉매를 써요. 여기서 나온 삼산화 황으로 황산을 만들어요.', { by: ['catalyst'], minT: 450, fx: 'warm' }),
  R('2CO + 2NO → 2CO2 + N2', '자동차 매연 청소', '독한 일산화 탄소와 일산화 질소를 300°C 넘게 가열하고 촉매를 넣어요.', '자동차의 촉매 변환기가 하는 일이에요. 백금과 로듐 겉에서 해로운 기체가 덜 해로운 기체로 바뀌어요.', { by: ['catalyst'], minT: 300, fx: 'warm' }),
  R('C2H4 + H2O → C2H5OH', '에탄올 공장', '에틸렌과 물을 300°C 넘게 가열하고 촉매를 넣어요.', '인산 촉매와 높은 압력을 써요. 술처럼 발효하지 않고도 에탄올을 만드는 방법이에요.', { by: ['catalyst'], minT: 300, fx: 'warm' }),
  R('C2H2 + CH3COOH → CH3COOC2H3', '목공풀의 재료', '아세틸렌과 아세트산(식초)을 180°C 넘게 가열하고 촉매를 넣어요.', '아세트산 아연 촉매를 써요. 요즘은 아세틸렌 대신 에틸렌과 산소를 쓰는 공장이 더 많아요.', { by: ['catalyst'], minT: 180, fx: 'warm' }),
  R('nCH3COOC2H3 → (C4H6O2)n', '길게 이어 목공풀', '아세트산 바이닐만 담고 빛을 쪼이거나, 60°C 넘게 데워 촉매를 넣어요.', '이중 결합이 열리며 옆 분자와 줄줄이 이어져요. 이것을 중합이라고 해요. 실제로는 촉매 대신 중합을 시작시키는 개시제를 넣어요.', { by: ['light', 'catalyst'], minT: 60, fx: 'warm' }),
  R('2C6H12O6 → C12H20O10 + 2H2O', '캐러멜 만들기', '포도당만 담고 160°C까지 천천히 가열해요. 200°C를 넘기면 타 버려요!', '당 분자에서 물이 빠져나가며 서로 이어져 갈색이 되고 고소한 향이 나요. 이것을 캐러멜화라고 해요. 실제로는 수많은 반응이 함께 일어나요.', { by: ['heat'], minT: 160, fx: 'fizz' }),
  R('SO3 + H2O → H2SO4', '산성비의 탄생', '삼산화 황에 물을 더해요.', '많은 열이 나요. 대기에서 일어나면 산성비가 돼요.', { fx: 'warm' }),
  R('2Li + 2H2O → 2LiOH + H2', '리튬과 물', '가장 가벼운 금속 리튬을 물에 넣어요. 나트륨과 비교해 봐요.', '리튬은 물 위에 떠서 부글부글 끓듯 반응해요. 주기율표에서 아래로 갈수록 더 사나워져요.', { fx: 'fizz' }),
  R('2Cs + 2H2O → 2CsOH + H2', '세슘과 물', '알칼리 금속의 끝판왕, 세슘을 물에 넣어요.', '바깥 전자가 원자핵에서 멀어 아주 쉽게 떨어져요. 그래서 물에 닿자마자 폭발해요.', { fx: 'boom', flame: '#7f8cff' }),
  R('Zn + 2HCl → ZnCl2 + H2', '수소 만들기', '아연을 염화 수소와 섞어 봐요.', '아연이 전자를 내주고 수소 기체가 보글보글 나와요. 학교에서 수소를 모으는 방법이에요.', { fx: 'fizz' }),
  R('2Cu + O2 → 2CuO', '검게 변한 구리', '구리와 산소를 섞고 300°C 넘게 가열해요.', '붉은 구리 겉이 검은 산화 구리로 바뀌어요.', { by: ['heat'], minT: 300, fx: 'warm' }),
  R('2H2O2 + MnO2 → 2H2O + O2 + MnO2', '코끼리 치약', '과산화 수소에 검은 가루 이산화 망가니즈를 넣어요.', '산소 거품이 솟아올라요. 이산화 망가니즈는 반응을 빠르게만 하고 그대로 남는 촉매예요.', { fx: 'fizz' }),
  R('2KI + Cl2 → 2KCl + I2', '자리 빼앗기', '아이오딘화 칼륨에 염소 기체를 넣어요.', '염소가 전자를 더 세게 당겨서 아이오딘의 자리를 빼앗아요. 보라색 아이오딘이 나와요.'),
].map((r) => [r.key, r]));

// 분해하면 나오는 홑원소 물질. 플라스크에서는 원소 기호 그대로 다시 재료가 된다
const SIMPLE = Object.fromEntries(Object.entries({
  C: { sub: 3640 }, S: { mp: 115, bp: 445, ignite: 232, flame: '#5a8cff' }, Na: { mp: 98, bp: 883 }, K: { mp: 63.5, bp: 759 }, Ca: { mp: 842, bp: 1484 }, Sr: { mp: 777, bp: 1377 },
  Al: { mp: 660, bp: 2470 }, Zn: { mp: 419.5, bp: 907 }, Co: { mp: 1495, bp: 2927 }, Ag: { mp: 962, bp: 2162 }, Au: { mp: 1064, bp: 2836 }, Hg: { mp: -39, bp: 357 },
}).map(([id, t]) => [id, { id, name: ELEMENTS[id].name, color: ELEMENTS[id].color, ...t }]));
export const substance = (id) => MOLECULES[id] ?? SIMPLE[id];

// how: heat(minT 이상 가열), electric(minT가 없으면 액체여야 함), light. 키는 '-물질'
export const METHODS = { heat: '가열', electric: '전기', light: '빛' };
const D = (eq, how, minT, note) => {
  const r = R(eq, '', '', note, { how, minT, fx: { heat: 'warm', electric: 'spark', light: 'glow' }[how] }), { id, name } = MOLECULES[r.from[0].id];
  return [`-${id}`, { ...r, key: `-${id}`, title: `${name} 분해`, q: `${name}: 무엇으로 나뉠까요? 알맞은 방법으로 분해해 봐요.` }];
};
export const SPLITS = Object.fromEntries([
  D('2H2O → 2H2 + O2', 'electric', undefined, '(−)극에서 수소, (+)극에서 산소가 2:1의 부피로 나와요. 물이 원소가 아니라는 증거예요.'),
  D('2H2O2 → 2H2O + O2', 'heat', 150, '산소 하나를 내놓고 물이 돼요. 이산화 망가니즈를 넣으면 실온에서도 빨라져요.'),
  D('2NaCl → 2Na + Cl2', 'electric', undefined, '소금을 녹이면 이온이 움직여요. 전자를 되돌려 주면 다시 금속 나트륨과 염소 기체가 돼요.'),
  D('2KCl → 2K + Cl2', 'electric', undefined, '녹인 염화 칼륨에서 칼륨 이온이 전자를 받아 금속이 돼요.'),
  D('CaCl2 → Ca + Cl2', 'electric', undefined, '칼슘 이온이 전자 2개를 받아 금속 칼슘이 돼요.'),
  D('SrCl2 → Sr + Cl2', 'electric', undefined, '1808년 데이비가 전기로 스트론튬을 처음 얻었어요.'),
  D('ZnCl2 → Zn + Cl2', 'electric', undefined, '녹는점이 낮아서 학교 실험에서도 볼 수 있는 전기 분해예요.'),
  D('CoCl2 → Co + Cl2', 'electric', undefined, '코발트 이온이 전자 2개를 받아 금속 코발트가 돼요.'),
  D('4NaOH → 4Na + 2H2O + O2', 'electric', undefined, '1807년 데이비가 이렇게 나트륨을 처음 발견했어요.'),
  D('4KOH → 4K + 2H2O + O2', 'electric', undefined, '데이비는 칼륨이 나오자 기뻐서 실험실을 뛰어다녔다고 해요.'),
  D('2Al2O3 → 4Al + 3O2', 'electric', 950, '그냥 녹이려면 2072°C가 필요하지만 빙정석에 녹이면 약 950°C에서 돼요. 알루미늄 캔은 모두 이렇게 만들어요.'),
  D('2HCl → H2 + Cl2', 'electric', -100, '물에 녹인 염산에 전기를 흘리면 수소와 염소가 나와요.'),
  D('CaCO3 → CaO + CO2', 'heat', 840, '석회석을 구워 시멘트 원료를 만드는 반응이에요. 이산화 탄소가 많이 나와요.'),
  D('Ca(OH)2 → CaO + H2O', 'heat', 580, '물이 빠져나가고 생석회가 남아요. 물을 다시 부으면 되돌아가요.'),
  D('2NaHCO3 → Na2CO3 + H2O + CO2', 'heat', 100, '이때 나오는 이산화 탄소가 빵과 달고나를 부풀려요.'),
  D('2CH3COONa → Na2CO3 + CH3COCH3', 'heat', 465, '식초에서 온 물질이 매니큐어를 지우는 아세톤으로 바뀌어요.'),
  D('C6H12O6 → 6C + 6H2O', 'heat', 200, '설탕이 까맣게 타는 것과 같아요. 실제로는 캐러멜 같은 여러 물질을 거쳐서 탄소가 남아요.'),
  D('Li2CO3 → Li2O + CO2', 'heat', 1310, '다른 알칼리 금속의 탄산염보다 쉽게 이산화 탄소를 내놓아요.'),
  D('2LiOH → Li2O + H2O', 'heat', 924, '물이 빠져나가고 산화 리튬이 남아요.'),
  D('2H3BO3 → B2O3 + 3H2O', 'heat', 171, '물이 조금씩 빠져나가요. 다 빠지려면 실제로는 더 높은 온도가 필요해요.'),
  D('CuSO4 → CuO + SO3', 'heat', 560, '하얀 황산 구리가 검은 산화 구리로 변해요.'),
  D('2AuCl3 → 2Au + 3Cl2', 'heat', 254, '금은 결합을 오래 붙잡지 않아요. 가열하면 다시 반짝이는 금이 돼요.'),
  D('2HgO → 2Hg + O2', 'heat', 500, '주황색 가루가 은빛 액체 수은과 산소로 나뉘어요. 산소를 발견한 바로 그 실험이에요.'),
  D('NH4Cl → NH3 + HCl', 'heat', 338, '두 기체로 나뉘었다가 식으면 다시 하얀 고체가 돼요.'),
  D('H2SO4 → SO3 + H2O', 'heat', 340, '뜨거워지면 삼산화 황과 물로 나뉘어요.'),
  D('2SO3 → 2SO2 + O2', 'heat', 900, '높은 온도에서는 산소를 내놓고 이산화 황으로 돌아가요.'),
  D('2NH3 → N2 + 3H2', 'heat', 850, '하버의 비료 반응을 거꾸로 돌린 거예요. 실제로는 촉매를 써요. 수소를 나르는 방법으로 연구하고 있어요.'),
  D('2O3 → 3O2', 'heat', 250, '불안정한 오존 분자 2개가 안정한 산소 분자 3개로 바뀌어요.'),
  D('2N2O → 2N2 + O2', 'heat', 600, '산소가 나와서 엔진의 힘을 순간적으로 키우는 데 써요.'),
  D('2NO2 → 2NO + O2', 'heat', 600, '적갈색이 사라지고 색이 없는 기체가 돼요.'),
  D('H2S → H2 + S', 'heat', 1000, '노란 황과 수소로 나뉘어요. 이 온도에서는 황도 기체예요.'),
  D('CH4 → C + 2H2', 'heat', 1200, '까만 탄소 가루와 수소로 나뉘어요. 이산화 탄소 없이 수소를 얻는 방법으로 연구하고 있어요.'),
  D('2AgBr → 2Ag + Br2', 'light', undefined, '빛을 받은 곳에 은 알갱이가 생겨 검게 변해요. 필름 사진의 원리예요.'),
  D('4HNO3 → 4NO2 + 2H2O + O2', 'light', undefined, '빛을 받으면 적갈색 이산화 질소가 생겨 노랗게 변해요. 그래서 갈색 병에 담아요.'),
]);

// 다음 목표로 보여 주는 순서: 만들기 쉬운 것부터, 반응은 재료가 나온 뒤에.
export const QUESTS = ['H2', 'O2', 'H2O', 'H2+O2', '-H2O', 'CO2', 'NaCl', 'H2O+Na', 'N2', 'CH4', 'CH4+O2', 'NH3', 'Cl2', 'HCl', 'Cl2+Na', 'NaOH', 'HCl+NaOH', 'CO', 'H2O2', 'O3', 'H2O+K', 'KOH', 'Cl2+H2', 'MgO', 'Mg+O2', 'Fe2O3', 'Fe+O2', 'CaO', 'CaO+H2O', 'Ca(OH)2', 'CO2+Ca(OH)2', 'CaCO3', 'CaCO3+HCl', 'CaCl2', 'NaHCO3', 'CH3COOH', 'CH3COOH+NaHCO3', 'CH3COONa', 'NCl3', 'C2H5OH', 'C2H5OH+O2', 'C3H8', 'C3H8+O2', 'H2+N2', 'HCl+NH3', 'NH4Cl', 'FeS', 'H2S', 'SO2', 'SO3', 'SO2+O2', 'H2O+SO3', 'H2SO4', 'NO', 'N2+O2', 'CO+NO', 'NO2', 'N2O', 'HNO3', 'KCl', 'HF', 'SiO2', 'NaF', 'LiOH', 'H2O+Li', 'CsOH', 'H2O+Cs', 'CuO', 'Cu+O2', 'ZnO', 'ZnCl2', 'HCl+Zn', 'MnO2', 'H2O2+MnO2', 'I2', 'KI', 'Cl2+KI', 'Br2', 'AgBr', 'Ag2S', 'TiO2', 'Al2O3', 'Cr2O3', 'SnF2', 'SrCl2', 'CoCl2', 'NiO', 'NiCl2', 'Ni(OH)2', 'NiSO4', 'Cu3Ni', 'Ni4Cr', 'NiTi', 'Fe7Cr2Ni', 'HgO', 'PbS', 'XeF2', 'AuCl3', 'UO2', 'CuSO4', 'BaSO4', 'KMnO4', 'Li2CO3', 'LiCl', 'H3BO3', 'H3PO4', 'LiFePO4', 'Na2CO3', 'CH3COCH3', 'C2H2', 'CH3COOC2H3', 'C2H2+CH3COOH', '+CH3COOC2H3', '(C4H6O2)n', 'CH2C(CN)COOC2H5', 'Li2O', 'B2O3', '-H2O2', '-NaCl', '-KCl', '-CaCl2', '-SrCl2', '-ZnCl2', '-CoCl2', '-NaOH', '-KOH', '-Al2O3', '-HCl', '-CaCO3', '-Ca(OH)2', '-NaHCO3', '-CH3COONa', '-C6H12O6', '-Li2CO3', '-LiOH', '-H3BO3', '-CuSO4', '-AuCl3', '-HgO', '-NH4Cl', '-H2SO4', '-SO3', '-NH3', '-O3', '-N2O', '-NO2', '-H2S', '-CH4', '-AgBr', '-HNO3', 'C2H4', 'C2H4+H2O', 'CO(NH2)2', 'CCl4', 'CS2', 'C6H6', 'C6H12O6', '+C6H12O6', 'C12H20O10', 'C6H8O6', 'C6H5NO2', 'C8H11NO3', 'C20H30O', 'C27H44O', 'C29H50O2', 'C3H5N3O9'].map((k) => (k[0] === '+' ? k : k.split('+').sort().join('+')));

export function parse(s) {
  const atoms = [], bonds = [], stack = [], rings = {};
  let prev = null, order = 1;
  const link = (a, b, o) => bonds.push({ a, b, o });
  for (const [tok, br, inBr, el] of s.matchAll(/(\[([A-Z][a-z]?)\])|(Cl|Br|Na|Mg|Ca|Fe|[HCNOFSKPI])|[=#~()\d]/g)) {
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
for (const m of Object.values(MOLECULES)) m.counts = m.poly || m.alloy ? countIn(m.id) : tally(parse(m.s).atoms.map((a) => a.el)); // 고분자는 한 토막, 합금은 비율만 센다
export const USABLE = new Set(Object.values(MOLECULES).flatMap((m) => Object.keys(m.counts)));
const BY_COUNTS = new Map(Object.values(MOLECULES).filter((m) => !m.via).map((m) => [keyOf(m.counts), m]));

// 모형의 결합선으로 센 전자: 막대 하나가 전자 2개(한 쌍)
export function sharing(m) {
  if (m.alloy) return '금속 결합: 모든 원자가 바깥 전자를 함께 나눠 가져요. 전자가 자유롭게 움직여서 전기가 통해요.';
  if (m.poly) return '공유 결합: 같은 토막이 전자 한 쌍씩 나누며 길게 이어져요.';
  const { bonds } = parse(m.s), pairs = bonds.reduce((n, b) => n + b.o, 0);
  return [bonds.some((b) => !b.o) && '이온 결합: 전자를 주고받아 +와 −가 되어 끌어당겨요.', pairs && `공유 결합: 전자 ${pairs}쌍(${pairs * 2}개)을 함께 나눠 가져요.`].filter(Boolean).join(' ');
}

export function stateAt(m, t) {
  if (m.sub !== undefined) return t < m.sub ? 'solid' : 'gas';
  if (m.dec !== undefined && t >= m.dec) return 'dec';
  if (t < (m.mp ?? Infinity)) return 'solid';
  return t < (m.bp ?? Infinity) ? 'liquid' : 'gas';
}

// 지금 온도에서 불이 붙어 타는 물질
export const burning = (ids, t) => [...new Set(ids)].map(substance).filter((m) => m && t >= (m.ignite ?? Infinity));

function nearHint(counts) {
  const els = Object.keys(counts), idle = els.filter((e) => !USABLE.has(e));
  if (idle.length) return `${idle.map((e) => `${ELEMENTS[e].name}(${e})`).join(', ')}: 이 원소가 들어간 물질은 아직 이 실험실에 없어요.`;
  const label = (e, n) => `${ELEMENTS[e].name} ${Math.abs(n)}개`;
  let best = null;
  for (const m of BY_COUNTS.values()) {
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

// items: 플라스크에 든 원소 기호와 물질 id 목록. 결과의 minT는 가열만으로 시작되는 온도
export function combine(items, temp, how = 'mix') {
  const kinds = [...new Set(items)];
  const reaction = REACTIONS[keyFor(kinds)];
  if (reaction) {
    const { by, minT = -Infinity } = reaction, hot = temp >= minT, cold = (text) => ({ type: 'cold', reaction, text });
    if (by && how === 'mix' && !(by.includes('heat') && hot)) return cold(by.includes('heat') ? `섞였지만 아직 조용해요. 온도를 ${minT}°C 넘게 올려 보세요.` : '섞였지만 아직 조용해요. 반응을 시작할 에너지나 촉매가 필요해요. 다른 방법을 골라 보세요.');
    if (by && how !== 'mix' && !by.includes(how)) return cold(`${JOINS[how]}: 이 방법으로는 반응이 시작되지 않아요. 다른 방법을 골라 보세요.`);
    if (by && how === 'catalyst' && !hot) return cold(`${JOINS[how]}: 온도가 모자라요. ${minT}°C 넘게 올려 보세요.`);
    return { type: 'reaction', reaction, minT: reaction.minT, products: reaction.to.map((x) => substance(x.id)) };
  }
  if (kinds.some((k) => MOLECULES[k])) return { type: 'none', text: kinds.length > 1 ? '섞였지만 반응하지 않아요. 다른 짝을 찾아보세요.' : '한 가지 물질뿐이에요. 온도를 바꾸거나 다른 물질을 섞어 보세요.' };
  const noble = kinds.find((k) => ELEMENTS[k].kind === 'noble' && !(USABLE.has(k) && kinds.length > 1));
  if (noble) return { type: 'none', text: `${ELEMENTS[noble].name}: 비활성 기체예요. 바깥 전자가 꽉 차 있어서 다른 원자와 거의 결합하지 않아요.` };
  if (!items.length || (items.length < 2 && USABLE.has(items[0]))) return { type: 'none', text: '원자가 하나뿐이에요. 결합하려면 원자가 더 필요해요.' };
  const counts = tally(items);
  for (let d = 1; d <= Math.min(...Object.values(counts)); d++) { // 정확히 맞는 분자가 먼저
    if (Object.values(counts).some((n) => n % d)) continue;
    const m = BY_COUNTS.get(keyOf(Object.fromEntries(Object.entries(counts).map(([e, n]) => [e, n / d]))));
    if (m?.alloy && temp < m.mp) return { type: 'cold', text: `합금은 금속을 녹여서 섞어야 해요. ${m.mp}°C 넘게 가열해 보세요.` };
    if (m) return { type: 'molecule', products: [m], amount: d, minT: m.alloy && m.mp };
  }
  return { type: 'none', text: nearHint(counts) };
}

// 한 가지 물질만 담았을 때의 분해. how: METHODS의 키 또는 'atoms'
export function decompose(items, temp, how) {
  const kinds = [...new Set(items)], m = MOLECULES[kinds[0]], none = (text) => ({ type: 'none', text });
  if (!items.length) return none('분해할 물질이 없어요. 먼저 물질을 만들거나 만든 물질에서 꺼내세요.');
  if (kinds.length > 1) return none('여러 가지가 섞여 있어요. 분해할 물질 하나만 남겨 주세요.');
  if (!m) return none('원소는 화학적인 방법으로 더 나눌 수 없어요. 물질을 이루는 기본 성분이니까요.');
  if (how === 'atoms') return { type: 'atoms', m, atoms: Object.entries(m.counts).flatMap(([e, n]) => Array(n).fill(e)) };
  const reaction = SPLITS[`-${m.id}`];
  if (!reaction) return none(`${m.name}: 이 실험실의 열, 전기, 빛으로는 간단히 나눌 수 없어요. '원자로 쪼개기'를 써 보세요.`);
  if (reaction.how !== how) return none(`${m.name}: ${METHODS[how]}(으)로는 잘 나뉘지 않아요. 다른 방법을 써 보세요.`.replace('빛(으)로', '빛으로').replace('기(으)로', '기로').replace('열(으)로', '열로'));
  if (how === 'electric' && reaction.minT === undefined && stateAt(m, temp) !== 'liquid') return none(`${m.name}: 지금은 액체가 아니라서 전기가 통하지 않아요. ${m.mp}°C와 ${m.bp}°C 사이로 맞춰 녹여 보세요.`);
  if (temp < (reaction.minT ?? -Infinity)) return none(`${m.name}: 온도가 모자라요. ${reaction.minT}°C 넘게 올려 보세요.`);
  return { type: 'reaction', reaction, products: reaction.to.map((x) => substance(x.id)) };
}

// 공·막대 모형 좌표. 결합 길이는 고정하고, 같은 원자에 붙은 이웃과 비공유 전자쌍이 서로 밀어내게 해서
// 물은 굽고 이산화 탄소는 곧은 모양이 나온다. shortcut: 결합각은 근삿값, 정확한 각도가 필요하면 실측 좌표로 교체.
export function layout(m) {
  if (m.alloy) {
    const mixed = Object.entries(m.counts).flatMap(([el, n]) => Array(n).fill(el));
    return { atoms: Array.from({ length: 27 }, (_, i) => ({ el: mixed[(i * 7) % mixed.length], p: [i % 3, Math.floor(i / 3) % 3, Math.floor(i / 9)].map((v) => (v - 1) * 1.05) })), bonds: [] };
  }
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
    const lone = near > 1 && !ELEMENTS[a.el].metal ? Math.floor(((ELEMENTS[a.el].val ?? 0) - used(i)) / 2) : 0;
    for (let k = 0; k < lone; k++) links.push({ a: i, b: total.push('') - 1, len: 0.8 });
  });
  const adj = total.map((_, i) => links.filter((l) => l.a === i || l.b === i).map((l) => (l.a === i ? l.b : l.a)));
  const apart = []; // 결합으로 한두 칸 안에 있지 않은 원자 쌍
  for (let i = 0; i < atoms.length; i++) for (let j = 0; j < i; j++) if (!adj[i].some((n) => n === j || adj[n].includes(j))) apart.push([i, j]);
  const flat = adj.every((n) => n.length <= 3);
  let best = null;
  const tries = atoms.length > 40 ? 1 : 12; // 큰 분자는 계산이 오래 걸려 화면이 멈춘다
  for (let seed = 1; seed <= tries; seed++) {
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
      for (const [i, j] of apart) if ((p[i][0] - p[j][0]) ** 2 + (p[i][1] - p[j][1]) ** 2 + (p[i][2] - p[j][2]) ** 2 < 2.89) push(i, j, (d) => 0.02 * (1.7 - d));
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
