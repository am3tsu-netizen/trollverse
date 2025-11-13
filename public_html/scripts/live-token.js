// Live token widget: fetch stats every 15s; falls back to mock if not configured
(function() {
  const el = {
    price: document.getElementById('stat-price'),
    change: document.getElementById('stat-change'),
    mcap: document.getElementById('stat-mcap'),
    volume: document.getElementById('stat-volume'),
    liq: document.getElementById('stat-liq'),
    holders: document.getElementById('stat-holders'),
    spark: document.getElementById('sparklineCanvas'),
  };

  const drawSpark = (pts=[]) => {
    if (!el.spark) return;
    const ctx = el.spark.getContext('2d');
    const w = el.spark.width, h = el.spark.height;
    ctx.clearRect(0,0,w,h);
    ctx.strokeStyle = '#CF2CFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach((p,i) => {
      const x = (i/(pts.length-1)) * w;
      const y = h - p*h;
      if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    });
    ctx.stroke();
  };

  const updateUI = (d) => {
    const fmt = (n, dec=2, pfx='') => (typeof n === 'number' ? pfx + n.toFixed(dec) : '—');
    if (el.price) el.price.textContent = fmt(d.price);
    if (el.change) {
      const v = fmt(d.change,2,'');
      el.change.textContent = v + '%';
      el.change.style.color = (d.change||0) >= 0 ? '#19a25b' : '#c0392b';
    }
    if (el.mcap) el.mcap.textContent = fmt(d.mcap,0,'$');
    if (el.volume) el.volume.textContent = fmt(d.volume,0,'$');
    if (el.liq) el.liq.textContent = fmt(d.liq,0,'$');
    if (el.holders) el.holders.textContent = d.holders || '—';
    drawSpark(d.spark || Array.from({length:20},(_,i)=>0.5+0.3*Math.sin(i/2)));
  };

  async function fetchLive() {
    const CA = window.CONTRACT_ADDRESS;
    try {
      // Example: DexScreener by token (placeholder)
      // Replace with real endpoint for your chain
      if (!CA || CA.includes('0000')) throw new Error('Mocking');
      const url = `https://api.dexscreener.com/latest/dex/tokens/${CA}`;
      const res = await fetch(url);
      const json = await res.json();
      const pair = json.pairs?.[0];
      const data = {
        price: Number(pair?.priceUsd) || 0,
        change: Number(pair?.priceChange?.h24) || 0,
        mcap: Number(pair?.fdv) || 0,
        volume: Number(pair?.volume?.h24) || 0,
        liq: Number(pair?.liquidity?.usd) || 0,
        holders: pair?.txns?.h24 ? '—' : '—', // Placeholder
        spark: (pair?.sparkline || []).map(Number).map(v => Math.max(0, Math.min(1, v)))
      };
      updateUI(data);
    } catch (e) {
      // mock
      const mock = {
        price: 0.00042 + Math.random()*0.0001,
        change: (Math.random()*10 - 5),
        mcap: 420000 + Math.random()*50000,
        volume: 12000 + Math.random()*8000,
        liq: 68000 + Math.random()*5000,
        holders: Math.floor(420 + Math.random()*69),
        spark: Array.from({length: 30}, () => Math.random())
      };
      updateUI(mock);
    }
  }

  fetchLive();
  setInterval(fetchLive, 15000);
})();