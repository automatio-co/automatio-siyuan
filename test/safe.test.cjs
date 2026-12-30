const { test } = require('node:test');
const assert = require('node:assert');
const { makeInactive } = require('../dist-test/safe.cjs');

test('nothing from the web runs in SiYuan', () => {
	assert.equal(makeInactive('<div onclick="x()">a</div>'), '&lt;div onclick="x()">a&lt;/div>');
	assert.equal(makeInactive('{{ SELECT * FROM blocks }}\n{: id="1"}'), '{ { SELECT * FROM blocks }}\n{ : id="1"}');
	assert.equal(makeInactive('```echarts\nalert(1)\n```'), '```text\nalert(1)\n```');
	assert.equal(makeInactive('[a](javascript:alert(1))'), '[a](about:blank#alert(1))');
});

test('ordinary Markdown and code stay as they are', () => {
	const text = '# A\n\n- 3 < 4 and [b](https://example.com)\n\n```html\n<b>x</b>\n```';
	assert.equal(makeInactive(text), text.replace('```html', '```text'));
	assert.equal(makeInactive('```js\nif (a <b) {{}}\n```'), '```js\nif (a <b) {{}}\n```');
});
