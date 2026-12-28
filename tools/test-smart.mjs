// 复用 smoke 的浏览器模拟环境。只改测试用的本机草稿，结束后恢复。
export default async function testSmart(load, assert) {
  const app = await load('#mech-paper');
  const { SmartPaper, PaperSelection, QuestionBank, ViewState, ProgressStore, ReviewLog } = app;
  const action = (act, id) => app.Actions.action(act, id);
  const draft = PaperSelection.current();
  const before = [...draft.ids];
  const input = (row, smart, value) =>
    app.dispatch('input', { dataset: { smart, row }, value: String(value), checked: value === true });
  const pool = (ids, count) => ({ pool: new Map([...ids].map((id) => [id, { id }])), count });

  // 两组均有 2 道候选，第一组须改选 b，第二组才能同时获得 a 和 c。
  const match = SmartPaper.allocate([pool('ab', 1), pool('ac', 2)]);
  assert.deepEqual(match.picked.map((q) => q.id).join(''), 'bca');
  assert.equal(SmartPaper.allocate([pool('ab', 1), pool('ab', 2)]).available, 1);

  const manual = QuestionBank.questions.find((q) => q.book === 'M' && q.topics.length);
  draft.ids = [manual.id];
  await action('pkSmart');
  assert.equal(ViewState.popup, 'pkSmart');
  const body = app.document.getElementById('smartRows');
  assert.match(body.innerHTML, /data-smart="level"/);
  await action('pkSmartAdd');
  assert.equal(draft.smart.rules.length, 2);
  await action('pkSmartAdd');
  await action('pkSmartRemove', '2');
  input(0, 'kind', 'M');
  input(0, 'unit', '1');
  input(0, 'level', '2');
  input(1, 'kind', 'F');
  input(1, 'count', '2');
  for (const n of ['-1', '', '0', '1.5', '99999']) {
    input(0, 'count', n);
    await action('pkSmartApply');
    assert.deepEqual([...draft.ids], [manual.id]);
    assert.equal(ViewState.popup, 'pkSmart');
  }
  input(0, 'count', 4);
  input(0, 'weak', true);
  input(0, 'recent', true);
  const all = QuestionBank.questions;
  const log = ProgressStore.data[ReviewLog.logField()];
  const skipped = all.find((q) => q.id !== manual.id && q.book === 'F');
  log.push({ ref: skipped.id, time: Date.now() });
  assert(!SmartPaper.pool(all, draft, draft.smart).includes(skipped));
  await action('pkSmartApply');
  log.pop();
  assert.equal(draft.chosen, true);
  assert.equal(draft.ids.length, 7);
  assert.equal(new Set(draft.ids).size, 7);
  assert.equal(draft.ids[0], manual.id);
  assert(!draft.ids.includes(skipped.id));
  for (const id of draft.ids.slice(1, 5)) {
    const q = QuestionBank.byId[id];
    assert.equal(q.book, 'M');
    assert(QuestionBank.inPracticeUnit(q, 1));
    assert.equal(q.difficulty, 2);
  }
  assert(draft.ids.slice(5).every((id) => QuestionBank.byId[id].book === 'F'));
  assert.match(app.page.innerHTML, /data-act="pkSwap"/);
  const order = [...draft.ids];
  PaperSelection.paperRun = { key: 'mech' };
  await action('pkSwap', manual.id);
  assert.deepEqual([...draft.ids], order);
  PaperSelection.paperRun = null;
  await action('pkSwap', manual.id);
  assert.deepEqual([...draft.ids.slice(1)], order.slice(1));
  const swap = QuestionBank.byId[draft.ids[0]];
  assert(!order.includes(swap.id));
  assert.equal(swap.book, manual.book);
  assert(Math.abs(swap.difficulty - manual.difficulty) <= 1);
  assert(swap.topics.some((id) => manual.topics.includes(id)));
  const restored = await load('#mech-paper');
  assert.deepEqual([...restored.PaperSelection.current().ids], [...draft.ids]);
  draft.ids = all.map((q) => q.id);
  await action('pkSwap', manual.id);
  assert(draft.ids.includes(manual.id));
  draft.ids = before;
  PaperSelection.paperStore();

  const calc = await load('#bc-paper');
  const filtered = calc.SmartPaper.pool(
    [{ id: 'F152' }, { id: 'F151' }, { id: 'F156' }, { id: 'F007' }],
    { ids: ['F161'] },
    {},
  );
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 'F007');
}
