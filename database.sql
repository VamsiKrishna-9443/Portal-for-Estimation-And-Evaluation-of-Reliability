-- Schema
CREATE TABLE plants (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE facilities (
  id INTEGER PRIMARY KEY,
  plant_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE
);

CREATE TABLE control_systems (
  id INTEGER PRIMARY KEY,
  plant_id INTEGER NOT NULL,
  facility_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  t2 TEXT NOT NULL, -- dd-mm-yyyy
  t1 TEXT NOT NULL, -- dd-mm-yyyy
  FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE,
  FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE
);

-- Seed data
INSERT INTO plants (id, name) VALUES
  (1, 'Alpha Plant'),
  (2, 'Beta Plant');

INSERT INTO facilities (id, plant_id, name) VALUES
  (1, 1, 'Boiler House'),
  (2, 1, 'Turbine Hall'),
  (3, 2, 'Substation');

INSERT INTO control_systems (id, plant_id, facility_id, name, t2, t1) VALUES
  (1, 1, 1, 'Pressure Loop PLC', '12-06-2024', '05-09-2025'),
  (2, 1, 2, 'Turbine Governor', '01-01-2025', '15-09-2025'),
  (3, 2, 3, 'Relay Panel A', '20-03-2025', '10-09-2025');
