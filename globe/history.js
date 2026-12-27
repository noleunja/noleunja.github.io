// World history for Live Earth (?mode=history). Text arrays are [한국어, English, Español, 日本語].
// `ca` marks an approximate or traditional date. Years before 1 are BCE (-221 = 221 BCE);
// from -10000 down they count years before the present, and lat/lon in the geological eras are positions on the map of that time.
export const ERAS = [
  { to: -5.4e8, name: ['지구의 탄생', 'Early Earth', 'Tierra primitiva', '地球の誕生'] },
  { to: -2.5e8, name: ['고생대', 'Paleozoic', 'Paleozoico', '古生代'] },
  { to: -6.5e7, name: ['중생대', 'Mesozoic', 'Mesozoico', '中生代'] },
  { to: -1e7, name: ['신생대', 'Cenozoic', 'Cenozoico', '新生代'] },
  { to: -3300, name: ['선사 시대', 'Prehistory', 'Prehistoria', '先史時代'] },
  { to: 500, name: ['고대', 'Ancient', 'Antigua', '古代'] },
  { to: 1450, name: ['중세', 'Medieval', 'Media', '中世'] },
  { to: 1750, name: ['근세', 'Early modern', 'Moderna', '近世'] },
  { to: 1914, name: ['근대', 'Age of revolutions', 'Revoluciones', '近代'] },
  { to: 1946, name: ['세계대전', 'World wars', 'Guerras mundiales', '世界大戦'] },
  { to: 1992, name: ['냉전', 'Cold War', 'Guerra Fría', '冷戦'] },
  { to: 2008, name: ['세계화', 'Globalisation', 'Globalización', 'グローバル化'] },
  { to: Infinity, name: ['최근', 'Recent', 'Actualidad', '近年'] },
];

const e = (year, lat, lon, title, text, ca = false) => ({ year, lat, lon, title, text, ca, era: ERAS.findIndex((era) => year < era.to) });

