// "Adjective noun" names shared by member sign-up and game rankings.
const words = {
  ko: [['용감한', '다정한', '호기심 많은', '느긋한', '명랑한', '부지런한', '엉뚱한', '포근한'], ['수달', '토끼', '달팽이', '여우', '펭귄', '병아리', '고양이', '고래']],
  en: [['Brave', 'Kind', 'Curious', 'Calm', 'Sunny', 'Swift', 'Playful', 'Cozy'], ['Otter', 'Rabbit', 'Snail', 'Fox', 'Penguin', 'Chick', 'Cat', 'Whale']],
  es: [['Valiente', 'Amable', 'Curioso', 'Tranquilo', 'Alegre', 'Veloz', 'Juguetón', 'Soñador'], ['Castor', 'Conejo', 'Caracol', 'Zorro', 'Pingüino', 'Pollito', 'Gato', 'Delfín']],
  ja: [['勇敢な', 'やさしい', '好奇心旺盛な', 'のんびり', '陽気な', '働き者の', 'おちゃめな', 'ふわふわ'], ['カワウソ', 'ウサギ', 'カタツムリ', 'キツネ', 'ペンギン', 'ヒヨコ', 'ネコ', 'クジラ']],
};

export function randomNickname(language) {
  const [adjectives, nouns] = words[language] ?? words.ko;
  const choose = (values) => values[Math.floor(Math.random() * values.length)];
  return `${choose(adjectives)} ${choose(nouns)}`;
}

// Only scripts the site's languages use, so look-alike letters and invisible characters can't imitate another name.
export const allowedName = (name) => /^[가-힣ㄱ-ㅎㅏ-ㅣA-Za-zÀ-ÖØ-öø-ÿ0-9\p{Script=Hiragana}\p{Script=Katakana}ー\p{Script=Han}\p{P}\p{S}\uFE0F ]+$/u.test(name);
export const reservedName = (name) => /노른자|[nñ][oòóôõöø0][l1i][eèéêë3][uùúûü][nñ]j[aàáâãäå4]/u.test(name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''));
