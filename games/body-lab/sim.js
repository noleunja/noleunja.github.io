// Physiology model: given steady conditions, returns vital signs and how strongly each stress acts.
// Teaching approximation for a resting 70 kg adult. Sources for the curve shapes:
// oxygen saturation: Severinghaus 1979; alveolar gas equation; hypothermia stages: Swiss system (35/32/28 °C).
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));

export const NORMAL = { water: 0, oxygen: 21, ambient: 24, fasting: 4, exercise: 0 };
export const RANGE = { water: [0, 12], oxygen: [8, 21], ambient: [-20, 50], fasting: [0, 72], exercise: [0, 100] };
export const FACTORS = ['water', 'oxygen', 'cold', 'heat', 'fasting', 'exercise'];

// Oxygen saturation (%) from arterial pO2 (mmHg); cold blood holds oxygen tighter, warm blood lets go sooner.
export function saturation(pO2, core = 37) {
  const p = Math.max(pO2, 1) * 10 ** (0.024 * (37 - core));
  return 100 / (23400 / (p ** 3 + 150 * p) + 1);
}
// Altitude (m) whose air has the same inspired oxygen pressure.
export const altitude = (oxygen) => Math.max(0, 44330 * (1 - ((oxygen / 20.95 * 713 + 47) / 760) ** 0.1903));

export function body({ water, oxygen, ambient, fasting, exercise }) {
  const work = exercise / 100;
  // Core temperature after about two hours in light clothes.
  const chill = Math.max(0, 15 - ambient - 12 * work);
  const swelter = Math.max(0, ambient - 34 + 8 * work);
  const core = clamp(37 - 0.0065 * chill ** 2 + 0.08 * swelter * (1 + 0.25 * water) + 0.9 * work * (chill ? 0 : 1), 27, 43);
  const coldness = clamp(35 - core, 0, 10); // degrees into hypothermia, where drive to breathe and beat fades

  // Low arterial oxygen drives breathing, which in turn lowers CO2 and wins some oxygen back.
  let paCO2 = 40, paO2 = 95;
  for (let i = 0; i < 30; i++) {
    paO2 = Math.max(12, oxygen / 100 * 713 - paCO2 / 0.8 - 5);
    paCO2 += (40 - 14 * clamp((62 - paO2) / 30) - paCO2) * 0.4;
  }
  const spo2 = saturation(paO2, core);
  const hypoxia = clamp((96 - spo2) / 46);

  const glycogen = 100 * Math.exp(-fasting / 14) * (1 - 0.35 * work);
  const glucose = clamp(92 - 22 * clamp((fasting - 6) / 50) - 10 * work * clamp((fasting - 8) / 24), 45, 140);
  const ketone = 0.1 + 4 * clamp((fasting - 14) / 58) ** 1.3 + 0.3 * work;

  const shiver = 100 * clamp((36.8 - core) / 1.6) * clamp((core - 31) / 2.5);
  const heart = clamp((70 + 4 * water + 48 * hypoxia + 105 * work + 10 * Math.max(0, core - 37) + 0.18 * shiver) * (1 - 0.075 * coldness), 25, 195);
  const dry = Math.max(0, water - 5);
  const systolic = clamp(118 + 45 * work + 10 * clamp((37 - core) / 2) - 6 * dry - 5 * Math.max(0, core - 39) - 6 * Math.max(0, coldness - 2), 50, 200);
  const diastolic = clamp(77 + 5 * clamp((37 - core) / 2) - 3.5 * dry - 4 * Math.max(0, coldness - 2), 30, 110);
  const breath = clamp((14 + 14 * hypoxia + 26 * work + 2.5 * Math.max(0, core - 37.5) + 0.03 * shiver) * (1 - 0.07 * coldness), 4, 60);
  const osmolality = 288 + 4.2 * water;
  // Antidiuretic hormone reaches full effect near 295-300 mOsm/kg; cold pushes blood inward and raises urine output.
  const adh = clamp((osmolality - 284) / 14);
  const urine = clamp((1.35 - 1.15 * adh) * (1 + 0.8 * clamp((18 - ambient) / 30) * (1 - adh)) * (1 - 0.5 * work) * clamp((systolic - 50) / 45), 0, 3);
  const sweat = clamp(0.9 * work + 0.05 * swelter, 0, 1.6) * (1 - 0.05 * water);
  const awareness = clamp(100 - 2.2 * Math.max(0, 74 - spo2) - 11 * Math.max(0, 35 - core) - 22 * Math.max(0, core - 39.5) - 9 * Math.max(0, water - 6) - 2 * Math.max(0, 60 - glucose) - 1.5 * Math.max(0, 80 - systolic), 0, 100);

  const stress = {
    water: clamp(water / 11),
    oxygen: hypoxia,
    cold: Math.max(clamp((36.6 - core) / 7), 0.4 * clamp((18 - ambient) / 30)),
    heat: Math.max(clamp((core - 37.8) / 3.2), 0.4 * clamp((ambient - 30) / 15)),
    fasting: clamp((fasting - 6) / 66),
    exercise: work,
  };
  return { core, spo2, paO2, heart, systolic, diastolic, breath, glucose, glycogen, ketone, osmolality, adh, urine, sweat, shiver, awareness, stress };
}

