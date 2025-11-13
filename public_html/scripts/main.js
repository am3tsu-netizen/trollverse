// Trollverse Global Scripts: nav, theme toggle stub, wallet connect, CA copy
(function() {
  const LINKS = window.LINKS = {
    BUY: 'https://dexscreener.com/' // TODO: replace with actual DEX link
  };
  const CONTRACT_ADDRESS = window.CONTRACT_ADDRESS = 'C85wihsGZZnaz7o1Gh4tzzM4TUVQs2DpJbNZWhdspump';

  // Hook up Buy link and CA display
  const buyEl = document.getElementById('buyToken');
  if (buyEl) buyEl.href = LINKS.BUY;
  // CA modal text
  const caModalText = document.getElementById('caModalText');
  if (caModalText) caModalText.textContent = CONTRACT_ADDRESS;

  // Copy CA
  const copyBtn = document.getElementById('copyCA');
  const caModal = document.getElementById('caModal');
  const caCopyConfirm = document.getElementById('caCopyConfirm');
  const caClose = document.getElementById('caClose');
  if (copyBtn && caModal) {
    copyBtn.addEventListener('click', () => {
      caModal.classList.add('show');
      caModal.style.display = 'flex';
    });
  }
  if (caCopyConfirm) {
    caCopyConfirm.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(CONTRACT_ADDRESS);
        const old = caCopyConfirm.textContent;
        caCopyConfirm.textContent = 'Copied!';
        setTimeout(() => { caCopyConfirm.textContent = old; }, 1000);
      } catch (e) {
        console.warn('Clipboard failed', e);
      }
    });
  }
  const closeModal = () => {
    if (!caModal) return;
    caModal.classList.remove('show');
    caModal.style.display = 'none';
  };
  if (caClose) caClose.addEventListener('click', closeModal);
  if (caModal) {
    caModal.addEventListener('click', (e) => { if (e.target === caModal) closeModal(); });
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  // Wallet connect (Phantom)
  const connectBtn = document.getElementById('connectWallet');
  if (connectBtn) {
    connectBtn.addEventListener('click', async () => {
      try {
        const provider = window.solana || window.phantom?.solana;
        if (!provider || !provider.isPhantom) {
          alert('Phantom not found. Please install Phantom.');
          return;
        }
        const resp = await provider.connect();
        connectBtn.textContent = `Connected: ${resp.publicKey?.toString().slice(0,4)}…`;
      } catch (e) {
        console.error('Wallet connect error', e);
      }
    });
  }

  // Mobile drawer
  const burger = document.getElementById('burger');
  const drawer = document.getElementById('mobileDrawer');
  if (burger && drawer) {
    burger.addEventListener('click', () => {
      drawer.style.display = drawer.style.display === 'block' ? 'none' : 'block';
    });
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) drawer.style.display = 'none';
    });
  }

  // Carousel arrows control
  const track = document.getElementById('nftCarousel');
  const leftArrow = document.querySelector('.carousel .arrow.left');
  const rightArrow = document.querySelector('.carousel .arrow.right');
  if (track && leftArrow && rightArrow) {
    const getStep = () => {
      const card = track.querySelector('.card');
      const gap = 12; // matches CSS gap
      return (card ? card.offsetWidth : 200) + gap;
    };
    leftArrow.addEventListener('click', () => {
      track.scrollBy({ left: -getStep(), behavior: 'smooth' });
    });
    rightArrow.addEventListener('click', () => {
      track.scrollBy({ left: getStep(), behavior: 'smooth' });
    });
  }

  // Slight random wobble on hover targets
  document.addEventListener('mouseover', (e) => {
    const t = e.target.closest('.btn, .card, .nav-link');
    if (!t) return;
    const rot = (Math.random() * 1 - 0.5).toFixed(2);
    const scale = 1 + Math.random() * 0.02;
    t.style.transform = `rotate(${rot}deg) scale(${scale})`;
  });
  document.addEventListener('mouseout', (e) => {
    const t = e.target.closest('.btn, .card, .nav-link');
    if (!t) return;
    t.style.transform = '';
  });
})();