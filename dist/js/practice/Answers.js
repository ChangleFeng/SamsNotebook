/** 显示或收起答案、解析、原始评分标准和参考资料。 */
class Answers {
  static answerButton() {
    return (
      '<button type="button" class="answerToggle" id="answerToggle" data-act="answerToggle" ' +
      'aria-expanded="false" aria-controls="answerPanel">' +
      Dom.icon('eye', 17) +
      (Language.english ? 'Show answer</button>' : '显示答案</button>')
    );
  }

  static answerPanel(q) {
    const detailed = q.book === 'M';
    return (
      '<section ' +
      (detailed ? 'tabindex="0" ' : '') +
      'class="answerPanel ' +
      (detailed ? 'answerChoice withReason' : q.book === 'M' ? 'answerChoice' : 'answerLong') +
      (Language.english
        ? '" id="answerPanel" aria-label="Answer" aria-live="polite" hidden></section>'
        : '" id="answerPanel" aria-label="本题答案" aria-live="polite" hidden></section>')
    );
  }

  static answerSource(a) {
    if (QuestionBank.activeBank === 'mech')
      return (
        Calculus.calcAnswerSource(a) +
        (a.guide26
          ? Dom.externalLink(
              a.guide26.url + '#page=' + a.guide26.page,
              (Language.english ? '2026 scoring guide · ' : '2026 评分册 · ') +
                Dom.escape(Language.text(a.guide26.section)) +
                (Language.english ? ' · Q ' : ' · 第 ') +
                Dom.escape(a.guide26.num) +
                (Language.english ? ' · ' : ' 题 · ') +
                QuestionSources.pageRef(a.guide26),
              'text keyLink',
            )
          : '')
      );
    if (
      QuestionBank.activeBank === 'bc' ||
      QuestionBank.activeBank === 'csa' ||
      Physics.isPhysicsBank(QuestionBank.activeBank)
    )
      return Calculus.calcAnswerSource(a);
    if (QuestionBank.activeBank === 'geo') return Geography.geoAnswerSource(a);
    return a.url
      ? Dom.externalLink(
          a.url + '#page=' + a.page,
          (Language.english ? 'Scoring guide · Question ' : '评分卷 · 原题 ') +
            Dom.escape(a.num) +
            ' · ' +
            QuestionSources.pageRef(a),
          'text keyLink',
        )
      : '';
  }

  static solutionImages(id, a) {
    const panels = StudyGuides.staticAssets['solution-' + id] || [];
    return panels.length === a.images.length
      ? '<div class="solutionPlates">' +
          a.images
            .map(
              ([w, h, pg], i) =>
                '<img loading="lazy" decoding="async" width="' +
                w +
                '" height="' +
                h +
                '" src="' +
                panels[i] +
                (Language.english ? '" alt="Question ' : '" alt="第 ') +
                ((PracticeView.session?.at || 0) + 1) +
                (Language.english ? ' scoring guide p. ' : ' 题评分卷第 ') +
                pg +
                (Language.english ? ' ">' : ' 页">'),
            )
            .join('') +
          '</div>'
      : Language.english
        ? '<p class="answerNote">Can’t load the image. Open the scoring guide above.</p>'
        : '<p class="answerNote">内嵌评分图未加载，可通过上方链接打开原评分卷。</p>';
  }

  static renderAnswer(q) {
    if (
      q.cbNew &&
      !(
        QuestionSources.dualBank() &&
        (q.book === 'M' ||
          App.data.answers?.[QuestionBank.activeBank + '-' + q.id]?.images?.length)
      )
    )
      return ReleasedExams.cbOnlyAnswer(
        q,
        App.data.answers?.[QuestionBank.activeBank + '-' + q.id],
      );
    return ReleasedExams.cbAnswerLinks(q) + Answers.regularAnswer(q);
  }

