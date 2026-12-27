// Systems in the order of the reference book's contents, with the page where each chapter starts.
export const SYSTEMS = {
  skeletal: { name: '뼈대계통', color: '#e6d9bd', page: 35 },
  muscular: { name: '근육계통', color: '#b8463c', page: 55 },
  nervous: { name: '신경계통', color: '#e0b93f', page: 67 },
  endocrine: { name: '내분비계통', color: '#d9772b', page: 103 },
  circulatory: { name: '순환계통', color: '#c3202f', page: 113 },
  respiratory: { name: '호흡계통', color: '#e39a9a', page: 129 },
  skin: { name: '피부', color: '#e3b195', page: 145 },
  lymph: { name: '림프와 면역', color: '#5f9b57', page: 155 },
  digestive: { name: '소화계통', color: '#c98a62', page: 171 },
  urinary: { name: '비뇨계통', color: '#8f4a3c', page: 193 },
  reproductive: { name: '생식계통', color: '#b86c8e', page: 201 },
};
export const FACTOR_NAMES = { water: '물 부족', oxygen: '산소 부족', cold: '추위', heat: '더위', fasting: '굶주림', exercise: '운동' };

// Text for a factor is "약할 때|심할 때"; one text covers both when there is no bar.
export const CELLS = {
  neuron: { name: '신경세포', fx: {
    water: '세포 밖이 짜지면서 물이 빠져나가 세포체가 줄어듭니다.|세포가 쪼그라들고 이온 농도가 흐트러져 신호가 불안정해집니다.',
    oxygen: '미토콘드리아의 ATP 생산이 줄어 신호 간격이 길어집니다.|나트륨-칼륨 펌프가 멈추기 시작해 세포가 붓고, 칼슘이 밀려들어 손상이 시작됩니다.',
    cold: '이온 통로가 느리게 열려 축삭의 신호 속도가 떨어집니다.|신호가 거의 전달되지 않습니다. 대신 산소 소비도 크게 줄어듭니다.',
    heat: '신호가 과하게 빨라지고 쉽게 흥분합니다.|단백질이 변형되고 세포막이 새기 시작합니다.',
    fasting: '포도당 대신 케톤체를 연료로 받아들이기 시작합니다.', exercise: '운동 신호를 내보내는 빈도가 늘어납니다.' } },
  muscle: { name: '뼈대근육 섬유', fx: {
    water: '세포 속 물이 줄어 수축 효율이 떨어집니다.|칼륨과 나트륨 균형이 흐트러져 경련이 쉽게 일어납니다.',
    oxygen: '산소 없이 포도당을 분해해 젖산이 쌓입니다.|ATP가 모자라 액틴과 미오신이 제대로 풀리지 않습니다.',
    cold: '짧은 수축을 되풀이하며 ATP를 태워 열을 냅니다.|효소가 느려져 수축과 이완이 모두 굼떠집니다.',
    heat: '글리코겐을 더 빨리 씁니다.|세포막이 손상되어 미오글로빈이 새어 나올 수 있습니다.',
    fasting: '단백질을 분해해 아미노산을 간으로 보냅니다.', exercise: '액틴과 미오신이 맞물려 미끄러지며 ATP를 빠르게 씁니다.|ATP 수요가 공급을 앞질러 젖산이 쌓입니다.' } },
  cardio: { name: '심장근육 세포', fx: {
    water: '채워지는 피가 줄어 한 번에 짜내는 힘이 약해집니다.', oxygen: '지방산 대신 포도당을 태워 산소를 아낍니다.|ATP가 떨어져 수축이 약해지고 리듬이 흔들립니다.',
    cold: '칼슘 이동이 느려져 박동 간격이 길어집니다.|전기 신호가 고르지 않아 위험한 부정맥이 생기기 쉽습니다.', heat: '박동을 만드는 세포가 더 빨리 흥분합니다.',
    fasting: '지방산과 케톤체를 주 연료로 씁니다.', exercise: '칼슘이 더 빠르게 드나들며 세게, 자주 수축합니다.' } },
  blood: { name: '적혈구', fx: {
    water: '혈장이 짜져 세포에서 물이 빠집니다.|표면이 톱니처럼 쭈글쭈글해지고 피가 끈끈해집니다.', oxygen: '산소를 놓은 헤모글로빈이 늘어 색이 어두워집니다.|대부분이 산소를 싣지 못해 검붉은 색이 됩니다.',
    cold: '헤모글로빈이 산소를 꽉 붙들어 조직에 잘 내려놓지 않습니다.|피가 끈끈해져 가는 혈관에서 흐름이 느려집니다.', heat: '헤모글로빈이 산소를 더 쉽게 내려놓습니다.', exercise: '따뜻하고 산성인 근육에서 산소를 더 많이 내려놓습니다.' } },
  alveolus: { name: '허파꽈리 세포', fx: {
    water: '표면의 얇은 액체층이 줄고 점액이 끈끈해집니다.', oxygen: '산소가 들어오는 농도 차가 줄어 확산이 느려집니다.|세포 사이가 벌어져 허파꽈리에 물이 스밀 수 있습니다.',
    cold: '차고 마른 공기에 표면의 열과 물을 빼앗깁니다.|섬모 움직임과 표면활성물질 분비가 느려집니다.', heat: '숨이 빨라져 표면에서 물이 더 많이 증발합니다.', exercise: '더 많은 꽈리가 펴지고 모세혈관 흐름이 빨라집니다.' } },
  tubule: { name: '콩팥 세관 세포', fx: {
    water: '물 통로(아쿠아포린-2)가 막으로 옮겨 와 물을 되돌려 받습니다.|걸러지는 피가 줄고, 세관 세포에 산소와 영양이 모자랍니다.', oxygen: '나트륨을 되돌려 받는 펌프의 ATP가 모자랍니다.|에너지를 많이 쓰는 세관 세포부터 손상됩니다.',
    cold: '물 되돌려 받기가 줄어 소변이 묽고 많아집니다.', heat: '피가 피부로 몰려 콩팥으로 오는 흐름이 줄어듭니다.', fasting: '암모니아를 만들어 케톤 때문에 생긴 산을 내보냅니다.', exercise: '근육으로 피가 몰려 걸러지는 양이 잠시 줄어듭니다.' } },
  liver: { name: '간세포', fx: {
    water: '세포 부피가 줄면 단백질 합성을 줄이고 분해를 늘립니다.', oxygen: '중심정맥 둘레의 세포부터 ATP가 떨어집니다.|세포 안에 지방이 쌓이고 막이 상해 효소가 새어 나옵니다.', cold: '해독과 응고 단백질 합성이 느려집니다.',
    heat: '열충격단백질을 만들어 구조를 지킵니다.|단백질이 엉기고 세포가 무너져 효소가 새어 나옵니다.', fasting: '글리코겐 알갱이를 포도당으로 풀어 내보냅니다.|글리코겐이 바닥나 지방산으로 케톤체를 만듭니다.', exercise: '포도당을 더 빨리 내보냅니다.' } },
  gut: { name: '창자 상피세포', fx: {
    water: '나트륨과 함께 물을 더 끌어들입니다.', oxygen: '융모 끝의 세포부터 산소가 모자랍니다.|세포 사이 이음새가 헐거워져 장벽이 약해집니다.', cold: '흡수에 쓰는 운반체가 느려집니다.', heat: '피가 피부로 빠져 이음새가 느슨해집니다.|세균 독소가 이음새 사이로 새어 들 수 있습니다.', fasting: '쓸 일이 줄어 융모가 짧아지기 시작합니다.', exercise: '혈류가 줄어 흡수를 잠시 늦춥니다.' } },
  gland: { name: '샘세포', fx: {
    water: '분비 신호를 받아 호르몬 주머니를 막으로 보냅니다.', oxygen: '스트레스 호르몬 분비를 늘립니다.|ATP가 모자라 분비 주머니를 내보내지 못합니다.', cold: '열을 만들라는 호르몬을 더 내보냅니다.|분비 과정 전체가 느려집니다.', heat: '물과 염분을 지키는 호르몬을 늘립니다.', fasting: '인슐린은 줄고 글루카곤은 늘어납니다.', exercise: '아드레날린을 빠르게 내보냅니다.' } },
  immune: { name: '백혈구', fx: {
    water: '림프 흐름이 줄어 이동이 느려집니다.', oxygen: '산소 없이 포도당을 분해하며 버팁니다.', cold: '움직임과 세균을 삼키는 능력이 떨어집니다.', heat: '움직임이 빨라지고 염증 신호가 늘어납니다.|염증 신호가 온몸으로 번져 조직을 해칩니다.', fasting: '세포 수를 줄이고 묵은 부품을 분해해 재활용합니다.', exercise: '혈관 벽에서 떨어져 나와 피를 타고 돕니다.' } },
  bone: { name: '뼈세포', fx: {
    water: '뼈 속 가는 관의 액체 흐름이 줄어듭니다.', oxygen: '뼈를 녹이는 세포가 활발해집니다.', fasting: '뼈를 새로 쌓는 속도가 줄어듭니다.', exercise: '가는 관의 흐름으로 힘을 느끼고 뼈를 쌓으라는 신호를 보냅니다.' } },
  skin: { name: '피부세포', fx: {
    water: '각질층의 물이 줄어 거칠고 탄력이 떨어집니다.|세포가 납작해져 집어 올린 피부가 천천히 돌아옵니다.', oxygen: '아래 혈관의 피가 어두워져 푸르스름하게 보입니다.', cold: '혈류가 줄어 바깥층 세포가 차가워집니다.|세포 밖 물이 얼며 세포 속 물을 빼앗아 동상이 생깁니다.', heat: '땀샘 세포가 소금물을 표면으로 내보냅니다.|땀샘이 지치면 체온을 낮출 수 없습니다.', exercise: '땀을 내고 혈류를 늘려 열을 버립니다.' } },
};

