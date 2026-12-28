/** 只统计本学科真实的原题练习记录。用户自评和独立完成率各自保留。 */
class Insights {
  static days = 7;

  // 最近 7/30 个本地日与前一个等长时段作比较。区分无练习和全部独立完成。
  static summarize(rows, days = Insights.days, today = ReviewLog.statDay()) {
    const start = today - days + 1;
    const daily = Array.from({ length: days }, (_, i) => ({
      day: start + i, total: 0, missed: 0,
    }));
    const sample = () => ({ total: 0, solo: 0, refs: new Set() });
    const topics = new Map();
    let total = 0, solo = 0;
    for (const e of rows) {
      if (e.ref === 'a' || e.ref === 'b') continue;
      const d = ReviewLog.statDay(e.time);
      if (d < start - days || d > today) continue;
      if (!topics.has(e.topic)) topics.set(e.topic, { current: sample(), previous: sample() });
      const stats = topics.get(e.topic);
      const bucket = d >= start ? stats.current : stats.previous;
      bucket.total++;
      bucket.refs.add(e.ref);
      if (e.value === 2) bucket.solo++;
      if (d < start) continue;
      total++;
      daily[d - start].total++;
      if (e.value === 2) solo++;
      else daily[d - start].missed++;
    }
    const gains = [];
    for (const [id, { current, previous }] of topics) {
      if (Math.min(current.refs.size, previous.refs.size) < 3) continue;
      const from = Insights.percent(previous), to = Insights.percent(current);
      if (to > from) gains.push({ id, from, to, gain: to - from });
    }
    gains.sort((a, b) => b.gain - a.gain);
    return { daily, total, solo, topics, gains };
  }

  static percent(sample) {
    return sample?.total ? Math.round(100 * sample.solo / sample.total) : null;
  }

  // 客观判分与自报独立完成分别统计，二者不能互相推算。
  static accuracy(scores, days = Insights.days, today = ReviewLog.statDay()) {
    const sample = () => ({ correct: 0, total: 0, refs: new Set() });
    const overall = sample(), topics = new Map();
    for (const e of scores) {
      if (e.course !== ViewState.course) continue;
      const q = QuestionBank.byId[e.ref];
      const day = ReviewLog.statDay(e.time);
      if (day <= today - days || day > today || q?.book !== 'M' || !QuestionBank.isEligible(q)) continue;
      if (!topics.has(e.topic)) topics.set(e.topic, sample());
      for (const part of [overall, topics.get(e.topic)]) {
        part.total++;
        if (e.correct) part.correct++;
        part.refs.add(e.ref);
      }
    }
    return { overall, topics };
  }

  static scorePercent(score) {
    return score?.total ? Math.round(100 * score.correct / score.total) : null;
  }

  static metric(rate, numerator, total) {
    return rate == null ? '—' : rate + '% <small>' + numerator + '/' + total + '</small>';
  }

  static tip(sample, level, score) {
    const en = Language.english;
    if (!sample?.total && !score?.total) return en ? 'Try a question' : '还没练习';
    const objective = score?.refs.size >= 3;
    if (!objective && !(sample?.refs.size >= 3)) return en ? 'Try more questions' : '样本较少';
    const rate = objective ? Insights.scorePercent(score) : Insights.percent(sample);
    if (rate < 70) {
      if (level >= 4) return en ? 'Recheck your level' : '建议复核自评';
      return en ? 'Review this topic' : '重点复习';
    }
    if (level == null) return en ? 'Rate this topic' : '可以自评';
    if (level < 4 && rate >= 85) return en ? 'Consider a higher level' : '可考虑提升等级';
    return en ? 'Keep practising' : '保持练习';
  }

