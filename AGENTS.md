# AGENTS.md — A Gentleman's War（国男志）行为指令

> 本文件是 ZCode 在本仓库的统一行为指令。**必须精简（≤120 行）**——上下文成本纪律。

## 一、项目定位

**A Gentleman's War（《国男志》）**：仿三国志 12 的现代架空策略经营游戏（东亚微缩地图 14 城：东亚 11+澳洲 3 含达尔文无主村落 / CN·JP·KR·AU 四阵营+NONE / 学院 21 群友为武将）。独立项目、独立仓（对齐 nono 先例），从主仓 nandexueyuan 迁移而来（迁移清单见 `docs/04-技术笔记/设计文档与工程经验迁移清单.md`）。

**一期/二期（2026-11-16 院长令）**：一期 = 一套成熟系统 + 14 城/4 阵营**教学关卡** + 全部核心内容 + 教学指引 + **默认 CN 开局** + 固定工作流；**无选阵营环节**。二期 = 新地图/新阵营/选阵营/副本/平衡。**所有一期设定按二期最终版设计**：14/4/21/21 上限都是一期剧本数据，规则不得写死；剧本演绎走 ScenarioDefinition/EventScript/TutorialDefinition（参考三国志剧本/历史事件）。**游戏形态=L0 主界面+教程+自由沙盒+五副本；复苏=主副本/通用规则基准；基础数值定版后冻结（当前可调）；武将池=21 群友+NPC（NPC 不遵 400 点）；文化胜利=存活阵营全入侵（认同≥60% 维持 10 回；UN/常任理事国已全删 2026-11-27）。**

- 引擎：**Unity 2022.3.62f3c1 LTS（中国版）+ URP**（L1 保 2D Renderer；**L2 走 3D Universal Renderer**，2026-11-12 院长定）；编辑器 `F:\Unity\unityEditor1.0\2022.3.62f3c1`；构建链 VS2022
- 使命：**打包单机可执行文件发给朋友直接玩**——一切技术选型为此服务
- 设计权威：`docs/06-设计/`（00-总纲 ~ 07-技术架构 八模块，自主仓整树迁入）；L1 大地图 Web 验证版已在主仓归档（画风定调=三国群英传7 参考写实）
- 铁律（原 R1 设计约束，继续有效）：L1/L2/L3 三层同一份数据；**每城地形/底图独一无二，建筑走通用套件**（2026-11-12 院长定，特色建筑后续点单）；数值一期成型后统一微调；负反馈纪律（不教玩家/前期少战事）；单局时长不设上限
- **一期验收（2026-11-16）**：完整内容 + 教学指引 + 默认 CN + 固定工作流 + **L3 可玩**；一期不做平衡目标（教学剧本的确定性结果可接受），二期再做平衡

## 二、技术栈

| 层 | 技术 | 备注 |
|---|---|---|
| 引擎 | Unity 2022.3.62f3c1（中国版） | URP：L1 2D Renderer / L2 3D Universal Renderer（2026-11-12 定）；官方 MCP 不可用（<Unity 6），社区 unity-mcp 替代 ⛏待接线 |
| L1 底图 | 离线烘焙大纹理（2560×1440 Seedream 写实卫星底图，`Assets/_Project/Art/Map/`） | 烘焙器=`tools/bakery/`（cities 模式）；运行时只做相机/交互 |
| 数据 | `Assets/_Project/Data/*.json`（cities/geo-coastlines/links/scenario/events/tutorial） | 运行时 JsonUtility/Newtonsoft 读取；一份服三层数据；规则/剧本分层 |
| 城市贴图 | `Assets/_Project/Art/Cities/` 14 张（Seedream 写实城图；13 城+达尔文村落） | 管线与登记见 `docs/07-美术/` |
| AI 直驱 | unity-mcp（社区版）⛏ 待接线 | 接线后补环境笔记 |

## 三、设备身份与协作模式

