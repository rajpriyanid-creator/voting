const fs = require('fs');
const path = require('path');
const { XMLParser } = require('fast-xml-parser');

let votersCache = null;

const loadVoters = () => {
  if (votersCache) return votersCache;

  const xmlPath = path.join(__dirname, '../data/voters.xml');
  const xmlData = fs.readFileSync(xmlPath, 'utf8');

  const parser = new XMLParser({
    ignoreAttributes: false,
    parseNodeValue: true,
    trimValues: true,
  });

  const parsed = parser.parse(xmlData);
  const voters = parsed?.voters?.voter;

  if (!voters) {
    votersCache = [];
    return votersCache;
  }

  // Normalize to always be an array
  votersCache = Array.isArray(voters) ? voters : [voters];
  return votersCache;
};

/**
 * Find a voter by their voter ID from the XML file
 * @param {string} voterId
 * @returns {object|null} voter record or null
 */
const findVoterById = (voterId) => {
  if (!voterId) return null;
  const voters = loadVoters();
  const found = voters.find(
    (v) => String(v.voterId).trim().toLowerCase() === String(voterId).trim().toLowerCase()
  );
  return found || null;
};

/**
 * Get all voters from the XML file
 * @returns {Array}
 */
const getAllVoters = () => {
  return loadVoters();
};

/**
 * Clear the voter cache (useful for testing/reloading)
 */
const clearCache = () => {
  votersCache = null;
};

module.exports = { findVoterById, getAllVoters, clearCache };
