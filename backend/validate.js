module.exports = (t) => typeof t === 'string' && t.trim().length > 0 && t.trim().length <= 100;