  static regularAnswer(q) {
    const id = QuestionBank.activeBank + '-' + q.id,
      a = App.data.answers?.[id];
    if (QuestionSources.dualBank() && a?.noGrade)
      return (
        (Language.english
          ? '<div class="answerText"><b>Original note '
          : '<div class="answerText"><b>原卷标注 ') +
        Translation.originalBilingual(a.answer) +
        (Language.english ? ' · Check your own work</b><p>' : ' · 不自动判分</b><p>') +
        Translation.originalBilingual(a.explanation.why) +
        '</p>' +
        Answers.answerSource(a) +
        '</div>'
      );
    if (
      QuestionBank.activeBank === 'mech' &&
      q.book !== 'M' &&
      a?.inferred &&
      a.explanation?.why &&
      !a.answer &&
      !a.images?.length
    ) {
      const parts = Dom.escape(a.explanation.why).split(/\s*(?=\([a-g]\)\s*)/i);
      return (
        (Language.english
          ? '<div class="answerText"><b>Suggested approach · Unofficial</b>'
          : '<div class="answerText"><b>参考思路，非官方评分</b>') +
        (Language.english
          ? '<p>' + Translation.originalBilingual(a.explanation.why) + '</p>'
          : parts.map((x) => '<p>' + x + '</p>').join('')) +
        '</div>'
      );
    }
    if (
      QuestionSources.dualBank() &&
      q.book !== 'M' &&
      a?.inferred &&
      a.explanation?.why &&
      !a.answer &&
      !a.images?.length
    )
      return (
        (Language.english
          ? '<div class="answerText"><b>Suggested approach · Unofficial</b><p>'
          : '<div class="answerText"><b>参考思路，非官方评分</b><p>') +
        Translation.originalBilingual(a.explanation.why) +
        '</p></div>'
      );
    if (
      (QuestionBank.activeBank === 'bc' ||
        QuestionBank.activeBank === 'csa' ||
        Physics.isPhysicsBank(QuestionBank.activeBank)) &&
      (!a || (!a.answer && (q.book === 'M' || !a.images?.length)))
    )
      return Calculus.calcUnverified(q, a, id);
    if (!a)
      return Language.english
        ? '<p class="answerNote">No confirmed answer yet.</p>'
        : '<p class="answerNote">这道题暂时没有核实过的答案。</p>';
    if (q.book === 'M') {
      const r = a.explanation;
      const checked =
        r?.verified && !a.corrected
          ? (Language.english
              ? '<div class="answerResult checked"><b>Checked answer</b><strong>'
              : '<div class="answerResult checked"><b>按题面核对</b><strong>') +
            Dom.escape(r.verified) +
            '</strong></div>'
          : '';
      const head =
        '<div class="answerRow">' +
        ComputerScience.cspFeedback(q, a) +
        checked +
        '<div class="answerResult' +
        (r?.caution ? ' annotated' : '') +
        '"><b>' +
        (QuestionBank.activeBank === 'bc' && a.handwritten
          ? Language.english
            ? 'Handwritten answer'
            : '手写参考选项'
          : a.corrected
            ? Language.english
              ? 'Corrected answer'
              : '按题面订正'
            : a.inferred
              ? Language.english
                ? 'Suggested answer'
                : '推导选项'
              : QuestionBank.activeBank === 'geo' && !a.url
                ? Language.english
                  ? 'Suggested answer'
                  : '参考选项'
                : r?.caution
                  ? Language.english
                    ? 'Original answer'
                    : '原卷选项'
                  : Language.english
                    ? 'Correct answer'
                    : '正确选项') +
        '</b><strong>' +
        Dom.escape(q.multiple ? [...a.answer].join(' + ') : a.answer) +
        '</strong></div>' +
        Answers.answerSource(a) +
        '</div>';
      const guide =
        (q.supplement ||
          QuestionBank.activeBank === 'bc' ||
          QuestionBank.activeBank === 'csa' ||
          Physics.isPhysicsBank(QuestionBank.activeBank)) &&
        a.images?.length
          ? Answers.solutionImages(id, a)
          : '';
      if (!r) return head + guide;
      return (
        head +
        Translation.englishStudyPoint(q, r) +
        (Language.english
          ? '<div class="mcReason"><p><b>Explanation</b>'
          : '<div class="mcReason"><p><b>解析</b>') +
        Translation.originalBilingual(r.why || '') +
        '</p>' +
        (r.trap
          ? '<p class="mcTrap"><b>' +
            (r.caution
              ? Language.english
                ? ' Note'
                : '题目说明'
              : Language.english
                ? 'Common mistake'
                : '易错点') +
            '</b>' +
            Translation.originalBilingual(r.trap) +
            '</p>'
          : '') +
        '</div>' +
        guide
      );
    }
    if (QuestionBank.activeBank === 'geo') return Geography.geoAnswer(q, a);
    const hasImages = Boolean(a.images?.length);
    const title = a.inferred
      ? Language.english
        ? 'Our solution'
        : '独立推导的参考解答'
      : ViewState.course === 'bc' && a.handwritten
        ? Language.english
          ? 'Handwritten solution'
          : '手写参考答案'
        : ViewState.course === 'csp'
          ? Language.english
            ? 'Create response & scoring guide'
            : 'Create 作答要点与评分标准'
          : hasImages
            ? Language.english
              ? 'Answer & scoring guide'
              : '参考答案与评分标准'
            : Language.english
              ? 'Sample solution'
              : '参考解答';
    const header =
      '<div class="answerRow"><b>' + title + '</b>' + Answers.answerSource(a) + '</div>';
    const scope = q.parts
      ? (Language.english
          ? '<p class="answerNote">Check only <strong>'
          : '<p class="answerNote">本次只核对 <strong>') +
        Dom.escape(q.parts) +
        '</strong>。</p>'
      : '';
    let body = '';
    if (a.answer)
      body +=
        '<div class="answerText"><b>' +
        (ViewState.course === 'csp'
          ? Language.english
            ? 'How to approach it'
            : '作答思路'
          : hasImages
            ? Language.english
              ? 'Another way to solve it'
              : '补充解答 · 根据题面推导'
            : Language.english
              ? 'Our solution · No official scoring guide included'
              : '根据题面推导，未附原评分卷') +
        '</b><p>' +
        Translation.originalBilingual(a.answer) +
        '</p></div>';
    if (ViewState.course === 'csp' && a.trap)
      body +=
        (Language.english
          ? '<p class="answerNote"><b>Common mistake </b>'
          : '<p class="answerNote"><b>易错点　</b>') +
        Translation.originalBilingual(a.trap) +
        '</p>';
    if (a.supplement26)
      body +=
        (Language.english
          ? '<div class="answerText"><b>Suggested approach · Unofficial</b><p>'
          : '<div class="answerText"><b>参考思路，非官方评分</b><p>') +
        Translation.originalBilingual(a.supplement26) +
        '</p></div>';
    if (hasImages) body += Answers.solutionImages(id, a);
    return header + scope + body;
  }

