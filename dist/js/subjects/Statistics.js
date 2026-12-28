/** 统计学案、自测、例题和分步解析。 */
class Statistics {
  static statLesson(id) {
    return Courses.byKey[ViewState.course + '-t-' + id];
  }

  static statSteps = [1, 3, 7, 14, 30];

  static statLaunch() {
    if (!QuestionBank.hasBank()) return '';
    const { due } = ReviewLog.latestReview();
    return Dom.button(
      'learnHome',
      Dom.icon('time', 16) +
        (Language.english ? 'Today' : '今日学习') +
        (due.length ? '<b>' + due.length + '</b>' : ''),
      'learnToday',
      '',
      Language.english
        ? 'Plan your review, retry questions and open study guides'
        : '规划复习、重做错题和打开学案',
    );
  }

  static statJump(key, p, label, cl = 'text') {
    const url = StudyGuides.guideURL(key);
    return url ? Dom.externalLink(url + '#page=' + p, Dom.escape(label), cl) : '';
  }

  static keyPages(t) {
    const meta = App.data.lessonIndex[t.id],
      url = StudyGuides.guideURL('statskey');
    if (!url || !meta?.key?.length) return '';
    return (
      '<details class="learnSolution"><summary>' +
      Dom.icon('eye', 15) +
      (Language.english
        ? 'Check your answers</summary><div class="guidePages">'
        : '核对学案答案</summary><div class="guidePages">') +
      meta.key
        .map((p, i) =>
          Statistics.statJump(
            'statskey',
            p,
            (p === 44
              ? Language.english
                ? 'Review '
                : '复测 '
              : p === 45 || p === 46 || (p >= 51 && p <= 54) || p >= 60
                ? 'MCQ '
                : Language.english
                  ? 'Check answers '
                  : '自查 ') + p,
            'guidePage',
          ),
        )
        .join('') +
      '<a href="' +
      Dom.escape(url) +
      '" class="guideSave" download="AP_Statistics_Answer_Key.pdf">' +
      Dom.icon('download', 14) +
      (Language.english
        ? 'Download answer key</a></div></details>'
        : '保存答案册</a></div></details>')
    );
  }

  static markButtons(act, ref, selected) {
    return (
      '<div class="learnMark">' +
      Labels.statLabels
        .map((label, i) =>
          Dom.button(
            act,
            (selected === i ? '✓ ' : '') + label,
            'light' + (selected === i ? ' now' : ''),
            ref + '|' + i,
          ),
        )
        .join('') +
      '</div>'
    );
  }

  static statQuiz(t, ref) {
    const rec = t.recall,
      again = ref === 'b';
    const last = ReviewLog.reviewLog().findLast(
      (e) =>
        e.topic === t.id && e.ref === ref && ReviewLog.statDay(e.time) === ReviewLog.statDay(),
    );
    return (
      '<div class="learnQuiz"><b>' +
      (again
        ? Language.english
          ? 'Test yourself'
          : '读完再测'
        : Language.english
          ? 'Try it without your notes'
          : '先闭卷想一想') +
      '</b><p>' +
      Dom.escape(again ? rec.again : rec.ask) +
      (Language.english
        ? '</p><details><summary>Check your answer</summary><p>'
        : '</p><details><summary>展开核对</summary><p>') +
      Dom.escape(again ? rec.check : rec.answer) +
      '</p>' +
      (again ? '' : '<p class="learnTrap">' + Dom.escape(rec.trap) + '</p>') +
      Statistics.markButtons('learnScore', ref, last?.value) +
      '</details></div>'
    );
  }

