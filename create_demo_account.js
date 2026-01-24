// Simple script to create a demo account
const crypto = require('crypto');

// Simple SHA-256 hash (matching the auth system)
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

const demoPassword = 'demo123';
const hashedPassword = hashPassword(demoPassword);

console.log('Demo Account Info:');
console.log('==================');
console.log('Email: demo@cityu.edu.hk');
console.log('Password: demo123');
console.log('Hashed:', hashedPassword);
console.log('');
console.log('SQL Command:');
console.log(`INSERT OR REPLACE INTO users (email, password_hash, role, full_name, student_id) VALUES ('demo@cityu.edu.hk', '${hashedPassword}', 'student', 'Demo Student', 'DEMO001');`);
console.log('');
console.log('Professor SQL:');
console.log(`INSERT OR REPLACE INTO users (email, password_hash, role, full_name, student_id) VALUES ('prof@cityu.edu.hk', '${hashedPassword}', 'professor', 'Demo Professor', NULL);`);
