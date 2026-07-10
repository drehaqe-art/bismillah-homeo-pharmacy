// Local authentication helpers (scrypt-based, no network).
const crypto = require("crypto");
const { getDb, uuid } = require("./index.cjs");

function hashPassword(password, salt) {
  const s = salt || crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(password, s, 64).toString("hex");
  return `${s}:${key}`;
}
function verifyPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [s, key] = stored.split(":");
  const test = crypto.scryptSync(password, s, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(key, "hex"), Buffer.from(test, "hex"));
}

function ensureSeedAdmin() {
  const db = getDb();
  const count = db.prepare("SELECT COUNT(*) AS c FROM users").get().c;
  if (count > 0) return null;
  const id = uuid();
  const email = "admin@local";
  const pw = "admin"; // user MUST change on first login (Phase B will enforce)
  db.prepare(
    "INSERT INTO users(id,email,password_hash,display_name) VALUES (?,?,?,?)"
  ).run(id, email, hashPassword(pw), "Admin");
  db.prepare("INSERT INTO user_roles(id,user_id,role) VALUES (?,?,?)").run(uuid(), id, "admin");
  return { email, password: pw };
}

function login(email, password) {
  const db = getDb();
  const u = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!u || !verifyPassword(password, u.password_hash)) return null;
  const roles = db.prepare("SELECT role FROM user_roles WHERE user_id = ?").all(u.id).map(r => r.role);
  return { id: u.id, email: u.email, display_name: u.display_name, roles };
}

function createUser({ email, password, display_name, role = "pharmacist" }) {
  const db = getDb();
  const id = uuid();
  db.prepare("INSERT INTO users(id,email,password_hash,display_name) VALUES (?,?,?,?)")
    .run(id, email, hashPassword(password), display_name || email);
  db.prepare("INSERT INTO user_roles(id,user_id,role) VALUES (?,?,?)").run(uuid(), id, role);
  return { id, email, display_name, roles: [role] };
}

module.exports = { ensureSeedAdmin, login, createUser, hashPassword, verifyPassword };
