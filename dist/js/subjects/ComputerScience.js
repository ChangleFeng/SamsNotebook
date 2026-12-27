/** CSP 专项、答题选项与即时反馈。 */
class ComputerScience {
  static cspZoneData() {
    return {
      hard: {
        name: Language.english ? 'Harder MCQs' : '综合难题 MCQ',
        icon: 'target',
        book: 'M',
        desc: Language.english
          ? 'Levels 4–5. Trace code, check edge cases and put several ideas together.'
          : '难度 4–5 级，练习多步代码追踪、边界判断与综合推理。',
        rows: QuestionBank.questions.filter((q) => QuestionBank.toughIds.has(q.id)),
      },
      double: {
        name: Language.english ? 'Select two' : '双选题',
        icon: 'booklet',
        book: 'M',
        desc: Language.english
          ? 'Choose two answers. You need both to earn the point.'
          : '每题选两个选项。两个都选对才得分。',
        rows: QuestionBank.questions.filter((q) => q.multiple),
      },
      reading: {
        name: Language.english ? 'Based on a passage or chart' : '材料题',
        icon: 'book',
        book: 'M',
        desc: Language.english
          ? 'Each question includes the background, table or flowchart you need.'
          : '共用背景、数据表或流程图都放在题目前。抽到其中一题即可独立完成。',
        rows: QuestionBank.questions.filter((q) => q.stimulus),
      },
      frq: {
        name: Language.english ? 'Create written response' : 'Create 书面练习',
        icon: 'code',
        book: 'F',
        desc: Language.english
          ? 'Use your code to explain purpose, trace algorithms, test and describe abstraction. Older exercises ' +
            'are included. Follow the current submission rules.'
          : '用自己的代码练习说明目的、追踪算法、测试和抽象。含旧版分步题，提交要求以当前考纲为准。',
        rows: QuestionBank.questions.filter((q) => q.book === 'F'),
      },
    };
  }

  static cspStudyInfo() {
    const counts = QuestionBank.questions.filter((q) => q.book === 'M').length;
    return (
      (Language.english
        ? '<details class="cspNote"><summary>About these questions</summary><p>Eight quizzes and released exams provide '
        : '<details class="cspNote"><summary>题库说明与考查概率</summary><p>含 8 份 Quiz 和历年公开卷，共 ') +
      counts +
      (Language.english ? ' MCQs and ' : ' 道选择题和 ') +
      (QuestionBank.questions.length - counts) +
      (Language.english
        ? ' Create exercises. Some MCQs use a passage or chart. The harder MCQs also appear in the full list. ' +
          'For questions with two answers, you need both to get the point. Each question shows its source.</p>'
        : ' 道 Create 练习。材料题、综合难题属于选择题子集。双选题需同时选中两项。原题按实际考点归类，卷名保留在题目下方。</p>') +
      (Language.english
        ? '<p>AP frequency describes similar topics. Medium indicates a match to an official sample objective ' +
          'or a current Create requirement. Unknown means evidence is limited. Difficulty reflects recognition, ' +
          'application and reasoning. See the map for big idea weights.</p>'
        : '<p>AP 考查概率指同类考点。中表示官方示例题考查过该学习目标，或它属于当前 Create 明列的作答范围。证据不足标待定。难度根据识别、应用和推理步骤估计。大概念权重见知识地图。</p>') +
      (Language.english
        ? '<p>3.14 Libraries and 3.18 Undecidable Problems have self-checks only. Earlier Create exercises are ' +
          'included. Use your own Personalized Project Reference for the exam.'
        : '<p>3.14 程序库和 3.18 不可判定问题只有站内自测。题库包含较早版本的 Create 分步练习。考试写作要围绕自己的项目参考材料作答。') +
      Dom.externalLink(
        'https://apcentral.collegeboard.org/courses/ap-computer-science-principles/exam',
        Language.english ? 'Exam guide' : '当前考试说明',
        'text',
      ) +
      ' ' +
      Dom.externalLink(
        Courses.catalog.csp.url + '#page=194',
        Language.english ? 'Official sample topics' : '官方样题考点表',
        'text',
      ) +
      '</p></details>'
    );
  }

  static cspSourceLinks(q) {
    return (q.other || [])
      .map((d) =>
        Dom.externalLink(
          QuestionBank.driveDocs[d.src].url + '#page=' + d.page,
          (Language.english ? 'Also appears in · ' : '同题 · ') +
            Dom.escape(Language.text(QuestionBank.driveDocs[d.src].name)) +
            (Language.english ? ' · Q' : ' 第 ') +
            d.num +
            (Language.english ? ' ' : ' 题'),
          'text',
        ),
      )
      .join('');
  }