const MUSCLE = {
  cell: 'muscle', sens: { water: .55, oxygen: .6, cold: .7, heat: .6, fasting: .55, exercise: .75 },
  fx: { water: '쉽게 지치고 힘이 떨어집니다.|쥐가 나고 힘을 오래 내지 못합니다.', oxygen: '젖산이 빨리 쌓여 금세 지칩니다.|움직임을 이어 갈 수 없습니다.', cold: '저절로 떨며 열을 만듭니다.|떨림이 멈추고 뻣뻣하게 굳습니다.',
    heat: '피로가 빨리 오고 경련이 납니다.|근육이 녹아내려 콩팥까지 해칠 수 있습니다.', fasting: '근육 단백질을 헐어 포도당 재료로 내줍니다.', exercise: '혈류가 크게 늘고 열을 많이 냅니다.' } };
const BONE = {
  cell: 'bone', sens: { water: .15, oxygen: .15, fasting: .25, exercise: .2 },
  fx: { water: '짧은 탈수로는 거의 변하지 않습니다. 관절 윤활액이 조금 줄어듭니다.', oxygen: '골수가 적혈구를 더 만들라는 신호를 받습니다. 효과는 며칠 뒤에 나타납니다.', fasting: '굶는 기간이 길어지면 칼슘을 내주고 새로 쌓는 일이 줄어듭니다.', exercise: '힘을 받는 방향으로 더 단단해지라는 신호를 받습니다.' } };
const ARTERY = '벽이 두껍고 탄력이 있어 심장이 밀어낸 피의 압력을 온몸으로 전합니다.';
const muscle = (name, fn) => ({ sys: 'muscular', name, fn, ...MUSCLE });
const bone = (name, fn) => ({ sys: 'skeletal', name, fn, ...BONE });
const VESSEL = { cell: 'blood', sens: { water: .6, oxygen: .8, cold: .65, heat: .55, exercise: .5 } };

