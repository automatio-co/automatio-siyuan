import { Dialog, type IProtyle, Plugin, Setting, fetchSyncPost, getActiveEditor, getFrontend, openMobileFileById, openTab, showMessage } from 'siyuan';
import {
	AutomatioApi, KEYS_URL, LONGEST_TEXT, TaskKeeper, type WaitingTask,
	messageOf, newTask, researchGoal, textGoal, toWebAddress, useLanguage, workingText,
} from './core';
import { makeInactive } from './safe';
import { t } from './text';

const SETTINGS = 'settings.json';
const WAITING = 'waiting.json';

interface Question {
	title: string;
	note?: string;
	placeholder: string;
	button: string;
	value?: string;
	isShort?: boolean;
}

/** One call to SiYuan itself. */
async function siyuan<T>(path: string, body: object): Promise<T> {
	const { code, msg, data } = await fetchSyncPost(path, body);
	if (code !== 0) throw new Error(msg || t('SiYuan could not do this.'));
	return data as T;
}

export default class AutomatioPlugin extends Plugin {
	private apiKey = '';
	private readonly api = new AutomatioApi(async () => this.apiKey);
	private readonly tasks = new TaskKeeper(this.api, {
		load: async () => {
			const saved = await this.loadData(WAITING);
			return Array.isArray(saved) ? saved : [];
		},
		save: (tasks) => this.saveData(WAITING, tasks),
		deliver: (task, text) => this.deliver(task, text),
		tell: async (message) => this.tell(message),
	});

	async onload(): Promise<void> {
		useLanguage(window.siyuan?.config?.lang);
		const commands: [string, string, (protyle?: IProtyle) => Promise<void>][] = [
			['researchHere', t('Research a question into this document'), (protyle) => this.research(protyle)],
			['researchNew', t('Research a question into a new document'), () => this.research()],
			['readPage', t('Read a web page into a new document'), () => this.readPage()],
			['runWithSelection', t('Run a task with the selected text'), (protyle) => this.runWithSelection(protyle)],
		];
		for (const [langKey, langText, run] of commands) {
			this.addCommand({
				langKey,
				langText: `Automatio: ${langText}`,
				hotkey: '',
				callback: () => void this.safely(() => run(getActiveEditor()?.protyle)),
			});
		}
		this.protyleSlash = commands.slice(0, 3).map(([id, label, run]) => ({
			id,
			filter: ['automatio', label.toLowerCase(), id.toLowerCase()],
			html: `<div class="b3-list-item__first"><span class="b3-list-item__text">Automatio: ${label}</span></div>`,
			callback: (protyle) => {
				// Takes the typed slash command away.
				protyle.insert(window.Lute.Caret);
				void this.safely(() => run(protyle.protyle));
			},
		}));
		this.eventBus.on('open-menu-content', ({ detail }) => {
			const text = detail.range?.toString().trim();
			if (!text) return;
			detail.menu.addItem({
				label: `Automatio: ${t('Run a task with the selected text')}`,
				click: () => void this.safely(() => this.runWithSelection(detail.protyle, text)),
			});
		});
		this.addSettings();
		const saved = await this.loadData(SETTINGS);
		this.apiKey = String(saved?.apiKey ?? '');
	}

	onLayoutReady(): void {
		void this.tasks.resume();
	}

	private addSettings(): void {
		const key = document.createElement('input');
		key.type = 'password';
		key.autocomplete = 'off';
		key.className = 'b3-text-field fn__block';
		key.placeholder = 'aut_…';
		const test = document.createElement('button');
		test.className = 'b3-button b3-button--outline fn__flex-center fn__size200';
		test.textContent = t('Test the key');
		const save = async () => {
			this.apiKey = key.value.trim();
			await this.saveData(SETTINGS, { apiKey: this.apiKey });
		};
		test.addEventListener('click', () =>
			void this.safely(async () => {
				await save();
				await this.api.testKey();
				this.tell(t('The key works.'));
			}),
		);
		this.setting = new Setting({ confirmCallback: () => void this.safely(save) });
		this.setting.addItem({
			title: t('API key'),
			description: t('Make a key at {0}, with agent runs ticked for tasks and data tools ticked for reading pages. SiYuan keeps it with this plugin\'s data in your workspace, so it is part of your backups and of your sync.', KEYS_URL),
			direction: 'row',
			createActionElement: () => {
				key.value = this.apiKey;
				return key;
			},
		});
		this.setting.addItem({ title: t('Test'), description: t('Saves the key and asks Automatio whether it works. This uses no credits.'), createActionElement: () => test });
	}

	private tell(message: string, isProblem = false): void {
		const text = document.createElement('span');
		text.textContent = message;
		showMessage(text.innerHTML, 8_000, isProblem ? 'error' : 'info');
	}

	private async safely(work: () => Promise<void>): Promise<void> {
		try {
			await work();
		} catch (error) {
			this.tell(messageOf(error), true);
		}
	}

	private hasKey(): boolean {
		if (this.apiKey) return true;
		this.tell(t('Add your API key in the settings of the Automatio plugin first.'), true);
		this.openSetting();
		return false;
	}

