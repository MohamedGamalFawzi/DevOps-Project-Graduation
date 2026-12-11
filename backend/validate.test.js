const test = require('node:test');
const assert = require('node:assert');
const valid = require('./validate');
test('accepts a normal title', () => assert.ok(valid('deploy app')));
test('rejects empty or long titles', () => {
  assert.ok(!valid('   '));
  assert.ok(!valid('x'.repeat(201)));
});
