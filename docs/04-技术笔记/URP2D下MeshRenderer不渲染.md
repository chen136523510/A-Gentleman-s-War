# URP 2D Renderer 下 MeshRenderer 不渲染（L1 换底图踩坑）

> **AI 摘要**：L1 场景用 **URP 2D Renderer**；`MeshRenderer + URP Unlit 透明材质`在该相机下**完全不渲染**（出图空白无报错）。L1 辖区色块层因此弃 Mesh 方案，改 **SpriteRenderer + 每阵营白色遮罩 PNG + color tint**（2D Renderer 原生兼容）。另：URP 线性空间下 alpha 混合比 PIL/sRGB 直接混合偏亮——遮罩 tint α=0.5 视觉等效离线原型 0.6。
> 状态：📝 踩坑记录（2026-12-01）· 上游：[施工单-L1填色重构](施工单-L1填色重构-2026-11-30.md) §六 · 关联代码 `L1RegionLayer.cs`

## 现象

2026-11-30 换底图首版：`L1RegionLayer` 用 Mesh（凸多边形扇形三角化）+ `Universal Render Pipeline/Unlit` 透明材质（`_Surface=1/_SrcBlend=SrcAlpha/_ZWrite=0/_Cull=0`）。

- Editor 批处理出图（`cam.Render()` → RenderTexture）**地形底图正常、辖区色块空白**；
- 日志正常（"辖区层就绪：14 块"）、无 shader 报错、无材质缺失警告；
- 同场景 SpriteRenderer 层（底图/城盘）渲染正常。

## 根因

L1 场景相机走 **URP 2D Renderer**（`Renderer2D`），其渲染通道不处理普通 3D 不透明/透明材质队列的 MeshRenderer——只渲染 2D 相关（Sprite/2D 光照材质）。Mesh + URP Unlit 在该 Renderer 下被整体跳过（不报错、不出图）。

> 注：L2 场景用 3D Universal Renderer，Mesh/Quad + Unlit 正常——两场景 Renderer 配置不同，不可类比。

## 修复（现行方案）

`L1RegionLayer` 改 **Sprite 遮罩 tint**：

1. 离线生成器 `tools/l1regions/gen-regions.py --sprite-out` 输出
   - 每阵营一张白色遮罩 PNG `<mapId>-fac-<faction>.png`（alpha=辖区，2× 超采样抗锯齿）
   - 合并描边 PNG `<mapId>-outline.png`
2. 运行时 `SpriteRenderer × N`：`color` = 阵营色（tint 乘遮罩 alpha），占领变色 = 改 `color`（零重建）
3. 排序：底图 0 < 辖区 1 < 描边 2 = 航线 2 < 迷雾 3 < 城图标 4 < UI 100

## 附带发现：颜色空间混合差异

同一 α=0.6：离线 PIL（sRGB 直接混合）与 Unity URP（线性空间混合）结果不同——Unity 显著偏亮/偏实。修正：遮罩 tint α=**0.5** 视觉等效离线 0.6（`L1RegionLayer.FillAlpha`）。

## 教训

1. URP 下"渲染不出来但无报错"先查**场景 Renderer 类型**（2D vs 3D），不要先怀疑材质/shader 属性。
2. 2D 场景的批量色块优先 SpriteRenderer 方案（数据侧出遮罩 PNG），比 Mesh 更稳且可走 2D 光照。
3. 离线预览与 Unity 的**颜色空间差异**（sRGB vs Linear）是常态，α/颜色需按视觉等效微调，不能按参数直译。
