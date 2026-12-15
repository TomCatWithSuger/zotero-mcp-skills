# zotero-mcp-skills

[English](README.md) · [Skill 入口](skills/zotero-library-manager/SKILL.md) · [示例](examples) · [MIT 许可证](LICENSE)

通过 [cookjohn/zotero-mcp](https://github.com/cookjohn/zotero-mcp) 管理 Zotero 文献库。这个独立项目提供一个文献管理技能 **zotero-library-manager**，以及可选的本地 MCP 客户端。

> 帮我核对这批 DOI，列出已有论文、缺失的 PDF 和建议归档路径。等我确认后再写入。

Skill 指导 AI 助手查重、核对预印本与正式版本、补全 PDF、整理收藏夹、比较论文和生成引用。助手负责安排步骤，客户端每次执行一个 MCP 操作。

## 快速开始

1. 在 Zotero 桌面端安装 [Zotero MCP Plugin](https://github.com/cookjohn/zotero-mcp/releases)，启用内置 MCP 服务并保持 Zotero 运行。首次使用建议先关闭写入权限。
2. 克隆仓库，让助手读取 [SKILL.md](skills/zotero-library-manager/SKILL.md)。也可以把完整的技能目录复制到下表中的位置。已有同名技能时请先保留个人版本。
3. 如果助手已接入插件的 MCP 工具，可以直接使用。否则请安装 Node.js 20+ 和 npm，再执行以下命令。若使用复制后的技能，请在副本目录执行依赖安装。

```sh
git clone https://github.com/TomCatWithSuger/zotero-mcp-skills.git
cd zotero-mcp-skills
cd skills/zotero-library-manager
npm ci --ignore-scripts
node scripts/mcp.cjs tools
node scripts/mcp.cjs search_library '{"title":"MeanVC","limit":5}'
```

示例使用 Bash 语法。其他终端请参考[客户端说明](skills/zotero-library-manager/references/client.md)。成功连接后会显示插件版本和可用工具。库中没有对应论文时，搜索结果可以为空。

| 客户端 | 完整技能目录的放置示例 |
| --- | --- |
| Codex | `~/.agents/skills/zotero-library-manager` |
| Claude Code | `~/.claude/skills/zotero-library-manager` |
| GitHub Copilot | `~/.copilot/skills/zotero-library-manager` |

## 使用示例

- [批量导入和补全 PDF](examples/paper-import.md)
- [按会议和年份归档](examples/classification.md)
- [对比论文并标注证据页码](examples/literature-review.md)

## 权限与限制

所有文献库操作只通过 MCP。内置客户端连接本机 `http://127.0.0.1:23120/mcp`。使用其他地址时请在助手中配置 MCP 连接。技能不会直接调用 Zotero Local API、Connector 或 Web API。

命令行默认拦截写入，执行写入需要 `--apply`。助手直接使用已注册的 MCP 工具时不经过此开关，请在插件中管理写入权限。批量修改前请备份文献库，并核对变更清单。助手可能把文献内容发送给模型服务商，解析标识符和下载 PDF 也可能访问外部网站。

已在 macOS 和插件 1.7.0 环境下做过只读验证。可用工具随插件版本和设置变化。导出 BibTeX 等格式可能需要 Better BibTeX。缺少功能时会报告受阻步骤，保留已完成的操作。

## 开发与致谢

安装依赖后，在仓库根目录运行 `node --test tests/client.test.cjs`。测试使用模拟客户端，无需访问真实文献库。反馈问题时请提供系统、插件版本和脱敏后的复现步骤。

导入流程参考了 [jasonzou 的 Skill](https://github.com/jasonzou/zotero-mcp-ext/blob/main/zotero-skill/SKILL.md)。客户端使用 [MCP 官方 SDK](https://github.com/modelcontextprotocol/typescript-sdk)。仓库不包含 Zotero 或插件本体。
