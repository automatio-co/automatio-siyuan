# Automatio for SiYuan

[中文](README.zh-CN.md)

[Automatio](https://automatio.ai) is an AI agent for automation, coding and research. You describe a job in plain words; the agent opens a browser, does research, writes and runs code, and brings back the finished result. This plugin puts that result in your documents.

![An answer with its sources in a document](https://raw.githubusercontent.com/automatio-co/automatio-siyuan/main/preview.png)

## What you need

- **An Automatio account.** It is free and starts with 1,000 credits, with no card.
- **Full use needs payment.** Tasks and page reading use credits. When the free ones are used up, paid plans start at $18 a month ([pricing](https://automatio.ai/pricing)).
- SiYuan 3.3.0 or newer.

## Set up

1. Sign in at [automatio.ai](https://automatio.ai) and open [Integrations, API Keys](https://automatio.ai/integrations?tab=api-keys).
2. Press **Generate Key**. Tick **Agent runs** for tasks and **Data tools** for reading pages, and copy the key.
3. In SiYuan, open the settings of the Automatio plugin, paste the key and press **Test the key**.

To limit what the plugin can spend, set **Max credits per job** and a **Spend budget** on the key.

## Commands

Type `/automatio` in a document, or open the command palette. You can give each command a shortcut in SiYuan's keymap.

| Command | What it does |
| --- | --- |
| Research a question into this document | Adds an answer with links to its sources at the end of the document. Selected text becomes the question. |
| Research a question into a new document | The same, in a document of its own. |
| Read a web page into a new document | Saves the main text of a page, with its address at the top. |
| Run a task with the selected text | Sends the selected text with your instructions, for example "Make a table of these". It is also in the menu of a selection. The result goes at the end of the document, and your text stays as it is. |

A task takes from ten seconds to many minutes. Until it is done, one line stands in the document, and the result takes its place. You can close SiYuan: the agent works in the cloud, and the result arrives when SiYuan is open again. If you delete the line, the result goes in a new document. To stop a task, open it in Automatio.

## What the plugin sends, and where

- It talks to one service, `https://automatio.ai`, and only when you use a command or have a task that is still working. It sends your API key with what you typed: a question, a web address, or your instructions with the text you selected. It never sends other documents.
- Automatio keeps your tasks and their results in your account, as described in the [privacy policy](https://automatio.ai/privacy). [Terms](https://automatio.ai/terms-of-service).
- SiYuan keeps your key with the plugin's data in your workspace, as plain text. It is part of your backups and of your sync.
- The plugin collects no usage data.
- Text from the web can hold HTML, SQL embeds and charts that SiYuan would run. The plugin makes them inactive.

## Help

The plugin speaks English and Simplified Chinese. Translation: corrections welcome, as an issue here.

Write to [support@automatio.ai](mailto:support@automatio.ai) or open an issue here. The API is described at [automatio.ai/api-docs](https://automatio.ai/api-docs). The plugin speaks English and Simplified Chinese; messages from automatio.ai itself are in English.

## Development

`npm ci`, `npm test`, `npm run build`. On every push, GitHub Actions goes through the commands in the real SiYuan (its Docker image), in English and in Chinese, with a stand-in for the Automatio API (`e2e/`).
