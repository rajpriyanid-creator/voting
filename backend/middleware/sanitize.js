const sanitizeHtml = require('sanitize-html');

const cleanString = (str) => {
  if (typeof str !== 'string') return str;
  return sanitizeHtml(str, {
    allowedTags: [],
    allowedAttributes: {},
  }).trim();
};

const sanitizeBody = (fields = []) => {
  return (req, res, next) => {
    if (!req.body) return next();
    const toSanitize = fields.length > 0 ? fields : Object.keys(req.body);
    toSanitize.forEach((field) => {
      if (req.body[field] && typeof req.body[field] === 'string') {
        req.body[field] = cleanString(req.body[field]);
      }
    });
    next();
  };
};

module.exports = { sanitizeBody, cleanString };