  static cspOptions(q) {
    if (
      (!q.supplement &&
        !['bc', 'csa', 'geo', 'csp', 'p1', 'p2', 'em', 'mech'].includes(ViewState.course)) ||
      q.book !== 'M'
    )
      return '';
    const selected = PracticeView.session.picks?.[q.id] || [];
    return (
      (Language.english
        ? '<div class="cspPick" role="group" aria-label="Choose an answer"><b>'
        : '<div class="cspPick" role="group" aria-label="选择答案"><b>') +
      (q.multiple
        ? Language.english
          ? 'Select two'
          : '选两项'
        : Language.english
          ? 'Select one'
          : '选一项') +
      '</b>' +
      [
        ...(q.supplement ||
        ViewState.course === 'bc' ||
        QuestionSources.dualBank() ||
        Physics.isPhysicsBank()
          ? Calculus.calcChoiceLetters(q)
          : ViewState.course === 'geo'
            ? 'ABCDE'
            : 'ABCD'),
      ]
        .map(
          (v) =>
            '<button data-act="cspPick" data-id="' +
            v +
            '" aria-pressed="' +
            selected.includes(v) +
            '" type="button">' +
            v +
            '</button>',
        )
        .join('') +
      '</div>'
    );
  }

  static cspChoose(q, v) {
    if (
      (!q.supplement &&
        !['bc', 'csa', 'geo', 'csp', 'p1', 'p2', 'em', 'mech'].includes(ViewState.course)) ||
      q.book !== 'M' ||
      !(q.supplement ||
      ViewState.course === 'bc' ||
      QuestionSources.dualBank() ||
      Physics.isPhysicsBank()
        ? typeof v === 'string' && v.length === 1 && Calculus.calcChoiceLetters(q).includes(v)
        : (ViewState.course === 'geo' ? /^[ABCDE]$/ : /^[ABCD]$/).test(v))
    )
      return;
    if (!Dom.byId('answerPanel').hidden) Answers.toggleCurrentAnswer();
    const picks = (PracticeView.session.picks ??= {}),
      chosen = (picks[q.id] ??= []);
    const i = chosen.indexOf(v);
    if (i !== -1) chosen.splice(i, 1);
    else if (!q.multiple) chosen.splice(0, 1, v);
    else if (chosen.length < 2) chosen.push(v);
    else
      return Dom.notify(
        Language.english
          ? 'You’ve picked two. Click one again to undo it.'
          : '已选两项，再点已选项可以取消',
      );
    for (const b of document.querySelectorAll('[data-act="cspPick"]'))
      b.setAttribute('aria-pressed', String(chosen.includes(b.dataset.id)));
  }

  static cspFeedback(q, a) {
    const chosen = PracticeView.session?.picks?.[q.id];
    if (
      (!q.supplement &&
        !['bc', 'csa', 'geo', 'csp', 'p1', 'p2', 'em', 'mech'].includes(ViewState.course)) ||
      !chosen?.length
    )
      return '';
    const key = [...chosen].sort().join(''),
      yes = String(a.answer)
        .split(/\s*或\s*/)
        .includes(key);
    return (
      '<span class="cspResult ' +
      (yes ? 'hit' : 'miss') +
      '">' +
      (yes
        ? Language.english
          ? 'Correct'
          : '答对了'
        : q.multiple && key.length === 1
          ? Language.english
            ? 'Select one more'
            : '少选了一项'
          : Language.english
            ? 'Check again'
            : '再看一下') +
      (Language.english ? ' · You chose ' : ' · 你选了 ') +
      Dom.escape([...key].join(' + ')) +
      '</span>'
    );
  }

  static cspReview(q) {
    return (
      (Language.english
        ? '<details class="learnTip cspReview"><summary>Review topic · '
        : '<details class="learnTip cspReview"><summary>回看知识点 · ') +
      Dom.escape(Statistics.statLesson(q.topics[0]).cn) +
      '</summary>' +
      q.topics
        .map((k) => {
          const t = Statistics.statLesson(k);
          return (
            '<p><b>' +
            Dom.escape(k + ' ' + t.cn) +
            '</b>　' +
            Dom.escape(t.insight) +
            ' ' +
            Dom.button(
              'open',
              ViewState.course === 'csp'
                ? Language.english
                  ? 'Quick check'
                  : '考点自测'
                : Language.english
                  ? 'Back to topic'
                  : '回到考点',
              'text',
              t.key,
            ) +
            '</p>'
          );
        })
        .join('') +
      '</details>'
    );
  }
}
