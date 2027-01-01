# DSH Model Groups

[English](README.md) | 简体中文 | [Deutsch](README.de.md)

面向 DeepSeek Harness（DSH）Web 客户端的独立**模型选择器插件**。当前包版本 0.1.0，历史集成目标为 DSH 0.1.1-rc.2。插件将宿主已有的模型目录按 API 平台、再按模型 ID 推断的厂商分组，不改变用于选择的 provider/model 原始标识。

## 功能与边界

- 支持展开平台与厂商分组，保留原始模型对象和 provider/model ID。厂商标签基于 ID 前缀启发式匹配，并非厂商身份验证；未匹配 ID 归入“其他 / 平台路由”。
- 使用宿主的 `modelDirectories` 服务，仅覆写 `conversation.input.model` 界面插槽。内置插件仍负责 `/model` 命令及共享模型目录。
- 选择模型时传递原始平台、模型 ID，以及宿主提供的默认思考等级（若有）。思考等级下拉框读取宿主元数据，并按选择的等级重新提交同一模型。插件不增加推理能力、API 平台、凭据处理或自动模型路由。
- 原生 HTML `<dialog>` 顶层避免被主题容器裁切，不替换社区皮肤和 EAC 市场。包声明 Web 客户端，服务端入口为空操作。已有子智能体地址的会话不能通过该插件切换模型。

目录可见不代表 API 调用可用。切换后应在宿主确认当前选择：客户端将已兑现的选择 Promise 视为成功、被拒绝的 Promise 视为失败，但没有检查兑现结果中的失败标记。若宿主版本通过返回值报告失败，这一点可能影响判断。

## 安装与卸载

1. 使用兼容的 DSH 版本和独立测试 profile；历史集成目标为 **0.1.1-rc.2**，不能据此保证后续版本兼容性。
2. 通过 DSH 的 profile 插件机制将固定版本的源码或包安装到该 profile。当前安装语法请参考 [上游 bundle/profile 指南](https://github.com/deepseek-ai/DeepSeek-Harness/blob/master/docs/user/develop/basic/publish.md)，并核对本地 DSH 版本差异。社区目录：[dsh-model-groups（roclee2692）](https://awesome-dsh-plugin.com/p/roclee2692/dsh-model-groups/)。
   例如当前上游语法支持 `dsh plugin --profile demo add github:roclee2692/dsh-model-groups#6ca692a48e7b5074398fa667fe558d09437f9cea`。仅安装可信的插件源码；第三方插件会以宿主权限运行。此命令为示例，本次未重新安装测试。
3. 核对 profile 的生效配置。当前 DSH 文档说明安装时可能自动启用 bundle；若尚未启用，仅采用以下**一种**方式：
   - 在 profile 的 `dsh.profile.bundles` 中加入 `dsh-model-groups`。
   - 将 [cordis.patch.yml](cordis.patch.yml) 的条目插入 profile patch。
   
   不要同时启用两处，并保持内置模型选择插件开启。
4. 启动该 profile，打开模型选择器，展开平台与厂商，选择模型后在宿主确认实际 provider/model。目录可见并不证明推理调用可用。
5. 卸载时移除此扩展及手动加入的激活条目，再重启 profile，即可恢复内置选择器。扩展本身不需要处理宿主凭据。

## 验证

使用支持 Node.js 内置测试运行器的版本，在源码目录执行：

```sh
npm test
```

[两项单元测试](tests/groups.test.mjs)覆盖前缀分组、兜底标签、模型对象及 provider ID 保留，不启动 DSH、不调用模型 API。

项目原始文档记录了 DSH 0.1.1-rc.2 的历史集成检查：厂商分组展开、精确 provider/model 选择路由、原生顶层位置与 Escape 关闭；其中包括 macOS EAC 已安装 profile，经其实际服务在 Chromium 中观察。这些是历史证据，不代表已验证后续 DSH 版本、原生 WKWebView 或实际推理成功。

## 源码与许可证

- [package.json](package.json)：包、bundle 与 Web 客户端配置
- [cordis.patch.yml](cordis.patch.yml)：bundle 启用补丁
- [lib/client.js](lib/client.js)：分组、对话框与插槽接入
- [lib/index.js](lib/index.js)：空操作服务端入口
- [tests/groups.test.mjs](tests/groups.test.mjs)：分组单元测试

译文作为仓库文档维护；当前包清单仅列出 `README.md`。

本项目是使用 DSH 开源插槽与模型目录 API 的独立扩展，不是 DSH 官方插件或替代主题。现有 EAC 社区市场保持不变。[MIT 许可证](LICENSE)。
