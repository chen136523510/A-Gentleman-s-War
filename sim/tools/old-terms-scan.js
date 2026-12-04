// sim/tools/old-terms-scan.js — 过时口径扫描（语义回写核对器）
// 用途：改动上游裁定后，快速找出哪些下游文档仍在使用旧口径词（抵抗/采配/删卡/旧计数…）
// 判定：clean（零命中）=无需改正文；hitA（确定过时）逐处改；hitB（需判断）多为历史注记，人工确认
// 史稿豁免（2026-12-04，历史注记判定保留=不回写）：changelog.md、全量模拟-v* 报告整篇跳过；
//   带日期的决策/变更记录表行（| 11-25 |、| 2026-11-05 |）逐行跳过——史稿行按构造成立，不作回写
// 注意：词表只能覆盖"已登记的变更点"——它是定位工具，不是正确性证明；新裁定须先加进 sim/data/outdated-terms.js
// 用法：
//   node sim/tools/old-terms-scan.js                   # 扫全部 docs/06-设计 + docs/08-百科
//   node sim/tools/old-terms-scan.js --file=<子串>     # 只扫路径含该子串的文档
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const TERMS = require('../data/outdated-terms.js');
const ONLY = (process.argv.find((a) => a.startsWith('--file=')) || '').slice(7);
// 已显式标注作废/已删/已砍/原口径的行 = 已处理（历史注记）
const HANDLED = /已砍|作废|❌|已删|删除|全删|已归|已改字|已清|无采配|不消耗|原采配|原 syncDate|已裁|砍采配|D1|D6|历史|旧口径/;
const MECH = /^## ⚠ 权威源指针（[^\n]*机械(?:生成|回写)/;
// 史稿小节豁免（12-04）：改动索引/变更记录/版本史/修订史/决策史/回改挂账 小节=历史记录，整节不回写
const HISTHEAD = /^#+[^\n]*(改动索引|变更记录|版本史|修订史|决策史|回改挂账)/;

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!['node_modules', '.git', 'meta'].includes(e.name)) walk(p, acc); }
    else if (e.name.endsWith('.md')) acc.push(p);
  }
  return acc;
}
// 史稿整篇豁免：变更日志 + 模拟盘运行报告（历史记录按构造成立，不回写）
const HISTORY_FILE = /(^|\/)changelog\.md$|\/全量模拟-v/i;
// 史稿表行/行首豁免：首格日期表行（| 2026-11-05 |）、行首/引文/列表日期行（2026-11-06 …、- **2026-11-06 …、> **2026-11-05 …）
const DATEROW = /^\|\s*(?:20\d{2}-)?(?:0?[1-9]|1[0-2])-(?:0?[1-9]|[12]\d|3[01])\s*\||^\s*(?:[-*]\s*)?(?:>\s*)?\*{0,2}(?:20\d{2}-)?(?:0?[1-9]|1[0-2])-(?:0?[1-9]|[12]\d|3[01])\s/;

const all = [...walk(path.join(ROOT, 'docs/06-设计')), ...walk(path.join(ROOT, 'docs/08-百科'))]
  .filter((abs) => !ONLY || abs.replace(/\\/g, '/').includes(ONLY));
const skippedHistory = all.filter((abs) => HISTORY_FILE.test(path.relative(ROOT, abs).replace(/\\/g, '/')));
const files = all.filter((abs) => !HISTORY_FILE.test(path.relative(ROOT, abs).replace(/\\/g, '/')));

const out = [];
for (const abs of files) {
  const rel = path.relative(ROOT, abs).replace(/\\/g, '/');
  const lines = fs.readFileSync(abs, 'utf8').split(/\r?\n/);
  let mech = false;
  let hist = false;
  const hits = [];
  for (let i = 0; i < lines.length; i++) {
    if (MECH.test(lines[i])) { mech = true; continue; }
    if (HISTHEAD.test(lines[i])) { hist = true; continue; }
    if (/^## /.test(lines[i])) { mech = false; hist = false; }
    const live = lines[i].replace(/~~[^~]*~~/g, ''); // 删除线=已作废原文，豁免不匹配
    if (mech || hist || HANDLED.test(lines[i]) || HANDLED.test(live) || DATEROW.test(lines[i])) continue;
    for (const [re, why, sev] of TERMS) if (re.test(live)) hits.push({ line: i + 1, sev, why, text: lines[i].trim().slice(0, 90) });
  }
  if (hits.length) out.push({ path: rel, hits });
}
const A = out.filter((o) => o.hits.some((h) => h.sev === 'A'));
const B = out.filter((o) => o.hits.length && !o.hits.some((h) => h.sev === 'A'));
console.log(`===== 过时口径扫描（${files.length} 篇，词表 ${TERMS.length} 条）=====`);
console.log(`[ASSERT] clean=${files.length - out.length}  hitA(确定过时)=${A.length}  hitB(需判断)=${B.length}  史稿豁免=${skippedHistory.length} 篇（changelog/全量模拟-v）`);
for (const [label, arr] of [['hitA', A], ['hitB', B]]) {
  if (!arr.length) continue;
  console.log(`\n--- ${label} ---`);
  for (const o of arr) {
    console.log(`## ${o.path}`);
    for (const h of o.hits) console.log(`  L${h.line} [${h.sev}] ${h.why}: ${h.text}`);
  }
}
