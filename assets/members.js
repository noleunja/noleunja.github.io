import { firebaseConfig } from './firebase-web-config.js';

const language = document.documentElement.lang;
const locales = {
  ko: {
    checking: '회원 정보를 확인하고 있어요.',
    invited: '초대받은 Google 계정으로 로그인해 주세요.',
    ready: '가입했어요. 자동으로 만든 별명은 여기서 바꿀 수 있어요.',
    saved: '별명을 저장했어요.',
    signedOut: '로그아웃했어요.',
    invalid: '별명은 줄바꿈 없이 24자까지 입력해 주세요.',
    popup: '로그인 창이 차단됐어요. 팝업을 허용하고 다시 시도해 주세요.',
    unavailable: '계정 서비스에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.',
    adjectives: ['용감한', '다정한', '호기심 많은', '느긋한', '명랑한', '부지런한', '엉뚱한', '포근한'],
    nouns: ['수달', '토끼', '달팽이', '여우', '펭귄', '병아리', '고양이', '고래'],
  },
  en: {
    checking: 'Checking your membership.',
    invited: 'Sign in with your invited Google account.',
    ready: 'Welcome! Your nickname was generated for you. You can change it here.',
    saved: 'Nickname saved.',
    signedOut: 'Signed out.',
    invalid: 'Enter up to 24 characters on one line.',
    popup: 'The sign-in window was blocked. Allow pop-ups and try again.',
    unavailable: 'Could not connect to the account service. Try again in a moment.',
    adjectives: ['Brave', 'Kind', 'Curious', 'Calm', 'Sunny', 'Swift', 'Playful', 'Cozy'],
    nouns: ['Otter', 'Rabbit', 'Snail', 'Fox', 'Penguin', 'Chick', 'Cat', 'Whale'],
  },
  es: {
    checking: 'Comprobando tu membresía.',
    invited: 'Inicia sesión con tu cuenta de Google invitada.',
    ready: '¡Ya eres miembro! Puedes cambiar aquí el apodo generado.',
    saved: 'Apodo guardado.',
    signedOut: 'Sesión cerrada.',
    invalid: 'Escribe hasta 24 caracteres en una sola línea.',
    popup: 'Se bloqueó la ventana de inicio de sesión. Permite ventanas emergentes e inténtalo de nuevo.',
    unavailable: 'No se pudo conectar con el servicio de cuentas. Inténtalo de nuevo en unos minutos.',
    adjectives: ['Valiente', 'Amable', 'Curioso', 'Tranquilo', 'Alegre', 'Veloz', 'Juguetón', 'Soñador'],
    nouns: ['Castor', 'Conejo', 'Caracol', 'Zorro', 'Pingüino', 'Pollito', 'Gato', 'Delfín'],
  },
};
const copy = locales[language] ?? locales.ko;
const accountButton = document.querySelector('#member-open');
const requiredConfig = ['apiKey', 'authDomain', 'projectId', 'appId'];

if (accountButton && requiredConfig.every((key) => typeof firebaseConfig?.[key] === 'string' && firebaseConfig[key])) {
  initializeMembers().catch(() => {
    accountButton.hidden = true;
  });
}

function generateNickname() {
  const choose = (values) => values[Math.floor(Math.random() * values.length)];
  return [choose(copy.adjectives), choose(copy.nouns)].join(' ');
}

async function initializeMembers() {
  const [core, authentication, firestore] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js'),
  ]);
  const app = core.initializeApp(firebaseConfig, 'noleunja-play-members');
  const auth = authentication.getAuth(app);
  const db = firestore.getFirestore(app);
  const provider = new authentication.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  auth.languageCode = language;

  const dialog = document.querySelector('#member-dialog');
  const signin = document.querySelector('#member-signin');
  const google = document.querySelector('#member-google');
  const form = document.querySelector('#member-form');
  const email = document.querySelector('#member-email');
  const nickname = document.querySelector('#member-nickname');
  const save = form.querySelector('button[type="submit"]');
  const logout = document.querySelector('#member-signout');
  const status = document.querySelector('#member-status');
  const signinLabel = accountButton.textContent;
  let member;
  let authRevision = 0;

  function showMessage(message = '') {
    status.textContent = message;
  }

  function renderProfile(profile) {
    signin.hidden = Boolean(profile);
    form.hidden = !profile;
    email.textContent = profile?.email ?? '';
    nickname.value = profile?.nickname ?? '';
    accountButton.textContent = profile ? accountButton.dataset.profileLabel : signinLabel;
  }

  function memberRecord(uid) {
    return firestore.doc(db, 'playMembers', uid);
  }

  function getOrCreateMember(user) {
    const record = memberRecord(user.uid);
    const suggested = generateNickname();
    return firestore.runTransaction(db, async (transaction) => {
      const existing = await transaction.get(record);
      if (existing.exists()) return { nickname: existing.data().nickname, isNew: false };
      transaction.set(record, {
        email: user.email,
        nickname: suggested,
        createdAt: firestore.serverTimestamp(),
      });
      return { nickname: suggested, isNew: true };
    });
  }

  accountButton.addEventListener('click', () => {
    if (!dialog.open) dialog.showModal();
  });

  google.addEventListener('click', async () => {
    if (auth.currentUser) return;
    google.disabled = true;
    showMessage();
    try {
      await authentication.signInWithPopup(auth, provider);
    } catch (error) {
      if (error.code === 'auth/popup-blocked') showMessage(copy.popup);
      else if (error.code !== 'auth/popup-closed-by-user') showMessage(copy.unavailable);
    } finally {
      google.disabled = false;
    }
  });

  authentication.onAuthStateChanged(auth, async (user) => {
    const revision = ++authRevision;
    member = undefined;
    renderProfile();
    accountButton.hidden = false;
    accountButton.disabled = Boolean(user);
    if (!user) return;

    showMessage(copy.checking);
    try {
      const { nickname: savedNickname, isNew } = await getOrCreateMember(user);
      if (authRevision !== revision) return;
      member = { uid: user.uid, email: user.email, nickname: savedNickname };
      renderProfile(member);
      showMessage(isNew ? copy.ready : '');
      if (isNew && !dialog.open) dialog.showModal();
    } catch (error) {
      if (authRevision !== revision) return;
      showMessage(error.code === 'permission-denied' ? copy.invited : copy.unavailable);
      if (error.code === 'permission-denied') {
        await authentication.signOut(auth).catch(() => showMessage(copy.unavailable));
      }
    } finally {
      if (authRevision === revision) accountButton.disabled = false;
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!member) return;

    const activeMember = member;
    const proposed = nickname.value.trim().normalize('NFC') || generateNickname();
    if (proposed.length > 24 || /[\u0000-\u001F\u007F]/u.test(proposed)) {
      showMessage(copy.invalid);
      return;
    }
    save.disabled = true;
    showMessage();
    try {
      await firestore.updateDoc(memberRecord(activeMember.uid), { nickname: proposed });
      if (activeMember !== member) return;
      member.nickname = proposed;
      nickname.value = proposed;
      showMessage(copy.saved);
    } catch (error) {
      showMessage(error.code === 'permission-denied' ? copy.invited : copy.unavailable);
    } finally {
      save.disabled = false;
    }
  });

  logout.addEventListener('click', async () => {
    logout.disabled = true;
    showMessage();
    try {
      await authentication.signOut(auth);
      showMessage(copy.signedOut);
    } catch {
      showMessage(copy.unavailable);
    } finally {
      logout.disabled = false;
    }
  });
}
