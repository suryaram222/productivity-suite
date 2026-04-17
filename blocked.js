const goBackBtn = document.getElementById('go-back-btn');
const goHomeBtn = document.getElementById('go-home-btn');

if (goBackBtn) {
  goBackBtn.addEventListener('click', () => {
    // Some blocked-page navigations have no useful history entry.
    if (window.history.length > 1) {
      window.history.back();
      return;
    }

    window.location.assign('https://www.google.com');
  });
}

if (goHomeBtn) {
  goHomeBtn.addEventListener('click', () => {
    window.location.assign('https://www.google.com');
  });
}
