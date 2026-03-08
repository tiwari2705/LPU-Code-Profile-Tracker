const { v4: uuidv4 } = require('uuid');

function generateVerificationToken() {
  const raw = uuidv4().replace(/-/g, '').slice(0, 6).toUpperCase();
  return `TPC-VERIFY-${raw}`;
}

module.exports = {
  generateVerificationToken
};

