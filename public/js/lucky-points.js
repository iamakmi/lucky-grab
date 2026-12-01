/* =====================================================================
   똑똑똑 럭키 그랩 → 학원 앱 칭찬 포인트 적립
   - QR로 들어온 휴대폰에서 학생 이름 + 부모님 전화 뒷4자리로 학생 확인
   - 뽑은 경품 이름의 숫자(예: "포인트 30")를 칭찬 포인트로 적립, 꽝은 0점
   - 한 학생 하루 1번만 적립 (학원 앱 서버에서 확인)
   ===================================================================== */
(function () {
  'use strict';
  // 똑똑똑 학원 앱(Apps Script) 웹앱 주소
  const API = 'https://script.google.com/macros/s/AKfycbzLE3DgAa5LgBBqaZtYQB_yfwbQJJCzu-xsXlDz5lVOWZRaottCdv8_TXPNcEoY4byO/exec';
  const KEY = 'luckygrab:student';
  const $ = (id) => document.getElementById(id);

  let me = null;   // { n, t, name, already, total }
  try { me = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { me = null; }

  function call(params) {
    const q = new URLSearchParams(Object.assign({ mode: 'homeapi' }, params));
    return fetch(API + '?' + q.toString()).then((r) => r.json());
  }

  // 경품 → 포인트 (prize.points 가 있으면 그 값, 없으면 이름의 숫자, 꽝·기타는 0)
  function pointsOf(prize) {
    if (!prize) return 0;
    if (prize.points != null && !isNaN(prize.points)) return Number(prize.points);
    const name = String(prize.name || '');
    if (/꽝/.test(name)) return 0;
    const m = name.match(/포인트\s*(\d+)|(\d+)\s*(점|포인트|P)/i);
    return m ? Number(m[1] || m[2]) : 0;
  }

  function setMsg(t) { const el = $('stuMsg'); if (el) el.textContent = t || ''; }

  function ask() {
    const ov = $('studentOverlay');
    if (!ov) return;
    if (me) { $('stuName').value = me.n || ''; }
    ov.classList.add('show');
    setTimeout(() => { const i = $('stuName'); if (i && !i.value) i.focus(); }, 120);
  }

  function check() {
    const n = ($('stuName').value || '').replace(/\s/g, '');
    const t = ($('stuTel').value || '').replace(/\D/g, '');
    if (!n) return setMsg('학생 이름을 넣어 주세요');
    if (t.length !== 4) return setMsg('전화번호 뒷 4자리를 넣어 주세요');
    const btn = $('stuBtn');
    btn.disabled = true; setMsg('학원 명단에서 찾는 중…');
    call({ fn: 'luckycheck', n, t }).then((r) => {
      btn.disabled = false;
      if (!r || !r.match) {
        setMsg(r && r.locked ? '여러 번 틀려서 10분 뒤에 다시 해 주세요' : '이름이나 번호가 맞지 않아요. 다시 확인해 주세요');
        return;
      }
      me = { n, t, name: r.name, already: !!r.already, total: r.total || 0 };
      try { sessionStorage.setItem(KEY, JSON.stringify(me)); } catch (e) { /* noop */ }
      $('studentOverlay').classList.remove('show');
      // 화면(태블릿)에 표시될 이름
      try { window.dispatchEvent(new CustomEvent('lucky-student', { detail: me })); } catch (e) { /* noop */ }
      const tEl = $('toast');
      if (tEl) {
        tEl.textContent = me.already
          ? `${me.name} 학생, 오늘 포인트는 이미 받았어요 (뽑기는 연습으로!)`
          : `${me.name} 학생 반가워요! 지금 칭찬 포인트 ${me.total}점 ⭐`;
        tEl.classList.add('show');
        setTimeout(() => tEl.classList.remove('show'), 3600);
      }
    }).catch(() => { btn.disabled = false; setMsg('인터넷 연결을 확인하고 다시 눌러 주세요'); });
  }

  function save(prize, show) {
    if (!me) return;
    const pts = pointsOf(prize);
    if (me.already) { show(`${me.name} · 오늘은 이미 포인트를 받았어요 (연습 뽑기)`); return; }
    show(`${me.name} · 칭찬 포인트 적립 중…`);
    call({ fn: 'lucky', n: me.n, t: me.t, pts, prize: prize.name || '' }).then((r) => {
      if (r && r.saved) {
        me.already = true; me.total = r.total;
        try { sessionStorage.setItem(KEY, JSON.stringify(me)); } catch (e) { /* noop */ }
        show(pts > 0 ? `⭐ ${me.name} · 칭찬 포인트 +${pts}점 적립! (모두 ${r.total}점)` : `${me.name} · 아쉽지만 꽝! 내일 또 도전해요`);
      } else if (r && r.already) {
        me.already = true;
        show(`${me.name} · 오늘은 이미 포인트를 받았어요`);
      } else {
        show('포인트 적립에 실패했어요. 선생님께 말해 주세요');
      }
    }).catch(() => show('포인트 적립에 실패했어요. 선생님께 말해 주세요'));
  }

  document.addEventListener('DOMContentLoaded', () => {
    const btn = $('stuBtn');
    if (btn) btn.addEventListener('click', check);
    ['stuName', 'stuTel'].forEach((id) => {
      const el = $(id);
      if (el) el.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    });
  });

  window.LuckyPoints = {
    ready: () => !!me,
    name: () => (me ? me.name : ''),
    ask,
    save,
    pointsOf
  };
})();
