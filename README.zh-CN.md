# 思源笔记的 Automatio 插件

[English](README.md)

[Automatio](https://automatio.ai) 是一个用于自动化、编程和研究的 AI 智能体。你用自然语言描述一项工作，它会打开浏览器、查找资料、编写并运行代码，然后交回完成的结果。这个插件把结果写进你的思源文档。

![文档中带来源的答案](https://raw.githubusercontent.com/automatio-co/automatio-siyuan/main/preview.zh-CN.png)

## 需要什么

- **一个 Automatio 账号。** 注册免费，赠送 1,000 积分，无需绑定银行卡。
- **长期使用需要付费。** 执行任务和读取网页会消耗积分。免费积分用完后，付费方案每月 18 美元起（[价格](https://automatio.ai/pricing)）。
- 思源笔记 3.3.0 或更高版本。

## 设置

1. 登录 [automatio.ai](https://automatio.ai)，打开 [Integrations, API Keys](https://automatio.ai/integrations?tab=api-keys)。
2. 点击 **Generate Key**。执行任务请勾选 **Agent runs**，读取网页请勾选 **Data tools**，然后复制密钥。
3. 在思源中打开 Automatio 插件的设置，粘贴密钥，点击**测试密钥**。

如需限制插件的花费，可以为密钥设置 **Max credits per job**（单个任务的积分上限）和 **Spend budget**（总预算）。

## 命令

在文档中输入 `/automatio`，或打开命令面板。你可以在思源的快捷键设置中为每个命令指定快捷键。

| 命令 | 作用 |
| --- | --- |
| 研究一个问题，结果写入当前文档 | 在文档末尾添加答案，并附上来源链接。选中的文字会作为问题。 |
| 研究一个问题，结果写入新文档 | 同上，但写入单独的文档。 |
| 读取网页，保存为新文档 | 保存网页的正文，网址放在开头。 |
| 用选中的文字执行任务 | 把选中的文字和你的说明一起发送，例如“把这些整理成表格”。选中文字后的菜单里也有这个命令。结果写在文档末尾，原文保持不变。 |

一个任务需要十秒到许多分钟。完成之前，文档里会有一行提示，结果出来后会替换它。你可以关闭思源：智能体在云端工作，下次打开思源时结果会写入文档。如果你删除了那一行，结果会写入新文档。要停止任务，请在 Automatio 中打开它。

## 插件会发送什么

- 它只连接一个服务 `https://automatio.ai`，而且只在你使用命令或有任务尚未完成时连接。它会发送你的 API 密钥和你输入的内容：问题、网址，或你的说明以及选中的文字。它不会发送其他文档。
- Automatio 会把任务和结果保存在你的账号中，详见[隐私政策](https://automatio.ai/privacy)和[服务条款](https://automatio.ai/terms-of-service)。
- 思源会把密钥以明文形式和插件数据一起保存在工作空间中，因此它会包含在你的备份和同步里。
- 插件不收集使用数据。
- 网页中的文字可能包含思源会执行的 HTML、SQL 嵌入块和图表，插件会让它们失效。

## 帮助

欢迎在 issue 中指正译文。

请写信至 [support@automatio.ai](mailto:support@automatio.ai)，或在本仓库提交 issue。API 文档见 [automatio.ai/api-docs](https://automatio.ai/api-docs)。Automatio 的网页和错误信息为英文。
