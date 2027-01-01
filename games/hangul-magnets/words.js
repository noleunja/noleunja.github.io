// Seven chapters, each with one new way to snap magnets together. `fresh` letters arrive in parts while their chapter is open.
// A word line is: Hangul, picture, English. After "=" come the words a compound is made of.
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
];

// Hangul → { picture, english, chapter, parts: [[word, meaning here], …] }
export const WORDS = new Map();
CHAPTERS.forEach((chapter, index) => {
  chapter.words = chapter.words.trim().split('\n').map((line) => {
    const [head, recipe] = line.trim().split(' = ');
    const [word, picture, ...english] = head.split(' ');
    WORDS.set(word, { picture, english: english.join(' '), chapter: index, parts: recipe?.split(' + ').map((part) => part.split(' ')) });
    return word;
  });
});
