// Goes through the plugin in the real SiYuan (its Docker image) with a stand-in for the Automatio API.
import assert from 'node:assert';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = 'http://127.0.0.1:6806';
// The language SiYuan was started in, as its command line names it.
const isChinese = process.env.SIYUAN_LANG === 'zh_CN';
const say = (english, chinese) => (isChinese ? chinese : english);
mkdirSync('e2e-out', { recursive: true });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const siyuan = async (path, body = {}) => {
	const response = await fetch(BASE + path, { method: 'POST', body: JSON.stringify(body) });
	const answer = await response.json();
	if (answer.code !== 0) throw new Error(`${path}: ${answer.msg}`);
	return answer.data;
};
for (let tries = 0; ; tries++) {
	try {
		await siyuan('/api/system/bootProgress');
		break;
	} catch (error) {
		if (tries > 30) throw error;
		await sleep(1_000);
	}
}
await sleep(3_000);
const { conf } = await siyuan('/api/system/getConf');
console.log('SiYuan', conf.system.kernelVersion, conf.lang);
assert.equal(conf.lang.startsWith('zh'), isChinese);
await siyuan('/api/setting/setBazaar', { ...conf.bazaar, trust: true, petalDisabled: false });
await siyuan('/api/petal/setPetalEnabled', { packageName: 'automatio-siyuan', enabled: true, frontend: 'browser-desktop' });
const { notebook } = await siyuan('/api/notebook/createNotebook', { name: say('House', '家') });
await sleep(5_000);
const docId = await siyuan('/api/filetree/createDocWithMd', { notebook: notebook.id, path: say('/Heat pumps', '/热泵'), markdown: say('Notes for the house.', '关于家里供暖的笔记。') });

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
page.on('console', (line) => line.type() === 'error' && console.log('console:', line.text()));
page.on('pageerror', (error) => console.log('page error:', error.message));
const calls = [];
let looks = 0;
const answer = say(`The aroTHERM plus heats down to **-25 °C** outside ([maker](https://example.com/manual)).

| Model | Output |
| --- | --- |
| Small | 3.5 kW |


## Sources

- [Manual](https://example.com/manual)`, `aroTHERM plus 在室外温度低至 **-25 °C** 时仍能供暖（[厂商](https://example.com/manual)）。

| 型号 | 功率 |
| --- | --- |
| 小型 | 3.5 kW |


## 来源

- [说明书](https://example.com/manual)`);
await page.route('https://automatio.ai/**', async (route) => {
	const request = route.request();
	const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
	if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
	calls.push({ method: request.method(), url: request.url(), key: request.headers().authorization, body: request.postDataJSON() });
	const send = (status, value) => route.fulfill({ status, headers, contentType: 'application/json', body: JSON.stringify(value) });
	if (request.url().endsWith('/me')) return send(200, {});
	if (request.url().endsWith('web_read_url')) return send(200, { success: true, data: { url: 'https://example.com/', title: 'Example Domain', content: 'A page.\n\n<img src=x onerror="window.pwned=1">\n\n- one\n- two' } });
	if (request.method() === 'POST') return send(202, { jobId: 'job-1', status: 'running' });
	return send(200, { jobId: 'job-1', status: ++looks < 3 ? 'running' : 'completed', result: answer });
});
const shot = (name) => page.screenshot({ path: `e2e-out/${name}.png` });
let failed = false;
try {
	await page.goto(`${BASE}/stage/build/desktop/?id=${docId}`);
	await sleep(8_000);
	await shot('1-start');
	const run = (name) => page.evaluate((langKey) => {
		const plugin = window.siyuan.ws.app.plugins.find((one) => one.name === 'automatio-siyuan');
		plugin.commands.find((one) => one.langKey === langKey).callback();
	}, name);
	console.log('plugins', await page.evaluate(() => window.siyuan.ws.app.plugins.map((one) => [one.name, one.commands?.map((command) => command.langText)])));

	// Without a key the settings open.
	await run('researchNew');
	await sleep(1_000);
	await page.locator('.b3-dialog input[type=password]').fill('test-key');
	await shot('2-settings');
	await page.getByRole('button', { name: say('Test the key', '测试密钥') }).click();
	await sleep(1_000);
	assert.equal(calls[0].key, 'Bearer test-key');
	assert.ok(await page.getByText(say('The key works.', '密钥可用。')).first().isVisible());
	await page.locator('.b3-dialog__action .b3-button--text').last().click();
	await sleep(500);

	await page.locator('.protyle-wysiwyg [data-node-id]').first().click();
	await run('researchHere');
	await sleep(500);
	await page.locator('.b3-dialog textarea').fill(say('How cold can it get outside for a Vaillant aroTHERM plus?', 'Vaillant aroTHERM plus 在室外多冷时还能供暖？'));
	await shot('3-question');
	await page.locator('.b3-dialog__action .b3-button--text').last().click();
	await sleep(2_500);
	await shot('4-working');
	assert.match((await siyuan('/api/export/exportMdContent', { id: docId })).content, say(/Automatio is working on this/, /Automatio 正在处理/));
	await sleep(12_000);
	await shot('5-result');
	const { content } = await siyuan('/api/export/exportMdContent', { id: docId });
	console.log(content);
	assert.match(content, say(/Notes for the house\.[\s\S]*-25 °C[\s\S]*3\.5 kW[\s\S]*Sources/, /关于家里供暖的笔记。[\s\S]*-25 °C[\s\S]*3\.5 kW[\s\S]*来源/));
	assert.doesNotMatch(content, /is working on this|正在处理/);

	await run('readPage');
	await sleep(500);
	await page.locator('.b3-dialog input.b3-text-field').fill('example.com');
	await page.keyboard.press('Enter');
	await sleep(4_000);
	await shot('6-page');
	const [found] = await siyuan('/api/query/sql', { stmt: "select * from blocks where type='d' and content='Example Domain'" });
	assert.ok(found, 'the page became a document');
	assert.equal(await page.evaluate(() => window.pwned), undefined, 'HTML from the web does not run');

	// The slash menu shows the commands.
	await page.locator('.protyle:not(.fn__none) .protyle-wysiwyg [data-node-id]').last().click();
	await page.keyboard.press('End');
	await page.keyboard.press('Enter');
	await page.keyboard.type('/automatio', { delay: 60 });
	await sleep(1_000);
	await shot('7-slash');
	assert.ok(await page.getByText(say('Automatio: Research a question into this document', 'Automatio: 研究一个问题，结果写入当前文档')).first().isVisible());
	console.log('ALL STEPS PASSED');
} catch (error) {
	failed = true;
	console.error(error);
	await shot('failed');
}
console.log(JSON.stringify(calls, null, 1).slice(0, 3_000));
await browser.close();
process.exit(failed ? 1 : 0);