- **双机分工（R24i 院长定）**：**黑机=全部内容**（工程/美术/出图/构建/场景，RTX 4070 + Unity 所在机）；**白机=仅文档**（`docs/`、`.ai/handoff.md`、CHANGELOG/AGENTS 等文档），**完全不接触代码**——`Assets/`、`Packages/`、`ProjectSettings/`、`Builds/`、`tools/` 一律不动，不装 Unity、不跑 LFS 大件。白机 clone 用 sparse-checkout 只拉 docs（见 `docs/04-技术笔记/GitHub建仓与双机协作.md`）。每次会话起手读 `.ai/handoff.md` 恢复状态
- **三段式协作（长期有效）**：主会话（满血）出规划/施工单 → 院长切 flash 窗口执行 → 回主会话验收。flash 工兵定义在 `.zcode/agents/flash-executor.md`；**代码/美术/构建只允许黑机执行，白机只接文档任务**
- **GitHub 纯文档仓（R24j/k 院长定）**：<https://github.com/chen136523510/A-Gentleman-s-War> **只放文档**（`docs/`、`.ai/`、`AGENTS.md`、`CHANGELOG.md`、`README.md`、**`sim/`**）；`Assets/`/`Packages/`/`ProjectSettings/`/`Builds/`/`tools/`/`local/`/`tmp/`/`.zcode/` 等代码/工程/美术/构建**一律不入库**。**`sim/` 例外（院长 2026-11-12 令）**：纯 JS、node 可跑、无第三方依赖的**成品模拟盘脚本**入库共享，**黑白机都要能跑模拟**——每次全量盘跑完把成品脚本提交到 `sim/v<n>/`，规范见 `sim/README.md`。本地 `G:\A Gentleman's War` = 黑机全量工作仓 `master`（**不配 remote**）；`G:\A Gentleman's War-docs` = 纯文档仓 `main`（origin=GitHub，白机工作区/发布副本）
- **双仓节奏**：黑机开工先 `sync-docs-repo.ps1 pull`（文本仓→本仓，拿白机改动）；收尾先 commit 本仓，再 `sync-docs-repo.ps1 push`（本仓→文本仓→GitHub）。白机只在文本仓改文档、push。禁止给全量仓加这个 remote
- 每次会话结束：代码提交到本地 `master`（**不 push**）；文档 commit 后同步推文本仓；更新 handoff/changelog。白机提交前缀 `[docs]`

## 四、目录纪律

