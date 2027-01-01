// Green magnets: they tell what the word before them does in the sentence.
export const PARTICLES = { 이: 'subject', 가: 'subject', 을: 'object', 를: 'object', 에: 'to, at, in' };
// What the parts of a sentence mean there. Other nouns keep the meaning they have as a word.
export const GLOSS = {
  ...PARTICLES,
  눈: 'snow', 밥: 'rice', 쌀: 'raw rice', 라면: 'noodles',
  와요: 'come', 가요: 'go', 자요: 'sleep', 살아요: 'live', 앉아요: 'sit',
  먹어요: 'eat', 마셔요: 'drink', 읽어요: 'read', 봐요: 'watch', 들어요: 'listen',
  입어요: 'put on', 써요: 'put on', 사요: 'buy', 타요: 'ride', 만나요: 'meet', 해요: 'do', 좋아해요: 'like',
  있어요: 'is there', 없어요: 'is not there', 예뻐요: 'is pretty', 커요: 'is big', 귀여워요: 'is cute',
  매워요: 'is spicy', 뜨거워요: 'is hot', 맛있어요: 'is delicious',
};

// Eleven chapters, each with one new way to snap magnets together. `fresh` letters arrive in parts while their chapter is open.
// A line is: Hangul, picture, English. After "=" come the words a compound is made of. In a sentence "+" comes before each particle.
export const CHAPTERS = [
  {
    title: 'First blocks',
    rule: 'Korean letters never stand alone. A blue consonant and a red vowel snap together into one block.',
    example: ['ㄴ', 'ㅏ'],
    words: `
      소 🐄 cow
      비 ☔ rain
      이 🦷 tooth
      나무 🌳 tree
      바다 🌊 sea
      고기 🥩 meat
      모자 🧢 hat
      나비 🦋 butterfly
      사자 🦁 lion
      버스 🚌 bus
      하마 🦛 hippo
      바지 👖 pants
      오리 🦆 duck
      고구마 🍠 sweet potato
      라디오 📻 radio`,
  },
  {
    title: 'Extra strokes',
    rule: 'Snap two of the same vowel together. The extra stroke adds a y sound.',
    example: ['ㅏ', 'ㅏ'],
    fresh: 'ㅑㅕㅛㅠ',
    words: `
      혀 👅 tongue
      우유 🥛 milk
      여우 🦊 fox
      야구 ⚾ baseball
      요리 🍳 cooking
      휴지 🧻 tissue
      뉴스 📰 news
      요가 🧘 yoga
      소녀 👧 girl
      이야기 📖 story`,
  },
  {
    title: 'Bottom letters',
    rule: 'A block has room for one more consonant underneath. Koreans call it batchim (받침).',
    example: ['무', 'ㄹ'],
    words: `
      물 💧 water
      밥 🍚 cooked rice
      산 ⛰️ mountain
      눈 👁️❄️ eye, snow
      별 ⭐ star
      집 🏠 house
      옷 👕 clothes
      불 🔥 fire
      병 🍾 bottle
      밤 🌃 night
      사람 🧑 person
      가방 👜 bag
      수박 🍉 watermelon
      구름 ☁️ cloud
      하늘 🌤️ sky
      라면 🍜 instant noodles
      사랑 ❤️ love
      안녕 👋 hello
      고양이 🐱 cat
      닭 🐔 chicken`,
  },
  {
    title: 'A puff of air',
    rule: 'ㅎ is a puff of air. Add it to ㄱ, ㄷ, ㅂ or ㅈ and the sound comes out stronger.',
    example: ['ㄱ', 'ㅎ'],
    fresh: 'ㅋㅌㅍㅊ',
    words: `
      코 👃 nose
      차 🚗🍵 car, tea
      피자 🍕 pizza
      커피 ☕ coffee
      포도 🍇 grapes
      기차 🚆 train
      고추 🌶️ chili pepper
      기타 🎸 guitar
      컵 🥤 cup
      김치 🥬 kimchi
      치킨 🍗 fried chicken
      친구 🧑‍🤝‍🧑 friend
      토마토 🍅 tomato`,
  },
  {
    title: 'Twin letters',
    rule: 'Two of the same consonant make one tight sound, with no air at all.',
    example: ['ㅂ', 'ㅂ'],
    fresh: 'ㄲㄸㅃㅆㅉ',
    words: `
      빵 🍞 bread
      꽃 🌸 flower
      꿀 🍯 honey
      떡 🍡 rice cake
      뼈 🦴 bone
      똥 💩 poop
      쌀 🌾 uncooked rice
      토끼 🐰 rabbit
      딸기 🍓 strawberry
      땅콩 🥜 peanut
      코끼리 🐘 elephant
      짜장면 🍝 black bean noodles`,
  },
  {
    title: 'Blended vowels',
    rule: 'Different vowels blend into new ones. Some take three magnets.',
    example: ['ㅗ', 'ㅏ'],
    fresh: 'ㅐㅔㅒㅖㅘㅝㅚㅙㅞㅟㅢ',
    words: `
      개 🐕 dog
      새 🐦 bird
      게 🦀 crab
      책 📕 book
      귀 👂 ear
      왕 👑 king
      사과 🍎 apple
      의자 🪑 chair
      노래 🎤 song
      가위 ✂️ scissors
      시계 ⏰ clock
      돼지 🐷 pig
      열쇠 🔑 key
      전화 ☎️ phone
      얘기 💬 chat
      병원 🏥 hospital
      스웨터 🧶 sweater
      찌개 🍲 stew
      무지개 🌈 rainbow`,
  },
  {
    title: 'Words from words',
    rule: 'Words stick together too. Look at the picture and work out which words make it.',
    example: ['눈', '물'],
    words: `
      눈물 😢 tears = 눈 eye + 물 water
      빵집 🥐 bakery = 빵 bread + 집 house
      물고기 🐟 fish = 물 water + 고기 meat
      눈사람 ⛄ snowman = 눈 snow + 사람 person
      꽃병 🏺 vase = 꽃 flower + 병 bottle
      책가방 🎒 school bag = 책 book + 가방 bag
      비구름 🌧️ rain cloud = 비 rain + 구름 cloud
      불고기 🍖 bulgogi = 불 fire + 고기 meat
      꽃집 💐 flower shop = 꽃 flower + 집 house
      물개 🦭 seal = 물 water + 개 dog
      밤하늘 🌌 night sky = 밤 night + 하늘 sky
      비옷 🧥 raincoat = 비 rain + 옷 clothes
      산토끼 🐇 wild hare = 산 mountain + 토끼 rabbit
      불꽃 🎇 spark = 불 fire + 꽃 flower
      돼지고기 🥓 pork = 돼지 pig + 고기 meat
      김치찌개 🥘 kimchi stew = 김치 kimchi + 찌개 stew
      별똥별 🌠 shooting star = 별 star + 똥 poop + 별 star`,
  },
  {
    title: 'First sentences',
    rule: 'Particles are the glue of a sentence. 이 or 가 marks who or what: 이 after a bottom letter, 가 after a vowel. The verb comes last.',
    sentences: `
      비+가 와요 ☔ It’s raining.
      눈+이 와요 🌨️ It’s snowing.
      버스+가 와요 🚌 The bus is coming.
      꽃+이 예뻐요 🌸 The flower is pretty.
      코끼리+가 커요 🐘 The elephant is big.
      집+이 커요 🏠 The house is big.
      커피+가 뜨거워요 ☕ The coffee is hot.
      라면+이 매워요 🍜 The noodles are spicy.
      고양이+가 귀여워요 🐱 The cat is cute.
      빵+이 맛있어요 🍞 The bread is delicious.
      돼지+가 자요 🐷💤 The pig is sleeping.
      물+이 있어요 💧 There is water.
      열쇠+가 없어요 🔑 There is no key.`,
  },
  {
    title: 'Things you do',
    rule: '을 or 를 marks what you do something to: 을 after a bottom letter, 를 after a vowel. Koreans usually leave out “I”.',
    sentences: `
      물+을 마셔요 💧 I drink water.
      사과+를 먹어요 🍎 I eat an apple.
      책+을 읽어요 📕 I read a book.
      뉴스+를 봐요 📺 I watch the news.
      밥+을 먹어요 🍚 I eat rice.
      노래+를 들어요 🎧 I listen to a song.
      옷+을 입어요 👕 I put on clothes.
      기차+를 타요 🚆 I take the train.
      꽃+을 사요 💐 I buy flowers.
      친구+를 만나요 🧑‍🤝‍🧑 I meet a friend.
      수박+을 좋아해요 🍉 I like watermelon.
      야구+를 해요 ⚾ I play baseball.`,
  },
  {
    title: 'Where and when',
    rule: '에 marks where you go, where something is, or when it happens. It never changes its shape.',
    sentences: `
      집+에 가요 🏠 I go home.
      바다+에 가요 🌊 I go to the sea.
      산+에 가요 ⛰️ I go to the mountains.
      병원+에 가요 🏥 I go to the hospital.
      빵집+에 가요 🥐 I go to the bakery.
      의자+에 앉아요 🪑 I sit on a chair.
      밤+에 자요 🌃 I sleep at night.
      집+에 있어요 🛋️ I am at home.`,
  },
  {
    title: 'The whole story',
    rule: 'Now both together: who, then what or where, and the verb at the very end.',
    sentences: `
      고양이+가 우유+를 마셔요 🐱🥛 The cat drinks milk.
      왕+이 책+을 읽어요 👑📕 The king reads a book.
      토끼+가 딸기+를 먹어요 🐰🍓 The rabbit eats a strawberry.
      닭+이 쌀+을 먹어요 🐔🌾 The chicken eats rice.
      물고기+가 바다+에 살아요 🐟🌊 The fish lives in the sea.
      눈사람+이 모자+를 써요 ⛄🧢 The snowman puts on a hat.
      하마+가 수박+을 먹어요 🦛🍉 The hippo eats a watermelon.
      친구+가 집+에 와요 🧑‍🤝‍🧑🏠 A friend comes to my house.
      소녀+가 노래+를 들어요 👧🎧 The girl listens to a song.
      새+가 나무+에 앉아요 🐦🌳 The bird sits in the tree.
      사자+가 고기+를 먹어요 🦁🥩 The lion eats meat.
      여우+가 산+에 살아요 🦊⛰️ The fox lives in the mountains.`,
  },
];

// Hangul → { picture, english, chapter, parts: [[word or particle, meaning here], …] }
export const WORDS = new Map();
CHAPTERS.forEach((chapter, index) => {
  chapter.words = (chapter.words ?? chapter.sentences).trim().split('\n').map((line) => {
    const [, korean, picture, english, recipe] = line.trim().match(/^([가-힣+ ]+) (\S+) (.+?)(?: = (.+))?$/);
    const word = korean.replaceAll('+', '');
    const parts = chapter.sentences ? korean.split(/[+ ]/).map((part) => [part, GLOSS[part] ?? WORDS.get(part).english]) : recipe?.split(' + ').map((part) => part.split(' '));
    WORDS.set(word, { picture, english, chapter: index, parts });
    return word;
  });
});
