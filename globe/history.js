// World history for Live Earth (?mode=history). Text arrays are [한국어, English, Español, 日本語].
// `ca` marks an approximate or traditional date. Years before 1 are BCE (-221 = 221 BCE).
export const ERAS = [
  { to: 500, name: ['고대', 'Ancient', 'Antigua', '古代'] },
  { to: 1450, name: ['중세', 'Medieval', 'Media', '中世'] },
  { to: 1750, name: ['근세', 'Early modern', 'Moderna', '近世'] },
  { to: 1914, name: ['근대', 'Age of revolutions', 'Revoluciones', '近代'] },
  { to: Infinity, name: ['현대', 'Contemporary', 'Contemporánea', '現代'] },
];

const e = (year, lat, lon, title, text, ca = false) => ({ year, lat, lon, title, text, ca, era: ERAS.findIndex((era) => year < era.to) });

export const EVENTS = [
  e(-3200, 31.32, 45.64, ['문자의 탄생', 'Writing begins', 'Nace la escritura', '文字の誕生'], [
    '수메르의 도시 우루크에서 곡식과 가축을 기록하려고 점토판에 기호를 새겼습니다. 이 기호가 쐐기문자로 발전하면서 법과 역사, 문학을 글로 남길 수 있게 되었습니다.',
    'In the Sumerian city of Uruk, people pressed signs into clay to keep track of grain and livestock. The signs grew into cuneiform, which made it possible to write down laws, history and literature.',
    'En la ciudad sumeria de Uruk se grababan signos en arcilla para contabilizar grano y ganado. De ellos surgió la escritura cuneiforme, que permitió fijar leyes, historia y literatura.',
    'シュメールの都市ウルクで、穀物や家畜を記録するため粘土板に記号が刻まれました。これが楔形文字へ発展し、法律や歴史、文学を書き残せるようになりました。'], true),
  e(-2560, 29.98, 31.13, ['기자의 대피라미드', 'Great Pyramid of Giza', 'Gran Pirámide de Guiza', 'ギザの大ピラミッド'], [
    '이집트의 파라오 쿠푸의 무덤으로 지어졌습니다. 수많은 노동자를 먹이고 조직할 만큼 강한 중앙 권력이 있었음을 보여 줍니다.',
    'Built as the tomb of the pharaoh Khufu. It shows a central state strong enough to feed and organise a vast workforce.',
    'Se construyó como tumba del faraón Keops. Muestra un Estado central capaz de alimentar y organizar a una enorme mano de obra.',
    'ファラオ、クフの墓として建てられました。膨大な労働者を養い、組織できる強い中央権力があったことを示しています。'], true),
  e(-2500, 27.33, 68.14, ['인더스 문명의 도시', 'Cities of the Indus', 'Las ciudades del Indo', 'インダス文明の都市'], [
    '모헨조다로에는 반듯한 도로와 벽돌집, 하수 시설이 있었습니다. 인더스 문자는 아직 해독되지 않아 이곳 사람들의 정치와 종교는 많은 부분이 수수께끼로 남아 있습니다.',
    'Mohenjo-daro had a planned street grid, brick houses and drains. The Indus script is still undeciphered, so much about its politics and religion remains unknown.',
    'Mohenjo-Daro tenía calles planificadas, casas de ladrillo y desagües. La escritura del Indo sigue sin descifrarse, así que se sabe poco de su política y su religión.',
    'モヘンジョダロには整った街路、れんがの家、排水設備がありました。インダス文字は未解読で、政治や宗教の多くは謎のままです。'], true),
  e(-1750, 32.54, 44.42, ['함무라비 법전', 'Code of Hammurabi', 'Código de Hammurabi', 'ハンムラビ法典'], [
    '바빌론의 왕 함무라비가 280여 개의 판결 조항을 돌기둥에 새겼습니다. “눈에는 눈”으로 유명하지만, 신분에 따라 벌이 달랐습니다.',
    'King Hammurabi of Babylon had some 280 rulings carved on a stone pillar. It is famous for “an eye for an eye”, yet the penalties differed by social class.',
    'Hammurabi, rey de Babilonia, hizo grabar unas 280 normas en una estela. Es célebre por el «ojo por ojo», aunque las penas variaban según la clase social.',
    'バビロンの王ハンムラビが約280の条文を石柱に刻ませました。「目には目を」で有名ですが、罰は身分によって異なりました。'], true),
  e(-776, 37.64, 21.63, ['고대 올림픽', 'Ancient Olympics', 'Juegos Olímpicos antiguos', '古代オリンピック'], [
    '전승에 따르면 올림피아에서 제우스에게 바치는 첫 경기가 열렸습니다. 흩어져 다투던 그리스 도시국가들이 4년마다 모여 같은 문화를 확인하는 자리였습니다.',
    'By tradition, the first games in honour of Zeus were held at Olympia. Every four years they drew the rival Greek city-states together around a shared culture.',
    'Según la tradición, en Olimpia se celebraron los primeros juegos en honor a Zeus. Cada cuatro años reunían a las polis griegas rivales en torno a una cultura común.',
    '伝承では、オリンピアでゼウスにささげる最初の競技会が開かれました。争い合うギリシャの都市国家が4年ごとに集まり、共通の文化を確かめる場でした。'], true),
  e(-508, 37.97, 23.73, ['아테네 민주정', 'Athenian democracy', 'Democracia ateniense', 'アテネの民主政'], [
    '클레이스테네스의 개혁으로 시민이 민회에서 직접 나랏일을 정하는 길이 열렸습니다. 다만 여성과 노예, 외국인은 참여할 수 없었습니다.',
    'The reforms of Cleisthenes opened the way for citizens to decide public affairs directly in the assembly. Women, enslaved people and foreigners were excluded.',
    'Las reformas de Clístenes permitieron que los ciudadanos decidieran los asuntos públicos en la asamblea. Mujeres, esclavos y extranjeros quedaban excluidos.',
    'クレイステネスの改革により、市民が民会で国政を直接決める道が開かれました。ただし女性や奴隷、外国人は参加できませんでした。'], true),
  e(-450, 24.7, 84.99, ['불교의 시작', 'Buddhism begins', 'Nace el budismo', '仏教の始まり'], [
    '싯다르타 고타마가 보드가야에서 깨달음을 얻었다고 전해집니다. 신분보다 수행을 중시한 가르침은 교역로를 따라 아시아 전역으로 퍼졌습니다. 정확한 연대는 학자마다 다릅니다.',
    'Siddhartha Gautama is said to have reached enlightenment at Bodh Gaya. His teaching valued practice over birth and spread across Asia along trade routes. Scholars disagree on the exact date.',
    'Se cuenta que Siddhartha Gautama alcanzó la iluminación en Bodh Gaya. Su enseñanza, que valoraba la práctica por encima del nacimiento, se extendió por Asia. La fecha exacta se discute.',
    'シッダールタ・ゴータマがブッダガヤで悟りを開いたと伝えられます。身分より修行を重んじる教えは交易路に沿ってアジア各地へ広まりました。正確な年代には諸説あります。'], true),
  e(-331, 31.2, 29.92, ['알렉산드리아 건설', 'Alexandria founded', 'Fundación de Alejandría', 'アレクサンドリア建設'], [
    '알렉산드로스 대왕이 이집트에 자기 이름을 딴 도시를 세웠습니다. 그의 정복으로 그리스와 서아시아 문화가 섞인 헬레니즘 시대가 열렸고, 이 도시는 학문의 중심지가 되었습니다.',
    'Alexander the Great founded a city bearing his name in Egypt. His conquests opened the Hellenistic age, blending Greek and West Asian cultures, and the city became a centre of learning.',
    'Alejandro Magno fundó en Egipto una ciudad con su nombre. Sus conquistas abrieron la época helenística, mezcla de culturas griega y asiática, y la ciudad fue un gran centro del saber.',
    'アレクサンドロス大王がエジプトに自分の名を冠した都市を築きました。征服によってギリシャと西アジアの文化が融合するヘレニズム時代が始まり、この都市は学問の中心となりました。']),
  e(-221, 34.33, 108.71, ['진의 중국 통일', 'Qin unifies China', 'Qin unifica China', '秦の中国統一'], [
    '진왕 정이 여러 나라를 정복하고 스스로 시황제라 칭했습니다. 문자와 화폐, 도량형을 통일해 이후 중국 왕조의 틀을 만들었습니다.',
    'The king of Qin conquered the rival states and took the title First Emperor. Standard writing, coinage and measures set the pattern for later Chinese dynasties.',
    'El rey de Qin conquistó los Estados rivales y se proclamó Primer Emperador. Unificó escritura, moneda y medidas, base de las dinastías posteriores.',
    '秦王の政が諸国を征服し、始皇帝を名乗りました。文字、貨幣、度量衡を統一し、その後の中国王朝の枠組みをつくりました。']),
  e(-27, 41.89, 12.49, ['로마 제정의 시작', 'Rome becomes an empire', 'Roma se hace imperio', 'ローマ帝政の始まり'], [
    '옥타비아누스가 원로원에서 아우구스투스라는 칭호를 받고 사실상 첫 황제가 되었습니다. 이후 약 200년 동안 지중해 세계는 비교적 안정된 ‘로마의 평화’를 누렸습니다.',
    'The Senate gave Octavian the title Augustus, making him in effect the first emperor. The Mediterranean then had some 200 years of relative stability, the Pax Romana.',
    'El Senado otorgó a Octavio el título de Augusto, y fue de hecho el primer emperador. Siguieron unos 200 años de relativa estabilidad: la Pax Romana.',
    'オクタウィアヌスが元老院からアウグストゥスの称号を受け、事実上の初代皇帝となりました。以後約200年、地中海世界は比較的安定した「ローマの平和」を迎えます。']),
  e(30, 31.78, 35.23, ['기독교의 시작', 'Christianity begins', 'Nace el cristianismo', 'キリスト教の始まり'], [
    '예수가 예루살렘에서 처형된 뒤 제자들이 그의 가르침을 전하기 시작했습니다. 박해를 받던 기독교는 313년 로마에서 공인되었고 세계적인 종교로 자랐습니다.',
    'After Jesus was executed in Jerusalem, his followers began to spread his teaching. Once persecuted, Christianity was legalised in the Roman Empire in 313 and grew into a world religion.',
    'Tras la ejecución de Jesús en Jerusalén, sus seguidores difundieron su enseñanza. Perseguido al principio, el cristianismo fue legalizado en Roma en 313 y se hizo religión mundial.',
    'イエスがエルサレムで処刑された後、弟子たちがその教えを広め始めました。迫害を受けたキリスト教は313年にローマで公認され、世界宗教へと成長しました。'], true),
  e(105, 34.62, 112.45, ['종이의 개량', 'Paper is perfected', 'Se perfecciona el papel', '紙の改良'], [
    '후한의 채륜이 나무껍질과 헌 천으로 종이 만드는 법을 개량해 황제에게 보고했습니다. 값싼 종이는 이슬람 세계를 거쳐 유럽까지 전해져 지식의 확산을 도왔습니다.',
    'Cai Lun of the Han court reported an improved way to make paper from bark and rags. Cheap paper later reached the Islamic world and Europe, helping knowledge to spread.',
    'Cai Lun, de la corte Han, presentó un método mejorado para hacer papel con corteza y trapos. El papel barato llegó al mundo islámico y a Europa y ayudó a difundir el saber.',
    '後漢の蔡倫が樹皮やぼろ布から紙を作る方法を改良し、皇帝に報告しました。安価な紙はイスラム世界を経てヨーロッパに伝わり、知識の普及を助けました。']),
  e(476, 44.42, 12.2, ['서로마 제국의 멸망', 'Fall of the Western Roman Empire', 'Caída del Imperio romano de Occidente', '西ローマ帝国の滅亡'], [
    '게르만족 출신 장군 오도아케르가 라벤나에서 마지막 황제를 폐위했습니다. 서유럽은 여러 왕국으로 나뉘었지만, 동로마 제국은 약 천 년을 더 이어 갔습니다.',
    'The general Odoacer deposed the last western emperor at Ravenna. Western Europe split into many kingdoms, while the eastern empire lasted almost a thousand years more.',
    'El general Odoacro depuso en Rávena al último emperador de Occidente. Europa occidental se dividió en reinos, mientras el imperio de Oriente duró casi mil años más.',
    'ゲルマン系の将軍オドアケルがラヴェンナで最後の皇帝を退位させました。西ヨーロッパは諸王国に分かれましたが、東ローマ帝国はさらに約千年続きました。']),

  e(622, 24.47, 39.61, ['헤지라', 'The Hijra', 'La hégira', 'ヒジュラ'], [
    '무함마드와 신자들이 박해를 피해 메카에서 메디나로 옮겨 이슬람 공동체를 세웠습니다. 이슬람력은 이해를 첫해로 삼습니다.',
    'Muhammad and his followers left persecution in Mecca for Medina and founded a Muslim community there. The Islamic calendar counts from this year.',
    'Mahoma y sus seguidores dejaron La Meca, donde eran perseguidos, y fundaron en Medina una comunidad musulmana. El calendario islámico empieza ese año.',
    'ムハンマドと信者たちが迫害を逃れてメッカからメディナへ移り、イスラム共同体を築きました。イスラム暦はこの年を元年とします。']),
  e(676, 35.86, 129.22, ['신라의 삼국 통일', 'Silla unifies the Three Kingdoms', 'Silla unifica los Tres Reinos', '新羅の三国統一'], [
    '신라가 백제와 고구려에 이어 당의 군대까지 몰아내고 한반도 대부분을 통일했습니다. 북쪽에서는 698년 고구려 유민이 참여한 발해가 세워졌습니다.',
    'After the fall of Baekje and Goguryeo, Silla drove out the Tang army and united most of the Korean Peninsula. To the north, Balhae was founded in 698 with the help of Goguryeo refugees.',
    'Tras la caída de Baekje y Goguryeo, Silla expulsó al ejército Tang y unificó casi toda la península coreana. Al norte se fundó Balhae en 698, con refugiados de Goguryeo.',
    '百済と高句麗の滅亡後、新羅は唐の軍も退け、朝鮮半島の大部分を統一しました。北方では698年、高句麗の遺民も加わって渤海が建国されました。']),
  e(750, 17.22, -89.62, ['마야 문명의 전성기', 'The Maya at their height', 'Apogeo maya', 'マヤ文明の最盛期'], [
    '티칼 같은 마야 도시에는 거대한 신전 피라미드가 솟았습니다. 마야인은 숫자 0을 쓰고 정교한 달력과 고유한 문자를 발전시켰습니다.',
    'Great temple pyramids rose over Maya cities such as Tikal. The Maya used a zero and developed precise calendars and their own script.',
    'Grandes pirámides se alzaban en ciudades mayas como Tikal. Los mayas usaban el cero y crearon calendarios precisos y una escritura propia.',
    'ティカルなどのマヤ都市に巨大な神殿ピラミッドがそびえました。マヤの人々はゼロを用い、精密な暦と独自の文字を発展させました。'], true),
  e(762, 33.31, 44.37, ['바그다드 건설', 'Baghdad founded', 'Fundación de Bagdad', 'バグダード建設'], [
    '아바스 왕조가 새 수도 바그다드를 세웠습니다. 이곳에서 그리스와 인도, 페르시아의 책이 아랍어로 옮겨졌고 대수학과 의학, 천문학이 크게 발전했습니다.',
    'The Abbasid caliphate built its new capital at Baghdad. Greek, Indian and Persian works were translated into Arabic there, and algebra, medicine and astronomy flourished.',
    'El califato abasí construyó su nueva capital en Bagdad. Allí se tradujeron al árabe obras griegas, indias y persas, y florecieron el álgebra, la medicina y la astronomía.',
    'アッバース朝が新都バグダードを築きました。ギリシャ、インド、ペルシャの書物がアラビア語に訳され、代数学や医学、天文学が大きく発展しました。']),
  e(1021, 51.6, -55.53, ['바이킹의 북아메리카 도달', 'Vikings in North America', 'Vikingos en Norteamérica', 'バイキングの北米到達'], [
    '노르드인이 오늘날 캐나다 뉴펀들랜드의 랑스오메도스에 머물렀습니다. 나무의 나이테를 분석해 1021년에 이곳에서 나무를 베었음이 밝혀졌습니다. 콜럼버스보다 약 470년 앞섭니다.',
    'Norse people stayed at L’Anse aux Meadows in what is now Newfoundland, Canada. Tree-ring evidence shows they cut wood there in 1021, some 470 years before Columbus.',
    'Los nórdicos se establecieron en L’Anse aux Meadows, en la actual Terranova (Canadá). Los anillos de los árboles prueban que talaron madera allí en 1021, unos 470 años antes de Colón.',
    '北欧の人々が現在のカナダ、ニューファンドランドのランス・オ・メドーに滞在しました。年輪の分析から1021年に木を切ったことが判明しています。コロンブスより約470年前です。']),
  e(1099, 31.78, 35.23, ['제1차 십자군의 예루살렘 점령', 'First Crusade takes Jerusalem', 'La Primera Cruzada toma Jerusalén', '第1回十字軍のエルサレム占領'], [
    '교황의 호소로 떠난 유럽의 군대가 예루살렘을 점령하고 많은 주민을 학살했습니다. 약 200년간 이어진 전쟁은 깊은 상처를 남겼고, 한편으로 동서 교역을 넓혔습니다.',
    'European armies answering the pope’s call captured Jerusalem and massacred many inhabitants. Some two centuries of crusading left deep wounds, while trade between East and West also grew.',
    'Ejércitos europeos convocados por el papa tomaron Jerusalén y masacraron a muchos habitantes. Dos siglos de cruzadas dejaron hondas heridas, aunque también creció el comercio.',
    '教皇の呼びかけに応じたヨーロッパの軍がエルサレムを占領し、多くの住民を虐殺しました。約200年続いた遠征は深い傷を残す一方、東西の交易も広げました。']),
  e(1206, 48.8, 109.5, ['몽골 제국의 성립', 'The Mongol Empire', 'El Imperio mongol', 'モンゴル帝国の成立'], [
    '테무친이 몽골 부족들을 통합하고 오논강 근처에서 칭기즈 칸으로 추대되었습니다. 몽골은 큰 파괴를 가져왔지만, 유라시아를 하나의 교통망으로 이었습니다.',
    'Temüjin united the Mongol tribes and was proclaimed Genghis Khan near the Onon River. The conquests brought great destruction, yet also linked Eurasia in one travel network.',
    'Temuyín unió a las tribus mongolas y fue proclamado Gengis Kan cerca del río Onón. Las conquistas causaron gran destrucción, pero también conectaron Eurasia.',
    'テムジンがモンゴルの諸部族を統一し、オノン川の近くでチンギス・カンに推戴されました。征服は大きな破壊をもたらしましたが、ユーラシアを一つの交通網で結びました。']),
  e(1215, 51.44, -0.57, ['마그나 카르타', 'Magna Carta', 'Carta Magna', 'マグナ・カルタ'], [
    '잉글랜드의 존 왕이 러니미드에서 귀족들의 요구를 받아들였습니다. 왕도 법을 따라야 한다는 원칙은 훗날 의회 정치와 인권 사상의 밑거름이 되었습니다.',
    'King John of England accepted his barons’ demands at Runnymede. The principle that a king is also bound by law later fed into parliamentary government and ideas of rights.',
    'El rey Juan de Inglaterra aceptó en Runnymede las exigencias de sus barones. El principio de que también el rey está sujeto a la ley inspiró más tarde el parlamentarismo y los derechos.',
    'イングランドのジョン王がラニーミードで貴族の要求を受け入れました。王も法に従うという原則は、後の議会政治や人権思想の土台となりました。']),
  e(1324, 16.77, -3.01, ['만사 무사의 순례', 'Mansa Musa’s pilgrimage', 'La peregrinación de Mansa Musa', 'マンサ・ムーサの巡礼'], [
    '말리 제국의 왕 만사 무사가 엄청난 금을 가지고 메카로 순례를 떠났습니다. 사하라 교역으로 부유해진 말리의 팀북투는 이슬람 학문의 중심지로 성장했습니다.',
    'Mansa Musa, ruler of the Mali Empire, set out for Mecca with an immense amount of gold. Enriched by Saharan trade, Mali’s Timbuktu grew into a centre of Islamic learning.',
    'Mansa Musa, soberano del Imperio de Malí, peregrinó a La Meca con una inmensa cantidad de oro. Gracias al comercio sahariano, Tombuctú se convirtió en centro del saber islámico.',
    'マリ帝国の王マンサ・ムーサが莫大な金を携えてメッカへ巡礼に出ました。サハラ交易で栄えたマリのトンブクトゥは、イスラム学問の中心地に成長しました。']),
  e(1347, 38.19, 15.55, ['흑사병의 유럽 상륙', 'The Black Death reaches Europe', 'La peste negra llega a Europa', '黒死病のヨーロッパ上陸'], [
    '흑해에서 온 배가 시칠리아의 메시나에 닿으며 페스트가 퍼졌습니다. 몇 년 만에 유럽 인구의 3분의 1 이상이 숨졌고, 일손이 귀해지면서 장원 제도가 흔들렸습니다.',
    'Ships from the Black Sea brought plague to Messina in Sicily. Within a few years a third or more of Europeans had died, and scarce labour weakened the manorial system.',
    'Barcos del mar Negro llevaron la peste a Mesina, en Sicilia. En pocos años murió un tercio o más de los europeos, y la falta de mano de obra debilitó el sistema señorial.',
    '黒海から来た船がシチリアのメッシーナに着き、ペストが広がりました。数年でヨーロッパの人口の3分の1以上が亡くなり、労働力不足から荘園制が揺らぎました。']),
  e(1377, 36.64, 127.47, ['직지 인쇄', 'Jikji is printed', 'Se imprime el Jikji', '『直指』の印刷'], [
    '고려 청주의 흥덕사에서 금속활자로 불교 책 『직지』를 찍었습니다. 지금 남아 있는 금속활자 인쇄본 가운데 가장 오래된 책으로, 구텐베르크 성서보다 70여 년 앞섭니다.',
    'At Heungdeok Temple in Cheongju, Goryeo printers made the Buddhist book Jikji with metal type. It is the oldest surviving book printed that way, over 70 years older than the Gutenberg Bible.',
    'En el templo Heungdeok de Cheongju (Goryeo) se imprimió con tipos metálicos el libro budista Jikji. Es el más antiguo que se conserva, más de 70 años anterior a la Biblia de Gutenberg.',
    '高麗、清州の興徳寺で仏教書『直指』が金属活字で印刷されました。現存する最古の金属活字本で、グーテンベルク聖書より70年以上前のものです。']),
  e(1405, 32.06, 118.8, ['정화의 원정', 'Zheng He sets sail', 'Zheng He se hace a la mar', '鄭和の遠征'], [
    '명나라의 정화가 난징에서 대함대를 이끌고 첫 항해에 나섰습니다. 일곱 차례의 항해로 동남아시아와 인도, 동아프리카까지 이르렀지만, 이후 명은 해상 활동을 줄였습니다.',
    'Zheng He of Ming China led a huge fleet out of Nanjing. Seven voyages reached Southeast Asia, India and East Africa before the Ming turned away from the sea.',
    'Zheng He, de la China Ming, zarpó de Nankín con una enorme flota. Sus siete viajes llegaron al Sudeste Asiático, la India y África oriental, antes de que los Ming dejaran el mar.',
    '明の鄭和が南京から大艦隊を率いて最初の航海に出ました。7度の航海で東南アジア、インド、東アフリカに達しましたが、その後、明は海上活動を縮小しました。']),
  e(1438, -13.53, -71.97, ['잉카 제국의 팽창', 'The Inca expand', 'Expansión inca', 'インカ帝国の拡大'], [
    '파차쿠티가 쿠스코에서 왕위에 올라 잉카를 안데스의 대제국으로 키웠습니다. 문자 대신 매듭 끈 키푸로 기록하고, 긴 도로망으로 넓은 산악 지대를 다스렸습니다.',
    'Pachacuti took power in Cusco and turned the Inca into a great Andean empire. It kept records on knotted cords called quipu and ruled the mountains through a vast road network.',
    'Pachacútec subió al poder en Cuzco e hizo de los incas un gran imperio andino. Llevaban registros con cuerdas anudadas, los quipus, y gobernaban mediante una extensa red de caminos.',
    'パチャクティがクスコで即位し、インカをアンデスの大帝国に育てました。文字の代わりに結び縄キープで記録し、長大な道路網で山岳地帯を治めました。'], true),
  e(1446, 37.58, 126.98, ['훈민정음 반포', 'Hangul is proclaimed', 'Se promulga el hangul', '訓民正音の公布'], [
    '세종이 백성이 쉽게 익혀 쓸 수 있도록 1443년에 만든 새 글자를 세상에 알렸습니다. 만든 사람과 때, 원리가 함께 기록된 매우 드문 문자입니다.',
    'King Sejong proclaimed the new letters, created in 1443 so that ordinary people could learn to write easily. Hangul is a rare script whose maker, date and principles are all documented.',
    'El rey Sejong promulgó las nuevas letras, creadas en 1443 para que el pueblo aprendiera a escribir con facilidad. Es una de las pocas escrituras con autor, fecha y principios documentados.',
    '世宗が、民が簡単に学べるよう1443年に作った新しい文字を公布しました。作った人、時期、原理がそろって記録された、とても珍しい文字です。']),

  e(1453, 41.01, 28.98, ['콘스탄티노폴리스 함락', 'Fall of Constantinople', 'Caída de Constantinopla', 'コンスタンティノープル陥落'], [
    '오스만 제국의 메흐메트 2세가 대포로 성벽을 뚫고 동로마 제국을 무너뜨렸습니다. 도시는 오스만의 수도가 되어 동서 교역의 길목을 차지했습니다.',
    'Mehmed II of the Ottoman Empire broke the walls with cannon and ended the Eastern Roman Empire. The city became the Ottoman capital at a crossroads of East–West trade.',
    'Mehmed II, sultán otomano, abrió brecha en las murallas con cañones y acabó con el Imperio romano de Oriente. La ciudad pasó a ser la capital otomana, en la encrucijada del comercio.',
    'オスマン帝国のメフメト2世が大砲で城壁を破り、東ローマ帝国を滅ぼしました。都市はオスマンの首都となり、東西交易の要衝を押さえました。']),
  e(1455, 50, 8.27, ['구텐베르크 성서', 'The Gutenberg Bible', 'La Biblia de Gutenberg', 'グーテンベルク聖書'], [
    '마인츠의 구텐베르크가 금속활자와 인쇄기로 성서를 대량으로 찍었습니다. 책값이 내려가면서 종교개혁과 과학의 새 생각이 빠르게 퍼질 수 있었습니다.',
    'Gutenberg of Mainz printed Bibles in quantity with movable metal type and a press. Cheaper books let the ideas of the Reformation and the new science travel fast.',
    'Gutenberg imprimió en Maguncia biblias en cantidad con tipos metálicos móviles y prensa. Con libros más baratos, las ideas de la Reforma y la nueva ciencia corrieron deprisa.',
    'マインツのグーテンベルクが金属活字と印刷機で聖書を大量に印刷しました。本が安くなり、宗教改革や科学の新しい考えが速く広まるようになりました。'], true),
  e(1492, 24.05, -74.5, ['콜럼버스의 아메리카 도달', 'Columbus reaches the Americas', 'Colón llega a América', 'コロンブスのアメリカ到達'], [
    '아시아로 가려던 콜럼버스가 바하마의 섬에 닿았습니다. 대륙 사이에 작물과 가축이 오갔지만, 유럽인의 질병과 정복으로 수많은 원주민이 목숨을 잃었습니다.',
    'Seeking Asia, Columbus landed on an island in the Bahamas. Crops and animals began to cross the ocean, but European diseases and conquest killed vast numbers of Indigenous people.',
    'Buscando Asia, Colón llegó a una isla de las Bahamas. Cultivos y animales cruzaron el océano, pero las enfermedades europeas y la conquista mataron a muchísimos indígenas.',
    'アジアを目指したコロンブスがバハマの島に着きました。作物や家畜が大陸間を行き交う一方、ヨーロッパの病気と征服で膨大な数の先住民が命を落としました。']),
  e(1498, 11.25, 75.78, ['바스쿠 다 가마의 인도 도착', 'Vasco da Gama reaches India', 'Vasco da Gama llega a la India', 'ガマのインド到達'], [
    '포르투갈의 바스쿠 다 가마가 아프리카를 돌아 캘리컷에 도착했습니다. 유럽이 바닷길로 향신료 무역에 직접 뛰어들면서 아시아 진출이 본격화되었습니다.',
    'Portugal’s Vasco da Gama rounded Africa and arrived at Calicut. Europeans could now join the spice trade directly by sea, and their expansion in Asia gathered pace.',
    'El portugués Vasco da Gama rodeó África y llegó a Calicut. Europa entró directamente por mar en el comercio de especias y aceleró su expansión en Asia.',
    'ポルトガルのヴァスコ・ダ・ガマがアフリカを回ってカリカットに着きました。ヨーロッパは海路で香辛料貿易に直接加わり、アジア進出を本格化させました。']),
  e(1517, 51.87, 12.64, ['종교개혁의 시작', 'The Reformation begins', 'Comienza la Reforma', '宗教改革の始まり'], [
    '마르틴 루터가 비텐베르크에서 면벌부 판매를 비판하는 95개 논제를 발표했습니다. 그의 주장은 인쇄술을 타고 퍼져 서유럽 교회가 가톨릭과 개신교로 갈라졌습니다.',
    'In Wittenberg, Martin Luther issued 95 theses against the sale of indulgences. Print carried his ideas far, and the western church split into Catholic and Protestant.',
    'En Wittenberg, Martín Lutero publicó 95 tesis contra la venta de indulgencias. La imprenta difundió sus ideas y la Iglesia occidental se dividió en católicos y protestantes.',
    'マルティン・ルターがヴィッテンベルクで贖宥状の販売を批判する95か条の論題を発表しました。主張は印刷で広まり、西方教会はカトリックとプロテスタントに分かれました。']),
  e(1521, 19.43, -99.13, ['아스테카 제국의 멸망', 'Fall of the Aztec Empire', 'Caída del Imperio azteca', 'アステカ帝国の滅亡'], [
    '코르테스의 스페인군이 아스테카에 맞서던 원주민 세력과 손잡고 테노치티틀란을 무너뜨렸습니다. 천연두도 도시를 휩쓸었고, 그 폐허 위에 멕시코시티가 세워졌습니다.',
    'Cortés and his Spanish force, allied with Indigenous rivals of the Aztecs, took Tenochtitlan. Smallpox had also ravaged the city. Mexico City was built on its ruins.',
    'Cortés y los españoles, aliados con pueblos indígenas rivales de los mexicas, tomaron Tenochtitlan, ya asolada por la viruela. Sobre sus ruinas se levantó Ciudad de México.',
    'コルテスのスペイン軍が、アステカと対立する先住民勢力と手を組みテノチティトランを陥落させました。天然痘も都市を襲い、その廃墟の上にメキシコシティが築かれました。']),
  e(1522, 36.78, -6.35, ['최초의 세계 일주', 'First voyage around the world', 'Primera vuelta al mundo', '初の世界一周'], [
    '마젤란이 이끈 선단 가운데 배 한 척이 3년 만에 스페인으로 돌아왔습니다. 마젤란은 필리핀에서 숨졌고 엘카노가 항해를 마쳤습니다. 바다가 하나로 이어져 있음을 직접 보여 준 항해였습니다.',
    'One ship of Magellan’s fleet returned to Spain after three years. Magellan had died in the Philippines and Elcano finished the voyage, showing in practice that the oceans are connected.',
    'Una nave de la flota de Magallanes volvió a España tras tres años. Magallanes murió en Filipinas y Elcano completó el viaje, que demostró en la práctica que los océanos se comunican.',
    'マゼランの船団のうち1隻が3年ぶりにスペインへ戻りました。マゼランはフィリピンで亡くなり、エルカーノが航海を完成させ、海が一つにつながっていることを示しました。']),
  e(1526, 29.39, 76.97, ['무굴 제국의 성립', 'The Mughal Empire', 'El Imperio mogol', 'ムガル帝国の成立'], [
    '바부르가 파니파트 전투에서 델리 술탄국을 꺾고 무굴 제국을 세웠습니다. 제국은 인도 대부분을 다스리며 페르시아와 인도 문화가 어우러진 타지마할 같은 건축을 남겼습니다.',
    'Babur defeated the Delhi Sultanate at Panipat and founded the Mughal Empire. It came to rule most of India and left buildings such as the Taj Mahal, blending Persian and Indian styles.',
    'Babur venció al sultanato de Delhi en Panipat y fundó el Imperio mogol. Llegó a gobernar casi toda la India y dejó obras como el Taj Mahal, de estilo persa e indio.',
    'バーブルがパーニーパットの戦いでデリー・スルターン朝を破り、ムガル帝国を建てました。インドの大部分を治め、ペルシャとインドの様式が融合したタージ・マハルなどを残しました。']),
  e(1543, 54.36, 19.68, ['코페르니쿠스의 지동설', 'Copernicus moves the Earth', 'Copérnico mueve la Tierra', 'コペルニクスの地動説'], [
    '프롬보르크의 성직자 코페르니쿠스가 지구가 태양 둘레를 돈다는 책을 펴냈습니다. 이 생각은 갈릴레이와 케플러, 뉴턴으로 이어져 과학혁명을 이끌었습니다.',
    'Copernicus, a church canon in Frombork, published his book arguing that the Earth circles the Sun. Through Galileo, Kepler and Newton, the idea drove the Scientific Revolution.',
    'Copérnico, canónigo en Frombork, publicó el libro en que sostenía que la Tierra gira alrededor del Sol. Con Galileo, Kepler y Newton, la idea impulsó la revolución científica.',
    'フロムボルクの聖職者コペルニクスが、地球が太陽の周りを回ると論じる本を出版しました。この考えはガリレイ、ケプラー、ニュートンへと受け継がれ、科学革命を導きました。']),
  e(1592, 35.18, 129.08, ['임진왜란', 'Japan invades Joseon', 'Japón invade Joseon', '文禄の役（壬辰倭乱）'], [
    '도요토미 히데요시의 군대가 부산으로 쳐들어왔습니다. 이순신의 수군과 의병, 명의 지원군이 맞섰고, 1598년까지 이어진 전쟁은 한·중·일 모두를 크게 바꾸었습니다.',
    'Toyotomi Hideyoshi’s army landed at Busan. Yi Sun-sin’s navy, volunteer militias and Ming reinforcements fought back. The war lasted to 1598 and reshaped Korea, China and Japan.',
    'El ejército de Toyotomi Hideyoshi desembarcó en Busan. Resistieron la armada de Yi Sun-sin, las milicias y los refuerzos Ming. La guerra duró hasta 1598 y transformó Corea, China y Japón.',
    '豊臣秀吉の軍が釜山に攻め込みました。李舜臣の水軍や義兵、明の援軍が立ち向かい、1598年まで続いた戦争は朝鮮、中国、日本を大きく変えました。']),
  e(1648, 51.96, 7.63, ['베스트팔렌 조약', 'Peace of Westphalia', 'Paz de Westfalia', 'ウェストファリア条約'], [
    '뮌스터와 오스나브뤼크에서 맺은 조약으로 유럽의 30년 전쟁이 끝났습니다. 각 나라가 자기 영토의 일을 스스로 정한다는 근대 국제 질서의 출발점으로 자주 꼽힙니다.',
    'Treaties signed in Münster and Osnabrück ended the Thirty Years’ War. They are often cited as a starting point for an order in which each state governs its own territory.',
    'Los tratados firmados en Münster y Osnabrück pusieron fin a la guerra de los Treinta Años. Suelen citarse como origen de un orden en que cada Estado gobierna su territorio.',
    'ミュンスターとオスナブリュックで結ばれた条約により三十年戦争が終わりました。各国が自国の領土を自ら治めるという近代国際秩序の出発点としてよく挙げられます。']),
  e(1687, 51.51, -0.13, ['뉴턴의 『프린키피아』', 'Newton’s Principia', 'Los Principia de Newton', 'ニュートン『プリンキピア』'], [
    '런던에서 뉴턴의 책이 출판되었습니다. 떨어지는 물체와 행성의 움직임을 같은 법칙으로 설명하면서, 자연을 수학으로 이해하는 길을 열었습니다.',
    'Newton’s book was published in London. By explaining falling objects and moving planets with the same laws, it opened the way to understanding nature through mathematics.',
    'Se publicó en Londres el libro de Newton. Al explicar con las mismas leyes la caída de los cuerpos y el movimiento de los planetas, abrió el camino a entender la naturaleza con matemáticas.',
    'ロンドンでニュートンの本が出版されました。落ちる物体と惑星の動きを同じ法則で説明し、自然を数学で理解する道を開きました。']),
  e(1700, 6.36, 2.09, ['대서양 노예무역', 'The Atlantic slave trade', 'La trata atlántica', '大西洋奴隷貿易'], [
    '우이다는 서아프리카의 주요 노예무역항이었습니다. 16세기부터 19세기까지 약 1,250만 명이 배에 실려 끌려갔고, 이들의 강제 노동이 아메리카의 농장과 유럽의 부를 떠받쳤습니다.',
    'Ouidah was a major slaving port in West Africa. From the 16th to the 19th century about 12.5 million people were forced onto ships, and their labour sustained American plantations and European wealth.',
    'Ouidah fue un gran puerto negrero de África occidental. Entre los siglos XVI y XIX unos 12,5 millones de personas fueron embarcadas a la fuerza; su trabajo sostuvo las plantaciones y la riqueza europea.',
    'ウィダーは西アフリカの主要な奴隷貿易港でした。16〜19世紀に約1,250万人が船で連れ去られ、その強制労働がアメリカの農園とヨーロッパの富を支えました。'], true),

  e(1769, 55.86, -4.25, ['와트의 증기기관', 'Watt’s steam engine', 'La máquina de vapor de Watt', 'ワットの蒸気機関'], [
    '글래스고에서 연구하던 제임스 와트가 효율을 크게 높인 증기기관으로 특허를 얻었습니다. 공장과 철도가 늘어나는 산업혁명의 동력이 되었고, 화석 연료 시대도 함께 열렸습니다.',
    'James Watt, who had developed his ideas in Glasgow, patented a far more efficient steam engine. It powered the factories and railways of the Industrial Revolution, and the age of fossil fuels.',
    'James Watt, que había desarrollado sus ideas en Glasgow, patentó una máquina de vapor mucho más eficiente. Impulsó las fábricas y los trenes de la Revolución Industrial, y la era de los combustibles fósiles.',
    'グラスゴーで研究していたジェームズ・ワットが、効率を大きく高めた蒸気機関の特許を得ました。工場や鉄道が広がる産業革命の動力となり、化石燃料の時代も開きました。']),
  e(1776, 39.95, -75.15, ['미국 독립 선언', 'US Declaration of Independence', 'Independencia de Estados Unidos', 'アメリカ独立宣言'], [
    '영국의 13개 식민지가 필라델피아에서 독립을 선언했습니다. 모든 사람은 평등하다고 밝혔지만 노예제는 그대로 남았고, 이 모순은 훗날 남북전쟁으로 이어졌습니다.',
    'Thirteen British colonies declared independence in Philadelphia. The text said all men are created equal, yet slavery remained, a contradiction that later led to civil war.',
    'Trece colonias británicas declararon su independencia en Filadelfia. El texto proclamaba la igualdad, pero la esclavitud siguió: una contradicción que llevó más tarde a la guerra civil.',
    'イギリスの13植民地がフィラデルフィアで独立を宣言しました。人はみな平等とうたいながら奴隷制は残り、この矛盾は後に南北戦争へつながりました。']),
  e(1789, 48.85, 2.37, ['프랑스 혁명', 'The French Revolution', 'La Revolución francesa', 'フランス革命'], [
    '파리 시민이 바스티유 감옥을 습격했고, 국민의회는 인간과 시민의 권리를 선언했습니다. 신분제가 무너지고 자유와 평등, 국민 주권의 이념이 유럽과 세계로 퍼졌습니다.',
    'Parisians stormed the Bastille, and the National Assembly declared the rights of man and of the citizen. The old orders fell, and ideas of liberty, equality and popular sovereignty spread.',
    'Los parisinos tomaron la Bastilla y la Asamblea Nacional declaró los derechos del hombre y del ciudadano. Cayó la sociedad estamental y se difundieron la libertad, la igualdad y la soberanía nacional.',
    'パリ市民がバスティーユ牢獄を襲撃し、国民議会は人間と市民の権利を宣言しました。身分制が崩れ、自由、平等、国民主権の理念が世界へ広まりました。']),
  e(1804, 19.45, -72.69, ['아이티 독립', 'Haiti wins independence', 'Independencia de Haití', 'ハイチ独立'], [
    '노예로 끌려온 사람들이 혁명을 일으켜 프랑스군을 물리치고 고나이브에서 독립을 선언했습니다. 노예 봉기로 세워진 첫 나라이자 노예제를 폐지한 공화국이었습니다.',
    'Enslaved people rose up, defeated French forces and declared independence at Gonaïves. Haiti was the first state born of a successful slave revolt, and it abolished slavery.',
    'Las personas esclavizadas se alzaron, vencieron a las tropas francesas y proclamaron la independencia en Gonaïves. Fue el primer Estado nacido de una revuelta de esclavos y abolió la esclavitud.',
    '奴隷とされた人々が蜂起してフランス軍を破り、ゴナイーヴで独立を宣言しました。奴隷の反乱から生まれた最初の国で、奴隷制を廃止しました。']),
  e(1819, 5.45, -73.43, ['남아메리카의 독립', 'South American independence', 'Independencia sudamericana', '南米の独立'], [
    '시몬 볼리바르가 보야카 전투에서 스페인군을 이겨 오늘날 콜롬비아 지역의 해방을 이끌었습니다. 1820년대까지 남아메리카 대부분의 스페인 식민지가 독립했습니다.',
    'Simón Bolívar beat the Spanish at Boyacá, opening the way to free what is now Colombia. By the end of the 1820s most of Spain’s South American colonies were independent.',
    'Simón Bolívar venció a los realistas en Boyacá y abrió la liberación de la actual Colombia. A finales de la década de 1820 casi todas las colonias españolas de Sudamérica eran independientes.',
    'シモン・ボリバルがボヤカの戦いでスペイン軍を破り、現在のコロンビアの解放を導きました。1820年代末までに南米のスペイン植民地の大半が独立しました。']),
  e(1839, 22.82, 113.67, ['아편전쟁의 발단', 'Road to the Opium War', 'Hacia la guerra del Opio', 'アヘン戦争の発端'], [
    '청의 임칙서가 후먼에서 영국 상인의 아편을 없애자 영국이 전쟁을 일으켰습니다. 패한 청은 1842년 난징 조약으로 홍콩섬을 넘기고 항구를 열었습니다.',
    'Lin Zexu destroyed British merchants’ opium at Humen, and Britain went to war. Defeated, Qing China ceded Hong Kong Island and opened ports in the 1842 Treaty of Nanjing.',
    'Lin Zexu destruyó en Humen el opio de los comerciantes británicos y Gran Bretaña fue a la guerra. China, derrotada, cedió la isla de Hong Kong y abrió puertos en el Tratado de Nankín (1842).',
    '清の林則徐が虎門でイギリス商人のアヘンを処分すると、イギリスが戦争を起こしました。敗れた清は1842年の南京条約で香港島を割譲し、港を開きました。']),
  e(1859, 51.51, -0.13, ['다윈의 『종의 기원』', 'Darwin’s Origin of Species', 'El origen de las especies', 'ダーウィン『種の起源』'], [
    '다윈이 런던에서 자연선택으로 생물이 진화한다는 책을 펴냈습니다. 생물학의 바탕이 되었지만, 이를 인간 사회에 잘못 적용한 사상은 차별과 제국주의를 정당화하는 데 쓰였습니다.',
    'Darwin’s book, published in London, argued that life evolves by natural selection. It became the basis of biology, though others misapplied it to society to justify racism and empire.',
    'El libro de Darwin, publicado en Londres, sostenía que la vida evoluciona por selección natural. Es la base de la biología, aunque otros lo aplicaron mal a la sociedad para justificar el racismo y el imperialismo.',
    'ダーウィンがロンドンで、生物は自然選択によって進化すると論じる本を出版しました。生物学の基礎となる一方、人間社会に誤って当てはめた思想は差別や帝国主義の正当化に使われました。']),
  e(1868, 35.68, 139.69, ['메이지 유신', 'The Meiji Restoration', 'La Restauración Meiji', '明治維新'], [
    '에도 막부가 무너지고 천황 중심의 새 정부가 들어섰습니다. 일본은 서양의 제도와 산업을 빠르게 받아들였고, 이어 이웃 나라를 침략하는 제국주의의 길로 나아갔습니다.',
    'The Tokugawa shogunate fell and a new government formed around the emperor. Japan rapidly adopted Western institutions and industry, then turned to imperial expansion against its neighbours.',
    'Cayó el sogunato Tokugawa y se formó un nuevo gobierno en torno al emperador. Japón adoptó deprisa instituciones e industria occidentales y después emprendió la expansión imperial.',
    '江戸幕府が倒れ、天皇を中心とする新政府が生まれました。日本は西洋の制度と産業を急速に取り入れ、やがて近隣諸国を侵略する帝国主義の道へ進みました。']),
  e(1884, 52.52, 13.4, ['베를린 회의', 'The Berlin Conference', 'La Conferencia de Berlín', 'ベルリン会議'], [
    '유럽 열강 등이 베를린에 모여 아프리카를 차지하는 규칙을 정했습니다. 아프리카인은 초대받지 못했고, 30년 만에 대륙의 약 90%가 유럽의 지배를 받게 되었습니다.',
    'European powers and others met in Berlin to set rules for claiming Africa. No Africans were invited, and within 30 years about 90% of the continent was under European rule.',
    'Las potencias europeas y otras se reunieron en Berlín para fijar las reglas del reparto de África. No se invitó a ningún africano, y en 30 años cerca del 90 % del continente quedó bajo dominio europeo.',
    'ヨーロッパ列強などがベルリンに集まり、アフリカを領有する際の規則を定めました。アフリカの人々は招かれず、30年で大陸の約90%がヨーロッパの支配下に置かれました。']),
  e(1893, -41.29, 174.78, ['뉴질랜드 여성 참정권', 'Women vote in New Zealand', 'Voto femenino en Nueva Zelanda', 'ニュージーランドの女性参政権'], [
    '대규모 청원 운동 끝에 뉴질랜드가 자치국 가운데 처음으로 모든 성인 여성에게 의회 선거권을 주었습니다. 이 승리는 다른 나라의 여성 참정권 운동에 힘을 보탰습니다.',
    'After mass petitions, New Zealand became the first self-governing country to give all adult women the vote in parliamentary elections. It encouraged suffrage movements elsewhere.',
    'Tras peticiones masivas, Nueva Zelanda fue el primer país autónomo en dar a todas las mujeres adultas el voto en las elecciones parlamentarias. Animó a los movimientos sufragistas de otros países.',
    '大規模な請願運動の末、ニュージーランドは自治国として初めてすべての成人女性に議会選挙の投票権を認めました。各国の女性参政権運動を勇気づけました。']),
  e(1911, 30.54, 114.3, ['신해혁명', 'The Xinhai Revolution', 'La Revolución de Xinhai', '辛亥革命'], [
    '우창에서 일어난 봉기가 전국으로 번져 이듬해 청의 황제가 물러났습니다. 2천 년 넘게 이어진 황제 지배가 끝나고 중화민국이 세워졌습니다.',
    'An uprising in Wuchang spread across the country, and the Qing emperor abdicated the next year. Over two thousand years of imperial rule gave way to the Republic of China.',
    'Un alzamiento en Wuchang se extendió por el país y el emperador Qing abdicó al año siguiente. Tras más de dos mil años de imperio nació la República de China.',
    '武昌での蜂起が全国に広がり、翌年、清の皇帝が退位しました。二千年以上続いた皇帝支配が終わり、中華民国が成立しました。']),

  e(1914, 43.86, 18.43, ['사라예보 사건', 'Assassination in Sarajevo', 'El atentado de Sarajevo', 'サラエボ事件'], [
    '오스트리아 황태자 부부가 사라예보에서 암살되었습니다. 얽혀 있던 동맹이 한 달 만에 유럽을 제1차 세계대전으로 끌어들였고, 네 제국이 무너졌습니다.',
    'The heir to the Austro-Hungarian throne and his wife were shot in Sarajevo. Within weeks, interlocking alliances pulled Europe into the First World War, which brought down four empires.',
    'El heredero austrohúngaro y su esposa fueron asesinados en Sarajevo. En pocas semanas las alianzas arrastraron a Europa a la Primera Guerra Mundial, que hizo caer cuatro imperios.',
    'オーストリアの皇位継承者夫妻がサラエボで暗殺されました。絡み合う同盟が数週間でヨーロッパを第一次世界大戦に引き込み、四つの帝国が崩れました。']),
  e(1917, 59.94, 30.31, ['러시아 혁명', 'The Russian Revolution', 'La Revolución rusa', 'ロシア革命'], [
    '전쟁과 굶주림 속에 페트로그라드에서 황제가 물러났고, 가을에는 레닌의 볼셰비키가 권력을 잡았습니다. 세계 첫 사회주의 국가인 소련이 탄생하는 계기가 되었습니다.',
    'Amid war and hunger, protest in Petrograd ended the tsar’s rule, and in autumn Lenin’s Bolsheviks took power. It led to the Soviet Union, the first socialist state.',
    'Entre guerra y hambre, las protestas de Petrogrado acabaron con el zar, y en otoño los bolcheviques de Lenin tomaron el poder. De ahí nació la Unión Soviética, el primer Estado socialista.',
    '戦争と飢えの中、ペトログラードでの抗議により皇帝が退位し、秋にはレーニンのボリシェヴィキが権力を握りました。初の社会主義国家、ソ連の誕生につながりました。']),
  e(1919, 37.57, 126.99, ['3·1 운동', 'March First Movement', 'Movimiento Primero de Marzo', '三・一独立運動'], [
    '서울에서 시작된 독립 만세 시위가 일본의 식민 지배를 받던 한반도 전역으로 퍼졌습니다. 일본은 무력으로 진압했지만, 이 운동은 대한민국 임시정부 수립으로 이어졌습니다.',
    'Demonstrations for independence began in Seoul and spread across Korea, then under Japanese colonial rule. Japan crushed them by force, but they led to the Korean Provisional Government.',
    'Las manifestaciones por la independencia empezaron en Seúl y se extendieron por Corea, entonces colonia japonesa. Japón las reprimió por la fuerza, pero dieron lugar al Gobierno Provisional coreano.',
    'ソウルで始まった独立を求めるデモが、日本の植民地支配下にあった朝鮮半島全域に広がりました。日本は武力で鎮圧しましたが、大韓民国臨時政府の樹立につながりました。']),
  e(1929, 40.71, -74.01, ['대공황', 'The Great Depression', 'La Gran Depresión', '世界恐慌'], [
    '뉴욕 증시가 폭락한 뒤 은행과 기업이 잇따라 무너지고 불황이 세계로 번졌습니다. 대량 실업과 불안은 독일 나치당 같은 극단적 세력이 커지는 토양이 되었습니다.',
    'After the New York stock market crashed, banks and firms failed and the slump spread worldwide. Mass unemployment and fear helped extremists such as Germany’s Nazi Party to grow.',
    'Tras el desplome de la bolsa de Nueva York quebraron bancos y empresas, y la crisis se hizo mundial. El paro masivo y el miedo favorecieron a extremistas como el partido nazi alemán.',
    'ニューヨークの株価暴落後、銀行や企業が次々と倒れ、不況が世界に広がりました。大量失業と不安は、ドイツのナチ党のような過激な勢力が伸びる土壌となりました。']),
  e(1939, 54.41, 18.67, ['제2차 세계대전 발발', 'Second World War begins', 'Comienza la Segunda Guerra Mundial', '第二次世界大戦の勃発'], [
    '나치 독일이 폴란드를 침공하자 영국과 프랑스가 선전포고했습니다. 아시아에서는 이미 1937년부터 중일전쟁이 벌어지고 있었고, 전쟁은 6천만 명 안팎의 목숨을 앗아 갔습니다.',
    'Nazi Germany invaded Poland, and Britain and France declared war. In Asia, Japan and China had been at war since 1937. The conflict would kill around 60 million people or more.',
    'La Alemania nazi invadió Polonia, y Gran Bretaña y Francia le declararon la guerra. En Asia, Japón y China luchaban desde 1937. Murieron unos 60 millones de personas o más.',
    'ナチス・ドイツがポーランドに侵攻し、英仏が宣戦しました。アジアでは1937年から日中戦争が続いていました。大戦は約6千万人以上の命を奪いました。']),
  e(1945, 50.03, 19.18, ['아우슈비츠 해방', 'Auschwitz is liberated', 'Liberación de Auschwitz', 'アウシュビッツ解放'], [
    '소련군이 나치의 강제·절멸 수용소 아우슈비츠를 해방했습니다. 홀로코스트로 유대인 약 600만 명이 학살되었고, 이 비극은 1948년 세계 인권 선언의 배경이 되었습니다.',
    'Soviet troops freed Auschwitz, a Nazi concentration and extermination camp. The Holocaust murdered about six million Jews, and it shaped the 1948 Universal Declaration of Human Rights.',
    'Las tropas soviéticas liberaron Auschwitz, campo nazi de concentración y exterminio. El Holocausto asesinó a unos seis millones de judíos e influyó en la Declaración Universal de Derechos Humanos de 1948.',
    'ソ連軍がナチスの強制・絶滅収容所アウシュビッツを解放しました。ホロコーストでユダヤ人約600万人が殺害され、この悲劇は1948年の世界人権宣言の背景となりました。']),
  e(1945, 34.39, 132.45, ['히로시마 원자폭탄', 'Atomic bomb on Hiroshima', 'La bomba atómica de Hiroshima', '広島への原爆投下'], [
    '미국이 히로시마에, 사흘 뒤 나가사키에 원자폭탄을 떨어뜨렸습니다. 일본에 강제 동원된 조선인을 포함해 수많은 사람이 숨졌습니다. 일본이 항복하며 전쟁이 끝났고 핵의 시대가 열렸습니다.',
    'The United States dropped an atomic bomb on Hiroshima and, three days later, on Nagasaki. Vast numbers died, including conscripted Koreans. Japan surrendered and the nuclear age began.',
    'Estados Unidos lanzó una bomba atómica sobre Hiroshima y, tres días después, sobre Nagasaki. Murieron muchísimas personas, incluidos coreanos reclutados a la fuerza. Japón se rindió y empezó la era nuclear.',
    'アメリカが広島に、3日後には長崎に原子爆弾を投下しました。動員された朝鮮人を含む多くの人が亡くなりました。日本は降伏して戦争が終わり、核の時代が始まりました。']),
  e(1947, 28.61, 77.21, ['인도와 파키스탄의 독립', 'India and Pakistan', 'India y Pakistán', 'インドとパキスタンの独立'], [
    '영국의 지배가 끝나고 인도와 파키스탄이 따로 독립했습니다. 종교에 따른 분할로 1천만 명 넘는 사람이 고향을 떠났고 많은 이가 폭력으로 숨졌습니다.',
    'British rule ended and India and Pakistan became separate independent states. Partition along religious lines uprooted more than ten million people, and many died in the violence.',
    'Terminó el dominio británico y la India y Pakistán nacieron como Estados separados. La partición por religión desplazó a más de diez millones de personas y muchas murieron en la violencia.',
    'イギリスの支配が終わり、インドとパキスタンが別々に独立しました。宗教による分割で1千万人以上が故郷を離れ、多くの人が暴力で亡くなりました。']),
  e(1950, 37.96, 126.68, ['한국전쟁', 'The Korean War', 'La guerra de Corea', '朝鮮戦争'], [
    '북한군이 38선을 넘어 남침하며 전쟁이 시작되었고, 유엔군과 중국군이 참전했습니다. 1953년 판문점에서 정전협정을 맺었지만 평화협정은 아직 없습니다.',
    'North Korean forces crossed the 38th parallel into the South, and UN and Chinese troops joined the war. An armistice was signed at Panmunjom in 1953, but there is still no peace treaty.',
    'Las fuerzas norcoreanas cruzaron el paralelo 38 e invadieron el Sur; intervinieron tropas de la ONU y de China. En 1953 se firmó el armisticio en Panmunjom, pero sigue sin haber tratado de paz.',
    '北朝鮮軍が38度線を越えて南に侵攻し、国連軍と中国軍も参戦しました。1953年に板門店で休戦協定が結ばれましたが、平和条約はまだありません。']),
  e(1957, 5.56, -0.2, ['가나의 독립', 'Ghana’s independence', 'Independencia de Ghana', 'ガーナの独立'], [
    '콰메 은크루마가 이끈 가나가 영국에서 독립했습니다. 아프리카 여러 나라의 독립운동에 힘을 주었고, 1960년 한 해에만 아프리카에서 17개 나라가 독립했습니다.',
    'Led by Kwame Nkrumah, Ghana won independence from Britain. It inspired movements across the continent, and in 1960 alone 17 African countries became independent.',
    'Dirigida por Kwame Nkrumah, Ghana se independizó de Gran Bretaña. Inspiró a otros movimientos del continente: solo en 1960 se independizaron 17 países africanos.',
    'クワメ・エンクルマが率いたガーナがイギリスから独立しました。各地の独立運動を勇気づけ、1960年だけでアフリカの17か国が独立しました。']),
  e(1962, 23.11, -82.37, ['쿠바 미사일 위기', 'Cuban Missile Crisis', 'Crisis de los misiles', 'キューバ危機'], [
    '소련이 쿠바에 핵미사일을 배치하자 미국이 섬을 봉쇄했습니다. 13일간의 대치 끝에 두 나라가 물러섰고, 핵전쟁을 막기 위한 직통 전화와 군축 협상이 이어졌습니다.',
    'The Soviet Union placed nuclear missiles in Cuba and the United States blockaded the island. After a 13-day standoff both stepped back, and a hotline and arms talks followed.',
    'La URSS instaló misiles nucleares en Cuba y Estados Unidos bloqueó la isla. Tras 13 días de tensión ambos cedieron, y siguieron una línea directa y negociaciones de desarme.',
    'ソ連がキューバに核ミサイルを配備し、アメリカが島を封鎖しました。13日間の対立の末に両国が歩み寄り、直通回線の設置や軍縮交渉につながりました。']),
  e(1969, 28.61, -80.6, ['아폴로 11호', 'Apollo 11', 'Apolo 11', 'アポロ11号'], [
    '플로리다에서 발사된 아폴로 11호가 인류를 처음으로 달에 내려놓았습니다. 냉전의 우주 경쟁이 낳은 성과였고, 우주에서 본 지구의 모습은 환경에 대한 관심도 키웠습니다.',
    'Launched from Florida, Apollo 11 put the first humans on the Moon. It grew out of the Cold War space race, and views of Earth from space also fed concern for the environment.',
    'Lanzado desde Florida, el Apolo 11 llevó a los primeros humanos a la Luna. Fue fruto de la carrera espacial de la Guerra Fría, y las imágenes de la Tierra avivaron la conciencia ecológica.',
    'フロリダから打ち上げられたアポロ11号が、人類を初めて月に着陸させました。冷戦の宇宙開発競争の成果であり、宇宙から見た地球の姿は環境への関心も高めました。']),
  e(1989, 52.52, 13.38, ['베를린 장벽 붕괴', 'Fall of the Berlin Wall', 'Caída del Muro de Berlín', 'ベルリンの壁崩壊'], [
    '동독이 국경을 열자 시민들이 장벽으로 몰려들었습니다. 동유럽 공산 정권이 잇따라 무너졌고, 독일은 이듬해 통일했으며, 1991년 소련 해체로 냉전이 끝났습니다.',
    'When East Germany opened its border, crowds poured to the Wall. Communist governments fell across Eastern Europe, Germany reunited in 1990, and the Soviet Union dissolved in 1991.',
    'Cuando la RDA abrió la frontera, la multitud acudió al Muro. Cayeron los regímenes comunistas de Europa del Este, Alemania se reunificó en 1990 y la URSS se disolvió en 1991.',
    '東ドイツが国境を開くと、市民が壁に押し寄せました。東欧の共産党政権が次々と倒れ、ドイツは翌年に統一し、1991年のソ連解体で冷戦が終わりました。']),
  e(1994, -25.74, 28.21, ['넬슨 만델라 취임', 'Mandela becomes president', 'Mandela, presidente', 'マンデラ大統領就任'], [
    '남아프리카 공화국에서 모든 인종이 참여한 첫 선거가 치러졌고, 27년간 감옥에 갇혔던 만델라가 대통령이 되었습니다. 인종 분리 정책 아파르트헤이트가 막을 내렸습니다.',
    'South Africa held its first election open to all races, and Mandela, imprisoned for 27 years, became president. It marked the end of apartheid.',
    'Sudáfrica celebró sus primeras elecciones abiertas a todas las razas, y Mandela, preso durante 27 años, llegó a la presidencia. Fue el fin del apartheid.',
    '南アフリカで全人種が参加する初の選挙が行われ、27年間投獄されていたマンデラが大統領になりました。人種隔離政策アパルトヘイトが幕を閉じました。']),
  e(2001, 40.71, -74.01, ['9·11 테러', 'September 11 attacks', 'Atentados del 11-S', '9・11同時多発テロ'], [
    '테러 조직 알카에다가 비행기를 납치해 뉴욕과 워싱턴을 공격했고 약 3천 명이 숨졌습니다. 미국은 아프가니스탄과 이라크에서 전쟁을 벌였고, 세계의 안보 정책이 크게 바뀌었습니다.',
    'Al-Qaeda hijackers attacked New York and Washington, killing nearly 3,000 people. The United States went to war in Afghanistan and later Iraq, and security policy changed worldwide.',
    'Secuestradores de Al Qaeda atacaron Nueva York y Washington y mataron a casi 3000 personas. Estados Unidos fue a la guerra en Afganistán y luego en Irak, y cambió la seguridad en todo el mundo.',
    'アルカイダが旅客機を乗っ取ってニューヨークとワシントンを攻撃し、約3千人が亡くなりました。アメリカはアフガニスタン、続いてイラクで戦争を始め、世界の安全保障政策が大きく変わりました。']),
  e(2020, 46.23, 6.13, ['코로나19 팬데믹', 'COVID-19 pandemic', 'Pandemia de COVID-19', '新型コロナのパンデミック'], [
    '제네바의 세계보건기구가 코로나19를 팬데믹으로 규정했습니다. 국경과 학교가 닫히고 수백만 명이 숨졌으며, 원격 근무와 새로운 방식의 백신이 빠르게 퍼졌습니다.',
    'The World Health Organization in Geneva described COVID-19 as a pandemic. Borders and schools closed and millions died, while remote work and new kinds of vaccine spread quickly.',
    'La Organización Mundial de la Salud, en Ginebra, calificó la COVID-19 de pandemia. Se cerraron fronteras y escuelas y murieron millones de personas, mientras se extendían el teletrabajo y nuevas vacunas.',
    'ジュネーブの世界保健機関が新型コロナをパンデミックと表明しました。国境や学校が閉ざされ、数百万人が亡くなる一方、リモートワークや新しい方式のワクチンが急速に広まりました。']),
];

console.assert(EVENTS.every((ev, i) => ev.title.length === 4 && ev.text.length === 4 && ev.era >= 0 && (!i || EVENTS[i - 1].year <= ev.year)), 'events are in order and in all four languages');
