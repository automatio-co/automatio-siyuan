/** The texts of the plugin. The English text is the key, so a text without a translation stays readable. */

const CHINESE: Record<string, string> = {
	// Commands and dialogs
	'Research a question into this document': '研究一个问题，结果写入当前文档',
	'Research a question into a new document': '研究一个问题，结果写入新文档',
	'Read a web page into a new document': '读取网页，保存为新文档',
	'Run a task with the selected text': '用选中的文字执行任务',
	'Research into this document': '研究结果写入当前文档',
	'Research into a new document': '研究结果写入新文档',
	'Which heat pumps still work well at -25 °C?': '哪些热泵在零下 25 °C 仍能正常工作？',
	'Check every price in this list and make a table with links': '核对列表中的每个价格，并整理成带链接的表格',
	'The selected text ({0} characters) is sent to Automatio with your instructions.': '选中的文字（{0} 个字符）会连同你的说明一起发送给 Automatio。',
	Research: '开始研究',
	'Run task': '执行任务',
	'Read page': '读取网页',
	Cancel: '取消',
	// Settings
	'API key': 'API 密钥',
	'Make a key at {0}, with agent runs ticked for tasks and data tools ticked for reading pages. SiYuan keeps it with this plugin\'s data in your workspace, so it is part of your backups and of your sync.':
		'在 {0} 创建密钥：执行任务请勾选 Agent runs，读取网页请勾选 Data tools。思源会把密钥和本插件的数据一起保存在工作空间中，因此它会包含在你的备份和同步里。',
	Test: '测试',
	'Saves the key and asks Automatio whether it works. This uses no credits.': '保存密钥，并向 Automatio 确认它是否可用。不消耗积分。',
	'Test the key': '测试密钥',
	'The key works.': '密钥可用。',
	// Messages
	'Add your API key in the settings of the Automatio plugin first.': '请先在 Automatio 插件的设置中填写 API 密钥。',
	'Add your API key in the Automatio settings first.': '请先在 Automatio 的设置中填写 API 密钥。',
	'Select some text in a document first.': '请先在文档中选中一段文字。',
	'Select less text: at most {0} characters fit in one task.': '选中的文字太长：一个任务最多 {0} 个字符。',
	'Enter a web address, for example example.com/article.': '请输入网址，例如 example.com/article。',
	'Reading the page': '正在读取网页',
	'Open a notebook first.': '请先打开一个笔记本。',
	'SiYuan could not do this.': '思源未能完成此操作。',
	'Automatio took too long to answer. Try again.': 'Automatio 响应超时，请重试。',
	'Could not reach Automatio. Check your internet connection.': '无法连接 Automatio，请检查网络。',
	'Automatio answered with status {0}.': 'Automatio 返回状态码 {0}。',
	'Automatio sent an answer that could not be read. Try again.': '无法读取 Automatio 的响应，请重试。',
	'This page is too long to be handed over whole. Ask a question about it instead.': '网页太长，无法完整取回。可以改为就这个网页提一个问题。',
	'Automatio returned no page.': 'Automatio 没有返回网页。',
	'This page has no text that can be read.': '这个网页没有可读取的文字。',
	// What stands in the document
	'Automatio is working on this: {0}': 'Automatio 正在处理：{0}',
	'Automatio is done: {0}': 'Automatio 已完成：{0}',
	'Open the task in Automatio': '在 Automatio 中打开任务',
	'Automatio does not hand this result to other apps.': 'Automatio 不会把这个结果交给其他应用。',
	'The task ended without a written result.': '任务已结束，但没有文字结果。',
	'The agent needs an answer from you.': '智能体需要你的回答。',
	'The task was stopped.': '任务已停止。',
	'The task failed.': '任务失败。',
	'The task did not start. {0}': '任务未能开始。{0}',
	'The result could not be read with this API key.': '无法用这个 API 密钥读取结果。',
	'{0} Your task is kept, and Automatio is asked again.': '{0} 任务已保留，稍后会再次查询。',
	Sources: '来源',
};

let isChinese = false;

/** SiYuan names the language `zh-CN`, and `zh_CN` in older versions. */
export function useLanguage(language: string | undefined): void {
	isChinese = /^zh[-_]CN$/i.test(language ?? '');
}

/** The text in the language of SiYuan, with `{0}` replaced by `value`. */
export function t(text: string, value: string | number = ''): string {
	return ((isChinese && CHINESE[text]) || text).replace('{0}', () => String(value));
}