  static setRange(id) {
    if (ViewState.page !== 'overview' || ![7, 30].includes(Number(id))) return;
    const panel = Dom.byId('insights');
    if (!panel) return;
    const open = panel.querySelector('details')?.open;
    Insights.days = Number(id);
    panel.outerHTML = Insights.render(Courses.catalog[ViewState.course], open);
    if (!ViewState.popup) document.querySelector('[data-act="learnPeriod"][data-id="' + id + '"]')?.focus({
      preventScroll: true,
    });
  }

  static chart({ daily, total }) {
    const en = Language.english;
    if (!total)
      return '<div class="insEmpty"><p>' + (en
        ? 'No self-marked attempts yet. Open an answer and mark how you solved it to see this trend.'
        : '这段时间还没有自报记录。练习时点「显示答案」，再标记完成情况，就能看到趋势。') +
        '</p>' + Dom.button('tab', en ? 'Open question bank' : '去题库练习', 'light', 'catalog') + '</div>';
    const max = Math.max(...daily.map((d) => d.total));
    const maxIndex = daily.length - 1;
    const bars = daily.map(({ day, total, missed }, i) => {
      const date = new Date(day * 86400000);
      const stamp = (date.getUTCMonth() + 1) + '/' + date.getUTCDate();
      const desc = ReviewLog.statDate(day) + ' · ' + (!total ? (en ? 'No practice' : '未练习')
        : en ? (total - missed) + ' independent · ' + missed + ' missed or guessed'
          : '独立 ' + (total - missed) + ' · 错题与猜对 ' + missed);
      const align = i < daily.length / 3 ? 'left' : i > maxIndex * 2 / 3 ? 'right' : 'center';
      const tick = daily.length === 7 || i === 0 || i === maxIndex || i === 10 || i === 20;
      return '<div class="insDay" role="img" tabindex="' + (total ? 0 : -1) + '" aria-label="' + Dom.escape(desc) +
        '"><i class="insSolo" style="height:' + (total - missed) * 100 / max +
        '%"></i><i class="insMiss" style="height:' + missed * 100 / max +
        '%"></i><small aria-hidden="true">' + (tick ? stamp : '') + '</small>' +
        '<span class="insTip ' + align + '" aria-hidden="true">' + Dom.escape(desc) + '</span></div>';
    }).join('');
    return '<div class="insChart"><span class="insMax">' + max +
      '</span><span class="insZero">0</span>' + bars + '</div>';
  }

  static topicDetails(c, stats, open, accuracy) {
    const en = Language.english;
    const topics = c.ts.filter((t) => !Calculus.calcRestricted() || !t.bcOnly);
    const data = topics.map((t) => {
      const { current: sample, previous } = stats.topics.get(t.id) || {};
      const pct = Insights.percent(sample);
      const score = accuracy.topics.get(t.id);
      const rank = Insights.scorePercent(score) ?? pct ?? 101;
      const level = Levels.grade(t).level;
      const prior = sample?.refs.size >= 3 && previous?.refs.size >= 3
        ? Insights.percent(previous) : null;
      return { t, level, sample, pct, prior, score, rank };
    }).sort((a, b) => a.rank - b.rank);
    const rated = data.filter((x) => x.sample?.total || x.score?.total).length;
    const rows = data.map(({ t, level, sample, pct, prior, score }) =>
      Dom.button('open',
        '<span><b>' + Dom.escape(t.id + ' ' + t.cn) + '</b></span>' +
        '<span>' + (level == null ? '—' : 'L' + level) + '</span>' +
        '<span>' + Insights.metric(Insights.scorePercent(score), score?.correct, score?.total) + '</span>' +
        '<span>' + Insights.metric(pct, sample?.solo, sample?.total) +
          (prior != null ? '<small class="insPrevious">' +
            (en ? 'Prior ' : '上期 ') + prior + '%</small>' : '') + '</span>' +
        '<span>' + Insights.tip(sample, level, score) + Dom.icon('right', 14) + '</span>',
        'insRow', t.key),
    ).join('');
    return '<details class="insTopics"' + (open ? ' open' : '') + '><summary>' +
      (en ? 'Self-rating, accuracy & independence' : '考点分析 · 自评、正确率与独立完成率') +
      '<small>' + (en ? 'Practised ' : '练过 ') + rated + '/' + data.length + '</small></summary>' +
      '<p>' + (en
        ? 'MCQ accuracy uses complete choices made before the first reveal, where the key is reliable. Independence comes from your own marks. Advice uses 3+ distinct scored questions, or 3+ distinct self-marked questions if needed. Your level stays unchanged.'
        : '正确率只统计本轮首次揭晓前选完且答案可靠的选择题。独立完成率来自你的标记，含重做。建议优先参考至少 3 道不同题的判分记录，不足时参考至少 3 道不同题的自报记录。不会自动调整 Level。') +
      '</p><div class="insRow insCols">' +
      (en ? '<span>Topic</span><span>Level</span><span>MCQ accuracy</span><span>Independent</span><span>Next step</span>'
        : '<span>考点</span><span>自评</span><span>选择题正确率</span><span>独立完成率</span><span>建议</span>') +
      '</div>' + rows + '</details>';
  }

