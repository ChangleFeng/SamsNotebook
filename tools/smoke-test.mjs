// 在 website 目录运行 node tools/smoke-test.mjs。只读项目文件，进度保存在本次测试的内存里。
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const dist = new URL('../dist/', import.meta.url);
const html = readFileSync(new URL('index.html', dist), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
const styles = [];
const scripts = [];
const seen = new Set();

// 按网页实际引用的先后顺序读取文件，无需在测试中复制文件列表。
for (const [tag, kind] of html.matchAll(/<(script|link)\b[^>]*>/gi)) {
  const attributes = Object.fromEntries(
    Array.from(tag.matchAll(/([\w-]+)\s*=\s*(['"])(.*?)\2/g), ([, key, , value]) => [key, value]),
  );
  const script = kind.toLowerCase() === 'script';
  if (!script && attributes.rel !== 'stylesheet') continue;
  const src = script ? attributes.src : attributes.href;
  assert(src, '未指定资源路径 ' + tag);
  const url = new URL(src, dist);
  assert(url.href.startsWith(dist.href), '资源需要在 dist 内 ' + src);
  assert(!seen.has(url.href), '重复加载 ' + src);
  seen.add(url.href);
  const content = readFileSync(url, 'utf8');
  assert(content.trim(), '空文件 ' + src);
  if (script) {
    assert(/\sdefer\b/.test(tag) && !/\sasync\b/.test(tag), '请按顺序加载 ' + src);
    scripts.push(new vm.Script(content, { filename: fileURLToPath(url) }));
  } else {
    assert(content.includes('{'), '样式表没有规则 ' + src);
    styles.push(src);
  }
}
assert(styles.length && scripts.length, '缺少样式或脚本');
assert([...seen].at(-1).endsWith('/js/core/App.js'), '主入口 App.js 应放在最后');

const storage = new Map();
function element() {
  return {
    dataset: {},
    value: '',
    innerHTML: '',
    style: { setProperty() {}, removeProperty() {} },
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    addEventListener() {},
    setAttribute() {},
    removeAttribute() {},
    appendChild() {},
    focus() {},
    scrollIntoView() {},
    querySelector: () => null,
    querySelectorAll: () => [],
  };
}

// 每次创建新的页面和 JS 上下文，共用一份模拟的 localStorage，验证刷新后能否恢复。
async function load(hash = '') {
  const nodes = new Map();
  const listeners = new Map();
  const document = {
    body: element(),
    head: element(),
    documentElement: element(),
    createElement: element,
    querySelector: () => null,
    querySelectorAll: () => [],
    getElementById(id) {
      if (!nodes.has(id)) nodes.set(id, { id, ...element() });
      return nodes.get(id);
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
  };
  const ctx = vm.createContext({
    document,
    console,
    atob,
    Blob,
    DecompressionStream,
    CompressionStream,
    AbortController,
    Response,
    URL,
    TextEncoder,
    location: { hash },
    window: element(),
    CSS: { escape: String },
    getComputedStyle: () => ({ getPropertyValue: () => '#004488' }),
    requestAnimationFrame() {},
    setTimeout() {},
    clearTimeout() {},
    localStorage: {
      getItem: (k) => storage.get(k) ?? null,
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k),
    },
  });
  const loadedBanks = [];
  document.head.appendChild = tag => {
    if (!tag.src) return;
    const src = new URL(tag.src, dist);
    assert(src.href.startsWith(new URL('data/banks/', dist).href));
    loadedBanks.push(src.pathname.split('/').pop());
    new vm.Script(readFileSync(src, 'utf8'), { filename: fileURLToPath(src) }).runInContext(ctx);
    tag.onload();
  };
  // 执行 App.start()，连同解压、建索引、恢复进度和首次渲染都走网站本身的代码。
  for (const script of scripts) await script.runInContext(ctx, { displayErrors: false });
  const page = document.getElementById('page');
  assert.match(page.innerHTML, /id="studio"/, '网站启动失败');
  assert(listeners.has('click'), '没有注册点击事件');
  const app = vm.runInContext(
    '({ Actions, Courses, ViewState, Levels, PracticeView, QuestionBank, PaperSelection, App, CoursePacks, StudyGuides, ReviewLog, PaperFilters, Overview, ReviewPlan, Statistics, HistoryView, CatalogFilters, ProgressStore, PdfExport, PdfLayout, PaperView, SmartPaper, AnswerSheet, Insights, RandomDraw, PaperActions, DrawPicker, PracticeActions, Language, PracticeGroups, Appearance, Offline, Routes, Answers })',
    ctx,
  );
  return {
    ...app, loadedBanks,
    page,
    document,
    dispatch(type, target) {
      for (const listener of listeners.get(type) || []) listener({ target });
    },
  };
}

const site = await load('#stats-bank');
const {
  page,
  document,
  Actions,
  Courses,
  ViewState,
  Levels,
  QuestionBank,
  PracticeView,
  PaperSelection,
} = site;
assert.equal(ViewState.course, 'stats');
assert.deepEqual(site.loadedBanks, ['stats.js']);
assert.equal(document.documentElement.lang, 'zh-CN');
assert.match(document.title, /^Sam’s Notebook · /);
assert.match(page.innerHTML, /<span>Sam’s Notebook<\/span>/);
assert.match(page.innerHTML, /知识地图/);
await Actions.action('language');
assert.equal(document.documentElement.lang, 'en');
assert.match(document.title, /^Sam’s Notebook · /);
assert.match(page.innerHTML, /Make a test/);
await Actions.action('language');
assert.match(page.innerHTML, /组卷/);

await Actions.action('tab', 'map');
const topic = Courses.catalog.stats.ts[0];
await Actions.action('open', topic.key);
assert.match(document.getElementById('over').innerHTML, /data-act="rate"/);
await Actions.action('rate', '3');
assert.equal(Levels.grade(topic).level, 3);
await Actions.action('close');

await Actions.action('tab', 'catalog');
assert.match(page.innerHTML, /data-act="quickDraw"/);
document.getElementById('sSize').value = '2';
await Actions.action('quickDraw');
const drawn = PracticeView.session.items;
assert.equal(drawn.length, 2);
assert.equal(new Set(drawn.map((q) => q.id)).size, drawn.length, '抽到了重复题目');
for (const q of drawn) {
  assert.equal(QuestionBank.byId[q.id], q);
  const images = PracticeView.imageUrls(q);
  assert(images.length || q.reference, '缺少题图 ' + q.id);
  for (const image of images) assert(statSync(new URL(image, dist)).size > 0, '空题图 ' + image);
}
assert(document.getElementById('dialog').innerHTML.includes(drawn[0].id));
await Actions.action('dismiss');

await Actions.action('tab', 'compose');
const picks = [...page.innerHTML.matchAll(/data-pick-id="([^"]+)"/g)].slice(0, 2).map((m) => m[1]);
assert.equal(picks.length, 2, '组卷页缺少足够的可选题目');
for (const pickId of picks) site.dispatch('change', { dataset: { pickId }, checked: true });
site.dispatch('input', { id: 'pkName', value: '复习 Test' });
assert.deepEqual([...PaperSelection.current().ids], picks);

for (const id of Courses.courseIds) {
  await Actions.action('course', id);
  assert.equal(ViewState.course, id);
  assert.equal(document.documentElement.dataset.course, id);
  assert(document.title.includes(Courses.catalog[id].name));
  if (id !== 'stats' && QuestionBank.hasBank())
    assert.equal(PaperSelection.current().ids.length, 0);
  await Actions.action('tab', 'map');
  assert.match(page.innerHTML, /data-act="open"/);
}

assert.equal(site.loadedBanks.length, 9);
assert.equal(new Set(site.loadedBanks).size, 9);
const restored = await load('#stats-paper');
assert.equal(restored.ViewState.page, 'compose');
assert.deepEqual([...restored.PaperSelection.current().ids], picks);
assert.equal(restored.PaperSelection.current().name, '复习 Test');
assert.equal(restored.Levels.grade(restored.Courses.byKey[topic.key]).level, 3);

// 用力学草稿测试跨页选题，统计组卷的已选题目和顺序应保持不变。
const paper = await load('#mech-paper');
const draft = paper.PaperSelection.current();
const act = (name) => paper.Actions.action(name);
const draw = (count) => {
  paper.document.getElementById('pkRandomCount').value = String(count);
  return act('pkRandom');
};
const ids = () => [...draft.ids];
const bank = [...paper.QuestionBank.questions];
const outside = bank.filter((q) => q.book === 'M').slice(0, 2).map((q) => q.id);
assert.equal(outside.length, 2);
const matches = new Set(bank.filter((q) => q.book === 'F').map((q) => q.id));
const acrossPages = paper.PaperSelection.paperPageSize + 1;
assert(matches.size > acrossPages + 3);
for (const pickId of outside) paper.dispatch('change', { dataset: { pickId }, checked: true });
paper.dispatch('change', { dataset: { pickFilter: 'kind' }, value: 'F' });
assert.match(paper.page.innerHTML, /data-act="pkPickAll"/);
assert.match(paper.page.innerHTML, /id="pkRandomCount"/);
assert.match(paper.page.innerHTML, /data-act="pkRandom"/);

await draw(acrossPages);
const firstDraw = ids();
assert.equal(firstDraw.length, outside.length + acrossPages);
assert.deepEqual(firstDraw.slice(0, outside.length), outside);
await draw(3);
const selected = ids();
assert.deepEqual(selected.slice(0, firstDraw.length), firstDraw);
assert.equal(selected.length, firstDraw.length + 3);
assert.equal(new Set(selected).size, selected.length);
assert(selected.slice(outside.length).every((id) => matches.has(id)));
assert.deepEqual(JSON.parse(storage.get(paper.PaperSelection.paperKey())).ids, selected);

const remaining = matches.size - (selected.length - outside.length);
for (const invalid of ['', 0, -1, 1.5, 'abc', remaining + 1]) {
  await draw(invalid);
  assert.deepEqual(ids(), selected, '无效抽题数量改变了草稿 ' + invalid);
}
await act('pkPickAll');
assert.deepEqual(ids().slice(0, selected.length), selected);
assert.equal(ids().length, outside.length + matches.size);
assert.deepEqual(new Set(ids().slice(outside.length)), matches);
await act('pkPickAll');
assert.deepEqual(ids(), outside, '取消全选不应移除范围外的题目');

async function assertBulkBlocked() {
  await act('pkPickAll');
  assert.deepEqual(ids(), outside);
  await draw(1);
  assert.deepEqual(ids(), outside);
}
paper.PaperSelection.paperRun = { key: 'mech' };
await assertBulkBlocked();
paper.PaperSelection.paperRun = null;
await act('pkChosen');
await assertBulkBlocked();
await act('pkList');
paper.dispatch('input', { id: 'pkSearch', value: 'no-matching-question-123456789' });
await assertBulkBlocked();
assert.deepEqual(JSON.parse(storage.get(paper.PaperSelection.paperKey())).ids, outside);
assert.deepEqual(JSON.parse(storage.get(restored.PaperSelection.paperKey())).ids, picks);

await (await import('./test-smart.mjs')).default(load, assert);
await (await import('./test-answers.mjs')).default(load, assert);
await (await import('./test-insights.mjs')).default(load, assert);
await (await import('./test-packs.mjs')).default(load, assert);

console.log(
  '通过：%d 个脚本，%d 个样式表，%d 门课。语言、自评、抽题、组卷、跨页全选、随机选题和恢复正常。',
  scripts.length,
  styles.length,
  Courses.courseIds.length,
);
