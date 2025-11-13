// Gacha pull logic and roll feed updates
(function() {
  // Resolve machine image from /assets/images if available, else fallback
  const machine = document.getElementById('machineArt');
  const machineImg = document.getElementById('machineImage') || machine?.querySelector('img');

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(src);
      img.onerror = reject;
      img.src = src;
    });
  }

  (async function selectMachineAsset() {
    if (!machineImg) return;
    const dataSrc = machine?.getAttribute('data-src');
    const candidates = dataSrc ? [dataSrc] : [
      '/assets/images/gacha-machine.png',
      '/assets/images/gacha_machine.png',
      '/assets/images/gacha.png',
      '/assets/images/gacha.jpg'
    ];
    for (const src of candidates) {
      try {
        await loadImage(src);
        machineImg.src = src;
        break;
      } catch (e) {
        // try next candidate
      }
    }
  })();

  const pool = [
    { name: 'Chaosling', rarity: 'Common', weight: 50 },
    { name: 'Ink Goblin', rarity: 'Uncommon', weight: 25 },
    { name: 'Meme Mage', rarity: 'Rare', weight: 15 },
    { name: 'Paper Phantom', rarity: 'Epic', weight: 7 },
    { name: 'Legend Troll', rarity: 'Legendary', weight: 3 },
  ];

  function weightedPick() {
    const total = pool.reduce((s,p)=>s+p.weight,0);
    let r = Math.random() * total;
    for (const p of pool) {
      if (r < p.weight) return p;
      r -= p.weight;
    }
    return pool[0];
  }

  const feed = document.getElementById('rollFeed');
  const pull1Btn = document.getElementById('pull1Btn');
  const pull10Btn = document.getElementById('pull10Btn');

  function performPulls(count) {
    const machineEl = document.getElementById('machineArt');
    if (machineEl) {
      if (count >= 10) {
        machineEl.classList.add('spin10');
        setTimeout(()=>machineEl.classList.remove('spin10'), 1800);
      } else {
        machineEl.classList.add('spin');
        setTimeout(()=>machineEl.classList.remove('spin'), 600);
      }
    }
    for (let i = 0; i < count; i++) {
      const result = weightedPick();
      const el = document.createElement('div');
      el.className = 'feed-item';
      el.innerHTML = `<strong>${result.name}</strong> <span class="rarity">${result.rarity}</span>`;
      feed?.prepend(el);
    }
  }

  pull1Btn?.addEventListener('click', () => performPulls(1));
  pull10Btn?.addEventListener('click', () => performPulls(10));
})();