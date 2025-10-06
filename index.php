<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>PEER - Portal For Estimation and Evaluation of Reliability</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <header class="topbar">
    <div class="container topbar__inner">
      <div class="brand">PEER</div>
      <nav class="nav">
        <a href="#home" class="nav__link active" data-route="home">Home</a>
        <a href="#admin" class="nav__link" data-route="admin">Admin</a>
      </nav>
    </div>
  </header>

  <main class="container">
    <h1 class="app-title"><strong>PEER</strong> (Portal for Estimation, Evaluation, and Reliability)</h1>

    <!-- Home Section -->
    <section id="home" class="view view--active">
      <div class="card">
        <div class="card__header">Search Control Systems</div>
        <div class="card__body">
          <div class="grid grid--3">
            <div class="field">
              <label for="plantSelect">Plant</label>
              <select id="plantSelect">
                <option value="">Select Plant</option>
              </select>
            </div>
            <div class="field">
              <label for="facilitySelect">Facility</label>
              <select id="facilitySelect">
                <option value="">Select Facility</option>
              </select>
            </div>
            <div class="field align-end">
              <button id="searchBtn" class="btn btn--primary">Search</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card__header">Results</div>
        <div class="card__body">
          <div class="table-responsive">
            <table class="table" id="resultsTable">
              <thead>
                <tr>
                  <th>Control System Name</th>
                  <th>T2 (Previous Failure Date)</th>
                  <th>T1 (Current Failure Date)</th>
                  <th>Δt = T2 – T1 (days)</th>
                  <th>Reliability = 1/Δt</th>
                </tr>
              </thead>
              <tbody>
                <!-- rows injected by JS -->
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- Admin Section -->
    <section id="admin" class="view">
      <div class="grid grid--3">
        <div class="card">
          <div class="card__header">Add Plant</div>
          <div class="card__body">
            <form id="formAddPlant" class="form-inline">
              <input type="text" id="plantName" placeholder="Plant name" required />
              <button type="submit" class="btn btn--primary">Add</button>
            </form>
          </div>
        </div>
        <div class="card">
          <div class="card__header">Add Facility</div>
          <div class="card__body">
            <form id="formAddFacility" class="form-inline">
              <select id="facilityPlantSelect" required></select>
              <input type="text" id="facilityName" placeholder="Facility name" required />
              <button type="submit" class="btn btn--primary">Add</button>
            </form>
          </div>
        </div>
        <div class="card">
          <div class="card__header">Add Control System</div>
          <div class="card__body">
            <form id="formAddCS" class="form-inline">
              <input type="text" id="csName" placeholder="Control System name" required />
              <select id="csPlantSelect" required></select>
              <select id="csFacilitySelect" required></select>
              <input type="date" id="csT2" required />
              <input type="date" id="csT1" required />
              <button type="submit" class="btn btn--primary">Add</button>
            </form>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card__header">Modify Plant</div>
        <div class="card__body">
          <form id="formModifyPlant" class="form-inline">
            <select id="modifyPlantSelect" required></select>
            <input type="text" id="modifyPlantName" placeholder="New plant name" required />
            <button type="submit" class="btn btn--secondary">Save</button>
          </form>
        </div>
      </div>

      <div class="card">
        <div class="card__header">Modify Facility</div>
        <div class="card__body">
          <form id="formModifyFacility" class="form-inline">
            <select id="modifyFacilitySelect" required></select>
            <select id="modifyFacilityPlant" required></select>
            <input type="text" id="modifyFacilityName" placeholder="New facility name" required />
            <button type="submit" class="btn btn--secondary">Save</button>
          </form>
        </div>
      </div>

      <div class="card">
        <div class="card__header">Manage Plants</div>
        <div class="card__body">
          <div class="table-responsive">
            <table class="table" id="plantsTable">
              <thead>
                <tr>
                  <th>Name</th>
                  <th class="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody></tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card__header">Manage Facilities</div>
        <div class="card__body">
          <div class="table-responsive">
            <table class="table" id="facilitiesTable">
              <thead>
                <tr>
                  <th>Plant</th>
                  <th>Facility</th>
                  <th class="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody></tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card__header">Manage Control Systems</div>
        <div class="card__body">
          <div class="table-responsive">
            <table class="table" id="csTable">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Plant</th>
                  <th>Facility</th>
                  <th>T2</th>
                  <th>T1</th>
                  <th class="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody></tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Toast notifications -->
  <div id="toastStack" class="toast-stack" aria-live="polite" aria-atomic="true"></div>

  <!-- Simple modal for editing -->
  <div id="modal" class="modal" aria-hidden="true">
    <div class="modal__dialog">
      <div class="modal__header">
        <div class="modal__title" id="modalTitle">Edit</div>
        <button class="modal__close" id="modalClose" aria-label="Close">✕</button>
      </div>
      <div class="modal__body" id="modalBody"></div>
    </div>
  </div>

  <footer class="footer">
    <div class="container">© <span id="year"></span> PEER</div>
  </footer>

  <!-- Use the API-enabled script for database connectivity -->
  <script src="script-api.js"></script>
</body>
</html>
