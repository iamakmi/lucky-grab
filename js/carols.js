/* =====================================================================
   똑똑똑 럭키 그랩 — 크리스마스 캐롤 (부드러운 피아노로 직접 연주)
   - 저작권이 끝난 옛 캐롤 멜로디를 음표로 적어 웹 오디오 피아노로 연주합니다 (음원 파일 없음)
   - 오른손 멜로디 + 3도 화음, 왼손 베이스·화음 반주, 홀 울림
   - 여러 곡을 차례로 이어서 틀고, 관리자 페이지에서 켜기/끄기·다음 곡
   - 브라우저 정책상 화면을 한 번 누른 뒤부터 소리가 납니다
   ===================================================================== */
(function () {
  'use strict';

  const SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  function freq(n) {
    const m = /^([A-G]#?)(\d)$/.exec(n);
    if (!m) return 0;
    const midi = (Number(m[2]) + 1) * 12 + SEMI[m[1]];
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  const parse = (str) => str.trim().split(/\s+/).map((t) => { const [n, b] = t.split(':'); return [n, Number(b || 1)]; });

  // 캐롤 목록 (모두 1929년 이전에 나온 곡 — 저작권 만료)
  const SONGS = [
    {
      title: '징글벨 (Jingle Bells)', bpm: 132, key: 'C', meter: 4, pickup: 0,
      notes: parse(`E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:0.5 E5:4
        F5 F5 F5:1.5 F5:0.5 F5 E5 E5 E5:0.5 E5:0.5 E5 D5 D5 E5 D5:2 G5:2
        E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:0.5 E5:4
        F5 F5 F5:1.5 F5:0.5 F5 E5 E5 E5:0.5 E5:0.5 G5 G5 F5 D5 C5:4`)
    },
    {
      title: '즐거운 성탄 (We Wish You a Merry Christmas)', bpm: 120, key: 'C', meter: 3, pickup: 1,
      notes: parse(`G4 C5 C5:0.5 D5:0.5 C5:0.5 B4:0.5 A4 A4 A4 D5 D5:0.5 E5:0.5 D5:0.5 C5:0.5 B4 G4 G4
        E5 E5:0.5 F5:0.5 E5:0.5 D5:0.5 C5 A4 G4:0.5 G4:0.5 A4 D5 B4 C5:2 R:1
        G4 C5 C5 C5 B4:2 B4 C5 B4 A4 G4:2 D5 E5 D5 C5 G5 G4 G4:0.5 G4:0.5 A4 D5 B4 C5:3`)
    },
    {
      title: '고요한 밤 (Silent Night)', bpm: 66, key: 'C', meter: 3, pickup: 0,
      notes: parse(`G4:1.5 A4:0.5 G4 E4:3 G4:1.5 A4:0.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3
        A4:2 A4 C5:1.5 B4:0.5 A4 G4:1.5 A4:0.5 G4 E4:3 A4:2 A4 C5:1.5 B4:0.5 A4 G4:1.5 A4:0.5 G4 E4:3
        D5:2 D5 F5:1.5 D5:0.5 B4 C5:3 E5:3 C5:1.5 G4:0.5 E4 G4:1.5 F4:0.5 D4 C4:4`)
    },
    {
      title: '기쁘다 구주 오셨네 (Joy to the World)', bpm: 96, key: 'C', meter: 2, pickup: 0,
      notes: parse(`C5:2 B4:1.5 A4:0.5 G4:3 F4 E4:2 D4:2 C4:3 G4
        A4:3 A4 B4:3 B4 C5:6 R:1
        C5 C5 B4 A4 G4 G4:1.5 F4:0.5 E4 C5 C5 B4 A4 G4 G4:1.5 F4:0.5 E4
        E4 E4 E4 E4 E4:0.5 F4:0.5 G4:3 F4:0.5 E4:0.5 D4 D4 D4 D4:0.5 E4:0.5 F4:3
        E4:0.5 D4:0.5 C4 C5:2 A4 G4:1.5 F4:0.5 E4 F4 E4:2 D4:2 C4:4`)
    },
    {
      title: '집을 꾸미자 (Deck the Halls)', bpm: 112, key: 'G', meter: 4, pickup: 0,
      notes: parse(`D5:1.5 C5:0.5 B4 A4 G4 A4 B4 G4 A4:0.5 B4:0.5 C5:0.5 A4:0.5 B4:1.5 A4:0.5 G4 F#4 G4:2
        D5:1.5 C5:0.5 B4 A4 G4 A4 B4 G4 A4:0.5 B4:0.5 C5:0.5 A4:0.5 B4:1.5 A4:0.5 G4 F#4 G4:2
        A4:1.5 B4:0.5 C5 A4 B4:1.5 C5:0.5 D5 A4 B4:0.5 C#5:0.5 D5 E5:0.5 F#5:0.5 G5 F#5 E5 D5:2
        D5:1.5 C5:0.5 B4 A4 G4 A4 B4 G4 E5:0.5 E5:0.5 E5:0.5 E5:0.5 D5:1.5 C5:0.5 B4 A4 G4:2`)
    },
    {
      title: '소나무야 (O Tannenbaum)', bpm: 80, key: 'G', meter: 3, pickup: 1,
      notes: parse(`D4 G4:0.75 G4:0.25 G4:1.5 A4:0.5 B4:0.75 B4:0.25 B4:1.5 B4:0.5 A4 B4 C5 F#4 A4 G4:2 R:0.5
        D4 G4:0.75 G4:0.25 G4:1.5 A4:0.5 B4:0.75 B4:0.25 B4:1.5 B4:0.5 A4 B4 C5 F#4 A4 G4:2 R:0.5
        D5 D5 B4 E5:1.5 D5:0.5 D5 C5 C5:1.5 C5:0.5 C5 A4 D5:1.5 C5:0.5 C5 B4 B4:2
        D4 G4:0.75 G4:0.25 G4:1.5 A4:0.5 B4:0.75 B4:0.25 B4:1.5 B4:0.5 A4 B4 C5 F#4 A4 G4:3`)
    }
  ];

  const VOL = 0.22;
  const P = { ctx: null, master: null, enabled: true, playing: false, song: 0, idx: 0, beatPos: 0, nextTime: 0, timer: null };
  try { if (localStorage.getItem('luckygrab:carols') === '0') P.enabled = false; } catch (e) { /* noop */ }

  function ensureCtx() {
    if (!P.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      P.ctx = new AC();
      P.master = P.ctx.createGain();
      P.master.gain.value = VOL;
      // 홀 울림 (만든 잔향) — 피아노가 부드럽게 퍼지게
      const len = Math.floor(P.ctx.sampleRate * 2.4);
      const ir = P.ctx.createBuffer(2, len, P.ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      const verb = P.ctx.createConvolver(); verb.buffer = ir;
      const wet = P.ctx.createGain(); wet.gain.value = 0.32;
      const dry = P.ctx.createGain(); dry.gain.value = 0.85;
      P.master.connect(dry); dry.connect(P.ctx.destination);
      P.master.connect(verb); verb.connect(wet); wet.connect(P.ctx.destination);
    }
    if (P.ctx.state === 'suspended') P.ctx.resume();
    return true;
  }

  // 피아노 한 음: 망치로 친 듯 빠른 시작 → 밝은 소리가 점점 부드러워지며 길게 울림
  function piano(f, t, dur, vel) {
    if (!f) return;
    const c = P.ctx, v = vel == null ? 0.5 : vel;
    const out = c.createGain();
    const ring = Math.min(3.8, 0.9 + dur * 1.3) * (f < 200 ? 1.4 : 1);
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(v, t + 0.006);
    out.gain.exponentialRampToValueAtTime(v * 0.45, t + 0.28);
    out.gain.exponentialRampToValueAtTime(0.0001, t + ring);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(9000, f * 9), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(600, f * 2.2), t + 0.9);
    lp.connect(out); out.connect(P.master);
    // 배음 (살짝 어긋나게 → 현이 울리는 느낌)
    for (const [mul, amp, det] of [[1, 1, 0], [1, 0.45, 4], [2, 0.4, -3], [3, 0.16, 2], [4, 0.08, 0], [5, 0.035, 3]]) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = mul === 1 && det === 0 ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(f * mul, t);
      o.detune.value = det;
      g.gain.value = amp;
      o.connect(g); g.connect(lp);
      o.start(t); o.stop(t + ring + 0.05);
    }
  }

  // 화음: 멜로디 음으로 I·IV·V 를 골라 왼손 반주
  const KEYS = {
    C: { scale: ['C', 'D', 'E', 'F', 'G', 'A', 'B'], I: ['C3', 'E3', 'G3'], IV: ['F2', 'A3', 'C4'], V: ['G2', 'B3', 'D4'] },
    G: { scale: ['G', 'A', 'B', 'C', 'D', 'E', 'F#'], I: ['G2', 'B3', 'D4'], IV: ['C3', 'E3', 'G3'], V: ['D3', 'F#3', 'A3'] }
  };
  function chordFor(key, note) {
    const k = KEYS[key], deg = k.scale.indexOf(note.replace(/\d/g, ''));
    if ([0, 2, 4].includes(deg)) return k.I;
    if ([3, 5].includes(deg)) return k.IV;
    return k.V;
  }
  function thirdBelow(key, note) {
    const m = /^([A-G]#?)(\d)$/.exec(note);
    if (!m) return null;
    const sc = KEYS[key].scale, i = sc.indexOf(m[1]);
    if (i < 0) return null;
    const j = (i - 2 + 7) % 7;
    return sc[j] + (Number(m[2]) - (j > i ? 1 : 0));
  }

  function schedule() {
    if (!P.playing) return;
    const c = P.ctx, song = SONGS[P.song], beat = 60 / song.bpm;
    while (P.nextTime < c.currentTime + 0.5) {
      if (P.idx >= song.notes.length) {
        P.song = (P.song + 1) % SONGS.length;
        P.idx = 0;
        P.beatPos = (SONGS[P.song].meter - SONGS[P.song].pickup) % SONGS[P.song].meter;
        P.nextTime += 2.4;
        announce();
        return schedule();
      }
      const [n, b] = song.notes[P.idx++];
      const d = b * beat;
      if (n !== 'R') {
        piano(freq(n), P.nextTime, d, 0.4);
        if (b >= 1) { const h = thirdBelow(song.key, n); if (h) piano(freq(h), P.nextTime, d, 0.14); }
        if (P.beatPos < 0.01) {
          // 마디 첫 박: 베이스 + 살짝 펼친 화음
          const ch = chordFor(song.key, n), bar = beat * song.meter;
          piano(freq(ch[0]), P.nextTime, bar, 0.24);
          piano(freq(ch[1]), P.nextTime + beat * 0.5, bar * 0.6, 0.1);
          piano(freq(ch[2]), P.nextTime + beat * 0.5, bar * 0.6, 0.1);
          if (song.meter >= 3) { piano(freq(ch[1]), P.nextTime + beat * 1.5, beat, 0.08); piano(freq(ch[2]), P.nextTime + beat * 1.5, beat, 0.08); }
        }
      }
      P.beatPos = (P.beatPos + b) % song.meter;
      if (P.beatPos > song.meter - 0.01) P.beatPos = 0;
      P.nextTime += d;
    }
    P.timer = setTimeout(schedule, 120);
  }

  function announce() {
    const el = document.getElementById('carolTitle');
    if (!el) return;
    el.textContent = '🎹 ' + SONGS[P.song].title;
    el.classList.add('show');
    clearTimeout(announce.t);
    announce.t = setTimeout(() => el.classList.remove('show'), 4000);
  }

  function start() {
    if (!P.enabled || P.playing) return;
    if (!ensureCtx()) return;
    P.master.gain.cancelScheduledValues(P.ctx.currentTime);
    P.master.gain.setValueAtTime(VOL, P.ctx.currentTime);
    P.playing = true;
    const s0 = SONGS[P.song];
    P.beatPos = P.idx === 0 ? (s0.meter - s0.pickup) % s0.meter : P.beatPos;
    P.nextTime = P.ctx.currentTime + 0.15;
    announce();
    schedule();
  }
  function stop() {
    P.playing = false;
    clearTimeout(P.timer);
    if (P.master && P.ctx) {
      const g = P.master.gain, t = P.ctx.currentTime;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(0, t + 0.3);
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
    setTimeout(() => { start(); syncBtn(); }, 400);
  }
  function syncBtn() {
    const b = document.getElementById('carolBtn');
    if (b) { b.textContent = P.enabled ? '🎹' : '🔇'; b.title = P.enabled ? '캐롤 끄기' : '캐롤 켜기'; }
  }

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

  window.Carols = { start, stop, toggle, next, songs: SONGS.map((x) => x.title), state: P };
})();
