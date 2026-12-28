import { firebaseConfig } from './firebase-web-config.js';

// Member detail pages only: the owner can delete the entry or make it private.
const button = document.querySelector('.entry-delete[data-submission-id]');
const copy = {
  ko: { confirm: '이 서비스를 삭제할까요? 되돌릴 수 없어요.', failed: '삭제하지 못했어요. 잠시 후 다시 시도해 주세요.', hide: '비공개로 전환', show: '공개로 전환', mine: '비공개 상태예요. 나에게만 보여요.', locked: '관리자가 비공개로 전환했어요. 나에게만 보여요.', blocked: '비공개 서비스예요.', toggleFailed: '공개 설정을 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.' },
  en: { confirm: 'Delete this entry? This cannot be undone.', failed: 'Could not delete it. Try again in a moment.', hide: 'Make private', show: 'Make public', mine: 'This entry is private. Only you can see it.', locked: 'An administrator made this entry private. Only you can see it.', blocked: 'This entry is private.', toggleFailed: 'Could not change the visibility. Try again in a moment.' },
  es: { confirm: '¿Eliminar esta entrada? No se puede deshacer.', failed: 'No se pudo eliminar. Inténtalo de nuevo en unos minutos.', hide: 'Hacer privado', show: 'Hacer público', mine: 'Esta entrada es privada. Solo tú puedes verla.', locked: 'Un administrador hizo privada esta entrada. Solo tú puedes verla.', blocked: 'Esta entrada es privada.', toggleFailed: 'No se pudo cambiar la visibilidad. Inténtalo de nuevo en unos minutos.' },
  ja: { confirm: 'このサービスを削除しますか?元に戻せません。', failed: '削除できませんでした。しばらくしてからもう一度お試しください。', hide: '非公開にする', show: '公開する', mine: '非公開です。自分だけに表示されます。', locked: '管理者が非公開にしました。自分だけに表示されます。', blocked: 'このサービスは非公開です。', toggleFailed: '公開設定を変更できませんでした。しばらくしてからもう一度お試しください。' },
}[document.documentElement.lang];

if (button) {
  const [core, authentication, firestore] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js'),
  ]);
  // Same app name as members.js, so the catalog's sign-in carries over.
  const app = core.initializeApp(firebaseConfig, 'noleunja-play-members');
  const auth = authentication.getAuth(app);
  const db = firestore.getFirestore(app);

  const record = firestore.doc(db, 'playSubmissions', button.dataset.submissionId);

  const toggle = Object.assign(document.createElement('button'), { type: 'button', className: 'entry-private', hidden: true });
  const note = Object.assign(document.createElement('p'), { className: 'entry-private-note', hidden: true });
  note.setAttribute('role', 'status');
  button.before(toggle);
  button.after(note);
  let owner; // Undefined until sign-in is known, so owners never see the blocked message.
  let isPrivate; // Undefined until the entry loads.
  let locked = false; // Made private from the admin page.

  function render() {
    button.hidden = !owner;
    toggle.hidden = !owner || locked || isPrivate === undefined;
    toggle.textContent = isPrivate ? copy.show : copy.hide;
    note.hidden = !isPrivate || owner === undefined;
    note.textContent = !owner ? copy.blocked : locked ? copy.locked : copy.mine;
    for (const section of document.querySelectorAll('.entry-hero, .entry-notes')) section.hidden = Boolean(isPrivate) && owner === false;
  }

  authentication.onAuthStateChanged(auth, (user) => {
    owner = user?.uid === button.dataset.owner;
    render();
  });

  firestore.getDoc(record).then((entry) => {
    if (!entry.exists()) return;
    isPrivate = entry.data().private === true;
    locked = entry.data().adminPrivate === true;
    render();
  }).catch(() => {
    // The page stays as published and the toggle stays hidden.
  });

  toggle.addEventListener('click', async () => {
    toggle.disabled = true;
    try {
      await firestore.updateDoc(record, { private: !isPrivate });
      isPrivate = !isPrivate;
      render();
    } catch {
      window.alert(copy.toggleFailed);
    } finally {
      toggle.disabled = false;
    }
  });

  button.addEventListener('click', async () => {
    if (!window.confirm(copy.confirm)) return;
    button.disabled = true;
    try {
      await firestore.deleteDoc(record);
      window.location.assign(document.querySelector('.entry-back').href);
    } catch {
      button.disabled = false;
      window.alert(copy.failed);
    }
  });
}