	/** Asks for one text. Answers undefined when the user cancels. */
	private ask({ title, note, placeholder, button, value = '', isShort }: Question): Promise<string | undefined> {
		return new Promise((resolve) => {
			let answer: string | undefined;
			const dialog = new Dialog({
				title,
				width: getFrontend().includes('mobile') ? '92vw' : '520px',
				content: '<div class="b3-dialog__content"></div><div class="b3-dialog__action"><button class="b3-button b3-button--cancel"></button><div class="fn__space"></div><button class="b3-button b3-button--text"></button></div>',
				destroyCallback: () => resolve(answer),
			});
			const content = dialog.element.querySelector('.b3-dialog__content') as HTMLElement;
			if (note) {
				const line = document.createElement('p');
				line.textContent = note;
				line.style.marginBottom = '8px';
				content.append(line);
			}
			const field = document.createElement(isShort ? 'input' : 'textarea');
			field.className = 'b3-text-field fn__block';
			field.placeholder = placeholder;
			field.value = value;
			if (field instanceof HTMLTextAreaElement) field.rows = 5;
			content.append(field);
			const [cancel, go] = Array.from(dialog.element.querySelectorAll<HTMLElement>('.b3-dialog__action button'));
			cancel.textContent = t('Cancel');
			go.textContent = button;
			const submit = () => {
				answer = field.value.trim() || undefined;
				if (answer) dialog.destroy();
				else field.focus();
			};
			go.addEventListener('click', submit);
			cancel.addEventListener('click', () => dialog.destroy());
			field.addEventListener('keydown', (event) => {
				const { key, isComposing, ctrlKey, metaKey } = event as KeyboardEvent;
				// Return adds a line in a long text; with Ctrl or Cmd it sends.
				if (key === 'Enter' && !isComposing && (isShort || ctrlKey || metaKey)) {
					event.preventDefault();
					submit();
				}
				event.stopPropagation();
			});
			field.focus();
		});
	}

	private async research(protyle?: IProtyle): Promise<void> {
		if (!this.hasKey()) return;
		const question = await this.ask({
			title: t(protyle ? 'Research into this document' : 'Research into a new document'),
			placeholder: t('Which heat pumps still work well at -25 °C?'),
			button: t('Research'),
			value: protyle ? String(window.getSelection() ?? '').trim() : '',
		});
		if (question) await this.start(question, researchGoal(question), protyle);
	}

	private async runWithSelection(protyle?: IProtyle, text = String(window.getSelection() ?? '').trim()): Promise<void> {
		if (!this.hasKey()) return;
		if (!protyle || !text) return this.tell(t('Select some text in a document first.'));
		if (text.length > LONGEST_TEXT) return this.tell(t('Select less text: at most {0} characters fit in one task.', LONGEST_TEXT), true);
		const instructions = await this.ask({
			title: t('Run a task with the selected text'),
			note: t('The selected text ({0} characters) is sent to Automatio with your instructions.', text.length),
			placeholder: t('Check every price in this list and make a table with links'),
			button: t('Run task'),
		});
		if (instructions) await this.start(instructions, textGoal(instructions, text), protyle);
	}

	private async start(typed: string, goal: string, protyle?: IProtyle): Promise<void> {
		const task = newTask(typed, goal, '');
		let notebook = protyle?.notebookId;
		let parentID = protyle?.block.rootID;
		if (!notebook || !parentID) {
			notebook = await this.firstNotebook();
			parentID = await this.createDocument(notebook, task.title, '');
			await this.open(parentID);
		}
		const done = await siyuan<{ doOperations: { id: string }[] }[]>('/api/block/appendBlock', {
			dataType: 'markdown',
			data: `*${makeInactive(workingText(task))}*`,
			parentID,
		});
		task.place = `${notebook}/${done[0].doOperations[0].id}`;
		await this.tasks.add(task);
	}

	private async deliver(task: WaitingTask, text: string): Promise<void> {
		const [notebook, id] = task.place.split('/');
		if (await siyuan<boolean>('/api/block/checkBlockExist', { id })) {
			if (text) await siyuan('/api/block/insertBlock', { dataType: 'markdown', data: makeInactive(text), previousID: id });
			await siyuan('/api/block/deleteBlock', { id });
		} else if (text) {
			// The line is gone: a result that was paid for goes in a document of its own.
			await this.createDocument(notebook, task.title, makeInactive(text));
		}
	}

	private async readPage(): Promise<void> {
		if (!this.hasKey()) return;
		const typed = await this.ask({ title: t('Read a web page into a new document'), placeholder: 'https://example.com/article', button: t('Read page'), isShort: true });
		if (!typed) return;
		const url = toWebAddress(typed);
		if (!url) return this.tell(t('Enter a web address, for example example.com/article.'), true);
		this.tell(t('Reading the page'));
		const page = await this.api.readPage(url);
		const id = await this.createDocument(
			await this.firstNotebook(),
			page.title?.trim() || new URL(url).hostname,
			`[${url}](${url})\n\n${makeInactive(page.content.trim())}`,
		);
		await this.open(id);
	}

	/** The notebook of the open document, or the first one that is open. */
	private async firstNotebook(): Promise<string> {
		const current = getActiveEditor()?.protyle.notebookId;
		if (current) return current;
		const { notebooks } = await siyuan<{ notebooks: { id: string; closed: boolean }[] }>('/api/notebook/lsNotebooks', {});
		const open = notebooks.find(({ closed }) => !closed);
		if (!open) throw new Error(t('Open a notebook first.'));
		return open.id;
	}

	private createDocument(notebook: string, title: string, markdown: string): Promise<string> {
		const name = title.replace(/[/\\]+/g, ' ').trim().slice(0, 100) || 'Automatio';
		return siyuan('/api/filetree/createDocWithMd', { notebook, path: `/${name}`, markdown });
	}

	private async open(id: string): Promise<void> {
		if (getFrontend().includes('mobile')) openMobileFileById(this.app, id);
		else await openTab({ app: this.app, doc: { id } });
	}
}
