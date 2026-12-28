import { firebaseConfig } from './firebase-web-config.js';
import { allowedName, randomNickname, reservedName } from './nicknames.js?v=names';

const language = document.documentElement.lang;
const locales = {
  ko: {
    checking: '회원 정보를 확인하고 있어요.',
    signInAgain: 'Google 계정으로 다시 로그인해 주세요.',
    ready: '가입했어요. 자동으로 만든 별명은 여기서 바꿀 수 있어요.',
    saved: '별명을 저장했어요.',
    invalid: '별명은 한글·영문·일본어·숫자·기호로 24자까지 입력해 주세요.',
    popup: '로그인 창이 차단됐어요. 팝업을 허용하고 다시 시도해 주세요.',
    unavailable: '계정 서비스에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.',
    categories: { game: '게임', app: '앱', service: '서비스' },
    creatorPrefix: '제작 · ',
    submissionSaved: '등록했어요. 심사를 통과하면 몇 분 뒤 목록에 표시돼요.',
    submissionInvalid: '이름과 https 링크, 설명 길이를 확인해 주세요.',
    submissionLinkBlocked: '게임·앱·웹서비스로 바로 가는 링크만 등록할 수 있어요. 문서·시트·드라이브, 이미지, 동영상 링크는 등록할 수 없어요.',
    submissionWait: '등록은 10분에 한 번 할 수 있어요. 잠시 후 다시 시도해 주세요.',
    reserved: '‘노른자’가 들어간 별명은 쓸 수 없어요.',
    likeLabel: '좋아요',
    private: '비공개',
    public: '공개',
    makePrivate: '비공개로 전환',
    makePublic: '공개로 전환',
    privacyPending: '반영 대기 중',
  },
  en: {
    checking: 'Checking your membership.',
    signInAgain: 'Sign in with your Google account again.',
    ready: 'Welcome! Your nickname was generated for you. You can change it here.',
    saved: 'Nickname saved.',
    invalid: 'Use up to 24 English, Spanish, Korean, or Japanese letters, numbers, or symbols.',
    popup: 'The sign-in window was blocked. Allow pop-ups and try again.',
    unavailable: 'Could not connect to the account service. Try again in a moment.',
    categories: { game: 'Game', app: 'App', service: 'Service' },
    creatorPrefix: 'Creator · ',
    submissionSaved: 'Registered. It appears in the catalog a few minutes later, once it passes review.',
    submissionInvalid: 'Check the name, https link, and description length.',
    submissionLinkBlocked: 'Only links that open a game, app, or web service can be registered. Documents, sheets, drive files, images, and videos are not allowed.',
    submissionWait: 'You can register once every 10 minutes. Try again shortly.',
    reserved: 'Nicknames containing "Noleunja" are reserved.',
    likeLabel: 'Like',
    private: 'Private',
    public: 'Public',
    makePrivate: 'Make private',
    makePublic: 'Make public',
    privacyPending: 'Update pending',
  },
  es: {
    checking: 'Comprobando tu membresía.',
    signInAgain: 'Vuelve a iniciar sesión con tu cuenta de Google.',
    ready: '¡Ya eres miembro! Puedes cambiar aquí el apodo generado.',
    saved: 'Apodo guardado.',
    invalid: 'Usa hasta 24 letras en español, inglés, coreano o japonés, números o símbolos.',
    popup: 'Se bloqueó la ventana de inicio de sesión. Permite ventanas emergentes e inténtalo de nuevo.',
    unavailable: 'No se pudo conectar con el servicio de cuentas. Inténtalo de nuevo en unos minutos.',
    categories: { game: 'Juego', app: 'App', service: 'Servicio' },
    creatorPrefix: 'Autoría · ',
    submissionSaved: 'Registrado. Aparecerá en el catálogo en unos minutos, cuando pase la revisión.',
    submissionInvalid: 'Revisa el nombre, el enlace https y la longitud de la descripción.',
    submissionLinkBlocked: 'Solo se pueden registrar enlaces que abran un juego, una app o un servicio web. No se admiten documentos, hojas, archivos de Drive, imágenes ni vídeos.',
    submissionWait: 'Puedes registrar una vez cada 10 minutos. Inténtalo de nuevo en un rato.',
    reserved: 'Los apodos con "Noleunja" están reservados.',
    likeLabel: 'Me gusta',
    private: 'Privado',
    public: 'Público',
    makePrivate: 'Hacer privado',
    makePublic: 'Hacer público',
    privacyPending: 'Cambio pendiente',
  },
  ja: {
    checking: '会員情報を確認しています。',
    signInAgain: 'Googleアカウントでもう一度ログインしてください。',
    ready: '登録しました。自動で作ったニックネームはここで変更できます。',
    saved: 'ニックネームを保存しました。',
    invalid: 'ニックネームは日本語・英字・ハングル・数字・記号で24文字まで入力してください。',
    popup: 'ログインウィンドウがブロックされました。ポップアップを許可してもう一度お試しください。',
    unavailable: 'アカウントサービスに接続できませんでした。しばらくしてからもう一度お試しください。',
    categories: { game: 'ゲーム', app: 'アプリ', service: 'サービス' },
    creatorPrefix: '制作 · ',
    submissionSaved: '登録しました。審査を通過すると、数分後に一覧に表示されます。',
    submissionInvalid: '名前とhttpsリンク、説明の長さを確認してください。',
    submissionLinkBlocked: 'ゲーム・アプリ・ウェブサービスを直接開くリンクだけ登録できます。ドキュメント、シート、ドライブ、画像、動画のリンクは登録できません。',
    submissionWait: '登録は10分に1回できます。しばらくしてからもう一度お試しください。',
    reserved: '「Noleunja」を含むニックネームは使えません。',
    likeLabel: 'いいね',
    private: '非公開',
    public: '公開',
    makePrivate: '非公開にする',
    makePublic: '公開する',
    privacyPending: '反映待ち',
  },
};
const defaultThumbnail = '/assets/play-icon.png';
const copy = locales[language] ?? locales.ko;
const accountButton = document.querySelector('#member-open');
const requiredConfig = ['apiKey', 'authDomain', 'projectId', 'appId'];