- **Assets/_Project/** = 自有资产唯一根（Art/Scripts/Scenes/Prefabs/Data/Audio）；第三方走 UPM/Packages，不散落 Assets
- **meta 文件必须随资产一起提交**；Assets 内英文命名，docs/ 用中文
- 新建文件先查后建；**过程/调试产物一律进根 `tmp/`**（git 忽略；勿用 temp——Windows 不分大小写撞 Unity 的 Temp/）
- **`sim/` = 成品模拟盘脚本共享区**（入库，唯一代码例外）：纯 JS/node、无依赖、参数集中；黑白机跑完都提交成品脚本，交接规范见 `sim/README.md`
- **`local/` = 美术源文件本地专区**（git 忽略）；定版资产才进 `Assets/_Project/` 走 LFS
- **3D 资产三阶段（院长 2026-11-12 定）**：**基础版**（网页查看器，可旋转拖动，查造型/画风）→ **进阶版**（网页地图，查尺度/遮挡/风格）→ **归档版**（Unity exe，查交互/点击/性能）；**先批量过基础版，再一起进地图，最后一起构建 exe**；未过基础版不得进地图/exe。规范见 `docs/07-美术/3D资产工作流.md`，查看器 `tools/3d-viewer/`
- 场景 .unity 归黑机单人管

## 五、文档与 Git 纪律

- **需求**：`docs/01-需求/需求池.md`（一需求一条目，R 编号延续主仓 R-059 起步）；决策落 `docs/02-决策/`（adr-generator）；踩坑/环境落 `docs/04-技术笔记/`（一主题一文件）；bug 登记 `docs/03-bug/bug-log.md`（BUG-Gxxx 编号，只读顶部索引）
- **美术**：`docs/07-美术/`（美术纪律 + 3D 三阶段工作流 + 资产登记表——凡入 Assets 的资产必须登记实际内容）；ComfyUI 出图管线见登记文档 §二
- **CHANGELOG** 根目录倒序（接口/架构变更必落档）；commit 格式 `[feat|fix|refactor|chore|docs](模块): 动作及意图`，禁模糊词
- **LFS 大件**：GitHub **纯文档仓不走 LFS**；全量代码仓若日后配私有远程，贴图/音视频/模型仍走 LFS（免费 1GB+1GB/月，超限请示院长）；push 前 fetch 防覆盖
- **百科纪律（2026-11-22 院长令修订；原 11-19 检索层定位作废）**：`docs/08-百科/` = **游戏概念介绍层 + 未来游戏内嵌数据源**——只写玩家视角的游戏概念，**开发相关内容不入百科**；开发检索（[索引-公式](docs/06-设计/00-总纲/索引-公式.md)/[索引-参数](docs/06-设计/00-总纲/索引-参数.md)/[索引-决策](docs/06-设计/00-总纲/索引-决策.md)）在 `docs/06-设计/00-总纲/`。同步纪律：①新/改**游戏概念**→对应[百科词条](docs/08-百科/词条/)（**顶部 syncDate 必更新**）②新增/改**常数**→索引-参数③**设计变更**→索引-决策④新**术语**→[术语表](docs/06-设计/00-总纲/术语表.md)；权威源在 `docs/06-设计/`，不一致时以设计文档为准并立即回写；词条逐步游戏概念化改造（模板见百科 README §二）
- **百科同步=机器强制（2026-11-24 院长第 2 条：光有纪律必漂移）**：收尾**必跑** `node sim/tools/doc-sync.js stale`——输出非空即"有词条的 syncDate 落后于其上游最后修改"，**必须回写词条并刷新 syncDate 到 0 条**；`gen` 更新 [docs/meta/docs-index.json](docs/meta/docs-index.json)（245 文档结构化台账，AI 批量阅读入口，勿手改）；`who <文件>` 反查影响面（改前必查）。**判定模型=词条自称 syncDate vs 其头部引用上游的 git 最后提交日**——不靠人工判断
- **文档结构=数据非文本（2026-11-24 院长第 1 条）**：**禁止用自然语言"摘要块"充当状态源**（会漂移）；状态/版本/数值/依赖一律**结构化**——文档台账=`docs/meta/docs-index.json`、政策卡数值=`sim/data/cards.js`、参数=`索引-参数`表。批量阅读/批量操作走结构化文件，文本只为人类阅读
- 主仓（nandexueyuan）关系：设计文档历史版本+Web 验证资产仍在主仓归档（只读）；**设计文档以黑机全量仓与纯文档仓同步后的内容为准**——黑机在全量仓编辑、收尾 `push` 到文本仓；白机只在文本仓编辑；开工先 `pull`

## 六、红线

1. **禁止未经确认调用 AI 生成 API**（Seedream/Seedance 等付费 API）——提示词须经院长确认；ComfyUI 本地出图免费可用（提示词仍建议展示）
2. **美术过程件不入库**（源文件留 `local/`，定版才进 `Art/`）；禁止提交敏感文件
3. 单机项目无部署线——打包 exe 属黑机本地产物，分发由所有者执行；发布节奏定版化（build 存 `Builds/`，git 忽略）
4. 成本纪律：全免费/开源路线（引擎个人版/ComfyUI/自研），商用订阅一律先请示

## 七、开发规范（R49 院长令，黑机必须遵守）

1. **所有内容数据驱动**：城市/阵营/地图/事件/剧本/教学进 JSON/ScriptableObject；**禁止写死 14 城/4 阵营/21 将/地图尺寸/数量/开局形态/胜利判定参数**。
2. **新地图/新阵营/新事件 = 加数据，不改规则代码**；扩展点（MapDefinition/FactionDefinition/EventDefinition/ScenarioDefinition/TutorialDefinition）见 `docs/04-技术笔记/代码规范.md`。
3. 存档字段可缺省、未知字段保留；城市/阵营用稳定字符串 ID，不用数组下标；新图/新阵营烟雾测试必须过。
4. **规则/剧本分层（2026-11-16 院长令）**：阵营数/城市数/武将数/开局形态/三胜利参数（军事全灭/文化全入侵+维持 10 回/科技入场券+终极工程）全部读 ScenarioDefinition/TechTree；**复苏=主副本/通用规则基准**；一期教学剧本（14 城/4 阵营/默认 CN/科技工程 1 回合特批）只是特殊数据；**UN/常任理事国已全删（2026-11-27 方案 A，无经济外交胜利）**；**基础数值定版后冻结（当前可调）**（新增内容另加值）；武将池=21 群友+NPC（NPC 不遵 400 点）；新剧本只加 Scenario/EventScript/Tutorial，不改规则层；**N 阵营 smoke test 必过**。

## 八、上下文成本纪律

1. 会话起手只读本文件 + `.ai/handoff.md`，设计细节按需下钻 `docs/06-设计/` 对应模块
2. 禁止全量加载所有设计文档；changelog/bug-log 只读顶部索引
3. AI 会话产出：代码进 Assets/_Project，文档进 docs/，过程件进 tmp/，别处不放
4. **AI 友好开发规范**（[docs/04-技术笔记/AI友好开发规范.md](docs/04-技术笔记/AI友好开发规范.md)）：**数值外置数据文件一条一行**（改值只改 1 行，禁整块替换）；**落点加 `@hook:<key>` 标记**（grep 定位，禁通读大文件）；**文档顶部 ≤12 行 AI 摘要块**；**模拟盘输出 `[ASSERT] PASS/FAIL`**（只看结论行）；阈值=数据 400/代码 600/文档 600 行、单次读 150 行、单次任务 3 文件；**验证类任务首盘只出数据+待裁清单，不预写方案**

## 多 agent 与算力纪律（2026-12-11 同步自 person 仓）

> 跨仓统一规则；完整角色矩阵与事故依据见 person 仓 `personal/misc/compute/ai-compute.md` 第四节与 `AGENTS.md` 第 10 节第 13 条。修订登记见本仓 `.ai/agents-changelog.md`。

1. **Kimi 铁律**：Kimi（k3.1-pro / kimi-code 任意通道）永远不得作为调研、编码施工、文档执行等任务的子 agent，只允许作为验收子 agent（`reviewer-kimi`）；主 agent 自身为 Kimi 时连 `reviewer-kimi` 也不得派，改用 `reviewer-minimax`。
2. **同模型回避铁律**：永远不要派出与自身（主 agent）相等模型的 agent，无例外。派发前先确认自身模型标识，再核对目标定义的 `model`；相同则改派。
3. **角色位**：调研走 `researcher-xing`（Xing4.1-Preview），失败/限速改 `researcher-longcat`（LongCat-2.5）；编码走 `coder-xing` → `coder-longcat` → `coder-mimo` → `coder-deepseek`（主 agent 与链上某位同模型时跳过该位）；验收走 `reviewer-kimi` / `reviewer-minimax`，主 agent 与验收位必须异构。
4. **内置类型禁令**：`general-purpose` / `Explore` 无自定义 frontmatter，继承"派发时"的主 agent 模型，天然违反第 2 条铁律——禁止用于调研、编码、长文档执行等多轮任务，只允许 ≤2 轮的极短问答。
5. **派发前三问**：① 目标类型是否绑定了与主 agent 不同的模型？② 任务预计是否 >5 轮？③ 并发数 × 预估 token 是否超出该 provider 余额/窗口？任一不满足则拒派或改派。
6. **量化红线**：Kimi 5h 窗口 ≈1M tokens、月池 ≈12.5M（含缓存读）；三路并行调研 10 分钟即可消耗 ≈1.6M，足以在一小时内见底。
7. **跨机注意**：子 agent 定义中的 provider id 是机器本地标识（如 `new-provider`/`6f23a775-…`）；另一台机器拉取后若启动报 `provider-not-found`，须按本机 ListModels 核对并改 id。
8. **千问4 铁律（2026-12-11 用户明示）**：Qwen4（`qwen4-max` / `qwen-coding-plan-cn`）**只作主 agent 试水位**，不得作为调研、编码施工、文档执行等任何子 agent，**也不作验收位**；其 45,000 Credits/月 套餐额度只服务主会话。