export const EVENTS = [
  e(-4.54e9, 10, 20, ['지구의 탄생', 'Earth is born', 'Nace la Tierra', '地球の誕生'], [
    '갓 태어난 태양 둘레의 먼지와 암석이 부딪치고 뭉쳐 지구가 되었습니다. 충돌의 열로 표면은 녹은 암석의 바다, 마그마 바다였습니다.',
    'Dust and rock circling the newborn Sun collided and clumped together into the Earth. Heat from the impacts left its surface an ocean of molten rock.',
    'El polvo y las rocas que giraban en torno al joven Sol chocaron y se unieron hasta formar la Tierra. El calor de los impactos cubrió su superficie de un océano de magma.',
    '生まれたばかりの太陽を回る塵や岩石が衝突して集まり、地球になりました。衝突の熱で、表面は溶けた岩石の海、マグマオーシャンでした。'], true),
  e(-4.5e9, 5, 60, ['달의 탄생', 'The Moon forms', 'Se forma la Luna', '月の誕生'], [
    '화성만 한 천체 테이아가 지구와 충돌했고, 튀어 나간 파편이 모여 달이 되었다는 설이 가장 유력합니다. 달은 지구의 자전축을 안정시키고 밀물과 썰물을 일으킵니다.',
    'In the leading theory, a Mars-sized body called Theia struck the Earth and the debris gathered into the Moon. The Moon steadies the Earth’s axis and drives the tides.',
    'Según la teoría más aceptada, un cuerpo del tamaño de Marte, Tea, chocó con la Tierra y los restos formaron la Luna. Esta estabiliza el eje terrestre y causa las mareas.',
    '火星ほどの天体テイアが地球に衝突し、飛び散った破片が集まって月になったという説が有力です。月は地球の自転軸を安定させ、潮の満ち引きを起こします。'], true),
  e(-4.4e9, 0, 110, ['최초의 바다', 'The first oceans', 'Los primeros océanos', '最初の海'], [
    '지표가 식으면서 수증기가 비로 내려 바다가 생겼습니다. 오스트레일리아에서 나온 약 44억 년 전 지르콘 광물은 그때 이미 물이 있었음을 짐작하게 합니다.',
    'As the surface cooled, water vapour fell as rain and filled the first oceans. Zircon crystals from Australia, about 4.4 billion years old, hint that water was already present.',
    'Al enfriarse la superficie, el vapor de agua cayó en forma de lluvia y llenó los primeros océanos. Unos circones australianos de unos 4400 millones de años sugieren que ya había agua.',
    '地表が冷えると水蒸気が雨となって降り、海ができました。オーストラリアで見つかった約44億年前のジルコンは、当時すでに水があったことをうかがわせます。'], true),
  e(-3.5e9, -25, 115, ['생명의 흔적', 'Traces of life', 'Huellas de vida', '生命の痕跡'], [
    '오스트레일리아 필바라의 스트로마톨라이트는 미생물이 층층이 쌓아 만든 구조로, 널리 인정되는 가장 오래된 생명의 흔적에 듭니다. 이후 수십억 년 동안 생물은 대부분 미생물이었습니다.',
    'Stromatolites in Australia’s Pilbara, built up layer by layer by microbes, are among the oldest widely accepted traces of life. For billions of years afterwards, life was mostly microbial.',
    'Los estromatolitos de Pilbara (Australia), formados capa a capa por microbios, figuran entre las huellas de vida más antiguas aceptadas. Durante miles de millones de años la vida fue sobre todo microbiana.',
    'オーストラリア、ピルバラのストロマトライトは微生物が層を重ねてつくった構造で、広く認められた最古級の生命の痕跡です。その後数十億年、生物の大半は微生物でした。'], true),
  e(-2.4e9, 10, 30, ['산소 대폭발 사건', 'Great Oxidation Event', 'La Gran Oxidación', '大酸化イベント'], [
    '남세균이 광합성으로 내놓은 산소가 대기에 쌓이기 시작했습니다. 산소를 견디지 못한 생물은 밀려났고, 산소로 숨 쉬는 생물이 나타날 길이 열렸습니다.',
    'Oxygen released by photosynthesising cyanobacteria began to build up in the air. Organisms that could not tolerate it retreated, and the way opened for life that breathes oxygen.',
    'El oxígeno liberado por la fotosíntesis de las cianobacterias empezó a acumularse en el aire. Retrocedieron los seres que no lo toleraban y se abrió paso la vida que respira oxígeno.',
    'シアノバクテリアが光合成で放出した酸素が大気にたまり始めました。酸素に耐えられない生物は退き、酸素で呼吸する生物が現れる道が開かれました。'], true),
  e(-9e8, -5, 125, ['초대륙 로디니아', 'Supercontinent Rodinia', 'El supercontinente Rodinia', '超大陸ロディニア'], [
    '거의 모든 땅덩어리가 로디니아라는 초대륙으로 모였습니다. 약 7억 5천만 년 전부터 갈라졌으며, 이렇게 대륙은 모였다 흩어지기를 되풀이해 왔습니다.',
    'Nearly all the land gathered into a supercontinent called Rodinia. From about 750 million years ago it broke apart, one turn in a cycle in which continents join and scatter again.',
    'Casi todas las tierras se reunieron en un supercontinente llamado Rodinia. Se fragmentó desde hace unos 750 millones de años, en un ciclo en que los continentes se unen y se separan.',
    'ほぼすべての陸地がロディニアという超大陸に集まりました。約7億5千万年前から分裂し、大陸はこのように集まっては離れることを繰り返してきました。'], true),
  e(-7e8, 0, 100, ['눈덩이 지구', 'Snowball Earth', 'La Tierra bola de nieve', 'スノーボールアース'], [
    '얼음이 적도 근처까지 내려와 지구가 거의 통째로 얼어붙었던 것으로 보입니다. 화산이 내뿜은 이산화탄소가 쌓인 뒤에야 얼음이 녹았습니다.',
    'Ice appears to have reached near the equator, freezing almost the whole planet. It melted only after carbon dioxide from volcanoes had built up in the air.',
    'El hielo parece haber llegado casi hasta el ecuador y congelado prácticamente todo el planeta. Solo se derritió cuando se acumuló el dióxido de carbono de los volcanes.',
    '氷が赤道近くまで達し、地球のほぼ全体が凍りついたと考えられています。火山が出した二酸化炭素がたまって、ようやく氷が解けました。'], true),
  e(-5.75e8, 10, 119, ['에디아카라 생물군', 'Ediacaran life', 'La vida de Ediacara', 'エディアカラ生物群'], [
    '바다 밑에 나뭇잎이나 원반처럼 생긴 부드러운 몸의 생물이 살았습니다. 맨눈으로 볼 만큼 크고 복잡한 생물이 널리 퍼진 첫 시대입니다.',
    'Soft-bodied creatures shaped like fronds and discs lived on the sea floor. It was the first time that large, complex life became widespread.',
    'En el fondo del mar vivían seres de cuerpo blando con forma de hoja o de disco. Fue la primera vez que se extendió una vida grande y compleja.',
    '海底に葉や円盤のような形の柔らかい体の生物がすんでいました。大きく複雑な生物が初めて広く栄えた時代です。'], true),

  e(-5.38e8, 25, 160, ['캄브리아기 대폭발', 'Cambrian explosion', 'La explosión cámbrica', 'カンブリア爆発'], [
    '비교적 짧은 기간에 오늘날 동물의 주요 무리 대부분이 화석에 나타났습니다. 눈과 껍데기, 다리를 갖춘 동물들이 먹고 먹히는 바다가 되었습니다.',
    'In a fairly short time, most major groups of today’s animals appeared in the fossil record. Animals with eyes, shells and legs now hunted and hid in the seas.',
    'En un tiempo relativamente breve aparecieron en el registro fósil casi todos los grandes grupos de animales actuales. Animales con ojos, conchas y patas cazaban y se ocultaban en el mar.',
    '比較的短い間に、現在の動物の主なグループの大半が化石に現れました。目や殻、脚を持つ動物たちが食べたり食べられたりする海になりました。'], true),
  e(-4.7e8, -36, -132, ['식물의 육지 진출', 'Plants reach the land', 'Las plantas llegan a tierra', '植物の上陸'], [
    '이끼와 비슷한 작은 식물이 맨땅에 자리 잡기 시작했습니다. 식물은 흙을 만들고 산소를 늘려 동물이 뒤따라 올라올 터전을 닦았습니다.',
    'Small moss-like plants began to settle the bare land. They helped make soil and add oxygen, preparing the ground for animals to follow.',
    'Pequeñas plantas parecidas al musgo empezaron a colonizar la tierra desnuda. Ayudaron a formar suelo y a aumentar el oxígeno, y prepararon el camino a los animales.',
    'コケに似た小さな植物が裸の大地に根づき始めました。植物は土をつくり酸素を増やし、後に続く動物のすみかを整えました。'], true),
  e(-3.75e8, 0, -18, ['물고기에서 네발 동물로', 'From fins to limbs', 'De las aletas a las patas', 'ひれから脚へ'], [
    '틱타알릭은 비늘과 지느러미가 있으면서도 목과 손목 같은 뼈를 지닌 물고기였습니다. 이런 무리에서 양서류와 파충류, 포유류의 조상이 나왔습니다.',
    'Tiktaalik was a fish with scales and fins, but also a neck and wrist-like bones. From fish of this kind came the ancestors of amphibians, reptiles and mammals.',
    'Tiktaalik era un pez con escamas y aletas, pero también con cuello y huesos parecidos a una muñeca. De peces así surgieron los antepasados de anfibios, reptiles y mamíferos.',
    'ティクターリクはうろこやひれを持ちながら、首や手首のような骨も備えた魚でした。こうした仲間から両生類、爬虫類、哺乳類の祖先が生まれました。'], true),
  e(-3.35e8, -10, 0, ['초대륙 판게아', 'Supercontinent Pangaea', 'El supercontinente Pangea', '超大陸パンゲア'], [
    '곤드와나와 북쪽 대륙들이 부딪치며 판게아가 만들어지기 시작했습니다. 이때 솟은 산맥의 흔적이 북아메리카의 애팔래치아산맥에 남아 있습니다.',
    'Gondwana and the northern continents collided and Pangaea began to take shape. North America’s Appalachians are a remnant of the mountains raised in that collision.',
    'Gondwana y los continentes del norte chocaron y empezó a formarse Pangea. Los Apalaches de Norteamérica son un resto de las montañas que se alzaron entonces.',
    'ゴンドワナと北の大陸が衝突し、パンゲアが形づくられ始めました。このときできた山脈の名残が北米のアパラチア山脈です。'], true),
  e(-3.1e8, -9, -20, ['석탄이 된 숲', 'The coal forests', 'Los bosques del carbón', '石炭になった森'], [
    '적도의 늪지대에 거대한 숲이 우거졌고, 묻힌 나무가 오늘날의 석탄이 되었습니다. 3억 년 뒤 인류는 이 석탄으로 산업혁명을 일으킵니다.',
    'Vast forests grew in equatorial swamps, and their buried trees became today’s coal. Some 300 million years later, people would burn it to power the Industrial Revolution.',
    'Enormes bosques crecieron en los pantanos ecuatoriales, y sus árboles enterrados se convirtieron en carbón. Unos 300 millones de años después, ese carbón impulsaría la Revolución Industrial.',
    '赤道の湿地に巨大な森が茂り、埋もれた木々が今日の石炭になりました。約3億年後、人類はこの石炭で産業革命を起こします。'], true),
  e(-2.52e8, 57, 45, ['페름기 대멸종', 'The Great Dying', 'La Gran Mortandad', 'ペルム紀末の大量絶滅'], [
    '시베리아에서 일어난 거대한 화산 활동이 기후와 바다를 뒤흔들었습니다. 바다 생물 종의 약 80%가 사라진, 알려진 가장 큰 멸종입니다.',
    'Enormous volcanic eruptions in Siberia threw climate and oceans into chaos. About 80% of marine species vanished in the most severe extinction known.',
    'Enormes erupciones volcánicas en Siberia trastornaron el clima y los océanos. Desapareció cerca del 80 % de las especies marinas: la mayor extinción conocida.',
    'シベリアでの巨大な火山活動が気候と海を激変させました。海の生物種の約80%が消えた、知られている中で最大の絶滅です。'], true),

  e(-2.33e8, -46, -35, ['공룡의 등장', 'Dinosaurs appear', 'Aparecen los dinosaurios', '恐竜の登場'], [
    '판게아 남쪽, 오늘날의 남아메리카에서 초기 공룡이 화석으로 나타납니다. 처음에는 작고 드물었지만 다음 멸종을 넘긴 뒤 육지를 차지했습니다.',
    'Early dinosaurs appear as fossils in southern Pangaea, in what is now South America. Small and scarce at first, they came to dominate the land after the next extinction.',
    'Los primeros dinosaurios aparecen como fósiles en el sur de Pangea, en la actual Sudamérica. Al principio pequeños y escasos, dominaron la tierra tras la siguiente extinción.',
    'パンゲア南部、現在の南米で初期の恐竜の化石が見つかっています。初めは小さくまれでしたが、次の絶滅を越えた後に陸を支配しました。'], true),
  e(-1.75e8, 22, -10, ['판게아의 분열', 'Pangaea breaks apart', 'Pangea se rompe', 'パンゲアの分裂'], [
    '판게아가 갈라지고 그 틈에 바닷물이 들어와 북대서양이 열리기 시작했습니다. 지금도 대서양은 해마다 몇 센티미터씩 넓어지고 있습니다.',
    'Pangaea split, seawater flooded the rift and the North Atlantic began to open. The Atlantic is still widening by a few centimetres a year.',
    'Pangea se partió, el mar inundó la grieta y empezó a abrirse el Atlántico Norte. El Atlántico sigue ensanchándose unos centímetros al año.',
    'パンゲアが裂け、そのすき間に海水が入り、北大西洋が開き始めました。大西洋は今も年に数センチずつ広がっています。'], true),
  e(-1.5e8, 41, 19, ['시조새', 'Archaeopteryx', 'Archaeopteryx', '始祖鳥'], [
    '깃털과 날개가 있으면서 이빨과 긴 꼬리뼈도 지닌 시조새가 오늘날의 독일에 살았습니다. 새가 공룡에서 진화했음을 보여 주는 대표 화석입니다.',
    'Archaeopteryx, with feathered wings but also teeth and a long bony tail, lived in what is now Germany. It is a classic fossil showing that birds evolved from dinosaurs.',
    'Archaeopteryx, con alas y plumas pero también dientes y una larga cola ósea, vivió en la actual Alemania. Es un fósil clásico de que las aves evolucionaron de los dinosaurios.',
    '羽毛の翼を持ちながら歯と長い尾の骨も備えた始祖鳥が、現在のドイツにすんでいました。鳥が恐竜から進化したことを示す代表的な化石です。'], true),
  e(-1.2e8, -13, -6, ['남대서양이 열리다', 'The South Atlantic opens', 'Se abre el Atlántico Sur', '南大西洋の誕生'], [
    '아프리카와 남아메리카가 갈라지며 그 사이로 바다가 생겼습니다. 두 대륙의 해안선이 퍼즐처럼 맞는 까닭이며, 대륙이동설의 중요한 실마리가 되었습니다.',
    'Africa and South America split and a sea opened between them. That is why their coastlines fit like puzzle pieces, an important clue for the theory of continental drift.',
    'África y Sudamérica se separaron y entre ellas se abrió un mar. Por eso sus costas encajan como piezas de un rompecabezas, pista clave de la deriva continental.',
    'アフリカと南米が分かれ、その間に海が生まれました。両大陸の海岸線がパズルのように合うのはこのためで、大陸移動説の重要な手がかりになりました。'], true),
  e(-6.6e7, 25, -71, ['공룡 시대의 끝', 'End of the dinosaur age', 'Fin de la era de los dinosaurios', '恐竜時代の終わり'], [
    '지름 약 10km의 소행성이 오늘날의 멕시코 유카탄반도에 떨어졌습니다. 생물 종의 약 4분의 3이 사라졌지만, 새가 된 공룡과 작은 포유류는 살아남았습니다.',
    'An asteroid about 10 km wide struck what is now Mexico’s Yucatán Peninsula. About three-quarters of species died out, but birds, themselves dinosaurs, and small mammals survived.',
    'Un asteroide de unos 10 km cayó en la actual península de Yucatán, en México. Se extinguieron unas tres cuartas partes de las especies, pero sobrevivieron las aves, que son dinosaurios, y pequeños mamíferos.',
    '直径約10キロの小惑星が現在のメキシコ、ユカタン半島に落ちました。生物種の約4分の3が消えましたが、鳥になった恐竜と小さな哺乳類は生き残りました。'], true),

  e(-5.6e7, 48, -90, ['포유류의 번성', 'Mammals spread', 'Se extienden los mamíferos', '哺乳類の繁栄'], [
    '기온이 5~8℃ 치솟은 온난기에 영장류와 말, 소 무리의 조상이 북반구 여러 대륙으로 퍼졌습니다. 공룡이 비운 자리를 포유류가 채웠습니다.',
    'During a burst of warming of 5–8 °C, ancestors of primates, horses and cattle spread across the northern continents. Mammals filled the places dinosaurs had left.',
    'Durante un calentamiento brusco de 5 a 8 °C, los antepasados de primates, caballos y bóvidos se extendieron por los continentes del norte. Los mamíferos ocuparon el lugar de los dinosaurios.',
    '気温が5〜8℃上がった温暖期に、霊長類や馬、牛の仲間の祖先が北半球の大陸に広がりました。恐竜が去った場所を哺乳類が埋めました。'], true),
  e(-5e7, 8, 77, ['인도와 아시아의 충돌', 'India meets Asia', 'La India choca con Asia', 'インドとアジアの衝突'], [
    '남쪽에서 올라온 인도가 아시아와 부딪치며 히말라야산맥이 솟기 시작했습니다. 에베레스트산 꼭대기의 바다 생물 화석이 이곳이 한때 바다였음을 알려 줍니다.',
    'India, drifting north, ran into Asia and the Himalayas began to rise. Fossils of sea creatures near the top of Everest show that its rock once lay under the ocean.',
    'La India, en su viaje hacia el norte, chocó con Asia y empezó a levantarse el Himalaya. Los fósiles marinos cerca de la cima del Everest muestran que esa roca estuvo bajo el mar.',
    '北上してきたインドがアジアに衝突し、ヒマラヤ山脈が隆起し始めました。エベレスト山頂付近の海の生物の化石は、その岩がかつて海底にあったことを示します。'], true),
  e(-3.4e7, -68, 30, ['남극 빙하의 시작', 'Antarctica freezes', 'La Antártida se hiela', '南極の氷床'], [
    '이산화탄소가 줄고 기후가 식으면서 남극 대륙에 거대한 빙하가 자리 잡았습니다. 남극을 도는 해류가 생긴 것도 영향을 주었다는 견해가 있습니다.',
    'As carbon dioxide fell and the climate cooled, a great ice sheet formed on Antarctica. The opening of a current circling the continent may also have played a part.',
    'Al bajar el dióxido de carbono y enfriarse el clima, se formó en la Antártida un gran manto de hielo. Quizá influyó también la corriente que empezó a rodear el continente.',
    '二酸化炭素が減って気候が冷え、南極大陸に巨大な氷床ができました。大陸を巡る海流の誕生も影響したという見方があります。'], true),

  e(-7e6, 16.25, 17.5, ['인류 계통의 시작', 'The human line begins', 'Empieza el linaje humano', '人類の系統の始まり'], [
    '인류의 조상이 침팬지의 조상과 갈라진 무렵입니다. 차드에서 나온 사헬란트로푸스는 두 발로 걸었을 가능성이 있는 아주 이른 인류 화석으로 꼽히지만, 논쟁이 있습니다.',
    'Around this time our ancestors split from those of chimpanzees. Sahelanthropus, found in Chad, is often listed as one of the earliest human relatives and may have walked upright, though this is debated.',
    'Por entonces nuestros antepasados se separaron de los del chimpancé. Sahelanthropus, hallado en Chad, suele citarse entre los primeros parientes humanos y quizá andaba erguido, aunque se discute.',
    '人類の祖先がチンパンジーの祖先と分かれた頃です。チャドで見つかったサヘラントロプスは、二足で歩いた可能性のある最古級の人類とされますが、議論があります。'], true),
  e(-3.3e6, 3.9, 35.75, ['최초의 석기', 'The first stone tools', 'Las primeras herramientas', '最初の石器'], [
    '케냐의 로메크위에서 알려진 가장 오래된 석기가 나왔습니다. 우리와 같은 호모속이 나타나기 전부터 돌을 깨서 도구로 썼다는 뜻입니다.',
    'The oldest known stone tools come from Lomekwi in Kenya. They suggest that stone was being chipped into tools before our own genus, Homo, appeared.',
    'Las herramientas de piedra más antiguas conocidas proceden de Lomekwi, en Kenia. Indican que ya se tallaba piedra antes de aparecer nuestro género, Homo.',
    '知られている最古の石器はケニアのロメクウィで見つかりました。私たちと同じホモ属が現れる前から、石を割って道具にしていたことを示します。'], true),
  e(-1.8e6, 41.33, 44.34, ['아프리카를 떠난 인류', 'Humans leave Africa', 'Los humanos salen de África', 'アフリカを出た人類'], [
    '조지아의 드마니시에서 약 180만 년 전 인류의 화석이 나왔습니다. 연대가 확실한 유라시아 인류 화석 가운데 가장 오래된 것입니다.',
    'Human fossils about 1.8 million years old were found at Dmanisi in Georgia. They are the earliest well-dated human fossils in Eurasia.',
    'En Dmanisi, Georgia, se hallaron fósiles humanos de hace unos 1,8 millones de años. Son los más antiguos bien datados de Eurasia.',
    'ジョージアのドマニシで約180万年前の人類化石が見つかりました。年代が確かなユーラシアの人類化石としては最古です。'], true),
  e(-1e6, -27.85, 23.55, ['불의 사용', 'The use of fire', 'El uso del fuego', '火の使用'], [
    '남아프리카 본데르베르크 동굴 깊은 곳에서 불에 탄 뼈와 재가 발견되었습니다. 불은 추위와 맹수를 막고 음식을 익혀 먹게 해 주었습니다.',
    'Burnt bone and ash were found deep inside Wonderwerk Cave in South Africa. Fire kept off cold and predators and allowed people to cook their food.',
    'En lo profundo de la cueva de Wonderwerk, en Sudáfrica, se hallaron huesos quemados y ceniza. El fuego protegía del frío y de las fieras y permitía cocinar.',
    '南アフリカのワンダーウェーク洞窟の奥で、焼けた骨と灰が見つかりました。火は寒さや猛獣を防ぎ、食べ物を調理できるようにしました。'], true),
  e(-3e5, 31.85, -8.87, ['호모 사피엔스의 등장', 'Homo sapiens appears', 'Aparece el Homo sapiens', 'ホモ・サピエンスの登場'], [
    '모로코의 제벨 이르후드에서 약 30만 년 전 초기 호모 사피엔스 화석이 나왔습니다. 우리 종은 아프리카 곳곳에서 함께 형성되었다는 견해가 힘을 얻고 있습니다.',
    'Early Homo sapiens fossils about 300,000 years old were found at Jebel Irhoud in Morocco. Many researchers now think our species took shape across several parts of Africa.',
    'En Jebel Irhoud, Marruecos, se hallaron fósiles de los primeros Homo sapiens, de hace unos 300 000 años. Muchos investigadores creen que nuestra especie se formó en varias partes de África.',
    'モロッコのジェベル・イルードで約30万年前の初期ホモ・サピエンスの化石が見つかりました。私たちの種はアフリカ各地で形づくられたという見方が有力になっています。'], true),
  e(-5e4, -12.5, 132.9, ['바다 건너 오스트레일리아로', 'Across the sea to Australia', 'Por mar hasta Australia', '海を越えてオーストラリアへ'], [
    '사람들이 배나 뗏목으로 바다를 건너 오스트레일리아에 닿았습니다. 늦어도 5만 년 전이며, 6만 5천 년 전이라는 연구도 있습니다. 이들은 오늘날 원주민의 조상입니다.',
    'People crossed open water by boat or raft and reached Australia, the ancestors of today’s Aboriginal Australians. It was at least 50,000 years ago, and one study suggests 65,000.',
    'Hubo gente que cruzó el mar en barcas o balsas y llegó a Australia: los antepasados de los aborígenes actuales. Fue hace al menos 50 000 años; un estudio propone 65 000.',
    '人々が舟やいかだで海を渡り、オーストラリアに着きました。遅くとも5万年前で、6万5千年前とする研究もあります。現在の先住民の祖先です。'], true),
  e(-3.6e4, 44.39, 4.42, ['동굴 벽화', 'Cave paintings', 'Pinturas rupestres', '洞窟壁画'], [
    '프랑스 쇼베 동굴에 사자와 코뿔소, 말이 생생하게 그려졌습니다. 인도네시아 술라웨시에는 이보다 더 오래된 그림도 있어, 예술이 여러 곳에서 꽃피었음을 보여 줍니다.',
    'Lions, rhinos and horses were vividly drawn in Chauvet Cave, France. Even older paintings are known on Sulawesi in Indonesia, showing that art flourished in many places.',
    'En la cueva de Chauvet, en Francia, se dibujaron con gran viveza leones, rinocerontes y caballos. En Célebes (Indonesia) hay pinturas aún más antiguas: el arte floreció en muchos lugares.',
    'フランスのショーヴェ洞窟にライオンやサイ、馬が生き生きと描かれました。インドネシアのスラウェシ島にはさらに古い絵もあり、芸術が各地で花開いたことを示します。'], true),
  e(-2.1e4, 65, -169, ['마지막 빙하기의 땅다리', 'Ice Age land bridge', 'El puente de la Edad de Hielo', '氷期の陸橋'], [
    '빙하가 물을 가두어 바다가 지금보다 약 120m 낮았습니다. 아시아와 아메리카는 땅으로 이어졌고 황해도 육지였습니다. 이 무렵을 전후해 사람들이 아메리카로 퍼졌습니다.',
    'Ice sheets locked up so much water that the sea stood about 120 m lower. Asia and America were joined by land and the Yellow Sea was dry. Around this time people spread into the Americas.',
    'Los hielos retenían tanta agua que el mar estaba unos 120 m más bajo. Asia y América estaban unidas por tierra y el mar Amarillo era tierra firme. Por entonces el ser humano se extendió por América.',
    '氷床が水を閉じ込め、海面は今より約120メートル低くなりました。アジアとアメリカは陸続きで、黄海も陸地でした。この前後に人々がアメリカ大陸へ広がりました。'], true),
  e(-9500, 37.22, 38.92, ['괴베클리 테페', 'Göbekli Tepe', 'Göbekli Tepe', 'ギョベクリ・テペ'], [
    '빙하기가 끝날 무렵 오늘날의 튀르키예에서 사냥과 채집으로 살던 사람들이 거대한 돌기둥을 세웠습니다. 농사가 자리 잡기 전에도 큰 공동 작업이 가능했음을 보여 줍니다.',
    'As the Ice Age ended, hunter-gatherers in what is now Türkiye raised huge stone pillars. It shows that large joint projects were possible before farming took hold.',
    'Al terminar la Edad de Hielo, cazadores-recolectores de la actual Turquía levantaron enormes pilares de piedra. Demuestra que hubo grandes obras colectivas antes de arraigar la agricultura.',
    '氷期が終わる頃、現在のトルコで狩猟採集の人々が巨大な石柱を立てました。農耕が根づく前にも大規模な共同作業ができたことを示します。'], true),
  e(-8500, 31.87, 35.44, ['농업의 시작', 'Farming begins', 'Nace la agricultura', '農耕の始まり'], [
    '서아시아의 비옥한 초승달 지대에서 밀과 보리를 기르고 염소와 양을 길들였습니다. 중국과 아메리카 등에서도 따로 농사가 시작되었고, 마을과 도시가 자랄 바탕이 되었습니다.',
    'In the Fertile Crescent of West Asia, people grew wheat and barley and tamed goats and sheep. Farming also arose separately in China, the Americas and elsewhere, laying the basis for towns and cities.',
    'En el Creciente Fértil de Asia occidental se cultivaron trigo y cebada y se domesticaron cabras y ovejas. La agricultura surgió también por separado en China, América y otros lugares, base de pueblos y ciudades.',
    '西アジアの肥沃な三日月地帯で小麦や大麦を育て、ヤギや羊を飼いならしました。中国やアメリカ大陸などでも独自に農耕が始まり、村や都市が育つ土台となりました。'], true),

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
    '신라가 백제와 고구려에 이어 당의 군대까지 몰아내고 대동강 이남을 통일했습니다. 북쪽에서는 698년 고구려 유민이 참여한 발해가 세워졌습니다.',
    'After the fall of Baekje and Goguryeo, Silla drove out the Tang army and united the Korean Peninsula south of the Taedong River. To the north, Balhae was founded in 698 with the help of Goguryeo refugees.',
    'Tras la caída de Baekje y Goguryeo, Silla expulsó al ejército Tang y unificó la península coreana al sur del río Taedong. Al norte se fundó Balhae en 698, con refugiados de Goguryeo.',
    '百済と高句麗の滅亡後、新羅は唐の軍も退け、朝鮮半島の大同江以南を統一しました。北方では698年、高句麗の遺民も加わって渤海が建国されました。']),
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
  e(1347, 38.19, 15.55, ['흑사병의 유럽 확산', 'The Black Death in Europe', 'La peste negra en Europa', '黒死病のヨーロッパ拡大'], [
    '콘스탄티노폴리스에 이어 시칠리아의 메시나에도 흑해에서 온 배가 닿으며 페스트가 서유럽으로 퍼졌습니다. 몇 년 만에 유럽 인구의 3분의 1 이상이 숨졌고, 일손이 귀해지면서 장원 제도가 흔들렸습니다.',
    'After striking Constantinople, plague came with ships from the Black Sea to Messina in Sicily and spread into Western Europe. Within a few years a third or more of Europeans had died, and scarce labour weakened the manorial system.',
    'Tras golpear Constantinopla, la peste llegó en barcos del mar Negro a Mesina, en Sicilia, y se extendió por Europa occidental. En pocos años murió un tercio o más de los europeos, y la falta de mano de obra debilitó el sistema señorial.',
    'コンスタンティノープルに続き、黒海から来た船がシチリアのメッシーナにも着き、ペストが西ヨーロッパへ広がりました。数年でヨーロッパの人口の3分の1以上が亡くなり、労働力不足から荘園制が揺らぎました。']),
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
    '파차쿠티가 쿠스코에서 왕위에 올라 잉카를 안데스의 대제국으로 키웠습니다. 문자 대신 매듭 끈 키푸로 기록하고, 긴 도로망으로 넓은 산악 지대를 다스렸습니다. 1438년은 전통적인 연대이고, 최근 연대 측정은 더 이른 시기를 가리킵니다.',
    'Pachacuti took power in Cusco and turned the Inca into a great Andean empire. It kept records on knotted cords called quipu and ruled the mountains through a vast road network. 1438 is the traditional date; recent radiocarbon dating points to an earlier start.',
    'Pachacútec subió al poder en Cuzco e hizo de los incas un gran imperio andino. Llevaban registros con cuerdas anudadas, los quipus, y gobernaban mediante una extensa red de caminos. 1438 es la fecha tradicional; dataciones recientes apuntan a un inicio anterior.',
    'パチャクティがクスコで即位し、インカをアンデスの大帝国に育てました。文字の代わりに結び縄キープで記録し、長大な道路網で山岳地帯を治めました。1438年は伝統的な年代で、近年の年代測定はより早い時期を示しています。'], true),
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
  e(1592, 35.18, 129.08, ['임진왜란', 'Japan invades Joseon', 'Japón invade Joseon', '文禄・慶長の役（壬辰倭乱）'], [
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
    'Ouidah fue un gran puerto esclavista de África occidental. Entre los siglos XVI y XIX unos 12,5 millones de personas fueron embarcadas a la fuerza; su trabajo sostuvo las plantaciones y la riqueza europea.',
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
    '노예로 끌려온 사람들이 혁명을 일으켜 프랑스군을 물리치고 고나이브에서 독립을 선언했습니다. 노예 봉기가 성공해 세워진 첫 나라였고, 노예제를 폐지했습니다.',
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
  e(1918, 39.09, -96.77, ['1918년 인플루엔자', 'The 1918 influenza', 'La gripe de 1918', '1918年のインフルエンザ'], [
    '미국 캔자스의 군 기지에서 초기 집단 감염이 기록된 독감이 전쟁 중의 병력 이동을 타고 세계로 번졌습니다. 발원지는 확실하지 않으며, 수천만 명이 숨진 것으로 추정됩니다.',
    'Influenza, with an early outbreak recorded at an army camp in Kansas, spread worldwide with the troop movements of the war. Its origin is uncertain; it is estimated to have killed tens of millions.',
    'La gripe, con un brote temprano registrado en un campamento militar de Kansas, se extendió por el mundo con los movimientos de tropas. Su origen es incierto y se calcula que mató a decenas de millones de personas.',
    '米国カンザスの陸軍基地で初期の集団感染が記録されたインフルエンザが、戦時の兵の移動とともに世界へ広がりました。発生地は不明で、数千万人が亡くなったと推定されます。']),
  e(1919, 37.57, 126.99, ['3·1 운동', 'March First Movement', 'Movimiento Primero de Marzo', '三・一独立運動'], [
    '서울에서 시작된 독립 만세 시위가 일본의 식민 지배를 받던 한반도 전역으로 퍼졌습니다. 일본은 무력으로 진압했지만, 이 운동은 대한민국 임시정부 수립으로 이어졌습니다.',
    'Demonstrations for independence began in Seoul and spread across Korea, then under Japanese colonial rule. Japan crushed them by force, but they led to the Korean Provisional Government.',
    'Las manifestaciones por la independencia empezaron en Seúl y se extendieron por Corea, entonces colonia japonesa. Japón las reprimió por la fuerza, pero dieron lugar al Gobierno Provisional coreano.',
    'ソウルで始まった独立を求めるデモが、日本の植民地支配下にあった朝鮮半島全域に広がりました。日本は武力で鎮圧しましたが、大韓民国臨時政府の樹立につながりました。']),
  e(1919, 48.8, 2.12, ['베르사유 조약', 'Treaty of Versailles', 'Tratado de Versalles', 'ヴェルサイユ条約'], [
    '제1차 세계대전을 끝맺으며 독일에 영토 할양과 군비 제한, 배상금을 지웠습니다. 국제 연맹도 이 조약으로 만들어졌지만, 독일에서는 조약에 대한 불만이 오래 남았습니다.',
    'The treaty settling the First World War made Germany give up territory, limit its forces and pay reparations. It also created the League of Nations, but resentment of its terms lingered in Germany.',
    'El tratado que puso fin a la Primera Guerra Mundial obligó a Alemania a ceder territorios, limitar su ejército y pagar reparaciones. Creó también la Sociedad de Naciones, pero dejó un largo resentimiento en Alemania.',
    '第一次世界大戦の講和条約で、ドイツに領土の割譲、軍備の制限、賠償金を課しました。国際連盟もこの条約で生まれましたが、ドイツでは条約への不満が長く残りました。']),
  e(1923, 39.93, 32.86, ['튀르키예 공화국 수립', 'The Republic of Turkey', 'La República de Turquía', 'トルコ共和国の成立'], [
    '제1차 세계대전에서 진 오스만 제국이 무너진 뒤, 무스타파 케말이 앙카라를 수도로 공화국을 세웠습니다. 제국의 옛 아랍 영토는 영국과 프랑스의 위임 통치를 받았습니다.',
    'After defeat in the First World War brought down the Ottoman Empire, Mustafa Kemal founded a republic with Ankara as its capital. Much of the empire’s former Arab land came under British and French mandates.',
    'Tras la derrota en la Primera Guerra Mundial y la caída del Imperio otomano, Mustafá Kemal fundó una república con capital en Ankara. Gran parte de sus antiguas tierras árabes quedó bajo mandatos británicos y franceses.',
    '第一次世界大戦に敗れたオスマン帝国が崩壊した後、ムスタファ・ケマルがアンカラを首都に共和国を建てました。帝国の旧アラブ領の多くは英仏の委任統治下に置かれました。']),
  e(1929, 40.71, -74.01, ['대공황', 'The Great Depression', 'La Gran Depresión', '世界恐慌'], [
    '뉴욕 증시가 폭락한 뒤 은행과 기업이 잇따라 무너지고 불황이 세계로 번졌습니다. 대량 실업과 불안은 독일 나치당 같은 극단적 세력이 커지는 토양이 되었습니다.',
    'After the New York stock market crashed, banks and firms failed and the slump spread worldwide. Mass unemployment and fear helped extremists such as Germany’s Nazi Party to grow.',
    'Tras el desplome de la bolsa de Nueva York quebraron bancos y empresas, y la crisis se hizo mundial. El paro masivo y el miedo favorecieron a extremistas como el partido nazi alemán.',
    'ニューヨークの株価暴落後、銀行や企業が次々と倒れ、不況が世界に広がりました。大量失業と不安は、ドイツのナチ党のような過激な勢力が伸びる土壌となりました。']),
  e(1930, 20.89, 72.8, ['간디의 소금 행진', 'Gandhi’s Salt March', 'La Marcha de la Sal', 'ガンディーの塩の行進'], [
    '간디가 영국의 소금 전매에 맞서 단디 바닷가까지 약 390km를 걸어가 소금을 집어 들었습니다. 비폭력 저항은 인도 전역으로 번졌고, 훗날 다른 나라의 민권 운동에도 본보기가 되었습니다.',
    'Defying Britain’s salt monopoly, Gandhi walked about 390 km to the sea at Dandi and picked up salt. Non-violent protest spread across India and later became a model for civil rights movements elsewhere.',
    'En desafío al monopolio británico de la sal, Gandhi caminó unos 390 km hasta el mar en Dandi y recogió sal. La protesta no violenta se extendió por la India y fue después un modelo para otros movimientos por los derechos civiles.',
    '英国の塩の専売に抗い、ガンディーはダンディーの海岸まで約390kmを歩いて塩を手に取りました。非暴力の抵抗はインド各地に広がり、後に他国の公民権運動の手本にもなりました。']),
  e(1933, 52.52, 13.38, ['히틀러의 집권', 'Hitler takes power', 'Hitler llega al poder', 'ヒトラーの政権掌握'], [
    '대공황의 실업과 베르사유 조약에 대한 불만 속에서 세력을 키운 나치당의 히틀러가 독일 총리가 되었습니다. 그는 몇 달 만에 다른 정당을 없애고 독재를 세웠으며, 유대인 박해를 시작했습니다.',
    'Hitler, whose Nazi Party had grown amid Depression unemployment and anger at Versailles, became chancellor of Germany. Within months he banned other parties, built a dictatorship and began persecuting Jews.',
    'Hitler, cuyo partido nazi había crecido con el paro de la Depresión y el rechazo a Versalles, fue nombrado canciller de Alemania. En pocos meses prohibió los demás partidos, impuso una dictadura y empezó a perseguir a los judíos.',
    '大恐慌の失業とヴェルサイユ条約への不満の中で勢力を伸ばしたナチ党のヒトラーが、ドイツ首相になりました。数か月で他の政党を禁じて独裁を築き、ユダヤ人への迫害を始めました。']),
  e(1937, 39.85, 116.21, ['중일 전쟁', 'War between China and Japan', 'Guerra entre China y Japón', '日中戦争'], [
    '베이징 근교 루거우차오에서 일어난 충돌이 전면전으로 번졌습니다. 일본군은 그해 난징을 점령하고 많은 민간인과 포로를 학살했으며, 전쟁은 1945년까지 이어졌습니다.',
    'A clash at the Marco Polo Bridge near Beijing grew into full-scale war. Japanese troops took Nanjing that year and massacred great numbers of civilians and prisoners; the war lasted until 1945.',
    'Un choque en el puente de Marco Polo, cerca de Pekín, derivó en guerra total. Las tropas japonesas tomaron Nankín ese año y masacraron a gran número de civiles y prisioneros; la guerra duró hasta 1945.',
    '北京近郊の盧溝橋での衝突が全面戦争に広がりました。日本軍は同年に南京を占領して多数の民間人や捕虜を虐殺し、戦争は1945年まで続きました。']),
  e(1939, 54.41, 18.67, ['제2차 세계대전 발발', 'Second World War begins', 'Comienza la Segunda Guerra Mundial', '第二次世界大戦の勃発'], [
    '나치 독일이 폴란드를 침공하자 영국과 프랑스가 선전포고했습니다. 아시아에서는 이미 1937년부터 중일전쟁이 벌어지고 있었고, 전쟁으로 숨진 사람은 6천만~8천5백만 명으로 추산됩니다.',
    'Nazi Germany invaded Poland, and Britain and France declared war. In Asia, Japan and China had been at war since 1937. The war killed an estimated 60 to 85 million people.',
    'La Alemania nazi invadió Polonia, y Gran Bretaña y Francia le declararon la guerra. En Asia, Japón y China luchaban desde 1937. Se calcula que murieron entre 60 y 85 millones de personas.',
    'ナチス・ドイツがポーランドに侵攻し、英仏が宣戦しました。アジアでは1937年から日中戦争が続いていました。大戦の死者は6千万〜8千5百万人と推計されています。']),
  e(1941, 21.36, -157.95, ['진주만 공습', 'Attack on Pearl Harbor', 'Ataque a Pearl Harbor', '真珠湾攻撃'], [
    '중국과의 전쟁이 길어지고 미국이 석유 수출을 막자, 일본이 하와이의 미국 함대를 기습했습니다. 미국이 참전하면서 유럽과 아시아의 전쟁은 하나의 세계대전이 되었습니다.',
    'With its war in China dragging on and US oil cut off, Japan made a surprise attack on the American fleet in Hawaii. The United States entered the war, joining the conflicts in Europe and Asia into one.',
    'Con la guerra en China estancada y sin petróleo estadounidense, Japón atacó por sorpresa a la flota de Estados Unidos en Hawái. La entrada estadounidense unió las guerras de Europa y Asia en una sola.',
    '中国との戦争が長引き、米国に石油の輸出を止められた日本が、ハワイの米艦隊を奇襲しました。米国の参戦で、欧州とアジアの戦争は一つの世界大戦になりました。']),
  e(1945, 50.03, 19.18, ['아우슈비츠 해방', 'Auschwitz is liberated', 'Liberación de Auschwitz', 'アウシュビッツ解放'], [
    '소련군이 나치의 강제·절멸 수용소 아우슈비츠를 해방했습니다. 홀로코스트로 유대인 약 600만 명이 학살되었고, 이 비극은 1948년 세계 인권 선언의 배경이 되었습니다.',
    'Soviet troops freed Auschwitz, a Nazi concentration and extermination camp. The Holocaust murdered about six million Jews, and it shaped the 1948 Universal Declaration of Human Rights.',
    'Las tropas soviéticas liberaron Auschwitz, campo nazi de concentración y exterminio. El Holocausto asesinó a unos seis millones de judíos e influyó en la Declaración Universal de Derechos Humanos de 1948.',
    'ソ連軍がナチスの強制・絶滅収容所アウシュビッツを解放しました。ホロコーストでユダヤ人約600万人が殺害され、この悲劇は1948年の世界人権宣言の背景となりました。']),
  e(1945, 37.78, -122.42, ['유엔 창설', 'The United Nations', 'Las Naciones Unidas', '国際連合の創設'], [
    '50개국 대표가 샌프란시스코에 모여 유엔 헌장을 만들었고, 그해 10월 유엔이 출범했습니다. 두 번의 세계대전을 되풀이하지 않으려는 약속이었습니다.',
    'Delegates from 50 countries met in San Francisco to write the UN Charter, and the organisation came into being that October. It was a pledge not to repeat two world wars.',
    'Delegados de 50 países redactaron en San Francisco la Carta de la ONU, que nació en octubre de ese año. Era el compromiso de no repetir dos guerras mundiales.',
    '50か国の代表がサンフランシスコに集まって国連憲章をつくり、同年10月に国連が発足しました。二度の世界大戦を繰り返さないための約束でした。']),
  e(1945, 34.39, 132.45, ['히로시마 원자폭탄', 'Atomic bomb on Hiroshima', 'La bomba atómica de Hiroshima', '広島への原爆投下'], [
    '미국이 히로시마에, 사흘 뒤 나가사키에 원자폭탄을 떨어뜨렸습니다. 일본에 강제 동원된 조선인을 포함해 수많은 사람이 숨졌습니다. 일본이 항복하며 전쟁이 끝났고 핵의 시대가 열렸습니다.',
    'The United States dropped an atomic bomb on Hiroshima and, three days later, on Nagasaki. Vast numbers died, including conscripted Koreans. Japan surrendered and the nuclear age began.',
    'Estados Unidos lanzó una bomba atómica sobre Hiroshima y, tres días después, sobre Nagasaki. Murieron muchísimas personas, incluidos coreanos reclutados a la fuerza. Japón se rindió y empezó la era nuclear.',
    'アメリカが広島に、3日後には長崎に原子爆弾を投下しました。動員された朝鮮人を含む多くの人が亡くなりました。日本は降伏して戦争が終わり、核の時代が始まりました。']),
  e(1945, 37.57, 126.98, ['한국의 광복과 분단', 'Korea is freed and divided', 'Corea, libre y dividida', '朝鮮の解放と分断'], [
    '일본의 항복으로 35년의 식민 지배가 끝났습니다. 그러나 미국과 소련이 북위 38도선을 경계로 나누어 주둔했고, 1948년 남과 북에 각각 다른 정부가 들어섰습니다.',
    'Japan’s surrender ended 35 years of colonial rule. But American and Soviet forces occupied either side of the 38th parallel, and in 1948 separate governments were set up in the south and the north.',
    'La rendición de Japón puso fin a 35 años de dominio colonial. Pero estadounidenses y soviéticos ocuparon cada lado del paralelo 38, y en 1948 se formaron gobiernos distintos en el sur y el norte.',
    '日本の降伏で35年の植民地支配が終わりました。しかし米国とソ連が北緯38度線を境に分かれて駐留し、1948年に南と北で別々の政府が成立しました。']),
  e(1947, 38.9, -77.04, ['냉전의 시작', 'The Cold War begins', 'Empieza la Guerra Fría', '冷戦の始まり'], [
    '미국이 소련의 세력 확대를 막겠다는 트루먼 독트린을 내놓고, 이어 서유럽 재건을 돕는 마셜 플랜을 발표했습니다. 세계는 미국과 소련을 중심으로 갈라졌습니다.',
    'The United States set out the Truman Doctrine to contain Soviet power, then the Marshall Plan to rebuild Western Europe. Much of the world split into camps around the two superpowers.',
    'Estados Unidos presentó la Doctrina Truman para contener el poder soviético y luego el Plan Marshall para reconstruir Europa occidental. Gran parte del mundo se dividió en torno a las dos superpotencias.',
    '米国がソ連の勢力拡大を封じるトルーマン・ドクトリンを打ち出し、続いて西欧の復興を助けるマーシャル・プランを発表しました。世界の多くは米ソを中心に二分されました。']),
  e(1947, 28.61, 77.21, ['인도와 파키스탄의 독립', 'India and Pakistan', 'India y Pakistán', 'インドとパキスタンの独立'], [
    '영국의 지배가 끝나고 인도와 파키스탄이 따로 독립했습니다. 종교에 따른 분할로 1천만 명 넘는 사람이 고향을 떠났고 많은 이가 폭력으로 숨졌습니다.',
    'British rule ended and India and Pakistan became separate independent states. Partition along religious lines uprooted more than ten million people, and many died in the violence.',
    'Terminó el dominio británico y la India y Pakistán nacieron como Estados separados. La partición por religión desplazó a más de diez millones de personas y muchas murieron en la violencia.',
    'イギリスの支配が終わり、インドとパキスタンが別々に独立しました。宗教による分割で1千万人以上が故郷を離れ、多くの人が暴力で亡くなりました。']),
  e(1948, 32.07, 34.77, ['이스라엘 건국과 중동 전쟁', 'Israel is founded; war follows', 'Nace Israel y estalla la guerra', 'イスラエル建国と中東戦争'], [
    '영국의 위임 통치가 끝나자 이스라엘이 건국을 선언했고, 이웃 아랍 국가들과 전쟁이 벌어졌습니다. 이 무렵 팔레스타인인 약 70만 명이 고향을 떠나거나 쫓겨났으며, 이를 나크바(대재앙)라 부릅니다.',
    'As the British mandate ended, Israel declared independence and war broke out with neighbouring Arab states. Some 700,000 Palestinians fled or were driven out in this period, which they call the Nakba, or catastrophe.',
    'Al terminar el mandato británico, Israel declaró su independencia y estalló la guerra con los países árabes vecinos. Unos 700 000 palestinos huyeron o fueron expulsados en lo que llaman la Nakba, o catástrofe.',
    '英国の委任統治が終わるとイスラエルが建国を宣言し、周辺のアラブ諸国との戦争が起きました。この時期に約70万人のパレスチナ人が故郷を逃れ、または追われ、ナクバ（大災厄）と呼ばれています。']),
  e(1949, 39.9, 116.39, ['중화인민공화국 수립', 'The People’s Republic of China', 'La República Popular China', '中華人民共和国の成立'], [
    '국공 내전에서 이긴 공산당의 마오쩌둥이 베이징에서 새 국가를 선포했습니다. 패배한 국민당 정부는 타이완으로 옮겨 갔습니다.',
    'After the Communists won the civil war, Mao Zedong proclaimed a new state in Beijing. The defeated Nationalist government moved to Taiwan.',
    'Tras la victoria comunista en la guerra civil, Mao Zedong proclamó un nuevo Estado en Pekín. El gobierno nacionalista derrotado se trasladó a Taiwán.',
    '国共内戦に勝った共産党の毛沢東が、北京で新国家の成立を宣言しました。敗れた国民党政府は台湾へ移りました。']),
  e(1950, 37.96, 126.68, ['한국전쟁', 'The Korean War', 'La guerra de Corea', '朝鮮戦争'], [
    '북한군이 38선을 넘어 남침하며 전쟁이 시작되었고, 유엔군과 중국군이 참전했습니다. 1953년 판문점에서 정전협정을 맺었지만 평화협정은 아직 없습니다.',
    'North Korean forces crossed the 38th parallel into the South, and UN and Chinese troops joined the war. An armistice was signed at Panmunjom in 1953, but there is still no peace treaty.',
    'Las fuerzas norcoreanas cruzaron el paralelo 38 e invadieron el Sur; intervinieron tropas de la ONU y de China. En 1953 se firmó el armisticio en Panmunjom, pero sigue sin haber tratado de paz.',
    '北朝鮮軍が38度線を越えて南に侵攻し、国連軍と中国軍も参戦しました。1953年に板門店で休戦協定が結ばれましたが、平和条約はまだありません。']),
  e(1955, -6.92, 107.61, ['반둥 회의', 'The Bandung Conference', 'La Conferencia de Bandung', 'バンドン会議'], [
    '식민 지배를 벗어난 나라가 대부분인 아시아·아프리카 29개국이 인도네시아에 모였습니다. 식민주의에 반대하고 어느 진영에도 끌려가지 않겠다는 목소리는 비동맹 운동으로 이어졌습니다.',
    'Twenty-nine Asian and African countries, most of them newly independent, met in Indonesia. Their stand against colonialism and bloc politics led towards the Non-Aligned Movement.',
    'Veintinueve países de Asia y África, en su mayoría recién independizados, se reunieron en Indonesia. Su rechazo del colonialismo y de los bloques condujo al Movimiento de Países No Alineados.',
    '多くが独立したばかりのアジア・アフリカ29か国がインドネシアに集まりました。植民地主義に反対し、どの陣営にも従わないという声は、非同盟運動へつながりました。']),
  e(1957, 5.56, -0.2, ['가나의 독립', 'Ghana’s independence', 'Independencia de Ghana', 'ガーナの独立'], [
    '콰메 은크루마가 이끈 가나가 영국에서 독립했습니다. 아프리카 여러 나라의 독립운동에 힘을 주었고, 1960년 한 해에만 아프리카에서 17개 나라가 독립했습니다.',
    'Led by Kwame Nkrumah, Ghana won independence from Britain. It inspired movements across the continent, and in 1960 alone 17 African countries became independent.',
    'Dirigida por Kwame Nkrumah, Ghana se independizó de Gran Bretaña. Inspiró a otros movimientos del continente: solo en 1960 se independizaron 17 países africanos.',
    'クワメ・エンクルマが率いたガーナがイギリスから独立しました。各地の独立運動を勇気づけ、1960年だけでアフリカの17か国が独立しました。']),
  e(1957, 45.92, 63.34, ['스푸트니크 1호', 'Sputnik 1', 'Sputnik 1', 'スプートニク1号'], [
    '소련이 오늘날 카자흐스탄의 바이코누르에서 세계 최초의 인공위성을 쏘아 올렸습니다. 충격을 받은 미국은 이듬해 나사를 세웠고, 우주 경쟁이 시작되었습니다.',
    'The Soviet Union launched the first artificial satellite from Baikonur, in today’s Kazakhstan. A shaken United States founded NASA the next year, and the space race was on.',
    'La Unión Soviética lanzó el primer satélite artificial desde Baikonur, en el actual Kazajistán. Estados Unidos, conmocionado, fundó la NASA al año siguiente: comenzaba la carrera espacial.',
    'ソ連が現在のカザフスタンにあるバイコヌールから、世界初の人工衛星を打ち上げました。衝撃を受けた米国は翌年NASAを設立し、宇宙開発競争が始まりました。']),
  e(1959, 22.41, -79.96, ['쿠바 혁명', 'The Cuban Revolution', 'La Revolución cubana', 'キューバ革命'], [
    '피델 카스트로의 반군이 산타클라라를 손에 넣자 독재자 바티스타가 달아났습니다. 새 정부는 미국과 갈라서고 소련과 손잡았습니다.',
    'When Fidel Castro’s rebels took Santa Clara, the dictator Batista fled. The new government broke with the United States and allied itself with the Soviet Union.',
    'Cuando los rebeldes de Fidel Castro tomaron Santa Clara, el dictador Batista huyó. El nuevo gobierno rompió con Estados Unidos y se alió con la Unión Soviética.',
    'フィデル・カストロの反乱軍がサンタクララを押さえると、独裁者バティスタは逃亡しました。新政府は米国と決裂し、ソ連と結びました。']),
  e(1960, 6.45, 3.39, ['아프리카의 해', 'The Year of Africa', 'El Año de África', 'アフリカの年'], [
    '나이지리아를 비롯한 17개 나라가 한 해에 독립했습니다. 유엔 총회도 그해 식민 지배를 끝내야 한다고 선언했지만, 식민 시대에 그어진 국경은 대부분 그대로 남았습니다.',
    'Seventeen countries, Nigeria among them, became independent in a single year. The UN General Assembly declared that colonial rule must end, though most borders drawn in colonial times remained.',
    'Diecisiete países, entre ellos Nigeria, se independizaron en un solo año. La Asamblea General de la ONU declaró que debía acabar el colonialismo, aunque quedaron casi todas las fronteras coloniales.',
    'ナイジェリアをはじめ17か国が1年のうちに独立しました。国連総会も植民地支配の終結を宣言しましたが、植民地時代に引かれた国境の多くはそのまま残りました。']),
  e(1962, 23.11, -82.37, ['쿠바 미사일 위기', 'Cuban Missile Crisis', 'Crisis de los misiles', 'キューバ危機'], [
    '소련이 쿠바에 핵미사일을 배치하자 미국이 섬을 봉쇄했습니다. 13일간의 대치 끝에 두 나라가 물러섰고, 핵전쟁을 막기 위한 직통 전화와 군축 협상이 이어졌습니다.',
    'The Soviet Union placed nuclear missiles in Cuba and the United States blockaded the island. After a 13-day standoff both stepped back, and a hotline and arms talks followed.',
    'La URSS instaló misiles nucleares en Cuba y Estados Unidos bloqueó la isla. Tras 13 días de tensión ambos cedieron, y siguieron una línea directa y negociaciones de desarme.',
    'ソ連がキューバに核ミサイルを配備し、アメリカが島を封鎖しました。13日間の対立の末に両国が歩み寄り、直通回線の設置や軍縮交渉につながりました。']),
  e(1963, 38.89, -77.05, ['워싱턴 행진', 'The March on Washington', 'La Marcha sobre Washington', 'ワシントン大行進'], [
    '약 25만 명이 인종 차별 철폐를 요구하며 모였고, 마틴 루서 킹이 “나에게는 꿈이 있습니다”라고 연설했습니다. 이듬해 미국은 인종 차별을 금지하는 민권법을 만들었습니다.',
    'About 250,000 people gathered to demand an end to racial discrimination, and Martin Luther King Jr. gave his “I Have a Dream” speech. The Civil Rights Act followed the next year.',
    'Unas 250 000 personas exigieron el fin de la discriminación racial y Martin Luther King pronunció su discurso «Tengo un sueño». Al año siguiente se aprobó la Ley de Derechos Civiles.',
    '約25万人が人種差別の撤廃を求めて集まり、キング牧師が「私には夢がある」と演説しました。翌年、米国で人種差別を禁じる公民権法が成立しました。']),
  e(1965, 16.06, 108.2, ['베트남 전쟁의 확대', 'The Vietnam War escalates', 'Se agrava la guerra de Vietnam', 'ベトナム戦争の拡大'], [
    '남베트남을 돕던 미국이 다낭에 지상 전투 부대를 보내며 본격적으로 싸우기 시작했습니다. 한국도 군대를 보냈습니다. 전쟁은 1975년 북베트남의 승리로 끝났고 수백만 명이 숨졌습니다.',
    'The United States, already aiding South Vietnam, landed ground combat troops at Da Nang. South Korea also sent forces. The war ended in 1975 with a northern victory, after millions of deaths.',
    'Estados Unidos, que ya apoyaba a Vietnam del Sur, desembarcó tropas de combate en Da Nang. Corea del Sur también envió fuerzas. La guerra acabó en 1975 con la victoria del norte y millones de muertos.',
    '南ベトナムを支援していた米国が、ダナンに地上戦闘部隊を上陸させました。韓国も派兵しました。戦争は1975年に北ベトナムの勝利で終わり、数百万人が亡くなりました。']),
  e(1968, 50.08, 14.43, ['프라하의 봄', 'The Prague Spring', 'La Primavera de Praga', 'プラハの春'], [
    '체코슬로바키아가 검열을 없애며 “인간의 얼굴을 한 사회주의”를 시도하자, 소련이 이끄는 군대가 들어와 짓눌렀습니다. 개혁의 기억은 1989년 동유럽의 변화 때 되살아났습니다.',
    'When Czechoslovakia ended censorship and tried “socialism with a human face”, Soviet-led troops invaded and crushed it. Its memory returned in the changes that swept Eastern Europe in 1989.',
    'Cuando Checoslovaquia abolió la censura y ensayó un «socialismo con rostro humano», tropas lideradas por la URSS la invadieron. Su recuerdo revivió en los cambios de Europa del Este en 1989.',
    'チェコスロバキアが検閲をなくし「人間の顔をした社会主義」を試みると、ソ連の率いる軍が侵攻して押しつぶしました。改革の記憶は1989年の東欧の変化でよみがえりました。']),
  e(1969, 28.61, -80.6, ['아폴로 11호', 'Apollo 11', 'Apolo 11', 'アポロ11号'], [
    '플로리다에서 발사된 아폴로 11호가 인류를 처음으로 달에 내려놓았습니다. 냉전의 우주 경쟁이 낳은 성과였고, 우주에서 본 지구의 모습은 환경에 대한 관심도 키웠습니다.',
    'Launched from Florida, Apollo 11 put the first humans on the Moon. It grew out of the Cold War space race, and views of Earth from space also fed concern for the environment.',
    'Lanzado desde Florida, el Apolo 11 llevó a los primeros humanos a la Luna. Fue fruto de la carrera espacial de la Guerra Fría, y las imágenes de la Tierra avivaron la conciencia ecológica.',
    'フロリダから打ち上げられたアポロ11号が、人類を初めて月に着陸させました。冷戦の宇宙開発競争の成果であり、宇宙から見た地球の姿は環境への関心も高めました。']),
  e(1973, 29.37, 47.98, ['석유 파동', 'The oil shock', 'La crisis del petróleo', '石油危機'], [
    '제4차 중동 전쟁이 일어나자 아랍 산유국들이 쿠웨이트에 모여 석유 감산을 결정했고, 이스라엘을 돕는 나라에 수출을 끊었습니다. 기름값이 약 네 배로 뛰며 세계 경제가 흔들렸습니다.',
    'During the 1973 Arab–Israeli war, Arab oil producers met in Kuwait and agreed to cut output, then embargoed countries backing Israel. Prices roughly quadrupled and shook the world economy.',
    'Durante la guerra árabe-israelí de 1973, los productores árabes acordaron en Kuwait reducir la producción y embargaron a los países que apoyaban a Israel. El precio casi se cuadruplicó y sacudió la economía mundial.',
    '第4次中東戦争が起きると、アラブ産油国はクウェートに集まって減産を決め、イスラエルを支援する国への輸出を止めました。原油価格は約4倍になり、世界経済が揺らぎました。']),
  e(1978, 22.54, 114.06, ['중국의 개혁개방', 'China opens up', 'China se abre', '中国の改革開放'], [
    '덩샤오핑이 이끄는 중국이 시장 경제와 외국 투자를 받아들이기로 했습니다. 1980년 경제특구가 된 선전은 작은 도시에서 거대한 공업 도시로 자랐습니다.',
    'Under Deng Xiaoping, China decided to let in markets and foreign investment. Shenzhen, made a special economic zone in 1980, grew from a small town into a vast industrial city.',
    'Con Deng Xiaoping, China decidió abrirse al mercado y a la inversión extranjera. Shenzhen, zona económica especial desde 1980, pasó de pequeña localidad a enorme ciudad industrial.',
    '鄧小平の率いる中国が、市場経済と外国投資を取り入れることを決めました。1980年に経済特区となった深圳は、小さな町から巨大な工業都市へ成長しました。']),
  e(1979, 35.69, 51.39, ['이란 혁명', 'The Iranian Revolution', 'La Revolución iraní', 'イラン革命'], [
    '거센 시위로 친미 왕정이 무너지고, 호메이니가 이끄는 이슬람 공화국이 들어섰습니다. 이란과 미국은 적대 관계가 되었고 중동의 세력 구도가 바뀌었습니다.',
    'Mass protests toppled the US-backed shah, and an Islamic republic led by Khomeini took his place. Iran and the United States became adversaries, and the balance of power in the Middle East shifted.',
    'Las protestas masivas derribaron al sah, respaldado por Estados Unidos, y surgió una república islámica dirigida por Jomeini. Irán y Estados Unidos pasaron a ser adversarios y cambió el equilibrio de Oriente Medio.',
    '激しい抗議で親米の王政が倒れ、ホメイニの率いるイスラム共和国が成立しました。イランと米国は敵対関係になり、中東の勢力図が変わりました。']),
  e(1979, 34.53, 69.17, ['소련의 아프가니스탄 침공', 'Soviets invade Afghanistan', 'La URSS invade Afganistán', 'ソ連のアフガニスタン侵攻'], [
    '소련이 흔들리는 공산 정권을 지키려 군대를 보냈지만, 미국 등의 지원을 받은 무자헤딘과 10년 가까이 싸우다 물러났습니다. 이 전쟁에 모인 외국인 전사들 사이에서 알카에다가 생겨났습니다.',
    'Soviet troops went in to prop up a shaky communist government, but withdrew after nearly ten years of fighting mujahideen backed by the United States and others. Al-Qaeda grew out of the foreign fighters drawn there.',
    'La URSS envió tropas para sostener un gobierno comunista tambaleante, pero se retiró tras casi diez años de lucha contra muyahidines apoyados por Estados Unidos y otros. De los combatientes extranjeros surgió Al Qaeda.',
    'ソ連は揺らぐ共産政権を支えようと派兵しましたが、米国などの支援を受けたムジャヒディンと10年近く戦った末に撤退しました。集まった外国人戦闘員の中からアルカイダが生まれました。']),
  e(1986, 51.39, 30.1, ['체르노빌 원전 사고', 'The Chernobyl disaster', 'El desastre de Chernóbil', 'チョルノービリ原発事故'], [
    '우크라이나의 원자로가 폭발해 방사성 물질이 유럽 곳곳으로 퍼졌습니다. 사고를 늦게 알린 소련 정부는 믿음을 잃었고, 정보를 공개하라는 요구가 커졌습니다.',
    'A reactor in Ukraine exploded and spread radioactive material across much of Europe. The Soviet government’s slowness to admit it cost it trust and strengthened calls for openness.',
    'Un reactor explotó en Ucrania y esparció material radiactivo por gran parte de Europa. La tardanza soviética en reconocerlo le restó confianza y reforzó las demandas de transparencia.',
    'ウクライナの原子炉が爆発し、放射性物質が欧州各地に広がりました。公表の遅れたソ連政府は信頼を失い、情報公開を求める声が強まりました。']),
  e(1987, 37.56, 126.99, ['한국의 6월 민주 항쟁', 'South Korea’s June uprising', 'El levantamiento de junio en Corea del Sur', '韓国の6月民主抗争'], [
    '전국에서 시민들이 거리로 나와 군사 정권에 맞섰고, 정부는 대통령 직선제를 받아들였습니다. 그해 고친 헌법이 오늘날까지 이어집니다.',
    'Citizens across the country took to the streets against military-backed rule, and the government accepted direct presidential elections. The constitution revised that year is still in force.',
    'Ciudadanos de todo el país salieron a la calle contra el régimen militar y el gobierno aceptó la elección directa del presidente. La constitución reformada ese año sigue vigente.',
    '全国で市民が街頭に出て軍事政権に抗議し、政府は大統領の直接選挙を受け入れました。その年に改正された憲法が今日まで続いています。']),
  e(1989, 52.52, 13.38, ['베를린 장벽 붕괴', 'Fall of the Berlin Wall', 'Caída del Muro de Berlín', 'ベルリンの壁崩壊'], [
    '동독이 국경을 열자 시민들이 장벽으로 몰려들었습니다. 동유럽 공산 정권이 잇따라 무너졌고, 독일은 이듬해 통일했으며, 1991년 소련 해체로 냉전이 끝났습니다.',
    'When East Germany opened its border, crowds poured to the Wall. Communist governments fell across Eastern Europe, Germany reunited in 1990, and the Soviet Union dissolved in 1991.',
    'Cuando la RDA abrió la frontera, la multitud acudió al Muro. Cayeron los regímenes comunistas de Europa del Este, Alemania se reunificó en 1990 y la URSS se disolvió en 1991.',
    '東ドイツが国境を開くと、市民が壁に押し寄せました。東欧の共産党政権が次々と倒れ、ドイツは翌年に統一し、1991年のソ連解体で冷戦が終わりました。']),
  e(1991, 55.75, 37.62, ['소련 해체', 'The Soviet Union dissolves', 'La disolución de la URSS', 'ソ連の解体'], [
    '경제난과 개혁, 공화국들의 독립 요구 속에서 소련이 사라지고 러시아와 우크라이나 등 15개 독립국이 남았습니다. 40여 년의 냉전도 막을 내렸습니다.',
    'Amid economic crisis, reform and demands for independence, the Soviet Union ceased to exist, leaving 15 independent states including Russia and Ukraine. Four decades of Cold War were over.',
    'Entre la crisis económica, las reformas y las demandas de independencia, la URSS dejó de existir y quedaron 15 Estados, entre ellos Rusia y Ucrania. Terminaban cuatro décadas de Guerra Fría.',
    '経済危機と改革、共和国の独立要求の中でソ連は消滅し、ロシアやウクライナなど15の独立国が残りました。40年余りの冷戦も幕を閉じました。']),
  e(1993, 46.23, 6.05, ['월드 와이드 웹 공개', 'The Web opens to all', 'La Web se abre a todos', 'ウェブの無償公開'], [
    '유럽 입자 물리 연구소(CERN)가 팀 버너스리가 만든 웹 기술을 누구나 무료로 쓰게 했습니다. 웹사이트가 폭발적으로 늘며 정보와 사람이 국경을 넘어 이어졌습니다.',
    'CERN let anyone use the Web technology created there by Tim Berners-Lee free of charge. Websites multiplied, linking people and information across borders.',
    'El CERN permitió usar gratis la tecnología web creada allí por Tim Berners-Lee. Los sitios se multiplicaron y conectaron personas e información más allá de las fronteras.',
    '欧州合同原子核研究機関（CERN）が、ティム・バーナーズ＝リーの生んだウェブ技術を誰でも無償で使えるようにしました。サイトが急増し、情報と人が国境を越えてつながりました。']),
  e(1993, 50.85, 5.69, ['유럽 연합 출범', 'The European Union', 'La Unión Europea', '欧州連合の発足'], [
    '네덜란드 마스트리흐트에서 맺은 조약이 발효되어 12개국의 유럽 연합이 출범했습니다. 사람과 물건이 자유롭게 오가는 시장을 넓혔고, 뒤이어 공동 화폐 유로도 만들었습니다.',
    'The treaty signed in Maastricht, in the Netherlands, took effect and created a European Union of 12 countries. It deepened a market with free movement and led to a shared currency, the euro.',
    'Entró en vigor el tratado firmado en Maastricht (Países Bajos) y nació la Unión Europea, con 12 países. Profundizó un mercado de libre circulación y dio paso a una moneda común, el euro.',
    'オランダのマーストリヒトで結ばれた条約が発効し、12か国の欧州連合が発足しました。人と物が自由に行き来する市場を深め、共通通貨ユーロへとつながりました。']),
  e(1994, -1.94, 30.06, ['르완다 집단 학살', 'The genocide in Rwanda', 'El genocidio de Ruanda', 'ルワンダの虐殺'], [
    '약 100일 동안 투치족을 중심으로 50만~100만 명이 학살되었습니다. 유엔과 강대국은 제때 막지 못했고, 이 실패는 국제 사회의 책임을 다시 묻게 했습니다.',
    'In about 100 days, between 500,000 and a million people, mostly Tutsi, were murdered. The UN and major powers failed to stop it, forcing a rethink of the world’s duty to protect.',
    'En unos 100 días fueron asesinadas entre 500 000 y un millón de personas, en su mayoría tutsis. La ONU y las potencias no lo impidieron, lo que obligó a replantear la responsabilidad internacional.',
    '約100日の間に、ツチを中心に50万〜100万人が虐殺されました。国連や大国は止められず、この失敗は国際社会の責任を問い直させました。']),
  e(1994, -25.74, 28.21, ['넬슨 만델라 취임', 'Mandela becomes president', 'Mandela, presidente', 'マンデラ大統領就任'], [
    '남아프리카 공화국에서 모든 인종이 참여한 첫 선거가 치러졌고, 27년간 감옥에 갇혔던 만델라가 대통령이 되었습니다. 인종 분리 정책 아파르트헤이트가 막을 내렸습니다.',
    'South Africa held its first election open to all races, and Mandela, imprisoned for 27 years, became president. It marked the end of apartheid.',
    'Sudáfrica celebró sus primeras elecciones abiertas a todas las razas, y Mandela, preso durante 27 años, llegó a la presidencia. Fue el fin del apartheid.',
    '南アフリカで全人種が参加する初の選挙が行われ、27年間投獄されていたマンデラが大統領になりました。人種隔離政策アパルトヘイトが幕を閉じました。']),
  e(1997, 13.76, 100.5, ['아시아 외환 위기', 'The Asian financial crisis', 'La crisis financiera asiática', 'アジア通貨危機'], [
    '태국이 바트화 가치를 지키지 못하면서 위기가 인도네시아와 한국 등으로 번졌습니다. 한국은 국제통화기금의 구제 금융을 받았고, 많은 기업이 무너지고 일자리가 사라졌습니다.',
    'When Thailand could no longer defend the baht, the crisis spread to Indonesia, South Korea and beyond. South Korea took an IMF rescue loan as companies collapsed and jobs vanished.',
    'Cuando Tailandia no pudo sostener el baht, la crisis se extendió a Indonesia, Corea del Sur y otros países. Corea del Sur recurrió a un rescate del FMI mientras quebraban empresas y se perdían empleos.',
    'タイがバーツの価値を守れなくなり、危機はインドネシアや韓国などへ広がりました。韓国は国際通貨基金の緊急融資を受け、多くの企業が倒れ、職が失われました。']),
  e(2001, 40.71, -74.01, ['9·11 테러', 'September 11 attacks', 'Atentados del 11-S', '9・11同時多発テロ'], [
    '테러 조직 알카에다가 비행기를 납치해 뉴욕과 워싱턴을 공격했고 약 3천 명이 숨졌습니다. 미국은 아프가니스탄과 이라크에서 전쟁을 벌였고, 세계의 안보 정책이 크게 바뀌었습니다.',
    'Al-Qaeda hijackers attacked New York and Washington, killing nearly 3,000 people. The United States went to war in Afghanistan and later Iraq, and security policy changed worldwide.',
    'Secuestradores de Al Qaeda atacaron Nueva York y Washington y mataron a casi 3000 personas. Estados Unidos fue a la guerra en Afganistán y luego en Irak, y cambió la seguridad en todo el mundo.',
    'アルカイダが旅客機を乗っ取ってニューヨークとワシントンを攻撃し、約3千人が亡くなりました。アメリカはアフガニスタン、続いてイラクで戦争を始め、世界の安全保障政策が大きく変わりました。']),
  e(2001, 25.29, 51.53, ['중국의 WTO 가입', 'China joins the WTO', 'China entra en la OMC', '中国のWTO加盟'], [
    '카타르 도하 회의에서 중국의 세계무역기구 가입이 승인되었습니다. 중국은 “세계의 공장”이 되어 값싼 물건을 공급했고, 다른 나라의 제조업 일자리에도 큰 영향을 주었습니다.',
    'A meeting in Doha, Qatar, approved China’s entry to the World Trade Organization. China became the “workshop of the world”, supplying cheap goods and reshaping factory jobs elsewhere.',
    'Una reunión en Doha (Catar) aprobó el ingreso de China en la Organización Mundial del Comercio. China se convirtió en la «fábrica del mundo», con productos baratos y gran efecto en el empleo industrial de otros países.',
    'カタールのドーハでの会議で、中国の世界貿易機関への加盟が承認されました。中国は「世界の工場」として安価な製品を供給し、他国の製造業の雇用にも大きく影響しました。']),
  e(2003, 33.31, 44.37, ['이라크 전쟁', 'The Iraq War', 'La guerra de Irak', 'イラク戦争'], [
    '미국이 이끄는 연합군이 대량 살상 무기를 이유로 이라크를 침공해 사담 후세인 정권을 무너뜨렸습니다. 그런 무기는 발견되지 않았고, 이라크는 오랜 폭력에 휩싸였습니다.',
    'A US-led coalition invaded Iraq, citing weapons of mass destruction, and toppled Saddam Hussein. No such stockpiles were found, and Iraq was plunged into years of violence.',
    'Una coalición liderada por Estados Unidos invadió Irak alegando armas de destrucción masiva y derrocó a Sadam Huseín. No se hallaron esos arsenales e Irak se hundió en años de violencia.',
    '米国の率いる連合軍が大量破壊兵器を理由にイラクへ侵攻し、サダム・フセイン政権を倒しました。そうした兵器の備蓄は見つからず、イラクは長い暴力に見舞われました。']),
  e(2007, 37.78, -122.4, ['스마트폰의 대중화', 'The smartphone goes mainstream', 'El teléfono inteligente se populariza', 'スマートフォンの普及'], [
    '애플이 샌프란시스코에서 아이폰을 공개했고, 이듬해 안드로이드폰도 나왔습니다. 인터넷이 손안에 들어오며 소통과 일, 뉴스를 접하는 방식이 달라졌습니다.',
    'Apple unveiled the iPhone in San Francisco, and Android phones followed a year later. With the internet in every pocket, the way people talk, work and get news changed.',
    'Apple presentó el iPhone en San Francisco y un año después llegaron los teléfonos Android. Con internet en el bolsillo cambió la forma de comunicarse, trabajar e informarse.',
    'アップルがサンフランシスコでiPhoneを発表し、翌年にはAndroid端末も登場しました。インターネットが手の中に入り、連絡や仕事、ニュースの受け取り方が変わりました。']),
  e(2008, 40.76, -73.98, ['세계 금융 위기', 'The global financial crisis', 'La crisis financiera mundial', '世界金融危機'], [
    '미국의 부실한 주택 대출에서 시작된 위기로 투자 은행 리먼 브러더스가 파산했습니다. 대공황의 교훈을 떠올린 각국 정부는 은행을 구제하고 돈을 풀었습니다.',
    'A crisis rooted in risky US home loans brought down the investment bank Lehman Brothers. Mindful of the Great Depression, governments rescued banks and pumped in money.',
    'Una crisis nacida de hipotecas de riesgo en Estados Unidos hundió el banco de inversión Lehman Brothers. Con la Gran Depresión en la memoria, los gobiernos rescataron bancos e inyectaron dinero.',
    '米国の危うい住宅ローンに始まる危機で、投資銀行リーマン・ブラザーズが破綻しました。大恐慌の教訓を踏まえ、各国政府は銀行を救済し資金を供給しました。']),
  e(2011, 35.04, 9.48, ['아랍의 봄', 'The Arab Spring', 'La Primavera Árabe', 'アラブの春'], [
    '튀니지의 한 노점상이 분신한 뒤 시작된 시위로 독재자가 물러났습니다. 시위는 휴대 전화와 소셜 미디어를 타고 이집트, 리비아, 시리아 등으로 번졌지만, 일부는 긴 내전으로 이어졌습니다.',
    'Protests that began after a Tunisian street vendor set himself alight drove out the country’s ruler. Helped by phones and social media, they spread to Egypt, Libya, Syria and beyond, in places turning into long civil wars.',
    'Las protestas iniciadas tras inmolarse un vendedor ambulante tunecino derribaron al gobernante. Con ayuda de móviles y redes sociales llegaron a Egipto, Libia o Siria, y en algunos lugares acabaron en largas guerras civiles.',
    'チュニジアの露天商の焼身をきっかけに始まった抗議で、独裁者が退きました。携帯電話やSNSにも助けられてエジプト、リビア、シリアなどへ広がり、一部は長い内戦になりました。']),
  e(2011, 37.42, 141.03, ['동일본 대지진과 후쿠시마', 'Tōhoku earthquake and Fukushima', 'Terremoto de Tōhoku y Fukushima', '東日本大震災と福島'], [
    '규모 9.0의 지진과 쓰나미로 2만 명 가까이 숨지거나 실종되었고, 후쿠시마 원전에서 방사성 물질이 새어 나왔습니다. 독일은 이를 계기로 원전 폐쇄를 앞당겼습니다.',
    'A magnitude 9.0 earthquake and tsunami left nearly 20,000 people dead or missing, and the Fukushima nuclear plant released radioactive material. In response, Germany sped up its exit from nuclear power.',
    'Un terremoto de magnitud 9,0 y un tsunami dejaron casi 20 000 muertos o desaparecidos, y la central de Fukushima liberó material radiactivo. Alemania aceleró por ello su abandono de la energía nuclear.',
    'マグニチュード9.0の地震と津波で2万人近くが死亡または行方不明となり、福島の原発から放射性物質が漏れました。これを機にドイツは脱原発を早めました。']),
  e(2015, 48.94, 2.44, ['파리 기후 협정', 'The Paris climate agreement', 'El Acuerdo de París', 'パリ協定'], [
    '거의 모든 나라가 지구 평균 기온 상승을 산업화 이전보다 2℃보다 훨씬 낮게, 되도록 1.5℃로 묶기로 뜻을 모았습니다. 산업 혁명 이래 태워 온 화석 연료를 줄이자는 약속입니다.',
    'Nearly every country agreed to hold warming well below 2°C above pre-industrial levels, and to aim for 1.5°C. It is a pledge to cut back the fossil fuels burned since the Industrial Revolution.',
    'Casi todos los países acordaron mantener el calentamiento muy por debajo de 2 °C respecto a la era preindustrial y aspirar a 1,5 °C. Es un compromiso para reducir los combustibles fósiles quemados desde la Revolución Industrial.',
    'ほぼすべての国が、気温上昇を産業化前と比べ2℃より十分低く保ち、1.5℃を目指すことで合意しました。産業革命以来燃やしてきた化石燃料を減らす約束です。']),
  e(2020, 46.23, 6.13, ['코로나19 팬데믹', 'COVID-19 pandemic', 'Pandemia de COVID-19', '新型コロナのパンデミック'], [
    '제네바의 세계보건기구가 코로나19를 팬데믹으로 규정했습니다. 국경과 학교가 닫히고 수백만 명이 숨졌으며, 원격 근무와 새로운 방식의 백신이 빠르게 퍼졌습니다.',
    'The World Health Organization in Geneva described COVID-19 as a pandemic. Borders and schools closed and millions died, while remote work and new kinds of vaccine spread quickly.',
    'La Organización Mundial de la Salud, en Ginebra, calificó la COVID-19 de pandemia. Se cerraron fronteras y escuelas y murieron millones de personas, mientras se extendían el teletrabajo y nuevas vacunas.',
    'ジュネーブの世界保健機関が新型コロナをパンデミックと表明しました。国境や学校が閉ざされ、数百万人が亡くなる一方、リモートワークや新しい方式のワクチンが急速に広まりました。']),
  e(2022, 50.45, 30.52, ['러시아의 우크라이나 침공', 'Russia invades Ukraine', 'Rusia invade Ucrania', 'ロシアのウクライナ侵攻'], [
    '2014년 크림반도를 병합한 러시아가 우크라이나를 전면 침공했습니다. 수백만 명이 피란했고 곡물과 에너지 값이 올랐으며, 핀란드와 스웨덴이 나토에 가입했습니다.',
    'Russia, which had annexed Crimea in 2014, launched a full-scale invasion of Ukraine. Millions fled, grain and energy prices rose, and Finland and Sweden went on to join NATO.',
    'Rusia, que se había anexionado Crimea en 2014, lanzó una invasión a gran escala de Ucrania. Millones de personas huyeron, subieron los precios de los cereales y la energía, y Finlandia y Suecia entraron en la OTAN.',
    '2014年にクリミアを併合したロシアが、ウクライナに全面侵攻しました。数百万人が避難し、穀物とエネルギーの価格が上がり、フィンランドとスウェーデンはNATOに加盟しました。']),
  e(2022, 37.76, -122.41, ['생성형 AI의 확산', 'Generative AI spreads', 'Se extiende la IA generativa', '生成AIの広がり'], [
    '샌프란시스코의 오픈AI가 챗GPT를 공개하자 두 달 만에 이용자가 약 1억 명으로 추정될 만큼 퍼졌습니다. 웹에 쌓인 방대한 글로 학습한 AI는 일과 교육, 창작을 둘러싼 논쟁을 불러왔습니다.',
    'OpenAI in San Francisco released ChatGPT, which reached an estimated 100 million users in two months. AI trained on vast amounts of text from the Web set off debates about work, education and creativity.',
    'OpenAI lanzó ChatGPT en San Francisco y en dos meses alcanzó unos 100 millones de usuarios, según estimaciones. La IA entrenada con enormes cantidades de texto de la Web abrió debates sobre el trabajo, la educación y la creación.',
    'サンフランシスコのOpenAIがChatGPTを公開し、2か月で利用者は推定約1億人に達しました。ウェブの膨大な文章で学習したAIは、仕事や教育、創作をめぐる議論を呼びました。']),
  e(2023, 31.5, 34.47, ['가자 전쟁', 'The Gaza war', 'La guerra de Gaza', 'ガザ戦争'], [
    '하마스가 이끈 공격으로 이스라엘에서 약 1200명이 숨지고 약 250명이 인질로 끌려갔습니다. 이어진 이스라엘의 군사 작전으로 가자 지구에서 수만 명이 숨지고 주민 대부분이 피란했습니다.',
    'A Hamas-led attack killed about 1,200 people in Israel and took about 250 hostage. Israel’s military campaign that followed killed tens of thousands in Gaza and displaced most of its people.',
    'Un ataque dirigido por Hamás mató a unas 1200 personas en Israel y tomó unos 250 rehenes. La campaña militar israelí posterior mató a decenas de miles de personas en Gaza y desplazó a la mayoría de su población.',
    'ハマス主導の攻撃でイスラエルの約1200人が死亡し、約250人が人質に取られました。続くイスラエルの軍事作戦でガザの数万人が死亡し、住民の大半が避難しました。']),
];

console.assert(EVENTS.every((ev, i) => ev.title.length === 4 && ev.text.length === 4 && ev.era >= 0 && (!i || EVENTS[i - 1].year <= ev.year)), 'events are in order and in all four languages');

// Cause → events it influenced, by English title. Only human history: older events sit on maps with different continents.
const INFLUENCE = {
  'Homo sapiens appears': ['Across the sea to Australia', 'Cave paintings', 'Ice Age land bridge'],
  'Farming begins': ['Writing begins'],
  'Writing begins': ['Code of Hammurabi'],
  'Buddhism begins': ['Jikji is printed'],
  'Alexandria founded': ['Rome becomes an empire'],
  'Rome becomes an empire': ['Christianity begins', 'Fall of the Western Roman Empire'],
  'Christianity begins': ['The Hijra', 'First Crusade takes Jerusalem', 'The Reformation begins'],
  'Paper is perfected': ['Baghdad founded', 'Jikji is printed', 'The Gutenberg Bible'],
  'The Hijra': ['Baghdad founded', 'First Crusade takes Jerusalem', 'Mansa Musa’s pilgrimage'],
  'The Mongol Empire': ['The Black Death in Europe', 'The Mughal Empire'],
  'Magna Carta': ['US Declaration of Independence'],
  'Fall of Constantinople': ['Columbus reaches the Americas', 'Vasco da Gama reaches India'],
  'The Gutenberg Bible': ['The Reformation begins', 'Copernicus moves the Earth'],
  'Columbus reaches the Americas': ['Fall of the Aztec Empire', 'First voyage around the world', 'The Atlantic slave trade'],
  'The Reformation begins': ['Peace of Westphalia'],
  'Copernicus moves the Earth': ['Newton’s Principia'],
  'Newton’s Principia': ['Sputnik 1'],
  'The Atlantic slave trade': ['Haiti wins independence', 'The March on Washington'],
  'Watt’s steam engine': ['Road to the Opium War', 'The Berlin Conference', 'The Paris climate agreement'],
  'US Declaration of Independence': ['The French Revolution', 'South American independence'],
  'The French Revolution': ['Haiti wins independence', 'South American independence', 'The Russian Revolution'],
  'Haiti wins independence': ['South American independence'],
  'Road to the Opium War': ['The Meiji Restoration', 'The Xinhai Revolution'],
  'The Meiji Restoration': ['March First Movement', 'War between China and Japan'],
  'The Berlin Conference': ['Ghana’s independence', 'The Year of Africa'],
  'The Xinhai Revolution': ['The People’s Republic of China'],
  'Assassination in Sarajevo': ['The Russian Revolution', 'The 1918 influenza', 'Treaty of Versailles', 'The Republic of Turkey'],
  'The Russian Revolution': ['The Cold War begins', 'The People’s Republic of China'],
  'March First Movement': ['Korea is freed and divided'],
  'Treaty of Versailles': ['Hitler takes power'],
  'The Great Depression': ['Hitler takes power', 'The global financial crisis'],
  'Gandhi’s Salt March': ['India and Pakistan', 'The March on Washington'],
  'Hitler takes power': ['Second World War begins', 'Auschwitz is liberated'],
  'War between China and Japan': ['Attack on Pearl Harbor', 'The People’s Republic of China'],
  'Second World War begins': ['Auschwitz is liberated', 'The United Nations', 'The Cold War begins', 'India and Pakistan'],
  'Attack on Pearl Harbor': ['Atomic bomb on Hiroshima'],
  'Auschwitz is liberated': ['Israel is founded; war follows'],
  'The United Nations': ['Israel is founded; war follows', 'The Korean War'],
  'Atomic bomb on Hiroshima': ['Korea is freed and divided', 'Cuban Missile Crisis'],
  'Korea is freed and divided': ['The Korean War'],
  'The Cold War begins': ['The Korean War', 'Sputnik 1', 'Cuban Missile Crisis', 'The Vietnam War escalates', 'Soviets invade Afghanistan', 'The European Union'],
  'India and Pakistan': ['The Bandung Conference', 'Ghana’s independence'],
  'Israel is founded; war follows': ['The oil shock', 'The Gaza war'],
  'The People’s Republic of China': ['The Korean War', 'The Vietnam War escalates', 'China opens up'],
  'The Bandung Conference': ['The Year of Africa'],
  'Ghana’s independence': ['The Year of Africa'],
  'Sputnik 1': ['Apollo 11'],
  'The Cuban Revolution': ['Cuban Missile Crisis'],
  'The Prague Spring': ['Fall of the Berlin Wall'],
  'China opens up': ['China joins the WTO'],
  'Soviets invade Afghanistan': ['The Soviet Union dissolves', 'September 11 attacks'],
  'The Chernobyl disaster': ['The Soviet Union dissolves'],
  'Fall of the Berlin Wall': ['The Soviet Union dissolves', 'The European Union', 'Mandela becomes president'],
  'The Soviet Union dissolves': ['Russia invades Ukraine'],
  'The Web opens to all': ['The smartphone goes mainstream', 'The Arab Spring', 'Generative AI spreads'],
  'September 11 attacks': ['The Iraq War'],
  'The smartphone goes mainstream': ['The Arab Spring'],
};
const indexOf = (title) => EVENTS.findIndex((ev) => ev.title[1] === title);
export const LINKS = Object.entries(INFLUENCE).flatMap(([from, to]) => to.map((title) => [indexOf(from), indexOf(title)])); // [cause, effect] as positions in EVENTS

console.assert(LINKS.every(([from, to]) => from >= 0 && from < to && EVENTS[from].year > -1e7), 'links name real events, and causes come first');
