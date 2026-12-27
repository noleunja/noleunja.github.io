import { firebaseConfig } from '/assets/firebase-web-config.js';
import { allowedName, randomNickname, reservedName } from '/assets/nicknames.js?v=names';

const form = document.querySelector('#ranking-form');
const nameInput = document.querySelector('#ranking-name');
const list = document.querySelector('#ranking-list');
const status = document.querySelector('#ranking-status');
const start = document.querySelector('#start');
const game = list.dataset.game;
const unit = list.dataset.unit ?? '점';
const fallbackName = randomNickname('ko');
let memberNickname = '';
let pendingScore = 0;
let myEntryId = '';

const [core, authentication, firestore] = await Promise.all([
  import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'),
  import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js'),
  import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js'),
]);

// Signed-in members post with their own account (same app name as members.js). Everyone else posts
// from a separate anonymous sign-in, so playing never touches the member session.
const membersApp = core.initializeApp(firebaseConfig, 'noleunja-play-members');
const membersAuth = authentication.getAuth(membersApp);
const scoresApp = core.initializeApp(firebaseConfig, 'noleunja-play-scores');
const scoresAuth = authentication.getAuth(scoresApp);
const entriesIn = (db) => firestore.collection(db, 'playScores', game, 'entries');

authentication.onAuthStateChanged(membersAuth, async (user) => {
  memberNickname = '';
  if (user) {
    try {
      const member = await firestore.getDoc(firestore.doc(firestore.getFirestore(membersApp), 'playMembers', user.uid));
      memberNickname = member.get('nickname') ?? '';
    } catch {
      // Without the nickname the random name is used.
    }
  }
  nameInput.placeholder = memberNickname || fallbackName;
});
nameInput.placeholder = fallbackName;

async function loadRanking() {
  try {
    const snapshot = await firestore.getDocs(firestore.query(entriesIn(firestore.getFirestore(scoresApp)), firestore.orderBy('score', 'desc'), firestore.limit(10)));
    list.replaceChildren(...snapshot.docs.map((entry) => {
      const item = document.createElement('li');
      const name = document.createElement('span');
      const score = document.createElement('span');
      name.className = 'rank-name';
      name.textContent = entry.get('name');
      score.className = 'rank-score';
      score.textContent = `${entry.get('score').toLocaleString('ko-KR')}${unit}`;
      item.classList.toggle('mine', entry.id === myEntryId);
      item.append(name, score);
      return item;
    }));
    status.textContent = snapshot.empty ? '아직 기록이 없어요. 첫 번째 주인공이 되어 보세요!' : '';
  } catch {
    status.textContent = '순위를 불러오지 못했어요.';
  }
}

// Each game dispatches game:end with its final score.
document.addEventListener('game:end', (event) => {
  pendingScore = event.detail.score;
  form.hidden = pendingScore < 1;
  if (!form.hidden) nameInput.focus({ preventScroll: true });
});
start.addEventListener('click', () => { form.hidden = true; });

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = nameInput.value.trim().normalize('NFC') || memberNickname || fallbackName;
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    await scoresAuth.authStateReady();
    const app = membersAuth.currentUser ? membersApp : scoresApp;
    if (app === scoresApp && !scoresAuth.currentUser) await authentication.signInAnonymously(scoresAuth);
    const uid = authentication.getAuth(app).currentUser.uid;
    const db = firestore.getFirestore(app);
    const entry = firestore.doc(entriesIn(db));
    const batch = firestore.writeBatch(db);
    batch.set(entry, { name, score: pendingScore, createdAt: firestore.serverTimestamp() });
    batch.set(firestore.doc(db, 'playScorePlayers', uid), { lastScoreAt: firestore.serverTimestamp(), lastEntry: `${game}/${entry.id}` });
    await batch.commit();
    myEntryId = entry.id;
    form.hidden = true;
    start.focus({ preventScroll: true });
    await loadRanking();
  } catch {
    status.textContent = !allowedName(name) ? '이름은 한글·영문·일본어·숫자·기호로 적어 주세요.'
      : reservedName(name) ? '‘노른자’가 들어간 이름은 쓸 수 없어요.'
      : '순위를 등록하지 못했어요. 잠시 후 다시 시도해 주세요.';
  } finally {
    button.disabled = false;
  }
});

loadRanking();
