(() => {
  // Numărul WhatsApp pentru confirmări. Lăsați gol până este cunoscut.
  // Cât timp este gol, butonul deschide WhatsApp fără destinatar, ca mesajul să poată fi trimis oricui.
  const RSVP_PHONE = '';

  const envelope = document.getElementById('envelope');
  const invite = document.getElementById('invite');
  const openBtn = document.getElementById('openInvite');

  const music = document.getElementById('bgMusic');
  const musicBtn = document.getElementById('musicToggle');
  const MUSIC_VOL = 0.6;
  let musicFade = 0;
  let musicStarted = false;

  function setMusicUi(playing) {
    if (!musicBtn) return;
    musicBtn.hidden = false;
    musicBtn.classList.toggle('is-paused', !playing);
    musicBtn.classList.toggle('is-playing', playing);
    musicBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    musicBtn.setAttribute('aria-label', playing ? 'Oprește muzica' : 'Pornește muzica');
  }

  function fadeMusicTo(target, ms) {
    if (!music) return;
    window.clearInterval(musicFade);
    const start = music.volume;
    const t0 = performance.now();
    musicFade = window.setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      music.volume = start + (target - start) * k;
      if (k >= 1) {
        window.clearInterval(musicFade);
        if (target === 0) music.pause();
      }
    }, 40);
  }

  function startMusic() {
    if (!music || musicStarted) return;
    musicStarted = true;
    music.loop = true;
    music.volume = 0;
    setMusicUi(true);
    const play = music.play();
    if (play && play.then) {
      play.then(() => {
        setMusicUi(true);
        fadeMusicTo(MUSIC_VOL, 1600);
      }).catch(() => {
        musicStarted = false;
        setMusicUi(false);
      });
    } else {
      setMusicUi(true);
      fadeMusicTo(MUSIC_VOL, 1600);
    }
  }

  function placeMusicBtn() {
    if (!musicBtn || !window.visualViewport) return;
    const vv = window.visualViewport;
    const rightGap = Math.max(0, window.innerWidth - (vv.offsetLeft + vv.width));
    const bottomGap = Math.max(0, window.innerHeight - (vv.offsetTop + vv.height));
    musicBtn.style.right = (rightGap + 14) + 'px';
    musicBtn.style.bottom = (bottomGap + 16) + 'px';
  }
  placeMusicBtn();
  window.addEventListener('resize', placeMusicBtn);
  window.addEventListener('scroll', placeMusicBtn, {passive:true});
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', placeMusicBtn);
    window.visualViewport.addEventListener('scroll', placeMusicBtn);
  }

  if (musicBtn) {
    musicBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!music) return;
      if (music.paused) {
        musicStarted = true;
        const play = music.play();
        const ok = () => { setMusicUi(true); fadeMusicTo(MUSIC_VOL, 700); };
        if (play && play.then) play.then(ok).catch(() => setMusicUi(false));
        else ok();
      } else {
        setMusicUi(false);
        fadeMusicTo(0, 350);
      }
    });
  }

  function openInvite() {
    if (envelope.classList.contains('is-open')) return;
    startMusic();
    placeMusicBtn();
    window.setTimeout(placeMusicBtn, 300);
    window.setTimeout(placeMusicBtn, 1600);
    envelope.classList.add('is-open');
    invite.hidden = false;
    window.setTimeout(() => envelope.classList.add('is-gone'), 1500);
    window.setTimeout(() => { envelope.style.display = 'none'; }, 2500);
  }
  openBtn.addEventListener('click', openInvite);
  envelope.addEventListener('click', (e) => {
    if (e.target === envelope || e.target.closest('.env-stage')) openInvite();
  });

  // 31 iulie 2027, 17:00, Europe/Chisinau (UTC+3, ora de vară)
  const target = new Date('2027-07-31T17:00:00+03:00').getTime();
  const els = {
    d: document.getElementById('d'),
    h: document.getElementById('h'),
    m: document.getElementById('m'),
    s: document.getElementById('s'),
  };
  function tick() {
    let diff = Math.max(0, target - Date.now());
    const day = Math.floor(diff / 86400000); diff -= day * 86400000;
    const hr = Math.floor(diff / 3600000); diff -= hr * 3600000;
    const min = Math.floor(diff / 60000); diff -= min * 60000;
    const sec = Math.floor(diff / 1000);
    els.d.textContent = String(day);
    els.h.textContent = String(hr).padStart(2, '0');
    els.m.textContent = String(min).padStart(2, '0');
    els.s.textContent = String(sec).padStart(2, '0');
  }
  tick();
  setInterval(tick, 1000);

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.16 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  const form = document.getElementById('rsvpForm');
  const hint = document.getElementById('formHint');
  const submitBtn = document.getElementById('rsvpSubmit');
  const done = document.getElementById('rsvpDone');
  const waLink = document.getElementById('rsvpWa');
  const attendValue = document.getElementById('attendValue');
  const personsBox = document.getElementById('personsBox');
  const personsValue = document.getElementById('personsValue');
  const personsNote = document.getElementById('personsNote');
  const guestsValue = document.getElementById('guestsValue');
  const RSVP_ENDPOINT = 'https://nunta-alexandru-adelina-rsvp.asdgoatdance.workers.dev/rsvp';
  let persons = 1;

  function showHint(text) {
    hint.hidden = false;
    hint.textContent = text;
  }

  function renderPersons() {
    personsValue.textContent = String(persons);
    guestsValue.value = String(persons);
    personsNote.textContent = persons === 1 ? 'persoană, doar dumneavoastră' : 'persoane, împreună cu dumneavoastră';
    document.getElementById('minusPerson').disabled = persons <= 1;
    document.getElementById('plusPerson').disabled = persons >= 20;
  }

  form.querySelectorAll('.answer').forEach((btn) => {
    btn.addEventListener('click', () => {
      form.querySelectorAll('.answer').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-selected', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      attendValue.value = btn.dataset.attend;
      personsBox.hidden = btn.dataset.attend === 'nu';
      hint.hidden = true;
    });
  });
  document.getElementById('minusPerson').addEventListener('click', () => {
    persons = Math.max(1, persons - 1);
    renderPersons();
  });
  document.getElementById('plusPerson').addEventListener('click', () => {
    persons = Math.min(20, persons + 1);
    renderPersons();
  });
  renderPersons();

  const ANSWER_TEXT = { da: 'Da, vin cu drag', nu: 'Nu pot veni', poate: 'Posibil, anunțăm până pe 1 iulie' };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const attend = String(attendValue.value || '');
    const website = String(data.get('website') || '').trim();
    if (name.length < 2) {
      showHint('Vă rugăm să scrieți numele și prenumele.');
      form.querySelector('[name="name"]').focus();
      return;
    }
    if (!ANSWER_TEXT[attend]) {
      showHint('Atingeți unul dintre răspunsuri.');
      return;
    }
    const guestsNum = attend !== 'nu' ? persons : 1;

    submitBtn.disabled = true;
    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = 'Se trimite…';
    showHint('Se trimite confirmarea…');

    try {
      const res = await fetch(RSVP_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name,
          guests: guestsNum,
          attending: attend,
          website: website,
        }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.ok) throw new Error('rsvp_failed');

      form.hidden = true;
      done.hidden = false;
      const phone = String(RSVP_PHONE || '').replace(/\D/g, '');
      if (phone) {
        const lines = [
          'Confirmare nuntă — Alexandru & Adelina',
          'Nume: ' + name,
          'Răspuns: ' + ANSWER_TEXT[attend],
        ];
        if (attend !== 'nu') lines.push('Număr de persoane: ' + guestsNum);
        waLink.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(lines.join('\n'));
        waLink.hidden = false;
      }
      done.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
      showHint('Confirmarea nu a putut fi trimisă. Verificați conexiunea și încercați din nou.');
    }
  });

  // Petale discrete
  const canvas = document.getElementById('petals');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, petals = [];
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(n) {
      petals = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 2.4 + Math.random() * 3.6,
        s: 0.25 + Math.random() * 0.55,
        a: Math.random() * Math.PI * 2,
        v: 0.004 + Math.random() * 0.01,
        drift: (Math.random() - 0.5) * 0.4,
        hue: Math.random() > 0.35 ? 'navy' : 'gold',
        o: 0.10 + Math.random() * 0.16,
      }));
    }
    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.globalAlpha = p.o;
      ctx.fillStyle = p.hue === 'navy' ? '#2a4a86' : '#c4a46a';
      ctx.beginPath();
      ctx.moveTo(0, -p.r);
      ctx.bezierCurveTo(p.r, -p.r * 0.4, p.r * 0.7, p.r, 0, p.r * 0.7);
      ctx.bezierCurveTo(-p.r * 0.7, p.r, -p.r, -p.r * 0.4, 0, -p.r);
      ctx.fill();
      ctx.restore();
    }
    function frame() {
      ctx.clearRect(0, 0, w, h);
      petals.forEach((p) => {
        p.y += p.s;
        p.x += Math.sin(p.a) * 0.35 + p.drift;
        p.a += p.v;
        if (p.y > h + 12) { p.y = -12; p.x = Math.random() * w; }
        if (p.x > w + 12) p.x = -12;
        if (p.x < -12) p.x = w + 12;
        drawPetal(p);
      });
      requestAnimationFrame(frame);
    }
    resize();
    make(window.innerWidth < 700 ? 14 : 22);
    window.addEventListener('resize', resize);
    requestAnimationFrame(frame);
  }
})();
