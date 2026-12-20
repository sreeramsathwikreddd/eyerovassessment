INSERT INTO equipment (name, type, status)
SELECT 'ROV-01 Deep Explorer', 'ROV', 'available'
WHERE NOT EXISTS (SELECT 1 FROM equipment);
