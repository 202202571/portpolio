const $ = (sel) => document.querySelector(sel);

// 사용자·외부 데이터를 innerHTML에 넣기 전에 반드시 거칠 것
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

/* ---------- S03 프로젝트 ---------- */
const MAX_PROJECTS = 6;
const dialog = $('#project-dialog');
let projects = [];
let lastTrigger = null;

const fmtMonth = (ym) => ym.replace('-', '.');
const fmtPeriod = ({ start, end }) => `${fmtMonth(start)} ~ ${end ? fmtMonth(end) : '진행 중'}`;
const tags = (list) => `<ul class="tags">${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

async function loadProjects() {
  const list = $('#project-list');
  try {
    const res = await fetch('projects.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    projects = (await res.json())
      .sort((a, b) => b.period.start.localeCompare(a.period.start)) // 최신순
      .slice(0, MAX_PROJECTS);
    list.innerHTML = projects.map((p, i) => `
      <article class="card">
        <img src="${esc(p.thumbnail)}" alt="${esc(p.title)} 썸네일" loading="lazy">
        <div class="card-body">
          <h3>${esc(p.title)}</h3>
          <p class="period">${esc(fmtPeriod(p.period))}</p>
          ${tags(p.tech.slice(0, 3))}
          <button type="button" data-index="${i}">자세히 보기</button>
        </div>
      </article>`).join('');
  } catch (err) {
    console.error(err);
    list.innerHTML = '<p class="empty">프로젝트를 불러오지 못했습니다.</p>';
  }
}

function openProject(p, trigger) {
  lastTrigger = trigger;
  $('#pd-content').innerHTML = `
    <h3 id="pd-title">${esc(p.title)}</h3>
    <p class="period">${esc(fmtPeriod(p.period))}</p>
    <h4>개요</h4><p>${esc(p.overview)}</p>
    <h4>사용 기술</h4>${tags(p.tech)}
    <h4>맡은 역할</h4><p>${esc(p.role)}</p>
    <h4>성과와 배운 점</h4><p>${esc(p.result)}</p>
    ${p.github ? `<h4>GitHub</h4><p><a href="${esc(p.github)}" target="_blank" rel="noopener">${esc(p.github)}</a></p>` : ''}`;
  dialog.showModal();
}

$('#project-list').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-index]');
  if (btn) openProject(projects[btn.dataset.index], btn);
});
$('#pd-close').addEventListener('click', () => dialog.close());
// 창 바깥(backdrop) 클릭: 이벤트 대상이 dialog 자신일 때만
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
// 닫기·바깥 클릭·Esc 모두 여기로 → 보던 카드로 복귀
dialog.addEventListener('close', () => {
  if (!lastTrigger) return;
  lastTrigger.closest('.card').scrollIntoView({ block: 'center' });
  lastTrigger.focus({ preventScroll: true });
});

loadProjects();
