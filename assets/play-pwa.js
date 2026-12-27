if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch((error) => {
    console.warn('Could not register the Play service worker.', error);
  });
}

const installPlay = document.querySelector('#install-play');
if (installPlay) {
  const appleHelp = document.querySelector('#install-play-help');
  const standalone = window.matchMedia('(display-mode: standalone)');
  const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let installPrompt;
  let installed = false;

  function updateInstallButton() {
    installPlay.hidden = installed || standalone.matches || navigator.standalone === true ||
      (!installPrompt && !appleMobile);
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
    updateInstallButton();
  });

  window.addEventListener('appinstalled', () => {
    installPrompt = undefined;
    installed = true;
    updateInstallButton();
  });

  standalone.addEventListener?.('change', updateInstallButton);
  installPlay.addEventListener('click', async () => {
    if (!installPrompt) {
      if (appleMobile) appleHelp.showModal();
      return;
    }

    const prompt = installPrompt;
    installPrompt = undefined;
    updateInstallButton();
    try {
      const result = await prompt.prompt();
      if (result?.outcome === 'accepted') installed = true;
    } catch (error) {
      console.warn('Could not show the Play installation prompt.', error);
    } finally {
      updateInstallButton();
    }
  });

  updateInstallButton();
}

const languageMenu = document.querySelector('.language-switch');
if (languageMenu) {
  document.addEventListener('click', (event) => {
    if (languageMenu.open && !languageMenu.contains(event.target)) languageMenu.open = false;
  });
  languageMenu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !languageMenu.open) return;
    languageMenu.open = false;
    languageMenu.querySelector('summary').focus();
  });
}

const entryShare = document.querySelector('.entry-share');
if (entryShare) {
  const shareText = {
    ko: { copied: '링크를 복사했어요.', failed: '링크를 복사하지 못했어요.' },
    en: { copied: 'Link copied.', failed: 'Could not copy the link.' },
    es: { copied: 'Enlace copiado.', failed: 'No se pudo copiar el enlace.' },
    ja: { copied: 'リンクをコピーしました。', failed: 'リンクをコピーできませんでした。' },
  }[document.documentElement.lang] ?? { copied: 'Link copied.', failed: 'Could not copy the link.' };
  const toast = document.createElement('p');
  toast.className = 'share-toast';
  toast.setAttribute('role', 'status');
  document.body.append(toast);
  let toastTimer;

  entryShare.addEventListener('click', async () => {
    const url = document.querySelector('link[rel="canonical"]')?.href ?? location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.textContent = shareText.copied;
    } catch {
      toast.textContent = shareText.failed;
    }
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2000);
  });
  entryShare.hidden = false;
}
