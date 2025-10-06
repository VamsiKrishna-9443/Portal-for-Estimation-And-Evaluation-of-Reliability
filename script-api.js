(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  // API configuration
  const API_BASE = 'api';
  
  // API helper functions
  const api = {
    async request(endpoint, options = {}) {
      const url = `${API_BASE}/${endpoint}`;
      const config = {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      };
      
      if (config.body && typeof config.body === 'object') {
        config.body = JSON.stringify(config.body);
      }
      
      try {
        const response = await fetch(url, config);
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || 'API request failed');
        }
        
        return data;
      } catch (error) {
        console.error('API Error:', error);
        throw error;
      }
    },
    
    async get(endpoint) {
      return this.request(endpoint, { method: 'GET' });
    },
    
    async post(endpoint, data) {
      return this.request(endpoint, { method: 'POST', body: data });
    },
    
    async put(endpoint, data) {
      return this.request(endpoint, { method: 'PUT', body: data });
    },
    
    async delete(endpoint, data) {
      return this.request(endpoint, { method: 'DELETE', body: data });
    }
  };

  // Data management
  const data = {
    plants: [],
    facilities: [],
    controlSystems: [],
    
    async load() {
      try {
        const [plantsRes, facilitiesRes, controlSystemsRes] = await Promise.all([
          api.get('plants.php'),
          api.get('facilities.php'),
          api.get('control_systems.php')
        ]);
        
        this.plants = plantsRes.data || [];
        this.facilities = facilitiesRes.data || [];
        this.controlSystems = controlSystemsRes.data || [];
        
        return true;
      } catch (error) {
        console.error('Failed to load data:', error);
        showToast('Failed to load data from server', 'error');
        return false;
      }
    },
    
    async addPlant(name) {
      try {
        const result = await api.post('plants.php', { name });
        this.plants.push(result.data);
        return result.data;
      } catch (error) {
        showToast(error.message, 'error');
        throw error;
      }
    },
    
    async updatePlant(id, name) {
      try {
        const result = await api.put('plants.php', { id, name });
        const index = this.plants.findIndex(p => p.id == id);
        if (index !== -1) {
          this.plants[index] = result.data;
        }
        return result.data;
      } catch (error) {
        showToast(error.message, 'error');
        throw error;
      }
    },
    
    async deletePlant(id) {
      try {
        await api.delete('plants.php', { id });
        this.plants = this.plants.filter(p => p.id != id);
        return true;
      } catch (error) {
        showToast(error.message, 'error');
        throw error;
      }
    },
    
    async addFacility(plantId, name) {
      try {
        const result = await api.post('facilities.php', { plant_id: plantId, name });
        this.facilities.push(result.data);
        return result.data;
      } catch (error) {
        showToast(error.message, 'error');
        throw error;
      }
    },
    
    async updateFacility(id, plantId, name) {
      try {
        const result = await api.put('facilities.php', { id, plant_id: plantId, name });
        const index = this.facilities.findIndex(f => f.id == id);
        if (index !== -1) {
          this.facilities[index] = result.data;
        }
        return result.data;
      } catch (error) {
        showToast(error.message, 'error');
        throw error;
      }
    },
    
    async deleteFacility(id) {
      try {
        await api.delete('facilities.php', { id });
        this.facilities = this.facilities.filter(f => f.id != id);
        return true;
      } catch (error) {
        showToast(error.message, 'error');
        throw error;
      }
    },
    
    async addControlSystem(name, plantId, facilityId, t2, t1) {
      try {
        const result = await api.post('control_systems.php', { 
          name, 
          plant_id: plantId, 
          facility_id: facilityId, 
          t2, 
          t1 
        });
        this.controlSystems.push(result.data);
        return result.data;
      } catch (error) {
        showToast(error.message, 'error');
        throw error;
      }
    },
    
    async updateControlSystem(id, name, plantId, facilityId, t2, t1) {
      try {
        const result = await api.put('control_systems.php', { 
          id, 
          name, 
          plant_id: plantId, 
          facility_id: facilityId, 
          t2, 
          t1 
        });
        const index = this.controlSystems.findIndex(cs => cs.id == id);
        if (index !== -1) {
          this.controlSystems[index] = result.data;
        }
        return result.data;
      } catch (error) {
        showToast(error.message, 'error');
        throw error;
      }
    },
    
    async deleteControlSystem(id) {
      try {
        await api.delete('control_systems.php', { id });
        this.controlSystems = this.controlSystems.filter(cs => cs.id != id);
        return true;
      } catch (error) {
        showToast(error.message, 'error');
        throw error;
      }
    }
  };

  // Utility functions (same as original)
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
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((ymd || '').trim());
    if (!m) return '';
    const [, y, mo, d] = m;
    return `${d}-${mo}-${y}`;
  }

  function dmyToYmd(dmy) {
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
    data.facilities.filter(f => f.plant_id == plantId).forEach(f => {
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
      const plant = data.plants.find(p => p.id == f.plant_id);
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
    if (plantId) list = list.filter(r => r.plant_id == plantId);
    if (facilityId) list = list.filter(r => r.facility_id == facilityId);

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
      const plant = data.plants.find(p => p.id == f.plant_id);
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
      const plant = data.plants.find(p => p.id == cs.plant_id);
      const fac = data.facilities.find(f => f.id == cs.facility_id);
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

  async function editPlant(plant) {
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <form class="form-inline" id="editPlantForm">
        <input type="text" value="${escapeHtml(plant.name)}" id="editPlantName" required />
        <button class="btn btn--primary" type="submit">Save</button>
      </form>`;
    wrap.querySelector('#editPlantForm').onsubmit = async (e) => {
      e.preventDefault();
      try {
        await data.updatePlant(plant.id, $('#editPlantName', wrap).value.trim());
        await data.load();
        renderAdminTables();
        renderResults();
        refreshSelects();
        $('#modalClose').click();
        showToast('Plant updated successfully', 'success');
      } catch (error) {
        // Error already handled in data.updatePlant
      }
    };
    openModal('Edit Plant', wrap);
  }

  async function editFacility(facility) {
    const wrap = document.createElement('div');
    const plantOptions = data.plants.map(p => `<option value="${p.id}" ${p.id == facility.plant_id ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('');
    wrap.innerHTML = `
      <form class="form-inline" id="editFacilityForm">
        <select id="editFacilityPlant">${plantOptions}</select>
        <input type="text" value="${escapeHtml(facility.name)}" id="editFacilityName" required />
        <button class="btn btn--primary" type="submit">Save</button>
      </form>`;
    wrap.querySelector('#editFacilityForm').onsubmit = async (e) => {
      e.preventDefault();
      try {
        await data.updateFacility(facility.id, $('#editFacilityPlant', wrap).value, $('#editFacilityName', wrap).value.trim());
        await data.load();
        renderAdminTables();
        renderResults();
        refreshSelects();
        $('#modalClose').click();
        showToast('Facility updated successfully', 'success');
      } catch (error) {
        // Error already handled in data.updateFacility
      }
    };
    openModal('Edit Facility', wrap);
  }

  async function editCS(cs) {
    const wrap = document.createElement('div');
    const plantOptions = data.plants.map(p => `<option value="${p.id}" ${p.id == cs.plant_id ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('');
    const facOptions = data.facilities.filter(f => f.plant_id == cs.plant_id).map(f => `<option value="${f.id}" ${f.id == cs.facility_id ? 'selected' : ''}>${escapeHtml(f.name)}</option>`).join('');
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
      facSel.innerHTML = data.facilities.filter(f => f.plant_id == newPid).map(f => `<option value="${f.id}">${escapeHtml(f.name)}</option>`).join('');
    };
    wrap.querySelector('#editCSForm').onsubmit = async (e) => {
      e.preventDefault();
      try {
        const t2Y = $('#editCST2', wrap).value.trim();
        const t1Y = $('#editCST1', wrap).value.trim();
        const t2 = ymdToDmy(t2Y);
        const t1 = ymdToDmy(t1Y);
        if (!parseDDMMYYYY(t2) || !parseDDMMYYYY(t1)) { 
          showToast('Dates must be valid', 'error'); 
          return; 
        }
        await data.updateControlSystem(cs.id, $('#editCSName', wrap).value.trim(), $('#editCSPlant', wrap).value, $('#editCSFacility', wrap).value, t2, t1);
        await data.load();
        renderAdminTables();
        renderResults();
        refreshSelects();
        $('#modalClose').click();
        showToast('Control System updated successfully', 'success');
      } catch (error) {
        // Error already handled in data.updateControlSystem
      }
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
      renderResults();
    });
    facSel.addEventListener('change', () => {
      renderResults();
    });
    $('#searchBtn').addEventListener('click', renderResults);
    renderResults();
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
        const p = data.plants.find(x => x.id == modifyPlantSel.value);
        modifyPlantName.value = p ? p.name : '';
      });
    }

    const modifyFacilitySel = $('#modifyFacilitySelect');
    const modifyFacilityPlantSel = $('#modifyFacilityPlant');
    const modifyFacilityName = $('#modifyFacilityName');
    if (modifyFacilitySel) {
      modifyFacilitySel.addEventListener('change', () => {
        const f = data.facilities.find(x => x.id == modifyFacilitySel.value);
        if (!f) { modifyFacilityName.value=''; return; }
        modifyFacilityName.value = f.name;
        modifyFacilityPlantSel.value = f.plant_id || '';
      });
    }

    $('#formAddPlant').onsubmit = async (e) => {
      e.preventDefault();
      const name = $('#plantName').value.trim();
      if (!name) return;
      try {
        await data.addPlant(name);
        $('#plantName').value = '';
        await data.load();
        refreshSelects();
        renderAdminTables();
        showToast('Plant added successfully', 'success');
      } catch (error) {
        // Error already handled in data.addPlant
      }
    };

    $('#formAddFacility').onsubmit = async (e) => {
      e.preventDefault();
      const plantId = $('#facilityPlantSelect').value;
      const name = $('#facilityName').value.trim();
      if (!plantId || !name) return;
      try {
        await data.addFacility(plantId, name);
        $('#facilityName').value = '';
        await data.load();
        refreshSelects();
        renderAdminTables();
        showToast('Facility added successfully', 'success');
      } catch (error) {
        // Error already handled in data.addFacility
      }
    };

    $('#formAddCS').onsubmit = async (e) => {
      e.preventDefault();
      const name = $('#csName').value.trim();
      const plantId = $('#csPlantSelect').value;
      const facilityId = $('#csFacilitySelect').value;
      const t2Y = $('#csT2').value.trim();
      const t1Y = $('#csT1').value.trim();
      const t2 = ymdToDmy(t2Y);
      const t1 = ymdToDmy(t1Y);
      if (!name || !plantId || !facilityId) return;
      if (!parseDDMMYYYY(t2) || !parseDDMMYYYY(t1)) { 
        showToast('Dates must be valid', 'error'); 
        return; 
      }
      try {
        await data.addControlSystem(name, plantId, facilityId, t2, t1);
        $('#csName').value = '';
        $('#csT2').value = '';
        $('#csT1').value = '';
        await data.load();
        renderAdminTables();
        renderResults();
        refreshSelects();
        showToast('Control System added successfully', 'success');
      } catch (error) {
        // Error already handled in data.addControlSystem
      }
    };

    const formModifyPlant = $('#formModifyPlant');
    if (formModifyPlant) {
      formModifyPlant.onsubmit = async (e) => {
        e.preventDefault();
        const pid = $('#modifyPlantSelect').value;
        const newName = $('#modifyPlantName').value.trim();
        const p = data.plants.find(x => x.id == pid);
        if (!p || !newName) return;
        try {
          await data.updatePlant(pid, newName);
          await data.load();
          refreshSelects();
          renderAdminTables();
          renderResults();
          showToast('Plant updated successfully', 'success');
        } catch (error) {
          // Error already handled in data.updatePlant
        }
      };
    }

    const formModifyFacility = $('#formModifyFacility');
    if (formModifyFacility) {
      formModifyFacility.onsubmit = async (e) => {
        e.preventDefault();
        const fid = $('#modifyFacilitySelect').value;
        const newName = $('#modifyFacilityName').value.trim();
        const newPlantId = $('#modifyFacilityPlant').value;
        const f = data.facilities.find(x => x.id == fid);
        if (!f || !newName || !newPlantId) return;
        try {
          await data.updateFacility(fid, newPlantId, newName);
          await data.load();
          refreshSelects();
          renderAdminTables();
          renderResults();
          showToast('Facility updated successfully', 'success');
        } catch (error) {
          // Error already handled in data.updateFacility
        }
      };
    }
  }

  function bindAdminTables() {
    $('#plantsTable').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const idv = btn.dataset.id;
      if (btn.dataset.act === 'delete') {
        try {
          await data.deletePlant(idv);
          await data.load();
          renderAdminTables();
          refreshSelects();
          showToast('Plant deleted successfully', 'success');
        } catch (error) {
          // Error already handled in data.deletePlant
        }
      } else if (btn.dataset.act === 'edit') {
        const p = data.plants.find(p => p.id == idv);
        if (p) editPlant(p);
      }
    });

    $('#facilitiesTable').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const idv = btn.dataset.id;
      if (btn.dataset.act === 'delete') {
        try {
          await data.deleteFacility(idv);
          await data.load();
          renderAdminTables();
          renderResults();
          refreshSelects();
          showToast('Facility deleted successfully', 'success');
        } catch (error) {
          // Error already handled in data.deleteFacility
        }
      } else if (btn.dataset.act === 'edit') {
        const f = data.facilities.find(f => f.id == idv);
        if (f) editFacility(f);
      }
    });

    $('#csTable').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const idv = btn.dataset.id;
      if (btn.dataset.act === 'delete') {
        try {
          await data.deleteControlSystem(idv);
          await data.load();
          renderAdminTables();
          renderResults();
          showToast('Control System deleted successfully', 'success');
        } catch (error) {
          // Error already handled in data.deleteControlSystem
        }
      } else if (btn.dataset.act === 'edit') {
        const cs = data.controlSystems.find(cs => cs.id == idv);
        if (cs) editCS(cs);
      }
    });
  }

  async function init() {
    setYear();
    bindNav();
    
    // Load data from server
    const loaded = await data.load();
    if (!loaded) {
      showToast('Failed to connect to server. Please check your XAMPP setup.', 'error');
      return;
    }
    
    bindHome();
    renderResults();
    bindAdminForms();
    renderAdminTables();
    bindAdminTables();
  }

  document.addEventListener('DOMContentLoaded', init);
})();