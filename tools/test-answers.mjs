// 复用真实题库和排版逻辑。替代测试环境没有的 canvas，检查输出内容与页码顺序。
export default async function testAnswers(load, assert) {
  const { AnswerSheet, QuestionBank, App, StudyGuides, document } = await load('#mech-paper');
  const byId = QuestionBank.byId;
  const sample = byId.M001;
  const key = AnswerSheet.entry(sample, false);
  assert(key.rows.some((r) => r.text.includes(App.data.answers['mech-M001'].answer)));
  assert(key.rows.some((r) => r.text === App.data.answers['mech-M001'].explanation.why));
  assert(AnswerSheet.entry(byId.M416, false).rows.some((r) => r.text.includes('不计分')));
  assert(AnswerSheet.entry(byId.M416, true).rows.some((r) => r.text.includes('Not scored')));
  assert.deepEqual(
    [...AnswerSheet.entry(byId.F01).panels],
    [...StudyGuides.staticAssets['solution-mech-F01']],
  );
  assert(AnswerSheet.entry({ id: 'unknown' }).missing);
  assert.equal(AnswerSheet.guideLink('https://drive.google.com/file/example', 1), '');
  assert.equal(AnswerSheet.guideLink('https://apcentral.collegeboard.org/sg.pdf', 3),
    'https://apcentral.collegeboard.org/sg.pdf#page=3');
  assert.match(AnswerSheet.button(false, false), /disabled/);
  assert.doesNotMatch(AnswerSheet.button(false, true), /disabled/);

  const painted = [];
  const context = {
    measureText(text) { return { width: text.length * 26 }; },
    fillRect() {},
    fillText(text) { painted.push(text); },
    getImageData(x, y, w, h) { return { data: new Uint8Array(w * h * 4) }; },
  };
  const create = document.createElement;
  document.createElement = (tag) => tag === 'canvas' ? { getContext: () => context } : create(tag);
  const linked = QuestionBank.questions.find((q) => AnswerSheet.entry(q).missing && AnswerSheet.entry(q).guide);
  assert(linked);
  const selected = [byId.M416, sample, linked];
  const { blob, missing } = await AnswerSheet.generate(selected, () => {}, () => false);
  assert.equal(missing, 1);
  assert.equal(blob.type, 'application/pdf');
  const pdf = Buffer.from(await blob.arrayBuffer()).toString('latin1');
  assert.match(pdf, /^%PDF-/);
  assert.match(pdf, /ANSWER KEY/);
  assert.match(pdf, /\/Subtype \/Link/);
  assert(pdf.indexOf('(M416)') >= 0 && pdf.indexOf('(M416)') < pdf.indexOf('(M001)'));
  assert.match(pdf, /%%EOF/);
  assert(painted.join('').includes(App.data.answers['mech-M001'].explanation.why));
  await assert.rejects(AnswerSheet.generate(selected, () => {}, () => true), { name: 'AbortError' });
}