export function condition(v) {
  if (v.awareness < 25) return ['critical', '의식 소실, 생명 위험'];
  if (v.awareness < 75) return ['danger', '위험, 의식 흐려짐'];
  if (Object.entries(v.stress).some(([k, s]) => k !== 'exercise' && s > 0.42)) return ['strain', '부담이 큼'];
  if (Object.values(v.stress).some((s) => s > 0.12)) return ['adapt', '몸이 적응하는 중'];
  return ['steady', '안정'];
}

// How hard an organ is hit, 0 to 1. `sens` is its sensitivity to each factor.
export const load = (sens, stress) => 1 - FACTORS.reduce((left, f) => left * (1 - clamp((sens[f] ?? 0) * stress[f])), 1);

// Missions. `lock` conditions cannot be changed; `goal` must hold for two seconds.
export const MISSIONS = [
  { title: '물을 아끼는 콩팥', brief: '의식을 90% 이상으로 유지하면서 소변을 0.5 mL/분 아래로 줄여 보세요.', start: {}, lock: ['ambient', 'exercise'],
    goal: (v) => v.urine < 0.5 && v.awareness >= 90, hint: '몸에 물이 부족해지면 콩팥이 물을 되돌려 받습니다.',
    why: '체액이 1~2%만 줄어도 뇌하수체가 항이뇨호르몬을 내보냅니다. 집합관 세포에 물 통로(아쿠아포린-2)가 늘어나 소변이 진하고 적어집니다.' },
  { title: '높은 산에 오르다', brief: '산소포화도를 80~88% 사이에 맞춰 보세요. 몸이 어떻게 버티는지 보세요.', start: {}, lock: ['water', 'fasting', 'ambient'],
    goal: (v) => v.spo2 >= 80 && v.spo2 <= 88, hint: '들이마시는 산소를 천천히 낮춰 보세요. 곡선이 어느 순간 가팔라집니다.',
    why: '헤모글로빈의 산소 결합 곡선은 S자 모양입니다. 처음에는 거의 변하지 않다가 산소 분압이 60 mmHg 아래로 내려가면 포화도가 급격히 떨어집니다. 그래서 숨과 심박이 함께 빨라집니다.' },
  { title: '떨림의 한계', brief: '근육 떨림을 95% 이상으로 끌어올려 보세요. 더 춥다고 더 떨까요?', start: {}, lock: ['exercise', 'water', 'oxygen'],
    goal: (v) => v.shiver >= 95, hint: '너무 추우면 오히려 떨림이 줄어듭니다. 체온 34~35℃ 부근을 노려 보세요.',
    why: '떨림은 근육이 ATP를 태워 열을 내는 반응입니다. 체온이 32℃ 아래로 내려가면 연료와 신경 조절이 무너져 떨림이 멈춥니다. 떨림이 멈추면 더 위험하다는 신호입니다.' },
  { title: '한겨울 조난', brief: '체온이 떨어진 조난자입니다. 기온은 바꿀 수 없습니다. 체온을 36.5℃ 위로 올리세요.', start: { ambient: -1, fasting: 10 }, lock: ['ambient'],
    goal: (v) => v.core >= 36.5, hint: '기온을 못 바꾼다면 몸 안에서 열을 만들어야 합니다.',
    why: '움직이는 근육은 쓰는 에너지의 대부분을 열로 내놓습니다. 가벼운 저체온에서는 움직임이 도움이 됩니다. 실제로 심한 저체온이면 움직이게 하지 말고 바로 구조를 요청해야 합니다.' },
  { title: '폭염 속 달리기', brief: '열사병 직전의 달리기 선수입니다. 기온은 그대로 40℃입니다. 체온 37.8℃ 아래, 심박 90 아래로 낮추세요.', start: { ambient: 40, water: 6, exercise: 70 }, lock: ['ambient'],
    goal: (v) => v.core < 37.8 && v.heart < 90, hint: '열을 만드는 것을 멈추고, 땀의 재료를 채워 주세요.',
    why: '땀이 마르며 열을 가져가려면 물이 필요합니다. 탈수되면 땀과 피부 혈류가 줄어 체온이 더 빨리 오릅니다. 멈추기와 수분 보충이 함께 필요한 이유입니다.' },
  { title: '연료를 바꿔라', brief: '혈당을 70 mg/dL 이상으로 지키면서 케톤을 1.0 mmol/L 위로 올려 보세요.', start: {}, lock: ['water', 'oxygen', 'ambient'],
    goal: (v) => v.ketone >= 1 && v.glucose >= 70, hint: '간의 글리코겐이 바닥나는 시간을 넘겨 보세요. 운동은 혈당을 더 빨리 씁니다.',
    why: '하루쯤 굶으면 간 글리코겐이 바닥납니다. 간은 아미노산 등으로 포도당을 새로 만들고, 지방산으로 케톤체를 만들어 뇌에 연료를 나눠 줍니다.' },
  { title: '심장 최대 출력', brief: '의식 90% 이상, 체온 38.5℃ 아래를 지키면서 심박을 165회 위로 올리세요.', start: {}, lock: ['water', 'oxygen'],
    goal: (v) => v.heart >= 165 && v.awareness >= 90 && v.core < 38.5, hint: '더우면 심박은 오르지만 체온도 오릅니다. 시원한 곳에서 뛰어 보세요.',
    why: '운동하면 심장은 분당 5 L에서 20 L 넘게까지 피를 내보냅니다. 더울 때는 피부로도 피를 보내야 해서 같은 운동에도 심장이 더 힘듭니다.' },
  { title: '복합 위기', brief: '고산, 추위, 탈수, 굶주림이 겹쳤습니다. 산소와 기온은 바꿀 수 없습니다. 상태를 의식 95% 이상, 체온 36℃ 이상으로 되돌리세요.', start: { oxygen: 11.5, ambient: -8, water: 9, fasting: 60, exercise: 0 }, lock: ['oxygen', 'ambient'],
    goal: (v) => v.awareness >= 95 && v.core >= 36, hint: '물, 음식, 움직임 중 무엇이 의식과 체온을 가장 크게 바꾸는지 하나씩 바꿔 보세요.',
    why: '스트레스는 더해지는 것이 아니라 서로를 키웁니다. 탈수는 혈압을, 추위는 산소를 조직에 내려놓는 능력을 떨어뜨립니다. 하나만 풀어도 나머지를 버틸 여유가 생깁니다.' },
];
