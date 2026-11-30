require('dotenv').config()
const bcrypt = require('bcryptjs')
const db = require('./src/db')

;(async () => {
  const users = [
    ['OSAS-001', 'OSAS Staff', 'osas@servease.edu', null, null, null, 'osas123', 'osas'],
    ['REG-001', 'Registrar Staff', 'registrar@servease.edu', null, null, null, 'registrar123', 'registrar'],
    ['IT-001', 'IT Staff', 'it@servease.edu', null, null, null, 'it1234', 'it'],
    ['2023-00001', 'Juan Dela Cruz', 'juan@email.com', '09171234567', 'BSIT', '3rd Year', 'student123', 'student'],
  ]
  for (const u of users) {
    const hash = await bcrypt.hash(u[6], 10)
    await db.query(
      `INSERT INTO users (user_id, full_name, email, contact_number, course, year_level, password_hash, role)
       VALUES (?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
      [u[0], u[1], u[2], u[3], u[4], u[5], hash, u[7]])
  }

  // Demo requests (cross-department handoff included) for a ready-to-demo database.
  const [[student]] = await db.query("SELECT id FROM users WHERE user_id = '2023-00001'")
  const [[osasUser]] = await db.query("SELECT id FROM users WHERE user_id = 'OSAS-001'")
  const [[regUser]] = await db.query("SELECT id FROM users WHERE user_id = 'REG-001'")
  const svcId = async (dept, name) => {
    const [r] = await db.query('SELECT id FROM services WHERE department = ? AND name = ?', [dept, name])
    return r[0].id
  }
  const lostIdSvc = await svcId('osas', 'Report Lost Student ID')
  const coeSvc = await svcId('registrar', 'Certificate of Enrollment (COE)')
  const portalSvc = await svcId('it', 'Student Portal Inquiries')

  const [r1] = await db.query(
    `INSERT INTO requests (department, student_id, service_id, academic_year, semester, purpose, status)
     VALUES ('osas', ?, ?, '2025-2026', '1st Semester', 'Lost my student ID on campus', 'Processing')`,
    [student.id, lostIdSvc])
  const ref1 = `SER-${String(r1.insertId).padStart(4, '0')}`
  await db.query('UPDATE requests SET ref = ?, remarks = ?, remarks_at = NOW(), assigned_staff = ? WHERE id = ?',
    [ref1, 'Forwarded to Registrar for COE verification.', 'OSAS Staff', r1.insertId])
  await db.query(`INSERT INTO request_status_history (request_id, step, status, note, updated_by) VALUES (?, 'Request Submitted', 'Pending', ?, ?)`,
    [r1.insertId, 'Request received by the OSAS Office.', student.id])
  await db.query(`INSERT INTO request_status_history (request_id, step, status, note, updated_by) VALUES (?, 'Forwarded', 'Processing', ?, ?)`,
    [r1.insertId, 'Forwarded to Registrar for COE verification.', osasUser.id])

  const [r2] = await db.query(
    `INSERT INTO requests (department, student_id, service_id, academic_year, semester, purpose,
       additional_remarks, status, parent_request_id, handoff_note)
     VALUES ('registrar', ?, ?, '2025-2026', '1st Semester', ?, ?, 'Pending', ?, ?)`,
    [student.id, coeSvc, 'Forwarded from OSAS: Lost my student ID on campus',
     'COE needed to verify enrollment before ID replacement.', r1.insertId, 'Forwarded from OSAS Office.'])
  const ref2 = `SER-${String(r2.insertId).padStart(4, '0')}`
  await db.query('UPDATE requests SET ref = ? WHERE id = ?', [ref2, r2.insertId])
  await db.query(`INSERT INTO request_status_history (request_id, step, status, note, updated_by) VALUES (?, 'Request Received (Forwarded)', 'Pending', ?, ?)`,
    [r2.insertId, 'Forwarded from OSAS Office.', osasUser.id])

  const [r3] = await db.query(
    `INSERT INTO requests (department, student_id, service_id, academic_year, semester, purpose, status)
     VALUES ('it', ?, ?, '2025-2026', '1st Semester', 'Cannot access student portal', 'Pending')`,
    [student.id, portalSvc])
  const ref3 = `SER-${String(r3.insertId).padStart(4, '0')}`
  await db.query('UPDATE requests SET ref = ? WHERE id = ?', [ref3, r3.insertId])
  await db.query(`INSERT INTO request_status_history (request_id, step, status, note, updated_by) VALUES (?, 'Request Submitted', 'Pending', ?, ?)`,
    [r3.insertId, 'Request received by the IT Office.', student.id])

  const [r4] = await db.query(
    `INSERT INTO requests (department, student_id, service_id, academic_year, semester, purpose, status, remarks, remarks_at, assigned_staff)
     VALUES ('registrar', ?, ?, '2025-2026', '1st Semester', 'Need COE for scholarship', 'Completed', 'Certificate released.', NOW(), 'Registrar Staff')`,
    [student.id, coeSvc])
  const ref4 = `SER-${String(r4.insertId).padStart(4, '0')}`
  await db.query('UPDATE requests SET ref = ? WHERE id = ?', [ref4, r4.insertId])
  await db.query(`INSERT INTO request_status_history (request_id, step, status, note, updated_by) VALUES (?, 'Request Submitted', 'Pending', ?, ?)`,
    [r4.insertId, 'Request received by the Registrar Office.', student.id])
  await db.query(`INSERT INTO request_status_history (request_id, step, status, note, updated_by) VALUES (?, 'Completed', 'Completed', ?, ?)`,
    [r4.insertId, 'Certificate released.', regUser.id])

  console.log('Demo requests seeded: ' + ref1 + ' (OSAS->Registrar handoff), ' + ref2 + ', ' + ref3 + ', ' + ref4)
  console.log('Done. OSAS-001 / osas123  |  REG-001 / registrar123  |  IT-001 / it1234  |  2023-00001 / student123')
  process.exit(0)
})()