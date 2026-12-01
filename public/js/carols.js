/* =====================================================================
   똑똑똑 럭키 그랩 — 크리스마스 캐롤 (오르골 소리로 직접 연주)
   - 저작권이 끝난 옛 캐롤 멜로디를 음표로 적어 웹 오디오로 연주합니다 (음원 파일 없음)
   - 여러 곡을 차례로 이어서 틀고, 메뉴에서 켜기/끄기·다음 곡
   - 브라우저 정책상 화면을 한 번 누른 뒤부터 소리가 납니다
   ===================================================================== */
(function () {
  'use strict';

  // 음 이름 → 주파수 (예: 'E5', 'F#4', 'R' = 쉼표)
  const SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  function freq(n) {
    const m = /^([A-G]#?)(\d)$/.exec(n);
    if (!m) return 0;
    const midi = (Number(m[2]) + 1) * 12 + SEMI[m[1]];
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  // 'E5:1 E5:1 E5:2' 처럼 적은 악보를 [음, 박] 목록으로
  const parse = (str) => str.trim().split(/\s+/).map((t) => { const [n, b] = t.split(':'); return [n, Number(b || 1)]; });

  // 캐롤 목록 (모두 1929년 이전에 나온 곡 — 저작권 만료)
  const SONGS = [
    {
      title: '징글벨 (Jingle Bells)', bpm: 168,
      notes: parse(`E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:0.5 E5:4
        F5 F5 F5:1.5 F5:0.5 F5 E5 E5 E5:0.5 E5:0.5 E5 D5 D5 E5 D5:2 G5:2
        E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:0.5 E5:4
        F5 F5 F5:1.5 F5:0.5 F5 E5 E5 E5:0.5 E5:0.5 G5 G5 F5 D5 C5:4`)
    },
    {
      title: '즐거운 성탄 (We Wish You a Merry Christmas)', bpm: 150,
      notes: parse(`G4 C5 C5:0.5 D5:0.5 C5:0.5 B4:0.5 A4 A4 A4 D5 D5:0.5 E5:0.5 D5:0.5 C5:0.5 B4 G4 G4
        E5 E5:0.5 F5:0.5 E5:0.5 D5:0.5 C5 A4 G4:0.5 G4:0.5 A4 D5 B4 C5:2 R:1
        G4 C5 C5 C5 B4:2 B4 C5 B4 A4 G4:2 D5 E5 D5 C5 G5 G4 G4:0.5 G4:0.5 A4 D5 B4 C5:3`)
    },
    {
      title: '고요한 밤 (Silent Night)', bpm: 96,
      notes: parse(`G4:1.5 A4:0.5 G4 E4:3 G4:1.5 A4:0.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3
        A4:2 A4 C5:1.5 B4:0.5 A4 G4:1.5 A4:0.5 G4 E4:3 A4:2 A4 C5:1.5 B4:0.5 A4 G4:1.5 A4:0.5 G4 E4:3
        D5:2 D5 F5:1.5 D5:0.5 B4 C5:3 E5:3 C5:1.5 G4:0.5 E4 G4:1.5 F4:0.5 D4 C4:4`)
    },
    {
      title: '기쁘다 구주 오셨네 (Joy to the World)', bpm: 120,
      notes: parse(`C5:2 B4:1.5 A4:0.5 G4:3 F4 E4:2 D4:2 C4:3 G4
        A4:3 A4 B4:3 B4 C5:6 R:1
        C5 C5 B4 A4 G4 G4:1.5 F4:0.5 E4 C5 C5 B4 A4 G4 G4:1.5 F4:0.5 E4
        E4 E4 E4 E4 E4:0.5 F4:0.5 G4:3 F4:0.5 E4:0.5 D4 D4 D4 D4:0.5 E4:0.5 F4:3
        E4:0.5 D4:0.5 C4 C5:2 A4 G4:1.5 F4:0.5 E4 F4 E4:2 D4:2 C4:4`)
    },
    {
      title: '집을 꾸미자 (Deck the Halls)', bpm: 132,
      notes: parse(`D5:1.5 C5:0.5 B4 A4 G4 A4 B4 G4 A4:0.5 B4:0.5 C5:0.5 A4:0.5 B4:1.5 A4:0.5 G4 F#4 G4:2
        D5:1.5 C5:0.5 B4 A4 G4 A4 B4 G4 A4:0.5 B4:0.5 C5:0.5 A4:0.5 B4:1.5 A4:0.5 G4 F#4 G4:2
        A4:1.5 B4:0.5 C5 A4 B4:1.5 C5:0.5 D5 A4 B4:0.5 C#5:0.5 D5 E5:0.5 F#5:0.5 G5 F#5 E5 D5:2
        D5:1.5 C5:0.5 B4 A4 G4 A4 B4 G4 E5:0.5 E5:0.5 E5:0.5 E5:0.5 D5:1.5 C5:0.5 B4 A4 G4:2`)
    },
    {
      title: '소나무야 (O Tannenbaum)', bpm: 100,
      notes: parse(`D4 G4:0.75 G4:0.25 G4:1.5 A4:0.5 B4:0.75 B4:0.25 B4:1.5 B4:0.5 A4 B4 C5 F#4 A4 G4:2 R:0.5
        D4 G4:0.75 G4:0.25 G4:1.5 A4:0.5 B4:0.75 B4:0.25 B4:1.5 B4:0.5 A4 B4 C5 F#4 A4 G4:2 R:0.5
        D5 D5 B4 E5:1.5 D5:0.5 D5 C5 C5:1.5 C5:0.5 C5 A4 D5:1.5 C5:0.5 C5 B4 B4:2
        D4 G4:0.75 G4:0.25 G4:1.5 A4:0.5 B4:0.75 B4:0.25 B4:1.5 B4:0.5 A4 B4 C5 F#4 A4 G4:3`)
    }
  ];

  const P = {
    ctx: null, master: null,
    enabled: true, playing: false,
    song: 0, idx: 0, nextTime: 0, timer: null
  };
  try { const v = localStorage.getItem('luckygrab:carols'); if (v === '0') P.enabled = false; } catch (e) { /* noop */ }

  function ensureCtx() {
    if (!P.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      P.ctx = new AC();
      P.master = P.ctx.createGain();
      P.master.gain.value = 0.16;
      // 살짝 울리는 공간감 (짧은 딜레이 메아리)
      const dl = P.ctx.createDelay(); dl.delayTime.value = 0.22;
      const fb = P.ctx.createGain(); fb.gain.value = 0.22;
      P.master.connect(P.ctx.destination);
      P.master.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(P.ctx.destination);
    }
    if (P.ctx.state === 'suspended') P.ctx.resume();
    return true;
  }

  // 오르골·종소리 한 음
  function bell(f, t, dur) {
    if (!f) return;
    const c = P.ctx;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.5, dur * 1.6));
    g.connect(P.master);
    for (const [mul, amp, type] of [[1, 1, 'sine'], [2, 0.32, 'sine'], [3.01, 0.12, 'triangle'], [4.2, 0.05, 'sine']]) {
      const o = c.createOscillator();
      const og = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f * mul, t);
      og.gain.value = amp;
      o.connect(og); og.connect(g);
      o.start(t);
      o.stop(t + Math.max(0.6, dur * 1.8));
    }
  }

  function schedule() {
    if (!P.playing) return;
    const c = P.ctx;
    const song = SONGS[P.song];
    const beat = 60 / song.bpm;
    while (P.nextTime < c.currentTime + 0.4) {
      if (P.idx >= song.notes.length) {
        // 곡이 끝나면 잠깐 쉬었다 다음 곡
        P.song = (P.song + 1) % SONGS.length;
        P.idx = 0;
        P.nextTime += 1.6;
        announce();
        return schedule();
      }
      const [n, b] = song.notes[P.idx++];
      const d = b * beat;
      if (n !== 'R') bell(freq(n), P.nextTime, d);
      P.nextTime += d;
    }
    P.timer = setTimeout(schedule, 120);
  }

  function announce() {
    const el = document.getElementById('carolTitle');
    if (el) {
      el.textContent = '🎵 ' + SONGS[P.song].title;
      el.classList.add('show');
      clearTimeout(announce.t);
      announce.t = setTimeout(() => el.classList.remove('show'), 4000);
    }
  }

  function start() {
    if (!P.enabled || P.playing) return;
    if (!ensureCtx()) return;
    P.playing = true;
    P.nextTime = P.ctx.currentTime + 0.15;
    announce();
    schedule();
  }
  function stop() {
    P.playing = false;
    clearTimeout(P.timer);
    if (P.master && P.ctx) {
      // 이미 예약된 음은 빠르게 줄여서 끔
      const g = P.master.gain;
      g.cancelScheduledValues(P.ctx.currentTime);
      g.setValueAtTime(g.value, P.ctx.currentTime);
      g.linearRampToValueAtTime(0, P.ctx.currentTime + 0.25);
      setTimeout(() => { if (!P.playing) g.setValueAtTime(0.16, P.ctx.currentTime); }, 2500);
    }
  }
  function toggle() {
    P.enabled = !P.enabled;
    try { localStorage.setItem('luckygrab:carols', P.enabled ? '1' : '0'); } catch (e) { /* noop */ }
    if (P.enabled) start(); else stop();
    syncBtn();
  }
  function next() {
    stop();
    P.song = (P.song + 1) % SONGS.length;
    P.idx = 0;
    P.enabled = true;
    setTimeout(() => { if (P.master) P.master.gain.setValueAtTime(0.16, P.ctx.currentTime); start(); syncBtn(); }, 300);
  }
  function syncBtn() {
    const b = document.getElementById('carolBtn');
    if (b) { b.textContent = P.enabled ? '🎵' : '🔇'; b.title = P.enabled ? '캐롤 끄기' : '캐롤 켜기'; }
  }

  // 화면을 처음 누르거나 키를 누르면 캐롤 시작 (브라우저 자동재생 정책)
  const kick = () => start();
  document.addEventListener('pointerdown', kick, { once: true });
  document.addEventListener('keydown', kick, { once: true });
  document.addEventListener('DOMContentLoaded', () => {
    const b = document.getElementById('carolBtn');
    if (b) b.addEventListener('click', (e) => { e.stopPropagation(); toggle(); });
    const n = document.getElementById('carolNextBtn');
    if (n) n.addEventListener('click', (e) => { e.stopPropagation(); next(); });
    syncBtn();
  });

  window.Carols = { start, stop, toggle, next, songs: SONGS.map((s) => s.title), state: P };
})();