  // 只在本轮首次揭晓时判分。先锁定题号，防止看过答案再选或更改答案重复计入。
  static recordChoice(q, session) {
    if (q.book !== 'M' || !q.topics?.length || session.s.scope.k !== QuestionBank.activeBank) return;
    const revealed = (session.revealed ??= new Set());
    if (revealed.has(q.id)) return;
    revealed.add(q.id);
    const course = QuestionBank.activeBank;
    const a = App.data.answers?.[course + '-' + q.id];
    const chosen = session.picks?.[q.id];
    const count = q.multiple ? 2 : 1;
    if (!Array.isArray(chosen) || chosen.length !== count ||
        new Set(chosen).size !== count || chosen.some(v => !/^[A-E]$/.test(v)) ||
        !a || a.noGrade || a.inferred || a.handwritten || a.explanation?.caution ||
        q.reference || /不计分|存疑|不判分/.test(q.clarify || '') || (course === 'geo' && !a.url) ||
        (q.cbNew && !QuestionSources.dualBank()) ||
        typeof a.answer !== 'string' || !/^[A-E]{1,2}$/.test(a.answer) ||
        a.answer.length !== count || new Set(a.answer).size !== count ||
        (a.explanation?.verified && !a.corrected && a.explanation.verified !== a.answer)) return;

    const scope = session.s.scope;
    const topic = [scope.r?.id, scope.topic].find(id => q.topics.includes(id)) ||
      q.topics.find(id => id.startsWith((scope.zoneUnit || QuestionBank.primaryUnit(q)) + '.')) ||
      q.topics[0];
    ProgressStore.data.scores.push({
      id: ProgressStore.newId(), time: Date.now(), course, topic, ref: q.id,
      correct: [...chosen].sort().join('') === [...a.answer].sort().join(''),
    });
    ProgressStore.save();
    if (ViewState.page === 'overview') Insights.setRange(Insights.days);
  }

  static toggleCurrentAnswer() {
    if (
      ViewState.popup !== 'practice' ||
      !PracticeView.session ||
      PracticeView.session.s.scope.k !== QuestionBank.activeBank
    )
      return;
    const q = PracticeView.session.items[PracticeView.session.at],
      panel = Dom.byId('answerPanel'),
      bt = Dom.byId('answerToggle'),
      paper = Dom.byId('paperScroll');
    if (!panel || !bt || !paper || !q || QuestionBank.byId[q.id] !== q) return;
    const open = panel.hidden;
    if (open) {
      panel.dataset.before = String(paper.scrollTop);
      panel.innerHTML =
        Answers.renderAnswer(q) + Statistics.statExplain(q) + Statistics.statTrack(q);
      Answers.recordChoice(q, PracticeView.session);
      panel.hidden = false;
      Translation.translateNotes(panel);
      panel.scrollTop = 0;
      if (q.book !== 'M') {
        // Bring just the answer into view without moving the map underneath.
        const delta = panel.getBoundingClientRect().top - paper.getBoundingClientRect().top;
        paper.scrollTop += delta - 10;
      }
    } else {
      panel.hidden = true;
      panel.innerHTML = '';
      if (q.book !== 'M') paper.scrollTop = Number(panel.dataset.before) || 0;
    }
    bt.setAttribute('aria-expanded', String(open));
    bt.innerHTML = open
      ? Dom.icon('eyeOff', 17) + (Language.english ? 'Hide answer' : '隐藏答案')
      : Dom.icon('eye', 17) + (Language.english ? 'Show answer' : '显示答案');
  }
}
