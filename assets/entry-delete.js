import { firebaseConfig } from './firebase-web-config.js';

// Member detail pages only: the owner sees a delete button.
const button = document.querySelector('.entry-delete[data-submission-id]');
const copy = {
  ko: { confirm: '이 서비스를 삭제할까요? 되돌릴 수 없어요.', failed: '삭제하지 못했어요. 잠시 후 다시 시도해 주세요.' },
  en: { confirm: 'Delete this entry? This cannot be undone.', failed: 'Could not delete it. Try again in a moment.' },
  es: { confirm: '¿Eliminar esta entrada? No se puede deshacer.', failed: 'No se pudo eliminar. Inténtalo de nuevo en unos minutos.' },
  ja: { confirm: 'このサービスを削除しますか?元に戻せません。', failed: '削除できませんでした。しばらくしてからもう一度お試しください。' },
}[document.documentElement.lang] ?? { confirm: 'Delete this entry? This cannot be undone.', failed: 'Could not delete it. Try again in a moment.' };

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

  authentication.onAuthStateChanged(auth, (user) => {
    button.hidden = user?.uid !== button.dataset.owner;
  });

  button.addEventListener('click', async () => {
    if (!window.confirm(copy.confirm)) return;
    button.disabled = true;
    try {
      await firestore.deleteDoc(firestore.doc(db, 'playSubmissions', button.dataset.submissionId));
      window.location.assign(document.querySelector('.entry-back').href);
    } catch {
      button.disabled = false;
      window.alert(copy.failed);
    }
  });
}
