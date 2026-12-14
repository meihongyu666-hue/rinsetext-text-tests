const test = require('node:test');
const assert = require('node:assert/strict');

const zwsp = '\u200B';
const clean = text => text.replaceAll(zwsp, '');
const matches = (text, pattern) => text.match(pattern) ?? [];
const examples = [
  ['URL', /https?:\/\/[a-z0-9./-]+/gi, 'https://example.org/pr', 'ices'],
  ['email', /[a-z0-9._+-]+@[a-z0-9.-]+/gi, 'pay', 'ments@example.org'],
  ['amount', /\$[0-9]+/g, '$4', '250']
];

for (const [kind, pattern, left, right] of examples) {
  const expected = left + right;
  const template = 'Field ' + expected;
  test(kind + ' | a count can stay at one while the extracted value changes', t => {
    const input = 'Field ' + left + zwsp + right;
    const original = matches(input, pattern);
    const cleaned = matches(clean(input), pattern);
    assert.equal(clean(input), template);
    assert.equal(original.length, 1);
    assert.equal(cleaned.length, original.length);
    assert.deepEqual(cleaned, [expected]);
    assert.notDeepEqual(original, cleaned);
    t.diagnostic(JSON.stringify({ original, cleaned }));
  });

  test(kind + ' | moving the character to the label preserves the match', () => {
    const input = 'Fi' + zwsp + 'eld ' + expected;
    assert.notEqual(input, template);
    assert.equal(clean(input), template);
    assert.deepEqual(matches(input, pattern), [expected]);
    assert.deepEqual(matches(clean(input), pattern), [expected]);
  });
}

test('different order | equal counts and sets can hide swapped assignments', () => {
  const before = matches('A $5 B $6', /\$[0-9]+/g);
  const after = matches('A $6 B $5', /\$[0-9]+/g);
  assert.deepEqual(new Set(before), new Set(after));
  assert.notDeepEqual(before, after);
});

test('scope limit | an unsigned pattern misses a removed minus sign', () => {
  const original = 'Balance -45';
  const altered = 'Balance 45';
  assert.deepEqual(matches(original, /[0-9]+/g), matches(altered, /[0-9]+/g));
  assert.notDeepEqual(matches(original, /-?[0-9]+/g), matches(altered, /-?[0-9]+/g));
});