  static statStudy(t) {
    if (Physics.isPhysicsBank() || ['bc', 'csa', 'csp', 'geo', 'mech'].includes(ViewState.course))
      return Mechanics.mechanicsStudy(t);
    const { topics, backlog } = ReviewLog.latestReview(),
      log = topics.get(t.id),
      missed = backlog.get(t.id) || [],
      meta = App.data.lessonIndex[t.id];
    const names = {
      321: Language.english ? 'Random sampling diagrams' : '随机抽样图解',
      322: Language.english ? 'Types of bias' : '偏差速查',
      323: Language.english ? 'Sampling design' : '抽样设计',
      324: Language.english ? 'Response & measurement bias' : '回答与测量偏差',
      307: Language.english ? 'Which test or interval to use' : '推断选法',
      308: Language.english ? 'Conditions' : '条件',
      309: Language.english ? 'Tables' : '制表',
      310: Language.english ? 'Graphs' : '作图',
      311: Language.english ? 'Study design' : '研究设计',
      312: Language.english ? 'Sampling diagrams' : '抽样图',
      313: Language.english ? 'Regression' : '回归计算',
      314: Language.english ? 'Reading the prompt' : '题干辨析',
      239: Language.english ? 'Review' : '复测',
      240: Language.english ? 'Review' : '复测',
      241: Language.english ? 'Review' : '复测',
      242: Language.english ? 'Review' : '复测',
      235: 'MCQ',
      236: 'MCQ',
      237: 'FRQ',
      238: Language.english ? 'Explanation' : '解析',
      267: Language.english ? 'Calculator' : '计算器',
      286: Language.english ? 'Calculator' : '计算器',
      287: Language.english ? 'Method' : '选法',
      288: Language.english ? 'Practice card' : '练习卡',
      305: Language.english ? 'Review' : '复盘',
    };
    const shortcuts = meta.extra
      .map((p) => Statistics.statJump('stats', p, (names[p] ? names[p] + ' ' : 'p. ') + p))
      .join('');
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
          (log.value === 0
            ? Language.english
              ? 'Needed practice'
              : '未掌握'
            : log.value === 1
              ? Language.english
                ? 'Guessed or got help'
                : '有提示或猜对'
              : Language.english
                ? 'On my own'
                : '独立完成') +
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
      StudyGuides.guidePanel(Courses.catalog.stats, t) +
      (shortcuts
        ? (Language.english
            ? '<div class="learnExtra"><span>Examples & practice</span>'
            : '<div class="learnExtra"><span>对照与练习</span>') +
          shortcuts +
          '</div>'
        : '') +
      (Language.english
        ? '<details class="learnTip"><summary>Show hint</summary><p>'
        : '<details class="learnTip"><summary>查看解题提示</summary><p>') +
      Dom.escape(t.insight) +
      '</p></details>' +
      Statistics.keyPages(t) +
      Statistics.statExamples(t) +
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

  static statWrap(t) {
    return (
      '<section class="studyAfter">' +
      Statistics.statQuiz(t, 'b') +
      '<div class="pair">' +
      Dom.externalLink(
        Courses.catalog[ViewState.course].url + '#page=' + t.page,
        (Language.english ? 'Course guide p. ' : '考纲第 ') +
          t.page +
          (Language.english ? ' ' : ' 页'),
        'text',
      ) +
      Dom.button(
        'learnHome',
        (Language.english ? 'What’s next?' : '安排下一步') + Dom.icon('right', 14),
        'text',
      ) +
      '</div></section>'
    );
  }

  static statExamples(t) {
    const examples = App.data.lessonIndex[t.id]?.examples || [];
    return examples.length
      ? (Language.english
          ? '<details class="learnTip"><summary>More practice from the guide · '
          : '<details class="learnTip"><summary>练学案里的相关原题 · ') +
          examples.length +
          (Language.english
            ? ' questions</summary><div class="learnExtra">'
            : ' 道</summary><div class="learnExtra">') +
          examples
            .map((i) =>
              Dom.button(
                'learnExample',
                Dom.escape(Labels.typeText[QuestionBank.byId[i].book]) + ' ' + Dom.escape(i),
                'text',
                i,
              ),
            )
            .join('') +
          '</div></details>'
      : '';
  }

  static statExplain(q) {
    if (!q.topics.length) return '';
    if (Physics.isPhysicsBank() || ['csa', 'bc', 'csp', 'geo'].includes(ViewState.course))
      return ComputerScience.cspReview(q);
    if (ViewState.course === 'mech') {
      const primary = QuestionBank.primaryUnit(q);
      const refs = q.topics
        .slice()
        .sort(
          (a, b) => Number(b.startsWith(primary + '.')) - Number(a.startsWith(primary + '.')),
        );
      return (
        (Language.english
          ? '<div class="learnExtra"><span>Open study guide</span>'
          : '<div class="learnExtra"><span>回看学案</span>') +
        refs
          .map((k) => {
            const t = Statistics.statLesson(k);
            return Statistics.statJump('mech', t.pages[0], k + ' ' + t.cn);
          })
          .join('') +
        (q.book === 'E'
          ? Statistics.statJump(
              'mech',
              132,
              Language.english ? 'Experimental design' : '实验设计',
            ) + Statistics.statJump('mech', 152, Language.english ? 'Linearization' : '线性化')
          : '') +
        '</div>'
      );
    }
    const meta = App.data.statExamples[q.id];
    const sampling =
      (q.topics.includes('1.11')
        ? Statistics.statJump('stats', 321, Language.english ? 'Sampling diagrams' : '抽样图解')
        : '') +
      (q.topics.includes('1.12')
        ? Statistics.statJump('stats', 322, Language.english ? 'Types of bias' : '偏差速查')
        : '');
    if (q.book === 'M') {
      const t = Statistics.statLesson(
        q.topics.find((k) => k.startsWith(QuestionBank.primaryUnit(q) + '.')) || q.topics[0],
      );
      const notes =
        Statistics.statJump(
          'stats',
          t.pages[0],
          (Language.english ? 'Open study guide ' : '回看学案 ') + t.id,
        ) + sampling;
      const pages =
        meta?.key
          .map((p) =>
            Statistics.statJump(
              'statskey',
              p,
              (Language.english ? 'Answer key ' : '答案册 ') + p,
            ),
          )
          .join('') || '';
      return notes || pages ? '<div class="learnExtra">' + notes + pages + '</div>' : '';
    }
    if (!meta) return sampling ? '<div class="learnExtra">' + sampling + '</div>' : '';
    return (
      (Language.english
        ? '<div class="learnExtra"><span>Worked answers</span>'
        : '<div class="learnExtra"><span>学案解析</span>') +
      sampling +
      meta.key
        .map((p) =>
          Statistics.statJump('statskey', p, (Language.english ? 'Answer key ' : '答案册 ') + p),
        )
        .join('') +
      meta.frq
        .map((p) =>
          Statistics.statJump(
            'stats',
            p,
            ({
              172: Language.english ? 'Sampling (a) ' : '抽样 (a) ',
              300: Language.english ? 'Mean (b) ' : '均值 (b) ',
              184: Language.english ? 'One proportion ' : '单比例 ',
              238: Language.english ? 'Type I & II errors ' : '两类错误 ',
            }[p] || (Language.english ? 'Study guide ' : '学案 ')) + p,
          ),
        )
        .join('') +
      '</div>'
    );
  }

  static statTrack(q) {
    if (!q.topics.length)
      return Language.english
        ? '<p class="answerNote">Questions from older courses don’t change your level for the current course.</p>'
        : '<p class="answerNote">旧纲题不计入当前知识地图的掌握等级。</p>';
    const state = ReviewLog.questionStates().get(q.id), record = state?.last;
    return (
      '<div class="learnTrack" id="learnTrack"><div class="learnTrackInner">' +
      Statistics.markButtons('learnQuestion', q.id, record?.value) +
      (record
        ? '<small class="reviewStreak">' +
          (state.streak != null
            ? ReviewLog.streakLabel(state.streak)
            : (Language.english ? 'Solved on my own' : '已独立完成')) +
          '</small>'
        : '') +
      (state?.pending
        ? Dom.button('learnRetry', Language.english ? 'Retry' : '重做原题', 'text', q.id) +
          ReviewPlan.similarButton(q)
        : '') +
      Dom.button('learnHome', Language.english ? 'Mistakes & review' : '错题与复测', 'text') +
      '</div></div>'
    );
  }
}