if (accountButton && requiredConfig.every((key) => typeof firebaseConfig?.[key] === 'string' && firebaseConfig[key])) {
  initializeMembers().catch(() => {
    accountButton.hidden = true;
  });
}

function generateNickname() {
  return randomNickname(language);
}

// Only links to a game, app or web service itself.
const linkShape = /^https:\/\/[^/?#@:%\s]+(:[0-9]+)?([/?#]\S*)?$/u;
const blockedHosts = /^https:\/\/([^/?#]*\.)?(docs\.google\.com|drive\.google\.com|sheets\.google\.com|slides\.google\.com|forms\.gle|photos\.google\.com|photos\.app\.goo\.gl|usercontent\.google\.com|googleusercontent\.com|youtube\.com|youtu\.be|vimeo\.com|tiktok\.com|instagram\.com|imgur\.com|dropbox\.com|onedrive\.live\.com|1drv\.ms)\.?(:[0-9]+)?([/?#].*)?$/u;
const blockedFiles = /^https:\/\/[^/?#]+\/[^?#]*\.(png|jpe?g|gif|webp|svg|bmp|ico|heic|avif|tiff?|mp4|mov|webm|avi|mkv|m4v|mp3|wav|m4a|ogg|pdf|docx?|xlsx?|pptx?|hwp|csv|zip)([?#].*)?$/u;

function allowedLink(url) {
  const lower = url.toLowerCase();
  return !blockedHosts.test(lower) && !blockedFiles.test(lower);
}

function buildSubmissionCard(data, id) {
  // Entries get a detail page once they pass review; until then they stay out of the catalog.
  if (data.workerRejected || typeof data.detailSlug !== 'string' || !/^s-[A-Za-z0-9]+$/.test(data.detailSlug)) return null;
  if (!Object.hasOwn(copy.categories, data.category)) return null;

  const li = document.createElement('li');
  li.dataset.category = data.category;
  li.dataset.search = `${data.title ?? ''} ${data.description ?? ''}`;
  if (typeof data.uid === 'string') li.dataset.owner = data.uid;
  if (data.private) li.dataset.private = '';
  if (data.adminPrivate) li.dataset.locked = '';

  const a = document.createElement('a');
  a.className = 'card';
  a.href = `${{ en: '/en', es: '/es', ja: '/ja' }[language] ?? ''}/details/${data.detailSlug}/`;

  const badge = document.createElement('span');
  badge.className = 'card-kind card-badge';
  badge.textContent = copy.categories[data.category];

  const art = document.createElement('div');
  art.className = 'card-art art-submission';
  art.setAttribute('aria-hidden', 'true');
  const img = document.createElement('img');
  const generated = typeof data.thumbnail === 'string' && /^\/assets\/submissions\/[A-Za-z0-9]+\.webp$/.test(data.thumbnail);
  img.src = generated ? data.thumbnail : defaultThumbnail;
  img.alt = '';
  img.width = generated ? 960 : 72;
  img.height = generated ? 640 : 72;
  if (generated) img.className = 'card-thumb';
  img.loading = 'lazy';
  art.append(img);

  const body = document.createElement('div');
  body.className = 'card-body';
  const text = document.createElement('div');
  const title = document.createElement('h3');
  title.textContent = data.title ?? '';
  const description = document.createElement('p');
  description.className = 'card-description';
  description.textContent = data.description ?? '';
  const creator = document.createElement('p');
  creator.className = 'card-creator';
  creator.textContent = `${copy.creatorPrefix}${data.nickname ?? ''}`;
  text.append(title, description, creator);

  const action = document.createElement('span');
  action.className = 'card-action';
  action.setAttribute('aria-hidden', 'true');
  action.append(Object.assign(document.createElement('span'), { className: 'chevron' }));

  body.append(text, action);
  a.append(badge, art, body);
  li.append(a);
  if (typeof id === 'string') {
    const like = document.createElement('button');
    like.type = 'button';
    like.className = 'card-like';
    like.dataset.likeKey = `s-${id}`;
    like.setAttribute('aria-label', `${copy.likeLabel} · ${data.title ?? ''}`);
    like.setAttribute('aria-pressed', 'false');
    like.hidden = true;
    const heart = Object.assign(document.createElement('span'), { className: 'like-heart' });
    heart.setAttribute('aria-hidden', 'true');
    like.append(heart, Object.assign(document.createElement('span'), { className: 'like-count', textContent: '0' }));
    li.append(like);
  }
  return li;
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
  const status = document.querySelector('#member-status');
  const submissionOpen = document.querySelector('#submission-open');
  const submissionDialog = document.querySelector('#submission-dialog');
  const submissionForm = document.querySelector('#submission-form');
  const submissionTitle = document.querySelector('#submission-title');
  const submissionUrl = document.querySelector('#submission-url');
  const submissionCategory = document.querySelector('#submission-category');
  const submissionDescription = document.querySelector('#submission-description');
  const submissionSave = submissionForm.querySelector('button[type="submit"]');
  const submissionStatus = document.querySelector('#submission-status');
  const mineFilter = document.querySelector('[data-filter="mine"]');
  const accountLabel = accountButton.querySelector('.member-label');
  const avatar = accountButton.querySelector('.member-avatar');
  const initial = accountButton.querySelector('.member-initial');
  const photos = [avatar, document.querySelector('#member-photo')];
  const accountMenu = document.querySelector('#member-menu');
  let member;
  let authRevision = 0;

  for (const photo of photos) {
    photo.addEventListener('error', () => {
      photo.hidden = true;
      if (photo === avatar) initial.hidden = !member;
    });
  }

  function showMessage(message = '') {
    status.textContent = message;
  }

  function setMenuOpen(open) {
    accountMenu.hidden = !open;
    if (member) accountButton.setAttribute('aria-expanded', String(open));
  }

  function renderProfile(profile) {
    signin.hidden = Boolean(profile);
    form.hidden = !profile;
    email.textContent = profile?.email ?? '';
    nickname.value = profile?.nickname ?? '';
    accountLabel.hidden = Boolean(profile);
    initial.textContent = profile ? [...profile.nickname][0] ?? '' : '';
    initial.hidden = !profile || Boolean(profile.photoURL);
    for (const photo of photos) {
      photo.hidden = !profile?.photoURL;
      if (profile?.photoURL) photo.src = profile.photoURL;
      else photo.removeAttribute('src');
    }
    accountMenu.hidden = true;
    if (profile) {
      accountButton.setAttribute('aria-label', accountButton.dataset.profileLabel);
      accountButton.setAttribute('aria-controls', 'member-menu');
      accountButton.setAttribute('aria-expanded', 'false');
      accountButton.removeAttribute('aria-haspopup');
    } else {
      accountButton.removeAttribute('aria-label');
      accountButton.removeAttribute('aria-expanded');
      accountButton.setAttribute('aria-controls', 'member-dialog');
      accountButton.setAttribute('aria-haspopup', 'dialog');
    }
    if (!profile) {
      myLikes = new Set();
      for (const button of document.querySelectorAll('.card-like[data-like-key]')) button.setAttribute('aria-pressed', 'false');
      if (submissionDialog.open) submissionDialog.close();
      submissionForm.reset();
      submissionStatus.textContent = '';
    }
    if (mineFilter) {
      mineFilter.hidden = !profile;
      mineFilter.dataset.owner = profile?.uid ?? '';
      renderPrivacy();
      document.dispatchEvent(new CustomEvent('playcatalog:updated'));
    }
  }

  // Built-in entries are static pages, so the worker applies those changes a few minutes later.
  const pendingEdits = new Set();

  // The owner's private/public label and switch on each of their cards; play.css shows them only under "MY".
  function renderPrivacy() {
    for (const card of document.querySelectorAll('#catalog-results > li[data-owner]')) {
      for (const old of card.querySelectorAll('.card-private, .card-visibility')) old.remove();
      const key = card.querySelector('.card-like')?.dataset.likeKey;
      if (!member || card.dataset.owner !== member.uid || !key) continue;
      const isPrivate = 'private' in card.dataset;
      card.querySelector('.card-badge').append(Object.assign(document.createElement('span'), { className: 'card-visibility', textContent: ` · ${isPrivate ? copy.private : copy.public}` }));
      // Only the admin page can undo its own hiding.
      if ('locked' in card.dataset) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'card-private';
      button.disabled = pendingEdits.has(key);
      button.textContent = pendingEdits.has(key) ? copy.privacyPending : isPrivate ? copy.makePublic : copy.makePrivate;
      button.setAttribute('aria-label', `${button.textContent} · ${card.querySelector('h3').textContent}`);
      button.addEventListener('click', () => switchPrivacy(card, key, button));
      card.append(button);
    }
  }

  async function switchPrivacy(card, key, button) {
    const hide = !('private' in card.dataset);
    button.disabled = true;
    try {
      if (/^s-[A-Za-z0-9]+$/.test(key)) {
        await firestore.updateDoc(firestore.doc(db, 'playSubmissions', key.slice(2)), { private: hide });
        if (hide) card.dataset.private = '';
        else delete card.dataset.private;
      } else {
        await firestore.setDoc(firestore.doc(db, 'playContentEdits', key), { action: hide ? 'hide' : 'show', status: 'pending', createdAt: firestore.serverTimestamp() });
        pendingEdits.add(key);
      }
      renderPrivacy();
      document.dispatchEvent(new CustomEvent('playcatalog:updated'));
    } catch {
      button.disabled = false;
      window.alert(copy.unavailable);
    }
  }

  async function loadPendingEdits(revision) {
    try {
      const snapshot = await firestore.getDocs(firestore.query(firestore.collection(db, 'playContentEdits'), firestore.where('status', '==', 'pending')));
      if (authRevision !== revision) return;
      pendingEdits.clear();
      snapshot.forEach((docSnap) => pendingEdits.add(docSnap.id));
      renderPrivacy();
    } catch {
      // The switches still work; the rules refuse a second request while one is waiting.
    }
  }

  async function renderSubmissions() {
    const list = document.querySelector('#catalog-results');
    if (!list) return;
    try {
      const submissionsQuery = firestore.query(
        firestore.collection(db, 'playSubmissions'),
        firestore.orderBy('createdAt', 'desc'),
        // shortcut: only the latest 60 load, so older entries drop out of the catalog and "My projects"; page or query by uid once there are more.
        firestore.limit(60),
      );
      const snapshot = await firestore.getDocs(submissionsQuery);
      const fragment = document.createDocumentFragment();
      snapshot.forEach((docSnap) => {
        const card = buildSubmissionCard(docSnap.data(), docSnap.id);
        if (card) fragment.append(card);
      });
      list.append(fragment);
      setupLikes(list.querySelectorAll('.card-like[hidden]'));
      renderPrivacy();
      document.dispatchEvent(new CustomEvent('playcatalog:updated'));
    } catch {
      // The built-in catalog still works when submissions can't load.
    }
  }

  renderSubmissions();


  const number = new Intl.NumberFormat(language);
  const likeCounts = new Map();
  let myLikes = new Set();
  const likes = firestore.collection(db, 'playLikes');

  function renderLike(button, liked = button.getAttribute('aria-pressed') === 'true') {
    button.setAttribute('aria-pressed', String(liked));
    button.querySelector('.like-count').textContent = number.format(likeCounts.get(button.dataset.likeKey) ?? 0);
  }

  async function loadLikeCounts(buttons) {
    await Promise.all(buttons.map(async (button) => {
      const key = button.dataset.likeKey;
      try {
        const snapshot = await firestore.getCountFromServer(firestore.query(likes, firestore.where('item', '==', key)));
        likeCounts.set(key, snapshot.data().count);
      } catch {
        // The button still works; the count just starts from zero.
      }
      renderLike(button, myLikes.has(key));
    }));
  }

  async function loadMyLikes(uid, revision) {
    try {
      const snapshot = await firestore.getDocs(firestore.query(likes, firestore.where('uid', '==', uid)));
      if (authRevision !== revision) return;
      myLikes = new Set(snapshot.docs.map((docSnap) => docSnap.data().item));
      for (const button of document.querySelectorAll('.card-like[data-like-key]')) renderLike(button, myLikes.has(button.dataset.likeKey));
    } catch {
      // Unknown state stays unpressed; the next click reconciles with the server.
    }
  }

  // Member cards load after this runs, so they come back through setupLikes too.
  function setupLikes(buttons) {
    buttons = [...buttons];
    for (const button of buttons) {
      button.addEventListener('click', async () => {
        if (!member) {
          if (!dialog.open) dialog.showModal();
          return;
        }
        const activeMember = member;
        const key = button.dataset.likeKey;
        const liked = button.getAttribute('aria-pressed') !== 'true';
        const previousCount = likeCounts.get(key) ?? 0;
        likeCounts.set(key, Math.max(0, previousCount + (liked ? 1 : -1)));
        if (liked) myLikes.add(key);
        else myLikes.delete(key);
        renderLike(button, liked);
        button.disabled = true;
        try {
          const record = firestore.doc(likes, `${key}__${activeMember.uid}`);
          if (liked) await firestore.setDoc(record, { item: key, uid: activeMember.uid, createdAt: firestore.serverTimestamp() });
          else await firestore.deleteDoc(record);
        } catch {
          likeCounts.set(key, previousCount);
          if (liked) myLikes.delete(key);
          else myLikes.add(key);
          renderLike(button, !liked);
        } finally {
          button.disabled = false;
        }
      });
      button.closest('li')?.classList.add('has-card-like');
      button.hidden = false;
    }
    loadLikeCounts(buttons);
  }
  setupLikes(document.querySelectorAll('.card-like[data-like-key]'));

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
    if (member) setMenuOpen(accountMenu.hidden);
    else if (!dialog.open) dialog.showModal();
  });

  document.querySelector('#member-settings').addEventListener('click', () => {
    setMenuOpen(false);
    if (!dialog.open) dialog.showModal();
  });

  const menuSignout = document.querySelector('#member-menu-signout');
  menuSignout.addEventListener('click', async () => {
    setMenuOpen(false);
    menuSignout.disabled = true;
    showMessage();
    try {
      await authentication.signOut(auth);
    } catch {
      showMessage(copy.unavailable);
      if (!dialog.open) dialog.showModal();
    } finally {
      menuSignout.disabled = false;
    }
  });

  document.addEventListener('click', (event) => {
    if (!accountMenu.hidden && !accountMenu.parentElement.contains(event.target)) setMenuOpen(false);
  });

  accountMenu.parentElement.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || accountMenu.hidden) return;
    setMenuOpen(false);
    accountButton.focus();
  });

  submissionOpen.addEventListener('click', () => {
    setMenuOpen(false);
    if (!member || submissionDialog.open) return;
    submissionStatus.textContent = '';
    submissionDialog.showModal();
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
    try {
      // Pages of private built-in entries open only for this member.
      if (user) localStorage.setItem('play-member', user.uid);
      else localStorage.removeItem('play-member');
    } catch {
      // Blocked storage only keeps those pages closed.
    }
    accountButton.hidden = false;
    accountButton.disabled = Boolean(user);
    if (!user) return;

    showMessage(copy.checking);
    try {
      const { nickname: savedNickname, isNew } = await getOrCreateMember(user);
      if (authRevision !== revision) return;
      member = { uid: user.uid, email: user.email, nickname: savedNickname, photoURL: user.photoURL };
      renderProfile(member);
      loadMyLikes(user.uid, revision);
      if (user.email === 'noleunja.lab@gmail.com') loadPendingEdits(revision);
      showMessage(isNew ? copy.ready : '');
      if (isNew) {
        if (!dialog.open) dialog.showModal();
        nickname.focus();
      } else if (dialog.open) {
        dialog.close();
      }
    } catch (error) {
      if (authRevision !== revision) return;
      showMessage(error.code === 'permission-denied' ? copy.signInAgain : copy.unavailable);
      await authentication.signOut(auth).catch(() => showMessage(copy.unavailable));
    } finally {
      if (authRevision === revision) accountButton.disabled = false;
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!member) return;

    const activeMember = member;
    const proposed = nickname.value.trim().normalize('NFC') || generateNickname();
    if (proposed.length > 24 || !allowedName(proposed)) {
      showMessage(copy.invalid);
      return;
    }
    if (activeMember.email !== 'noleunja.lab@gmail.com' && reservedName(proposed)) {
      showMessage(copy.reserved);
      return;
    }
    save.disabled = true;
    showMessage();
    try {
      await firestore.updateDoc(memberRecord(activeMember.uid), { nickname: proposed });
      if (activeMember !== member) return;
      member.nickname = proposed;
      nickname.value = proposed;
      initial.textContent = [...proposed][0];
      showMessage(copy.saved);
    } catch (error) {
      showMessage(error.code === 'permission-denied' ? copy.signInAgain : copy.unavailable);
    } finally {
      save.disabled = false;
    }
  });

  submissionForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!member) return;

    const activeMember = member;
    const title = submissionTitle.value.trim().normalize('NFC');
    const url = submissionUrl.value.trim();
    const description = submissionDescription.value.trim().normalize('NFC');
    const category = submissionCategory.value;
    const validTitle = title.length >= 1 && title.length <= 40 && !/[\p{Cc}\p{Cf}]/u.test(title);
    const validUrl = url.length <= 300 && linkShape.test(url.toLowerCase());
    const validDescription = description.length <= 80 && !/[\p{Cc}\p{Cf}]/u.test(description);
    if (!validTitle || !validUrl || !validDescription || !Object.hasOwn(copy.categories, category)) {
      submissionStatus.textContent = copy.submissionInvalid;
      return;
    }
    if (!allowedLink(url)) {
      submissionStatus.textContent = copy.submissionLinkBlocked;
      return;
    }

    submissionSave.disabled = true;
    submissionStatus.textContent = '';
    try {
      const record = firestore.doc(firestore.collection(db, 'playSubmissions'));
      const batch = firestore.writeBatch(db);
      batch.set(record, {
        uid: activeMember.uid,
        nickname: activeMember.nickname,
        title,
        url,
        category,
        description,
        thumbnail: defaultThumbnail,
        createdAt: firestore.serverTimestamp(),
      });
      batch.update(memberRecord(activeMember.uid), { lastSubmissionAt: firestore.serverTimestamp(), lastSubmissionId: record.id });
      await batch.commit();
      submissionForm.reset();
      submissionStatus.textContent = copy.submissionSaved;
    } catch (error) {
      submissionStatus.textContent = error.code === 'permission-denied' ? copy.submissionWait : copy.unavailable;
    } finally {
      submissionSave.disabled = false;
    }
  });
}
