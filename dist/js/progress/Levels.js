/** 学习等级、状态标签和已评分数量。 */
class Levels {
  static colors = ['#98a5b7', '#e17e42', '#d2a228', '#3d8bd9', '#149b86', '#8359d6'];
  static grades = {};

  static indexGrades() {
    Levels.grades = {};
    for (let e of ProgressStore.data.events) Levels.grades[e.key] = e;
  }

  static grade(r) {
    let own = Levels.grades[r.key];
    if (own && own.source !== 'inherit') return own;
    if (
      r.base &&
      ProgressStore.data.sync &&
      ProgressStore.validLevel(Levels.grades[r.base]?.level)
    )
      return {
        ...Levels.grades[r.base],
        inherited: true,
      };
    return {
      level: null,
    };
  }

  // 记录等级变更后立即保存。清除评级和恢复同步使用空等级。
  static rate(key, level, source = 'self') {
    if (
      !Object.hasOwn(Courses.byKey, key) ||
      !['self', 'reset', 'inherit'].includes(source) ||
      (source === 'self' ? !ProgressStore.validLevel(level) : level !== null)
    )
      return;
    ProgressStore.data.events.push({
      time: Date.now(),
      id: ProgressStore.newId(),
      key,
      source,
      level,
      why: '',
    });
    ProgressStore.save();
  }

  static status(r, full = false) {
    let g = Levels.grade(r),
      l = g.level;
    return (
      '<span class="status ' +
      (l == null ? 'empty' : '') +
      '" style="--tone:' +
      (Levels.colors[l] || '#758399') +
      '"><i></i>' +
      (l == null
        ? Language.english
          ? 'Not rated'
          : '待验证'
        : 'L' + l + (full ? ' ' + Labels.levels[l] : '')) +
      (g.inherited ? (Language.english ? ' · Synced' : ' · 同步') : '') +
      '</span>'
    );
  }

  static count(rows, min = 0) {
    return rows.filter(
      (x) => ProgressStore.validLevel(Levels.grade(x).level) && Levels.grade(x).level >= min,
    ).length;
  }

  static ratingText(r) {
    let g = Levels.grade(r);
    return g.level == null
      ? Language.english
        ? 'Not rated'
        : '待验证'
      : 'L' + g.level + ' ' + Labels.levels[g.level];
  }

  static rubric() {
    Dialogs.modal(
      'rubric',
      Language.english ? 'What do the levels mean?' : '如何判断掌握等级',
      (Language.english
        ? '<p>Leave the rating blank if you’re unsure. Choose L0 if you haven’t studied this yet.</p>'
        : '<p>待验证表示暂时没有结论。只有确认还没学过时才标 L0。</p>') +
        [
          Language.english ? 'I haven’t studied this yet.' : '还没有接触这部分内容。',
          Language.english
            ? 'I recognize the words or diagrams when I see them.'
            : '看见术语或图像时能认出来。',
          Language.english
            ? 'I can explain the idea in my own words and say when to use it.'
            : '能用自己的话解释原理和适用条件。',
          Language.english
            ? 'I can work through the main steps with a hint.'
            : '有提示时能完成关键步骤。',
          Language.english
            ? 'I can solve typical problems on my own and explain my steps.'
            : '能独立解决常规问题并说明依据。',
          Language.english
            ? 'I can use the idea in a new problem, explain why it works and solve a similar problem on my own days later.'
            : '能讲清原理、处理陌生变式，并在间隔一段时间后再次独立完成。',
        ]
          .map(
            (v, i) =>
              '<div class="rubric"><b style="--tone:' +
              Levels.colors[i] +
              '">L' +
              i +
              ' ' +
              Labels.levels[i] +
              '</b><span>' +
              v +
              '</span></div>',
          )
          .join('') +
        (Language.english
          ? '<p>You can change your level anytime. Each topic, goal and skill has its own level.</p>'
          : '<p>你可以随时调整等级。主题、学习目标和技能分开记录，互不影响。</p>'),
    );
  }
}