// Every mesh group in body.glb. sens: how strongly each factor acts here (0 to 1).
export const ORGANS = {
  skull: bone('머리뼈', '뇌와 눈, 귀를 감싸 지키고 얼굴의 틀을 만듭니다.'),
  spine: bone('척주', '몸을 세우고 척수를 감쌉니다. 척추뼈 사이 원반이 충격을 흡수합니다.'),
  ribs: bone('가슴우리', '심장과 폐를 감싸고, 숨 쉴 때 벌어졌다 좁아집니다.'),
  'b-arm': bone('팔과 어깨의 뼈', '어깨를 넓게 움직이고 손을 원하는 곳으로 옮깁니다.'),
  'b-hand': bone('손뼈', '한 손에 27개의 뼈가 있어 섬세하게 쥐고 만질 수 있습니다.'),
  pelvis: bone('골반', '윗몸의 무게를 다리로 넘기고 아랫배의 장기를 받칩니다.'),
  'b-leg': bone('다리뼈', '몸무게를 받치고 걷고 뛰게 합니다. 넙다리뼈는 몸에서 가장 깁니다.'),
  'b-foot': bone('발뼈', '아치 모양으로 짜여 체중을 나누고 충격을 흡수합니다.'),
  'm-head': muscle('머리와 목의 근육', '머리를 받치고 돌리며, 삼키고 말하는 일을 돕습니다.'),
  'm-chest': muscle('가슴과 어깨의 근육', '팔을 앞으로 모으고 들어 올리며, 갈비사이근은 숨쉬기를 돕습니다.'),
  'm-back': muscle('등근육', '척주를 세우고 어깨뼈를 당깁니다.'),
  'm-abdomen': muscle('배와 골반바닥의 근육', '배 속 장기를 감싸 받치고 몸통을 굽히고 돌립니다.'),
  'm-arm': muscle('위팔근육', '팔꿈치를 굽히고 폅니다.'),
  'm-forearm': muscle('아래팔과 손의 근육', '긴 힘줄로 손목과 손가락을 움직입니다.'),
  'm-thigh': muscle('엉덩이와 넓적다리의 근육', '서고 걷고 뛰는 힘의 대부분을 냅니다.'),
  'm-calf': muscle('종아리와 발의 근육', '발을 밀어내 걷게 하고, 정맥의 피를 심장으로 짜 올립니다.'),
  cerebrum: { sys: 'nervous', name: '대뇌', cell: 'neuron', fn: '생각하고 느끼고 움직임을 명령합니다. 몸무게의 2%지만 산소의 20%를 씁니다.', sens: { water: .7, oxygen: .95, cold: .75, heat: .8, fasting: .5, exercise: .15 },
    fx: { water: '갈증을 느끼고 집중력이 떨어집니다.|물이 빠져 부피가 줄고, 어지럽고 혼란스러워집니다.', oxygen: '판단이 느려지고 머리가 아픕니다.|의식이 흐려집니다. 산소가 완전히 끊기면 몇 분 안에 손상됩니다.', cold: '판단과 말이 느려집니다.|졸음이 쏟아지고 의식을 잃습니다.', heat: '두통이 오고 짜증이 납니다.|헛소리와 경련이 나타나는 열사병 상태입니다.', fasting: '집중이 어렵다가, 하루 이틀 뒤부터 케톤체를 함께 씁니다.', exercise: '각성도가 오르고 운동 영역이 활발해집니다.' } },
  cerebellum: { sys: 'nervous', name: '소뇌', cell: 'neuron', fn: '균형을 잡고 움직임을 매끄럽게 다듬습니다.', sens: { water: .5, oxygen: .9, cold: .7, heat: .85, fasting: .3, exercise: .2 },
    fx: { water: '몸놀림이 조금 둔해집니다.', oxygen: '손발이 서툴러집니다.|비틀거리며 걷지 못합니다. 고산 뇌부종의 신호이기도 합니다.', cold: '손놀림이 서툴러집니다.|비틀거리고 넘어집니다.', heat: '균형이 흔들립니다.|열에 특히 약해 회복 뒤에도 비틀거림이 남을 수 있습니다.', fasting: '어지러움을 느낄 수 있습니다.', exercise: '근육들의 순서와 힘을 바쁘게 맞춥니다.' } },
  brainstem: { sys: 'nervous', name: '뇌줄기', cell: 'neuron', fn: '숨, 심장박동, 혈압, 깨어 있음을 조절합니다.', sens: { water: .35, oxygen: .7, cold: .7, heat: .6, exercise: .4 },
    fx: { water: '혈압이 떨어지지 않게 심박을 올립니다.', oxygen: '숨을 더 깊고 빠르게 쉬라고 명령합니다.|숨쉬기 명령 자체가 약해집니다.', cold: '숨과 심박을 늦춥니다.|호흡 명령이 매우 느려져 분당 몇 번에 그칩니다.', heat: '숨을 빠르게 하고 피부 혈관을 열게 합니다.', exercise: '근육이 필요로 하기 전에 미리 숨과 심박을 올립니다.' } },
  deepbrain: { sys: 'nervous', name: '깊은 뇌 구조', cell: 'neuron', fn: '감각을 중계하고, 기억을 만들고, 감정과 움직임을 조율합니다.', sens: { water: .4, oxygen: .95, cold: .6, heat: .6, fasting: .3 },
    fx: { water: '단기 기억이 떨어집니다.', oxygen: '새 기억을 남기기 어려워집니다.|해마 세포는 산소 부족에 가장 먼저 손상되는 곳 중 하나입니다.', cold: '기억이 끊기고 엉뚱한 행동을 할 수 있습니다.', heat: '주의를 유지하기 어렵습니다.', fasting: '음식 생각이 늘고 예민해집니다.' } },
  cord: { sys: 'nervous', name: '척수', cell: 'neuron', fn: '뇌와 몸을 잇는 통로이며, 반사를 스스로 처리합니다.', sens: { oxygen: .5, cold: .6, heat: .35, exercise: .3 },
    fx: { oxygen: '회색질 세포의 신호가 약해집니다.', cold: '떨림 명령을 근육으로 전합니다.|반사가 느려지다 사라집니다.', heat: '반사가 예민해집니다.', exercise: '운동 명령과 근육 감각이 쉴 새 없이 오갑니다.' } },
  nerves: { sys: 'nervous', name: '뇌신경과 말초신경', cell: 'neuron', fn: '뇌와 척수를 온몸의 감각과 근육에 잇습니다. 궁둥신경은 엄지손가락만큼 굵습니다.', sens: { water: .35, oxygen: .45, cold: .8, heat: .4, exercise: .3 },
    fx: { water: '전해질이 흐트러져 저릿할 수 있습니다.', oxygen: '손발이 저리고 감각이 둔해집니다.', cold: '손끝 감각이 둔해집니다.|신호 전달이 막혀 손발에 감각이 없습니다.', heat: '신호 속도가 조금 빨라집니다.', exercise: '근육으로 가는 신호가 잦아집니다.' } },
  ear: { sys: 'nervous', name: '귀', cell: 'neuron', fn: '소리를 듣고 머리의 회전과 기울기를 느낍니다. 바깥 귓바퀴 말고는 모두 관자뼈 속에 숨어 있습니다.', sens: { water: .3, oxygen: .5, cold: .25, heat: .2, exercise: .1 },
    fx: { water: '일어설 때 머리로 가는 피가 줄어 핑 돌 수 있습니다.|어지러워 균형을 잡기 어렵습니다.', oxygen: '달팽이관의 털세포는 산소를 많이 써서 작은 소리가 덜 들립니다.|균형 감각이 흐려져 비틀거립니다.', cold: '귓바퀴는 얇고 지방이 적어 빨리 차가워집니다.|귓바퀴가 동상에 걸리기 쉽습니다.', heat: '귓바퀴의 혈관이 넓어져 붉어지고 열을 내보냅니다.', exercise: '머리의 흔들림을 반고리관이 느껴 시선을 붙잡아 줍니다.' } },
  eye: { sys: 'nervous', name: '눈', cell: 'neuron', fn: '빛을 전기 신호로 바꿉니다. 망막은 몸에서 산소를 가장 많이 쓰는 조직에 듭니다.', sens: { water: .5, oxygen: .8, cold: .3, heat: .3 },
    fx: { water: '눈물이 줄어 뻑뻑합니다.|눈이 움푹 꺼져 보입니다.', oxygen: '어두운 곳에서 잘 보이지 않습니다.|시야가 좁아지며 회색으로 변합니다.', cold: '눈물이 나고 눈물막이 빨리 식습니다.', heat: '눈물이 빨리 말라 따갑습니다.' } },
  pituitary: { sys: 'endocrine', name: '시상하부, 뇌하수체, 솔방울샘', cell: 'gland', fn: '체온, 갈증, 배고픔의 기준을 정하고 다른 샘에 명령을 내립니다.', sens: { water: .75, oxygen: .4, cold: .65, heat: .65, fasting: .5, exercise: .3 },
    fx: { water: '항이뇨호르몬을 내보내고 갈증을 일으킵니다.|항이뇨호르몬을 한계까지 내보냅니다.', oxygen: '스트레스 호르몬 축을 켭니다.', cold: '떨림과 혈관 수축을 명령합니다.|체온 조절 기능이 꺼져 갑니다.', heat: '땀을 내고 피부 혈관을 열도록 명령합니다.|체온 기준점을 지키지 못합니다.', fasting: '배고픔 신호를 키우고 에너지 소비를 낮춥니다.', exercise: '성장호르몬과 스트레스 호르몬을 늘립니다.' } },
  thyroid: { sys: 'endocrine', name: '갑상샘', cell: 'gland', fn: '온몸 세포가 에너지를 쓰는 속도를 정합니다.', sens: { cold: .5, heat: .3, fasting: .5 },
    fx: { cold: '열을 더 내도록 호르몬 작용이 늘어납니다.', heat: '호르몬 분비를 조금 낮춥니다.', fasting: '활성 호르몬을 줄여 에너지를 아낍니다.' } },
  adrenal: { sys: 'endocrine', name: '부신', cell: 'gland', fn: '콩팥 위에 얹혀 아드레날린, 코르티솔, 알도스테론을 만듭니다.', sens: { water: .7, oxygen: .6, cold: .7, heat: .55, fasting: .6, exercise: .65 },
    fx: { water: '알도스테론을 늘려 나트륨과 물을 붙듭니다.', oxygen: '아드레날린으로 심장을 재촉합니다.', cold: '아드레날린으로 혈관을 조이고 열을 냅니다.|버티던 분비가 바닥납니다.', heat: '알도스테론을 늘려 땀으로 나가는 염분을 줄입니다.', fasting: '코르티솔을 늘려 포도당을 만들게 합니다.', exercise: '아드레날린이 솟구칩니다.' } },
  heart: { sys: 'circulatory', name: '심장', cell: 'cardio', fn: '하루 약 10만 번 뛰며 온몸과 폐로 피를 보냅니다.', sens: { water: .7, oxygen: .8, cold: .85, heat: .7, fasting: .25, exercise: .7 },
    fx: { water: '돌아오는 피가 줄어 더 자주 뜁니다.|혈압을 지키지 못할 만큼 한 번에 내보내는 양이 줄어듭니다.', oxygen: '더 빨리 뛰어 모자란 산소를 메웁니다.|심장 자신도 산소가 모자라 리듬이 흔들립니다.', cold: '처음에는 빨라지다가 느려집니다.|매우 느리게 뜁니다. 작은 충격에도 부정맥이 생길 수 있습니다.', heat: '피부로 보낼 피까지 맡아 빠르게 뜁니다.|혈압이 떨어지며 한계에 이릅니다.', fasting: '지방산과 케톤체로 연료를 바꿉니다.', exercise: '분당 내보내는 피가 몇 배로 늘어납니다.' } },
  'v-heart': { sys: 'circulatory', name: '심장혈관', fn: '심장 근육 자신에게 피를 보내는 왕관 모양의 혈관입니다.', ...VESSEL,
    fx: { water: '피가 끈끈해져 흐름이 더뎌집니다.', oxygen: '넓게 벌어져 산소를 더 보내려 합니다.|넓힐 여유가 바닥납니다.', cold: '찬 자극에 수축할 수 있습니다.', heat: '빠른 박동으로 피가 채워질 시간이 짧아집니다.', exercise: '흐름이 4~5배까지 늘어납니다.' } },
  'v-artery': { sys: 'circulatory', name: '동맥', fn: ARTERY, ...VESSEL,
    fx: { water: '손발 쪽 혈관을 조여 혈압을 지킵니다.|피의 양이 모자라 혈압이 떨어집니다.', oxygen: '뇌와 심장 쪽 혈관을 넓혀 줍니다.|피가 어두운 색으로 변합니다.', cold: '손발과 피부 쪽을 조여 열을 가둡니다.|피가 몸통에 몰리고 손발에는 거의 닿지 않습니다.', heat: '피부 쪽을 활짝 열어 열을 버립니다.|너무 넓어져 혈압이 무너집니다.', exercise: '근육 쪽을 열고 내장 쪽을 조입니다.' } },
  'v-vein': { sys: 'circulatory', name: '정맥', fn: '피를 심장으로 되돌립니다. 온몸 피의 60% 이상이 머뭅니다.', ...VESSEL,
    fx: { water: '저장해 둔 피를 짜내 심장으로 보냅니다.|납작하게 꺼져 돌아가는 피가 모자랍니다.', oxygen: '돌아오는 피에 남은 산소가 거의 없습니다.', cold: '얕은 정맥을 닫고 깊은 정맥으로 돌려보냅니다.', heat: '피부 정맥이 부풀어 오릅니다.', exercise: '근육이 짜 주어 돌아오는 피가 늘어납니다.' } },
  'v-lung': { sys: 'circulatory', name: '폐혈관', fn: '산소가 적은 피를 폐로 보내고, 산소를 채운 피를 심장으로 되돌립니다.', ...VESSEL,
    fx: { water: '흐르는 피가 줄어 폐 위쪽까지 잘 닿지 않습니다.', oxygen: '다른 혈관과 반대로 좁아져 폐혈압이 오릅니다.|높은 압력으로 물이 새어 고산 폐부종이 생길 수 있습니다.', cold: '저항이 늘어 오른심장이 힘들어집니다.', heat: '심장이 내보내는 피가 늘어 흐름이 빨라집니다.', exercise: '닫혀 있던 모세혈관까지 열립니다.' } },
  'v-gut': { sys: 'circulatory', name: '내장 혈관과 문맥', fn: '위와 창자에서 흡수한 영양을 간으로 나릅니다.', ...VESSEL,
    fx: { water: '가장 먼저 조여 뇌와 심장에 피를 양보합니다.', oxygen: '조여들어 소화를 뒤로 미룹니다.', cold: '피부에서 밀려온 피가 잠시 몰립니다.', heat: '조여서 피부에 피를 양보합니다.', exercise: '흐름이 크게 줄어듭니다.' } },
  larynx: { sys: 'respiratory', name: '후두와 코 연골', cell: 'alveolus', fn: '공기 길을 열어 두고 소리를 만듭니다. 후두덮개는 음식이 들어가지 않게 막습니다.', sens: { water: .4, cold: .35, exercise: .2 },
    fx: { water: '점막이 말라 목소리가 쉽니다.', cold: '찬 공기에 점막이 마르고 따갑습니다.', exercise: '성대를 활짝 열어 공기 저항을 줄입니다.' } },
  airway: { sys: 'respiratory', name: '기관과 기관지', cell: 'alveolus', fn: '공기를 데우고 적시고 걸러 폐로 보냅니다.', sens: { water: .45, oxygen: .3, cold: .5, heat: .2, exercise: .35 },
    fx: { water: '점액이 끈끈해져 먼지를 내보내기 어렵습니다.', oxygen: '빠른 숨에 공기 길을 넓힙니다.', cold: '찬 공기에 수축해 기침이 납니다.|섬모가 멈추다시피 해 가래가 고입니다.', heat: '숨으로 나가는 수분이 늘어납니다.', exercise: '아드레날린으로 넓어집니다.' } },
  lung: { sys: 'respiratory', name: '폐', cell: 'alveolus', fn: '약 5억 개의 허파꽈리에서 산소와 이산화탄소를 맞바꿉니다.', sens: { water: .3, oxygen: .85, cold: .5, heat: .35, exercise: .6 },
    fx: { water: '점막이 마르고 분비물이 끈끈해집니다.', oxygen: '깊고 빠르게 숨 쉬어 산소를 끌어들입니다.|아무리 빨리 쉬어도 피를 채우지 못합니다.', cold: '숨이 얕고 느려집니다.|분당 몇 번만 숨 쉬고 가래가 고입니다.', heat: '숨이 빨라집니다.', exercise: '한 번에 마시는 공기와 횟수가 함께 늘어납니다.' } },
  diaphragm: { sys: 'respiratory', name: '가로막', cell: 'muscle', fn: '아래로 내려가며 가슴을 넓혀 숨을 들이쉬게 합니다.', sens: { oxygen: .6, cold: .5, heat: .25, fasting: .2, exercise: .6 },
    fx: { oxygen: '더 자주, 더 깊이 움직입니다.|쉬지 못해 지칩니다.', cold: '움직임이 느리고 얕아집니다.', heat: '숨이 빨라져 더 자주 움직입니다.', fasting: '오래 굶으면 다른 근육처럼 약해집니다.', exercise: '평소보다 몇 배 더 일합니다.' } },
  skin: { sys: 'skin', name: '피부', cell: 'skin', fn: '몸을 덮어 물과 세균을 막고, 땀과 혈류로 체온을 조절합니다. 가장 큰 기관입니다.', sens: { water: .6, oxygen: .55, cold: .95, heat: .8, exercise: .4 },
    fx: { water: '건조하고 탄력이 줄어듭니다.|집어 올리면 그대로 서 있고 눈 밑이 꺼집니다.', oxygen: '입술과 손끝이 푸르스름해집니다.|온몸이 푸르게 보입니다.', cold: '하얗게 질리고 소름이 돋습니다.|차갑고 감각이 없으며 동상이 생길 수 있습니다.', heat: '붉어지고 땀이 흐릅니다.|뜨겁고, 땀이 멈춰 마르기도 합니다.', exercise: '붉어지고 땀을 냅니다.' } },
  spleen: { sys: 'lymph', name: '지라(비장)', cell: 'immune', fn: '늙은 적혈구를 거르고 피 속의 병원체를 감시합니다.', sens: { water: .35, oxygen: .5, cold: .3, heat: .3, fasting: .3, exercise: .5 },
    fx: { water: '혈류가 줄어듭니다.', oxygen: '수축해 저장한 적혈구를 내보냅니다.', cold: '백혈구를 붙잡아 두어 핏속 백혈구가 줄어듭니다.', heat: '혈류를 피부에 양보합니다.', fasting: '백혈구 수를 줄입니다.', exercise: '수축해 적혈구를 핏속에 보탭니다.' } },
  thymus: { sys: 'lymph', name: '가슴샘', cell: 'immune', fn: 'T세포를 가르치는 학교입니다. 사춘기 뒤로 점점 지방으로 바뀝니다.', sens: { oxygen: .25, cold: .2, heat: .2, fasting: .65 },
    fx: { oxygen: '스트레스 호르몬으로 T세포 생산이 줄어듭니다.', cold: '스트레스 호르몬의 영향을 받습니다.', heat: '스트레스 호르몬의 영향을 받습니다.', fasting: '굶주림에 민감해 빠르게 작아집니다.' } },
  lymph: { sys: 'lymph', name: '림프절과 림프관', cell: 'immune', fn: '조직에서 샌 액체를 모아 거르고 다시 피로 돌려보냅니다.', sens: { water: .5, cold: .4, heat: .35, fasting: .4, exercise: .4 },
    fx: { water: '조직액이 줄어 림프 흐름이 느려집니다.', cold: '림프관의 움직임이 느려집니다.', heat: '손발이 붓고 림프 흐름이 늘어납니다.', fasting: '새 면역세포를 덜 만듭니다.', exercise: '근육이 짜 주어 흐름이 몇 배로 늘어납니다.' } },
  mouth: { sys: 'digestive', name: '혀, 침샘, 잇몸', cell: 'gland', fn: '음식을 맛보고 섞으며, 침으로 소화를 시작합니다.', sens: { water: .8, heat: .45, exercise: .3 },
    fx: { water: '침이 줄어 입이 마릅니다.|혀가 갈라지고 삼키기 어렵습니다.', heat: '침이 줄고 갈증이 심해집니다.', exercise: '침이 줄고 끈끈해집니다.' } },
  esophagus: { sys: 'digestive', name: '식도', cell: 'gut', fn: '근육의 물결로 음식을 위로 내려보냅니다.', sens: { water: .3, cold: .25, fasting: .2 },
    fx: { water: '매끄럽지 않아 삼키기 뻑뻑합니다.', cold: '물결 운동이 느려집니다.', fasting: '때때로 청소하듯 물결 운동을 합니다.' } },
  stomach: { sys: 'digestive', name: '위', cell: 'gland', fn: '강한 산과 효소로 음식을 죽처럼 만듭니다.', sens: { water: .4, oxygen: .45, cold: .4, heat: .4, fasting: .6, exercise: .45 },
    fx: { water: '위산과 점액 분비가 줄어듭니다.', oxygen: '비우는 속도가 느려져 메스껍습니다.', cold: '움직임이 느려집니다.|점막에 작은 헌데가 생길 수 있습니다.', heat: '혈류가 줄어 속이 메스껍습니다.', fasting: '비어서 꼬르륵거리며 강하게 수축합니다.', exercise: '혈류가 줄어 소화를 미룹니다.' } },
  smallbowel: { sys: 'digestive', name: '작은창자', cell: 'gut', fn: '6 m 안팎의 길이와 융모로 영양과 물을 대부분 흡수합니다.', sens: { water: .5, oxygen: .5, cold: .4, heat: .55, fasting: .55, exercise: .45 },
    fx: { water: '물을 더 힘껏 흡수합니다.', oxygen: '흡수력이 떨어져 배가 불편합니다.', cold: '움직임이 느려집니다.|거의 멈춰 배가 부풉니다.', heat: '혈류가 줄어 설사나 복통이 올 수 있습니다.|장벽이 약해져 독소가 핏속으로 새어 듭니다.', fasting: '청소 물결만 남고 점막이 얇아지기 시작합니다.', exercise: '혈류가 줄어 옆구리나 배가 아플 수 있습니다.' } },
  largebowel: { sys: 'digestive', name: '큰창자', cell: 'gut', fn: '남은 물을 거두고 변을 만듭니다. 수십조 마리의 세균이 삽니다.', sens: { water: .7, oxygen: .3, cold: .35, heat: .3, fasting: .4 },
    fx: { water: '물을 끝까지 거둬 변이 딱딱해집니다.', oxygen: '가스가 차고 불편합니다.', cold: '움직임이 줄어듭니다.', heat: '물을 더 거두려 합니다.', fasting: '세균이 먹을 섬유가 줄어 균형이 바뀝니다.' } },
  liver: { sys: 'digestive', name: '간', cell: 'liver', fn: '영양을 저장하고 독을 풀고 쓸개즙과 혈장 단백질을 만듭니다.', sens: { water: .35, oxygen: .6, cold: .5, heat: .7, fasting: .85, exercise: .4 },
    fx: { water: '혈류가 줄어 해독이 느려집니다.', oxygen: '젖산을 처리하는 능력이 떨어집니다.|산소가 모자란 세포가 죽어 간 수치가 오릅니다.', cold: '약과 술을 분해하는 속도가 느려집니다.', heat: '열을 많이 내는 기관이라 먼저 뜨거워집니다.|열사병에서 크게 손상되는 기관입니다.', fasting: '저장한 글리코겐을 풀어 혈당을 지킵니다.|저장분이 바닥나 포도당을 새로 만들고 케톤체를 냅니다.', exercise: '포도당을 내보내고 젖산을 다시 포도당으로 바꿉니다.' } },
  gallbladder: { sys: 'digestive', name: '쓸개와 쓸개길', cell: 'gut', fn: '쓸개즙을 모아 졸였다가 기름진 음식이 오면 내보냅니다.', sens: { water: .3, fasting: .5 },
    fx: { water: '쓸개즙이 더 진해집니다.', fasting: '비울 일이 없어 쓸개즙이 고이고 진해집니다.' } },
  pancreas: { sys: 'digestive', name: '이자(췌장)', cell: 'gland', fn: '소화효소를 창자로, 인슐린과 글루카곤을 피로 내보냅니다. 내분비계통에도 속합니다.', sens: { water: .25, oxygen: .4, cold: .4, heat: .3, fasting: .75, exercise: .45 },
    fx: { water: '소화액의 양이 줄어듭니다.', oxygen: '분비가 줄어듭니다.', cold: '인슐린 분비가 줄어 혈당이 오를 수 있습니다.', heat: '혈류가 줄어듭니다.', fasting: '인슐린을 줄이고 글루카곤을 늘립니다.', exercise: '인슐린을 줄여 혈당이 떨어지지 않게 합니다.' } },
  kidney: { sys: 'urinary', name: '콩팥(신장)', cell: 'tubule', fn: '하루 약 180 L를 걸러 1~2 L의 소변으로 줄입니다.', sens: { water: .95, oxygen: .6, cold: .55, heat: .7, fasting: .4, exercise: .4 },
    fx: { water: '물을 되돌려 받아 소변이 진하고 적어집니다.|걸러 낼 피가 모자라 소변이 거의 나오지 않습니다.', oxygen: '적혈구를 늘리는 호르몬을 냅니다.|거르는 기능이 떨어집니다.', cold: '몸통에 피가 몰려 소변이 늘어납니다.|혈압이 떨어져 소변이 줄어듭니다.', heat: '물을 아끼느라 소변을 줄입니다.|탈수와 근육 손상이 겹쳐 기능이 멈출 수 있습니다.', fasting: '포도당을 새로 만드는 일을 거들고 산을 내보냅니다.', exercise: '혈류를 근육에 양보해 소변이 줄어듭니다.' } },
  bladder: { sys: 'urinary', name: '요관과 방광', cell: 'gut', fn: '소변을 날라 모아 두었다가 내보냅니다.', sens: { water: .6, cold: .45, heat: .4 },
    fx: { water: '천천히 차고 소변 색이 짙어집니다.', cold: '빨리 차고 예민해져 자주 마렵습니다.', heat: '땀으로 물이 나가 천천히 찹니다.' } },
  male: { sys: 'reproductive', name: '남성 생식기관', cell: 'gland', fn: '고환은 정자와 테스토스테론을 만들고, 정낭과 전립샘은 정액을 만듭니다.', sens: { cold: .35, heat: .6, fasting: .45 },
    fx: { cold: '몸쪽으로 끌어올려 온도를 지킵니다.', heat: '정자는 체온보다 2~3℃ 낮은 곳에서 만들어집니다. 더우면 생산이 줄어듭니다.', fasting: '테스토스테론이 줄어듭니다.' } },
  female: { sys: 'reproductive', name: '여성 생식기관', cell: 'gland', fn: '난소는 난자와 호르몬을 만들고, 자궁은 태아를 키웁니다.', sens: { cold: .2, heat: .35, fasting: .55, exercise: .25 },
    fx: { cold: '몸속 깊이 있어 온도 변화가 작습니다.', heat: '혈류가 줄어듭니다.', fasting: '굶주림이 길어지면 배란이 멈출 수 있습니다.', exercise: '지나친 운동이 이어지면 주기가 흐트러질 수 있습니다.' } },
};