  static render(c, open = false) {
    const en = Language.english;
    const rows = ReviewLog.reviewLog();
    const stats = Insights.summarize(rows);
    const pending = [...ReviewLog.questionStates(rows).values()].filter((s) => s.pending).length;
    const best = stats.gains[0];
    const top = best && Statistics.statLesson(best.id);
    const accuracy = Insights.accuracy(ProgressStore.data.scores);
    const score = accuracy.overall;
    const percent = Insights.metric(Insights.percent(stats), stats.solo, stats.total);
    const improvement = top
      ? Dom.button('open', (en ? 'Most improved · ' : '进步最多 · ') +
          Dom.escape(top.id + ' ' + top.cn) + '　' + best.from + '% → ' + best.to + '%' +
          Dom.icon('right', 14), 'insGain', top.key)
      : '';
    const time = [7, 30].map((n) =>
      '<button type="button" data-act="learnPeriod" data-id="' + n +
        '" aria-pressed="' + (n === Insights.days) + '">' +
        (en ? n + ' days' : '近 ' + n + ' 天') + '</button>').join('');
    return '<section class="card insights" id="insights">' +
      '<div class="insHead"><h2>' + (en ? 'Practice insights' : '学习分析') +
      '</h2><div class="insRange">' + time + '</div></div>' +
      '<div class="insStats"><div><small>' + (en ? 'MCQ accuracy' : '选择题正确率') + '</small><b>' +
      Insights.metric(Insights.scorePercent(score), score.correct, score.total) +
      '</b></div><div><small>' + (en ? 'Independent · self-marked' : '独立完成率 · 自报') + '</small><b>' +
      percent + '</b></div><div><small>' + (en ? 'Self-marked misses / guesses' : '错题与猜对次数 · 自报') +
      '</small><b>' + (stats.total - stats.solo) + '</b></div>' +
      Dom.button('learnMiss', '<small>' + (en ? 'All pending' : '待复测原题') + '</small><b>' +
        pending + Dom.icon('right', 17) + '</b>', 'insPending') + '</div>' +
      '<div class="insHead"><h3>' + (en ? 'Mistake trends' : '错题趋势') + '</h3>' +
      (stats.total ? '<div class="insLegend"><i class="insMiss"></i>' + (en ? 'Missed / guessed' : '错题与猜对') +
        '<i class="insSolo"></i>' + (en ? 'Independent' : '独立完成') + '</div>' : '') + '</div>' +
      Insights.chart(stats) + (improvement ? '<div class="insCompare">' + improvement +
        '<small>' + (en ? 'Compared with the previous ' + Insights.days + ' days' :
          '独立完成率对比前 ' + Insights.days + ' 天') + '</small></div>' : '') +
      Insights.topicDetails(c, stats, open, accuracy) + '</section>';
  }
}
