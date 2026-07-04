const blockedKeys = ['__proto__', 'prototype', 'constructor'];

const sanitizeValue = (value) => {
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (value && typeof value === 'object') {
    return Object.entries(value).reduce((accumulator, [key, item]) => {
      if (!blockedKeys.includes(key)) {
        accumulator[key] = sanitizeValue(item);
      }

      return accumulator;
    }, {});
  }

  if (typeof value === 'string') {
    return value.replace(/\0/g, '').trim();
  }

  return value;
};

const sanitizeBody = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }

  next();
};

export default sanitizeBody;
