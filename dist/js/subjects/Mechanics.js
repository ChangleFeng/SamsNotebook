/** 物理 C 力学的速查内容和学案。 */
class Mechanics {
  static mechanicsQuick() {
    return [
      [1, Language.english ? 'Full guide' : '整本学案'],
      [2, Language.english ? 'Graphs & ratios' : '读图与比例'],
      [132, Language.english ? 'Experimental design' : '实验设计'],
      [152, Language.english ? 'Linearization' : '线性化'],
      [170, Language.english ? 'Calculus' : '微积分'],
      [193, Language.english ? 'Which law to use' : '选用定律'],
    ]
      .map(([p, label]) => Statistics.statJump('mech', p, label))
      .join('');
  }

  static mechanicsStudy(t) {
    const { topics, backlog } = ReviewLog.latestReview(),
      log = topics.get(t.id),
      missed = backlog.get(t.id) || [];
    return (
      (Language.english
        ? '<section class="studyPath"><div class="pair"><h3>Notes & practice</h3>'
        : '<section class="studyPath"><div class="pair"><h3>学案与自测</h3>') +
      Dom.button(
        'learnHome',
        (Language.english ? 'Today' : '今日学习') + Dom.icon('right', 14),
        'text',
      ) +
      '</div>' +
      (log
        ? (Language.english ? '<small>Last time · ' : '<small>上次') +
          Labels.statLabels[log.value] +
          ' · ' +
          (log.due <= ReviewLog.statDay()
            ? Language.english
              ? 'Review today'
              : '今天复测'
            : (Language.english
                ? 'Review on ' + ReviewLog.statDate(log.due)
                : ReviewLog.statDate(log.due)) + (Language.english ? '' : ' 复测')) +
          '</small>'
        : '') +
      Statistics.statQuiz(t, 'a') +
      StudyGuides.guidePanel(Courses.catalog[ViewState.course], t) +
      (ViewState.course === 'csp'
        ? (Language.english
            ? '<details class="learnTip"><summary>Study notes · '
            : '<details class="learnTip"><summary>随身学案 · ') +
          Dom.escape(t.cn) +
          '</summary><p>' +
          Dom.escape(t.insight) +
          '</p></details>'
        : (Language.english
            ? '<details class="learnTip"><summary>Show hint</summary><p>'
            : '<details class="learnTip"><summary>查看解题提示</summary><p>') +
          Dom.escape(t.insight) +
          '</p></details>') +
      (missed.length
        ? (Language.english
            ? '<div class="learnExtra"><span>Try again</span>'
            : '<div class="learnExtra"><span>重做原题</span>') +
          missed.map((e) => Dom.button('learnRetry', e.ref, 'text', e.ref)).join('') +
          '</div>'
        : '') +
      '</section>'
    );
  }
}
