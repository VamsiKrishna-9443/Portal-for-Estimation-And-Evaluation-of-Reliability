(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const store = {
    get key() { return 'peer_data_v1'; },
    load() {
      const raw = localStorage.getItem(this.key);
      if (!raw) return null;
      try { return JSON.parse(raw); } catch { return null; }
    },
    save(data) { localStorage.setItem(this.key, JSON.stringify(data)); }
  };

  const initData = () => ({
    plants: [
      { id: id(), name: 'Alpha Plant' },
      { id: id(), name: 'Beta Plant' }
    ],
    facilities: [],
    controlSystems: []
  });

  const data = (function ensureData() {
    const existing = store.load();
    if (existing) return existing;
    const d = initData();
    const pAlpha = d.plants[0].id;
    const pBeta = d.plants[1].id;
    const f1 = { id: id(), plantId: pAlpha, name: 'Boiler House' };
    const f2 = { id: id(), plantId: pAlpha, name: 'Turbine Hall' };
    const f3 = { id: id(), plantId: pBeta, name: 'Substation' };
    d.facilities.push(f1, f2, f3);
    d.controlSystems.push(
      { id: id(), name: 'Pressure Loop PLC', plantId: pAlpha, facilityId: f1.id, t2: '12-06-2024', t1: '05-09-2025' },
      { id: id(), name: 'Turbine Governor', plantId: pAlpha, facilityId: f2.id, t2: '01-01-2025', t1: '15-09-2025' },
      { id: id(), name: 'Relay Panel A', plantId: pBeta, facilityId: f3.id, t2: '20-03-2025', t1: '10-09-2025' }
    );
    store.save(d);
    return d;
  })();

  function id() { return Math.random().toString(36).slice(2, 10); }

  function parseDDMMYYYY(str) {
    const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec((str || '').trim());
    if (!m) return null;
    const [_, dd, mm, yyyy] = m;
    const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    if (d.getFullYear() !== Number(yyyy) || d.getMonth() !== Number(mm) - 1 || d.getDate() !== Number(dd)) return null;
    return d;
  }

  function ymdToDmy(ymd) {
    // yyyy-mm-dd -> dd-mm-yyyy
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((ymd || '').trim());
    if (!m) return '';
    const [, y, mo, d] = m;
    return `${d}-${mo}-${y}`;
  }

  function dmyToYmd(dmy) {
    // dd-mm-yyyy -> yyyy-mm-dd
    const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec((dmy || '').trim());
    if (!m) return '';
    const [, d, mo, y] = m;
    return `${y}-${mo}-${d}`;
  }

  function diffDays(a, b) {
    if (!a || !b) return null;
    const ms = Math.abs(b - a);
    return Math.floor(ms / (1000 * 60 * 60 * 24));
    }

  function reliabilityFromDays(delta) {
    if (!Number.isFinite(delta) || delta === 0) return null;
    return 1 / delta;
  }

  function formatNum(n) { return n.toLocaleString(undefined, { maximumFractionDigits: 4 }); }

  function setYear() { $('#year').textContent = new Date().getFullYear(); }

  function switchView(route) {
    $$('.nav__link').forEach(a => a.classList.toggle('active', a.dataset.route === route));
    $$('.view').forEach(v => v.classList.remove('view--active'));
    const el = document.getElementById(route);
    if (el) el.classList.add('view--active');
  }

  function fillPlants(selectEl, opts = {}) {
    const { withPlaceholder = true } = opts;
    selectEl.innerHTML = '';
    if (withPlaceholder) {
      const o = document.createElement('option');
      o.value = '';
      o.textContent = 'Select Plant';
      selectEl.appendChild(o);
    }
    data.plants.forEach(p => {
      const o = document.createElement('option');
      o.value = p.id;
      o.textContent = p.name;
      selectEl.appendChild(o);
    });
  }

  function fillFacilities(selectEl, plantId, opts = {}) {
    const { withPlaceholder = true } = opts;
    selectEl.innerHTML = '';
    if (withPlaceholder) {
      const o = document.createElement('option');
      o.value = '';
      o.textContent = plantId ? 'Select Facility' : 'Select Plant first';
      selectEl.appendChild(o);
    }
    if (!plantId) return;
    data.facilities.filter(f => f.plantId === plantId).forEach(f => {
      const o = document.createElement('option');
      o.value = f.id;
      o.textContent = f.name;
      selectEl.appendChild(o);
    });
  }

  function fillModifyPlantSelect(selectEl) {
    if (!selectEl) return;
    selectEl.innerHTML = '';
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = 'Choose Plant';
    selectEl.appendChild(ph);
    data.plants.forEach(p => {
      const o = document.createElement('option');
      o.value = p.id;
      o.textContent = p.name;
      selectEl.appendChild(o);
    });
  }

  function fillModifyFacilitySelect(selectEl) {
    if (!selectEl) return;
    selectEl.innerHTML = '';
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = 'Choose Facility';
    selectEl.appendChild(ph);
    data.facilities.forEach(f => {
      const plant = data.plants.find(p => p.id === f.plantId);
      const o = document.createElement('option');
      o.value = f.id;
      o.textContent = `${plant ? plant.name + ' · ' : ''}${f.name}`;
      selectEl.appendChild(o);
    });
  }

  function refreshSelects() {
    const ps = $('#plantSelect');
    const fs = $('#facilitySelect');
    if (ps) fillPlants(ps);
    if (fs) fillFacilities(fs, ps ? ps.value : '');

    const fps = $('#facilityPlantSelect');
    if (fps) fillPlants(fps);

    const cps = $('#csPlantSelect');
    const cfs = $('#csFacilitySelect');
    if (cps) fillPlants(cps);
    if (cps && cfs) fillFacilities(cfs, cps.value);

    const mps = $('#modifyPlantSelect');
    if (mps) fillModifyPlantSelect(mps);
    const mfs = $('#modifyFacilitySelect');
    if (mfs) fillModifyFacilitySelect(mfs);
    const mfps = $('#modifyFacilityPlant');
    if (mfps) fillPlants(mfps);
  }

  function renderResults() {
    const plantId = $('#plantSelect').value;
    const facilityId = $('#facilitySelect').value;
    const tbody = $('#resultsTable tbody');
    tbody.innerHTML = '';
    let list = data.controlSystems.slice();
    if (plantId) list = list.filter(r => r.plantId === plantId);
    if (facilityId) list = list.filter(r => r.facilityId === facilityId);

    if (list.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="5" style="text-align: center; color: #6b7280; padding: 20px;">No control systems found. Try adjusting your search criteria.</td>`;
      tbody.appendChild(tr);
      return;
    }

    list.forEach(row => {
      const d2 = parseDDMMYYYY(row.t2);
      const d1 = parseDDMMYYYY(row.t1);
      const delta = d2 && d1 ? Math.abs(diffDays(d2, d1)) : null;
      const rel = delta ? reliabilityFromDays(delta) : null;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(row.name)}</td>
        <td>${escapeHtml(row.t2)}</td>
        <td>${escapeHtml(row.t1)}</td>
        <td>${delta ?? '-'}</td>
        <td>${rel != null ? formatNum(rel) : '-'}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  function escapeHtml(s) { return (s ?? '').toString().replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c])); }

  function showToast(text, type = 'success', timeoutMs = 3500) {
    const stack = document.getElementById('toastStack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = `toast toast--${type}`;
    el.innerHTML = `
      <div class="toast__content">${escapeHtml(text)}</div>
      <button class="toast__close" aria-label="Close">✕</button>
    `;
    stack.appendChild(el);
    const remove = () => { if (el.parentNode) el.parentNode.removeChild(el); };
    const timer = setTimeout(remove, timeoutMs);
    el.querySelector('.toast__close').onclick = () => { clearTimeout(timer); remove(); };
  }

  function renderAdminTables() {
    renderPlantsTable();
    renderFacilitiesTable();
    renderCSTable();
  }

  function renderPlantsTable() {
    const tbody = $('#plantsTable tbody');
    tbody.innerHTML = '';
    data.plants.forEach(p => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(p.name)}</td>
        <td>
          <div class="form-inline">
            <button class="btn btn--light" data-act="edit" data-type="plant" data-id="${p.id}">Edit</button>
            <button class="btn btn--danger" data-act="delete" data-type="plant" data-id="${p.id}">Delete</button>
          </div>
        </td>`;
      tbody.appendChild(tr);
    });
  }

  function renderFacilitiesTable() {
    const tbody = $('#facilitiesTable tbody');
    tbody.innerHTML = '';
    data.facilities.forEach(f => {
      const plant = data.plants.find(p => p.id === f.plantId);
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(plant?.name || '')}</td>
        <td>${escapeHtml(f.name)}</td>
        <td>
          <div class="form-inline">
            <button class="btn btn--light" data-act="edit" data-type="facility" data-id="${f.id}">Edit</button>
            <button class="btn btn--danger" data-act="delete" data-type="facility" data-id="${f.id}">Delete</button>
          </div>
        </td>`;
      tbody.appendChild(tr);
    });
  }

  function renderCSTable() {
    const tbody = $('#csTable tbody');
    tbody.innerHTML = '';
    data.controlSystems.forEach(cs => {
      const plant = data.plants.find(p => p.id === cs.plantId);
      const fac = data.facilities.find(f => f.id === cs.facilityId);
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(cs.name)}</td>
        <td>${escapeHtml(plant?.name || '')}</td>
        <td>${escapeHtml(fac?.name || '')}</td>
        <td>${escapeHtml(cs.t2)}</td>
        <td>${escapeHtml(cs.t1)}</td>
        <td>
          <div class="form-inline">
            <button class="btn btn--light" data-act="edit" data-type="cs" data-id="${cs.id}">Edit</button>
            <button class="btn btn--danger" data-act="delete" data-type="cs" data-id="${cs.id}">Delete</button>
          </div>
        </td>`;
      tbody.appendChild(tr);
    });
  }

  function openModal(title, contentEl, onClose) {
    $('#modalTitle').textContent = title;
    const body = $('#modalBody');
    body.innerHTML = '';
    body.appendChild(contentEl);
    const modal = $('#modal');
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    const close = () => { modal.classList.remove('show'); modal.setAttribute('aria-hidden', 'true'); onClose && onClose(); };
    $('#modalClose').onclick = close;
    modal.onclick = (e) => { if (e.target === modal) close(); };
  }

  function editPlant(plant) {
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <form class="form-inline" id="editPlantForm">
        <input type="text" value="${escapeHtml(plant.name)}" id="editPlantName" required />
        <button class="btn btn--primary" type="submit">Save</button>
      </form>`;
    wrap.querySelector('#editPlantForm').onsubmit = (e) => {
      e.preventDefault();
      plant.name = $('#editPlantName', wrap).value.trim();
      store.save(data);
      renderAdminTables();
      renderResults();
      $('#modalClose').click();
    };
    openModal('Edit Plant', wrap);
  }

  function editFacility(facility) {
    const wrap = document.createElement('div');
    const plantOptions = data.plants.map(p => `<option value="${p.id}" ${p.id === facility.plantId ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('');
    wrap.innerHTML = `
      <form class="form-inline" id="editFacilityForm">
        <select id="editFacilityPlant">${plantOptions}</select>
        <input type="text" value="${escapeHtml(facility.name)}" id="editFacilityName" required />
        <button class="btn btn--primary" type="submit">Save</button>
      </form>`;
    wrap.querySelector('#editFacilityForm').onsubmit = (e) => {
      e.preventDefault();
      facility.plantId = $('#editFacilityPlant', wrap).value;
      facility.name = $('#editFacilityName', wrap).value.trim();
      store.save(data);
      renderAdminTables();
      renderResults();
      $('#modalClose').click();
    };
    openModal('Edit Facility', wrap);
  }

  function editCS(cs) {
    const wrap = document.createElement('div');
    const plantOptions = data.plants.map(p => `<option value="${p.id}" ${p.id === cs.plantId ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('');
    const facOptions = data.facilities.filter(f => f.plantId === cs.plantId).map(f => `<option value="${f.id}" ${f.id === cs.facilityId ? 'selected' : ''}>${escapeHtml(f.name)}</option>`).join('');
    wrap.innerHTML = `
      <form class="form-inline" id="editCSForm">
        <input type="text" id="editCSName" value="${escapeHtml(cs.name)}" required />
        <select id="editCSPlant">${plantOptions}</select>
        <select id="editCSFacility">${facOptions}</select>
        <input type="date" id="editCST2" value="${escapeHtml(dmyToYmd(cs.t2))}" required />
        <input type="date" id="editCST1" value="${escapeHtml(dmyToYmd(cs.t1))}" required />
        <button class="btn btn--primary" type="submit">Save</button>
      </form>`;
    const plantSel = $('#editCSPlant', wrap);
    const facSel = $('#editCSFacility', wrap);
    plantSel.onchange = () => {
      const newPid = plantSel.value;
      facSel.innerHTML = data.facilities.filter(f => f.plantId === newPid).map(f => `<option value="${f.id}">${escapeHtml(f.name)}</option>`).join('');
    };
    wrap.querySelector('#editCSForm').onsubmit = (e) => {
      e.preventDefault();
      const t2Y = $('#editCST2', wrap).value.trim();
      const t1Y = $('#editCST1', wrap).value.trim();
      const t2 = ymdToDmy(t2Y);
      const t1 = ymdToDmy(t1Y);
      if (!parseDDMMYYYY(t2) || !parseDDMMYYYY(t1)) { alert('Dates must be valid'); return; }
      cs.name = $('#editCSName', wrap).value.trim();
      cs.plantId = $('#editCSPlant', wrap).value;
      cs.facilityId = $('#editCSFacility', wrap).value;
      cs.t2 = t2; cs.t1 = t1;
      store.save(data);
      renderAdminTables();
      renderResults();
      $('#modalClose').click();
    };
    openModal('Edit Control System', wrap);
  }

  function bindNav() {
    $$('.nav__link').forEach(a => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        switchView(a.dataset.route);
      });
    });
  }

  function bindHome() {
    const plantSel = $('#plantSelect');
    const facSel = $('#facilitySelect');
    refreshSelects();
    plantSel.addEventListener('change', () => {
      fillFacilities(facSel, plantSel.value);
      renderResults(); // Auto-search on plant change
    });
    facSel.addEventListener('change', () => {
      renderResults(); // Auto-search on facility change
    });
    $('#searchBtn').addEventListener('click', renderResults);
    renderResults(); // Initial load
  }

  function bindAdminForms() {
    refreshSelects();

    $('#csPlantSelect').addEventListener('change', () => {
      fillFacilities($('#csFacilitySelect'), $('#csPlantSelect').value);
    });

    const modifyPlantSel = $('#modifyPlantSelect');
    const modifyPlantName = $('#modifyPlantName');
    if (modifyPlantSel) {
      modifyPlantSel.addEventListener('change', () => {
        const p = data.plants.find(x => x.id === modifyPlantSel.value);
        modifyPlantName.value = p ? p.name : '';
      });
    }

    const modifyFacilitySel = $('#modifyFacilitySelect');
    const modifyFacilityPlantSel = $('#modifyFacilityPlant');
    const modifyFacilityName = $('#modifyFacilityName');
    if (modifyFacilitySel) {
      modifyFacilitySel.addEventListener('change', () => {
        const f = data.facilities.find(x => x.id === modifyFacilitySel.value);
        if (!f) { modifyFacilityName.value=''; return; }
        modifyFacilityName.value = f.name;
        modifyFacilityPlantSel.value = f.plantId || '';
      });
    }

    $('#formAddPlant').onsubmit = (e) => {
      e.preventDefault();
      const name = $('#plantName').value.trim();
      if (!name) return;
      data.plants.push({ id: id(), name });
      store.save(data);
      $('#plantName').value = '';
      refreshSelects();
      renderAdminTables();
      showToast('Plant added successfully', 'success');
    };

    $('#formAddFacility').onsubmit = (e) => {
      e.preventDefault();
      const plantId = $('#facilityPlantSelect').value;
      const name = $('#facilityName').value.trim();
      if (!plantId || !name) return;
      data.facilities.push({ id: id(), plantId, name });
      store.save(data);
      $('#facilityName').value = '';
      refreshSelects();
      renderAdminTables();
      showToast('Facility added successfully', 'success');
    };

    $('#formAddCS').onsubmit = (e) => {
      e.preventDefault();
      const name = $('#csName').value.trim();
      const plantId = $('#csPlantSelect').value;
      const facilityId = $('#csFacilitySelect').value;
      const t2Y = $('#csT2').value.trim();
      const t1Y = $('#csT1').value.trim();
      const t2 = ymdToDmy(t2Y);
      const t1 = ymdToDmy(t1Y);
      if (!name || !plantId || !facilityId) return;
      if (!parseDDMMYYYY(t2) || !parseDDMMYYYY(t1)) { alert('Dates must be valid'); return; }
      data.controlSystems.push({ id: id(), name, plantId, facilityId, t2, t1 });
      store.save(data);
      $('#csName').value = '';
      $('#csT2').value = '';
      $('#csT1').value = '';
      renderAdminTables();
      renderResults();
      showToast('Control System added successfully', 'success');
    };

    const formModifyPlant = $('#formModifyPlant');
    if (formModifyPlant) {
      formModifyPlant.onsubmit = (e) => {
        e.preventDefault();
        const pid = $('#modifyPlantSelect').value;
        const newName = $('#modifyPlantName').value.trim();
        const p = data.plants.find(x => x.id === pid);
        if (!p || !newName) return;
        p.name = newName;
        store.save(data);
        refreshSelects();
        renderAdminTables();
        renderResults();
        showToast('Plant updated', 'success');
      };
    }

    const formModifyFacility = $('#formModifyFacility');
    if (formModifyFacility) {
      formModifyFacility.onsubmit = (e) => {
        e.preventDefault();
        const fid = $('#modifyFacilitySelect').value;
        const newName = $('#modifyFacilityName').value.trim();
        const newPlantId = $('#modifyFacilityPlant').value;
        const f = data.facilities.find(x => x.id === fid);
        if (!f || !newName || !newPlantId) return;
        const plantChanged = f.plantId !== newPlantId;
        f.name = newName;
        f.plantId = newPlantId;
        if (plantChanged) {
          data.controlSystems.forEach(cs => { if (cs.facilityId === f.id) cs.plantId = newPlantId; });
        }
        store.save(data);
        refreshSelects();
        renderAdminTables();
        renderResults();
        showToast('Facility updated', 'success');
      };
    }
  }

  function bindAdminTables() {
    $('#plantsTable').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const idv = btn.dataset.id;
      if (btn.dataset.act === 'delete') {
        const idx = data.plants.findIndex(p => p.id === idv);
        if (idx >= 0) {
          const inUse = data.facilities.some(f => f.plantId === idv) || data.controlSystems.some(cs => cs.plantId === idv);
          if (inUse) { showToast('Cannot delete: plant in use', 'warning'); return; }
          data.plants.splice(idx, 1);
          store.save(data);
          renderAdminTables();
          refreshSelects();
          showToast('Plant deleted', 'danger');
        }
      } else if (btn.dataset.act === 'edit') {
        const p = data.plants.find(p => p.id === idv);
        if (p) editPlant(p);
      }
    });

    $('#facilitiesTable').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const idv = btn.dataset.id;
      if (btn.dataset.act === 'delete') {
        const idx = data.facilities.findIndex(f => f.id === idv);
        if (idx >= 0) {
          const inUse = data.controlSystems.some(cs => cs.facilityId === idv);
          if (inUse) { showToast('Cannot delete: facility in use', 'warning'); return; }
          data.facilities.splice(idx, 1);
          store.save(data);
          renderAdminTables();
          renderResults();
          refreshSelects();
          showToast('Facility deleted', 'danger');
        }
      } else if (btn.dataset.act === 'edit') {
        const f = data.facilities.find(f => f.id === idv);
        if (f) editFacility(f);
      }
    });

    $('#csTable').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const idv = btn.dataset.id;
      if (btn.dataset.act === 'delete') {
        const idx = data.controlSystems.findIndex(cs => cs.id === idv);
        if (idx >= 0) {
          data.controlSystems.splice(idx, 1);
          store.save(data);
          renderAdminTables();
          renderResults();
          showToast('Control System deleted', 'danger');
        }
      } else if (btn.dataset.act === 'edit') {
        const cs = data.controlSystems.find(cs => cs.id === idv);
        if (cs) editCS(cs);
      }
    });
  }

  function init() {
    setYear();
    bindNav();
    bindHome();
    renderResults();
    bindAdminForms();
    renderAdminTables();
    bindAdminTables();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
