/** Verify that filters, learning insights and the review queue use the same attempts. */
export default async function testInsights(load, assert) {
  const app = await load('#mech-bank');
  const { Actions, ReviewLog, Statistics, Insights, PracticeView, QuestionBank,
    PaperFilters, PaperSelection, CatalogFilters, Levels, ProgressStore, Courses } = app;
  const act = (name, id) => Actions.action(name, id);
  const q = QuestionBank.questions.find(x =>
    x.book === 'M' && x.topics.length && QuestionBank.isEligible(x));
  const topic = Statistics.statLesson(q.topics[0]);
  const grade = Levels.grade(topic).level;
  const pending = () => ReviewLog.latestReview().wrong.get(q.id);
  const inFilters = (status, want) => {
    PaperSelection.current().filter.status = CatalogFilters.catalogState().status = status;
    assert.equal(PaperFilters.filteredQuestions().some(x => x.id === q.id), want);
    assert.equal(CatalogFilters.catalogScope().qs.some(x => x.id === q.id), want);
  };
  const retry = async value => {
    await act('learnRetry', q.id);
    assert.equal(PracticeView.session.items[0].id, q.id);
    await act('learnQuestion', q.id + '|' + value);
  };
  await act('tab', 'overview');
  assert.match(app.page.innerHTML, /insights/);
  const empty = Insights.summarize([]);
  assert.equal(empty.total, 0);
  assert.match(Insights.chart(empty), /insEmpty/);
  assert.equal(Insights.percent(empty), null);

  ReviewLog.saveCheck(topic, q.id, 0);
  assert.equal(pending().streak, 0);
  assert.match(Statistics.statTrack(q), /learnSimilar/);
  await act('learnMiss');
  assert.match(app.document.getElementById('dialog').innerHTML, /learnSimilar/);
  await act('learnSimilar', q.id);
  const other = PracticeView.session.items[0];
  assert.notEqual(other.id, q.id);
  assert(other.topics.includes(topic.id));
  await act('learnQuestion', other.id + '|2');
  assert.equal(pending().streak, 0, '同考点其他题不能消除原错题');
  assert(ReviewLog.reviewLog().some(e => e.ref === other.id && e.topic === topic.id));
  await retry(2);
  await act('learnQuestion', q.id + '|2');
  assert.equal(pending().streak, 1, '重复点击不能累加连续次数');
  await retry(2);
  assert.equal(pending().streak, 2);
  inFilters('wrong', true);
  inFilters('done', false);
  await retry(1);
  assert.equal(pending().streak, 0, '猜对需要重新计数');
  for (let i = 0; i < 3; i++) await retry(2);
  assert.equal(pending(), undefined);
  assert.equal(ReviewLog.questionStates().get(q.id).streak, 3);
  inFilters('wrong', false);
  inFilters('done', true);
  assert.equal(Levels.grade(topic).level, grade);
  assert(ProgressStore.persistent);
  const restored = await load('#mech-bank');
  assert.equal(restored.ReviewLog.questionStates().get(q.id).streak, 3);
  assert.equal(restored.ReviewLog.latestReview().wrong.has(q.id), false);

  const today = ReviewLog.statDay();
  const event = (days, ref, value) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return { ref, value, time: d.getTime(), topic: topic.id };
  };
  const rows = [event(6, 'X1', 2), event(2, 'X2', 2), event(0, 'X3', 2),
    event(7, 'X1', 0), event(8, 'X2', 1), event(13, 'X3', 2),
    event(0, 'a', 0), event(0, 'b', 2), event(30, 'X4', 1)];
  const week = Insights.summarize(rows, 7, today);
  const month = Insights.summarize(rows, 30, today);
  assert.equal(week.total, 3);
  assert.equal(week.solo, 3);
  assert.equal(week.gains[0].gain, 67);
  assert.equal(month.daily.length, 30);
  assert.equal(month.total, 6);
  assert.equal(month.daily[22].missed, 1);
  assert.equal(Insights.percent(month), 67);
  assert.match(Insights.chart(month), /insMiss/);
  assert.match(Insights.render(Courses.catalog.mech), /insTopics/);
  await act('dismiss');
  await act('close');
  await act('tab', 'overview');
  await act('learnPeriod', '30');
  assert.equal(Insights.days, 30);
  await act('language');
  assert.match(app.page.innerHTML, /Mistake trends|错题趋势/);
  await act('language');
  const { Answers, App } = app;
  const testKey = 'mech-' + q.id;
  const original = App.data.answers[testKey];
  const mock = (...choices) => ({
    s: { scope: { k: 'mech', topic: topic.id } }, picks: { [q.id]: choices },
  });
  const record = (...choices) => Answers.recordChoice(q, mock(...choices));
  const before = ProgressStore.data.scores.length;
  try {
    App.data.answers[testKey] = { answer: 'A' };
    const skipped = mock();
    Answers.recordChoice(q, skipped);
    skipped.picks[q.id] = ['A'];
    Answers.recordChoice(q, skipped);
    for (const skip of [{ noGrade: true }, { inferred: true }, { handwritten: true },
      { explanation: { caution: true } }, { answer: '' }]) {
      App.data.answers[testKey] = { answer: 'A', ...skip };
      record('A');
    }
    assert.equal(ProgressStore.data.scores.length, before);
    App.data.answers[testKey] = { answer: 'A' };
    const answered = mock('C');
    Answers.recordChoice(q, answered);
    answered.picks[q.id] = ['A'];
    Answers.recordChoice(q, answered);
    App.data.answers[testKey] = { answer: 'AB' };
    Answers.recordChoice({ ...q, multiple: true }, mock('A'));
    Answers.recordChoice({ ...q, multiple: true }, mock('B', 'A'));
    const attempts = ProgressStore.data.scores.slice(before);
    assert.equal(attempts.length, 2);
    assert(!attempts[0].correct && attempts[1].correct);
    assert.deepEqual(Object.keys(attempts[0]).sort(), ['correct', 'course', 'id', 'ref', 'time', 'topic']);
    const result = Insights.accuracy(attempts);
    assert.equal(Insights.scorePercent(result.overall), 50);
    assert.equal(Insights.scorePercent(result.topics.get(topic.id)), 50);
    assert.equal(Insights.accuracy([{...attempts[0], course: 'stats'}]).overall.total, 0);
    assert.equal(ProgressStore.combine(ProgressStore.data, ProgressStore.data).scores.length, before + 2);
    assert.equal(ProgressStore.validate({ ...ProgressStore.data, scores: undefined }).scores.length, 0);
    assert.throws(() => ProgressStore.validateScores([{...attempts[0], correct: 1}]));
    const after = await load('#mech-bank');
    assert.equal(after.ProgressStore.data.scores.length, before + 2);
    assert.equal(after.ReviewLog.latestReview().wrong.has(q.id), false);
  } finally {
    App.data.answers[testKey] = original;
  }
  console.log('通过：错题连续掌握、举一反三、统计筛选、客观选择题判分、考点分析与错题趋势。');
}