const PIECES = {
  clavicle: '빗장뼈(쇄골)', scapula: '어깨뼈(견갑골)', humerus: '위팔뼈(상완골)', radius: '노뼈(요골)', ulna: '자뼈(척골)', femur: '넙다리뼈(대퇴골)', tibia: '정강뼈(경골)', fibula: '종아리뼈(비골)', patella: '무릎뼈(슬개골)', 'hip bone': '볼기뼈(관골)',
  calcaneus: '발꿈치뼈', talus: '목말뼈', 'cuboid bone': '입방뼈', 'navicular bone': '발배뼈', 'medial cuneiform bone': '안쪽쐐기뼈', 'intermediate cuneiform bone': '중간쐐기뼈', 'lateral cuneiform bone': '가쪽쐐기뼈', 'wrist bones': '손목뼈', 'finger bones': '손가락뼈', 'toe bones': '발가락뼈',
  mandible: '아래턱뼈', maxilla: '위턱뼈', 'frontal bone': '이마뼈', 'parietal bone': '마루뼈', 'occipital bone': '뒤통수뼈', 'temporal bone': '관자뼈', 'sphenoid bone': '나비뼈', ethmoid: '벌집뼈', vomer: '보습뼈', 'zygomatic bone': '광대뼈', 'nasal bone': '코뼈', 'palatine bone': '입천장뼈', 'inferior nasal concha': '아래코선반', 'hyoid bone': '목뿔뼈', 'upper teeth': '윗니', 'lower teeth': '아랫니',
  atlas: '고리뼈(제1목뼈)', axis: '중쇠뼈(제2목뼈)', sacrum: '엉치뼈', coccyx: '꼬리뼈', manubrium: '복장뼈자루', 'body of sternum': '복장뼈몸통', 'xiphoid process': '칼돌기',
  'pectoralis major': '큰가슴근', 'pectoralis minor': '작은가슴근', deltoid: '어깨세모근', 'serratus anterior': '앞톱니근', subclavius: '빗장밑근', 'transversus thoracis': '가슴가로근', 'intercostal muscles': '갈비사이근',
  trapezius: '등세모근', 'rhomboid major': '큰마름근', 'rhomboid minor': '작은마름근', 'levator scapulae': '어깨올림근', 'infraspinatus muscle': '가시아래근', supraspinatus: '가시위근', subscapularis: '어깨밑근', 'teres major': '큰원근', 'teres minor': '작은원근', 'latissimus dorsi': '넓은등근', 'serratus posterior inferior': '아래뒤톱니근', 'serratus posterior superior': '위뒤톱니근',
  'iliocostalis lumborum': '허리엉덩갈비근', 'iliocostalis thoracis': '등엉덩갈비근', 'iliocostalis cervicis': '목엉덩갈비근', 'longissimus thoracis': '등가장긴근', 'longissimus cervicis': '목가장긴근', 'longissimus capitis': '머리가장긴근', 'deep back muscles': '깊은 등근육', 'psoas major': '큰허리근', 'quadratus lumborum': '허리네모근', iliacus: '엉덩근',
  'external oblique': '배바깥빗근', 'linea alba': '백색선', 'external anal sphincter': '바깥항문조임근', coccygeus: '꼬리근', iliococcygeus: '엉덩꼬리근', pubococcygeus: '두덩꼬리근', puborectalis: '두덩곧창자근',
  'biceps brachii': '위팔두갈래근', 'triceps brachii': '위팔세갈래근', brachialis: '위팔근', coracobrachialis: '부리위팔근', brachioradialis: '위팔노근', anconeus: '팔꿈치근', supinator: '손뒤침근', 'pronator teres': '원엎침근', 'pronator quadratus': '네모엎침근', 'palmaris longus': '긴손바닥근',
  'flexor carpi radialis': '노쪽손목굽힘근', 'flexor carpi ulnaris': '자쪽손목굽힘근', 'flexor digitorum profundus': '깊은손가락굽힘근', 'flexor digitorum superficialis': '얕은손가락굽힘근', 'flexor pollicis longus': '긴엄지굽힘근', 'extensor carpi radialis brevis': '짧은노쪽손목폄근', 'extensor carpi radialis longus': '긴노쪽손목폄근', 'extensor carpi ulnaris': '자쪽손목폄근', 'extensor digitorum': '손가락폄근', 'extensor digiti minimi': '새끼폄근', 'extensor indicis': '집게폄근', 'extensor pollicis longus': '긴엄지폄근', 'extensor pollicis brevis': '짧은엄지폄근', 'abductor pollicis longus': '긴엄지벌림근', 'adductor pollicis': '엄지모음근', 'opponens pollicis': '엄지맞섬근', 'hand muscles': '손 근육', 'interosseous membrane': '뼈사이막', wrist: '손목굽힘근지지띠',
  'gluteus maximus': '큰볼기근', 'gluteus medius': '중간볼기근', 'gluteus minimus': '작은볼기근', piriformis: '궁둥구멍근', 'gemellus superior': '위쌍둥이근', 'gemellus inferior': '아래쌍둥이근', 'obturator internus': '속폐쇄근', 'obturator externus': '바깥폐쇄근', 'quadratus femoris': '넙다리네모근', 'tensor fasciae latae': '넙다리근막긴장근', 'iliotibial tract': '엉덩정강띠', sartorius: '넙다리빗근', gracilis: '두덩정강근', pectineus: '두덩근', 'adductor longus': '긴모음근', 'adductor brevis': '짧은모음근', 'adductor magnus': '큰모음근', 'adductor minimus': '작은모음근',
  'rectus femoris': '넙다리곧은근', 'vastus lateralis': '가쪽넓은근', 'vastus medialis': '안쪽넓은근', 'vastus intermedius': '중간넓은근', 'biceps femoris': '넙다리두갈래근', semitendinosus: '반힘줄근', semimembranosus: '반막근',
  gastrocnemius: '장딴지근', soleus: '가자미근', plantaris: '장딴지빗근', popliteus: '오금근', 'calcaneal tendon': '아킬레스힘줄', 'tibialis anterior': '앞정강근', 'tibialis posterior': '뒤정강근', 'fibularis longus': '긴종아리근', 'fibularis brevis': '짧은종아리근', 'fibularis tertius': '셋째종아리근', 'extensor digitorum longus': '긴발가락폄근', 'extensor digitorum brevis': '짧은발가락폄근', 'extensor hallucis longus': '긴엄지발가락폄근', 'extensor hallucis brevis': '짧은엄지발가락폄근', 'flexor digitorum longus': '긴발가락굽힘근', 'flexor digitorum brevis': '짧은발가락굽힘근', 'flexor hallucis longus': '긴엄지발가락굽힘근', 'flexor hallucis brevis': '짧은엄지발가락굽힘근', 'flexor accessorius': '발바닥네모근', 'abductor hallucis': '엄지발가락벌림근', 'adductor hallucis': '엄지발가락모음근', 'foot muscles': '발 근육',
  sternocleidomastoid: '목빗근', platysma: '넓은목근', 'scalenus anterior': '앞목갈비근', 'scalenus medius': '중간목갈비근', 'scalenus posterior': '뒤목갈비근', 'splenius capitis': '머리널판근', 'splenius cervicis': '목널판근', 'semispinalis capitis': '머리반가시근', 'semispinalis cervicis': '목반가시근', sternohyoid: '복장목뿔근', sternothyroid: '복장방패근', thyrohyoid: '방패목뿔근', omohyoid: '어깨목뿔근', digastric: '두힘살근', mylohyoid: '턱목뿔근', stylohyoid: '붓목뿔근', 'deep neck muscles': '깊은 목근육',
  'cerebral hemisphere': '대뇌반구', 'hypothalamus and pituitary': '시상하부와 뇌하수체', 'pineal gland': '솔방울샘', 'spinal cord': '척수', 'cauda equina': '말총', 'spinal nerves': '척수신경', 'intercostal nerves': '갈비사이신경', 'arm nerves': '팔신경얼기와 팔의 신경', 'leg nerves': '궁둥신경과 다리의 신경', 'cranial nerves': '뇌신경', eye: '눈', ear: '귀', 'adrenal gland': '부신', 'thyroid gland': '갑상샘',
  'heart atria': '심방', 'heart ventricles': '심실', 'coronary vessels': '심장동맥과 심장정맥', 'pulmonary vessels': '폐혈관', 'visceral vessels': '내장 혈관과 문맥', 'head arteries': '머리의 동맥', 'arm arteries': '팔의 동맥', 'leg arteries': '다리의 동맥', 'trunk arteries': '대동맥과 몸통의 동맥', 'head veins': '머리의 정맥', 'arm veins': '팔의 정맥', 'leg veins': '다리의 정맥', 'trunk veins': '대정맥과 몸통의 정맥',
  larynx: '후두', 'nasal cartilages': '코연골', 'trachea and bronchi': '기관과 기관지', lung: '폐', skin: '피부', spleen: '지라', 'thoracic duct': '가슴림프관', 'lymph nodes': '림프절', 'lymph vessels': '림프관',
  esophagus: '식도', stomach: '위', duodenum: '샘창자(십이지장)', jejunum: '빈창자', ileum: '돌창자', colon: '잘록창자', rectum: '곧창자', kidney: '콩팥', ureter: '요관', 'urinary bladder': '방광', uterus: '자궁', ovary: '난소', 'uterine tube': '자궁관',
};
const ORDER = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const NTH = [['cervical vertebra', '목뼈'], ['thoracic vertebra', '등뼈'], ['lumbar vertebra', '허리뼈'], ['costal cartilage', '갈비연골'], ['rib', '갈비뼈'], ['metacarpal bone', '손허리뼈'], ['metatarsal bone', '발허리뼈']];

// Korean name of one mesh from its group and English name.
export function pieceName({ g, n }) {
  const [, side, rest] = /^(?:(left|right) )?(.*)$/.exec(n.toLowerCase());
  const nth = NTH.find(([en]) => rest.endsWith(en));
  const name = PIECES[rest] ?? (nth && `제${ORDER.indexOf(rest.split(' ')[0]) + 1}${nth[1]}`) ?? (rest === g ? ORGANS[g].name : n);
  return (side ? { left: '왼쪽 ', right: '오른쪽 ' }[side] : '') + name;
}
