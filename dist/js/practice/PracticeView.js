/** 显示原卷截图、题目标签和翻页按钮。 */
class PracticeView {
  static session = null;

  static imageUrls(q) {
    return (
      StudyGuides.staticAssets[
        'plate-' +
          (QuestionBank.activeBank === 'mech' ? '' : QuestionBank.activeBank + '-') +
          q.id
      ] || []
    );
  }

  static beginPractice(s, avoid = [], exact = null) {
    const pool = RandomDraw.candidates(s);
    if (exact && !pool.includes(exact)) return;
    const n = exact ? 1 : s.n;
    if (!DrawPicker.sizeOK(n, pool.length)) {
      Dom.notify(DrawPicker.limitMsg(pool.length));
      return;
    }
    DrawHistory.readDraws();
    const items = exact
      ? [exact]
      : RandomDraw.pickSet(pool, n, DrawHistory.recent, avoid).sort(Difficulty.difficultyCompare);
    if (!items.length) return;
    PracticeView.session = {
      s: {
        ...s,
        n,
      },
      items,
      at: 0,
      label: DrawPicker.labelFor(s),
    };
    DrawHistory.trackSet(items);
    DrawHistory.storeSet();
    PracticeView.render();
    if (!s.scope.zone) RandomDraw.formatChoice.set(RandomDraw.scopeId(s.scope), s.format);
    DrawPicker.refreshPicker();
    return items.length;
  }

  static render() {
    const { items, at, label, s } = PracticeView.session,
      q = items[at],
      doc = QuestionBank.driveDocs[q.drive.src];
    const src = QuestionSources.drivePage(q),
      urls = PracticeView.imageUrls(q),
      num = at + 1;
    const embedded = ViewState.course === 'geo' && Geography.geoFirstPages[q.id];
    let panels = q.reference
      ? ReleasedExams.cbReference(q)
      : urls.length
        ? urls
            .map(
              (u, i) =>
                '<img ' +
                (embedded?.[i] ? 'srcset="' + embedded[i] + ' 1x" ' : '') +
                'src="' +
                u +
                (Language.english ? '" alt="Question ' : '" alt="第 ') +
                num +
                (Language.english ? ' image, part ' : ' 题原卷图，第 ') +
                (i + 1) +
                (Language.english ? ' of ' : ' 部分，共 ') +
                urls.length +
                (Language.english ? ' parts">' : ' 部分">'),
            )
            .join('')
        : Language.english
          ? '<p>Can’t load the image. Use the exam link below.</p>'
          : '<p>原图未加载，请点击下方的原卷链接。</p>';
    const x = items.length,
      which =
        x <= 50
          ? '<div class="jumps">' +
            items
              .map((_, i) =>
                Dom.button(
                  'gotoQuestion',
                  i + 1 + '',
                  i === at ? 'current' : '',
                  i,
                  (Language.english ? 'Question ' : '第 ') +
                    (i + 1) +
                    (Language.english ? ' ' : ' 题'),
                ),
              )
              .join('') +
            '</div>'
          : (Language.english
              ? '<label class="goIndex">Go to question <input id="jumpNumber" type="number" min="1" max="'
              : '<label class="goIndex">跳至第 <input id="jumpNumber" type="number" min="1" max="') +
            x +
            '" value="' +
            num +
            (Language.english ? '">  ' : '"> 题 ') +
            Dom.button('jumpIndex', Language.english ? 'Go' : '跳转', 'text') +
            '</label>';
    let head =
      '<div class="practiceLead"><b>' +
      Dom.escape(label) +
      '</b>' +
      (x > 1 ? which : '') +
      '</div>';
    const caption =
      '<div class="paperLabel"><b>' +
      QuestionSources.displayId(q) +
      '</b>' +
      QuestionTags.badges(q) +
      (q.parts
        ? (Language.english ? '<span>Selected parts ' : '<span>选做 ') +
          Dom.escape(q.parts) +
          '</span>'
        : '') +
      '<span>' +
      Labels.formats[q.book] +
      '</span>' +
      (ViewState.course === 'geo' && q.cb
        ? ''
        : '<span>' + Dom.escape(Language.text(q.group)) + '</span>') +
      (Language.english ? '<span>Difficulty ' : '<span>难度 ') +
      q.difficulty +
      '/5</span><span>' +
      (QuestionSources.dualBank()
        ? QuestionSources.dualFrequency(q)
        : q.legacyOnly
          ? Language.english
            ? 'Older topics'
            : '旧纲拓展'
          : Physics.isPhysicsBank()
            ? Physics.physicsFrequency(q)
            : ViewState.course === 'geo'
              ? Geography.geoBadge(q)
              : q.chance
                ? ['csp', 'bc'].includes(ViewState.course)
                  ? (Language.english ? 'How often it’s tested · ' : 'AP 同类考查 · ') +
                    Dom.escape(Language.text(q.chance))
                  : ViewState.course === 'stats'
                    ? (Language.english ? 'Fall final estimate · ' : '上学期期末考查可能性 · ') +
                      Dom.escape(Language.text(q.chance))
                    : (Language.english ? 'Final exam ' : '期末同类 ') +
                      Dom.escape(Language.text(q.chance)) +
                      (Language.english ? '(estimate)' : '（原估）')
                : Language.english
                  ? 'No estimate yet'
                  : '考查概率待定') +
      '</span>' +
      (q.web && urls.length > 1
        ? (Language.english ? '<span>Full exam ' : '<span>原卷共 ') +
          urls.length +
          (Language.english ? ' pages</span>' : ' 页</span>')
        : '') +
      '<span class="zoomTip">' +
      (q.reference
        ? Language.english
          ? 'Exam page'
          : '原卷定位'
        : (q.web ? (Language.english ? 'Exam image · ' : '原卷截图 · ') : '') +
          (Language.english ? 'Click to zoom' : '点图放大')) +
      '</span>' +
      '</div>';
    let det =
      (Language.english
        ? '<details class="paperExtra"><summary>Topic & how to solve it</summary><div>'
        : '<details class="paperExtra"><summary>考点与解法分类</summary><div>') +
      Dom.escape(Language.text(q.method)) +
      '</div><small>' +
      q.topics
        .map((k) => Dom.escape(k + ' ' + Courses.byKey[ViewState.course + '-t-' + k].cn))
        .join(' · ') +
      '</small></details>';
    if (
      Physics.isPhysicsBank() ||
      QuestionSources.dualBank() ||
      ViewState.course === 'csp' ||
      ViewState.course === 'geo' ||
      ViewState.course === 'bc'
    )
      det = det.replace(
        '</details>',
        '<small>' +
          Dom.escape((q.goals || []).join(' · ')) +
          '</small><small>' +
          Dom.escape(Language.text(q.basis || '')) +
          '</small></details>',
      );
    let body =
      '<div class="paperScroll" id="paperScroll">' +
      caption +
      ReleasedExams.cbSources(q) +
      (Language.english
        ? '<div class="paperImages" id="paperZoom" role="button" tabindex="0" aria-pressed="false" ' +
          'data-act="paperZoom" aria-label="Zoom in or out" title="Tap to zoom in. Tap again to zoom out.">'
        : '<div class="paperImages" id="paperZoom" role="button" tabindex="0" aria-pressed="false" ' +
          'data-act="paperZoom" aria-label="放大或还原原题图片" title="点一下放大，再点还原">') +
      panels +
      '</div>' +
      (q.clarify ? '<small>' + Dom.escape(Language.text(q.clarify)) + '</small>' : '') +
      ComputerScience.cspOptions(q) +
      (q.web ? Geography.geoReader(q, doc) : '') +
      (q.book === 'M' ? '' : Answers.answerPanel(q)) +
      det +
      Difficulty.difficultyGuide(q) +
      '<div class="sourceJump">' +
      (ViewState.course === 'geo'
        ? Geography.geoLinks(q, doc)
        : Dom.externalLink(
            doc.url + '#page=' + q.drive.page,
            Dom.escape(Language.text(doc.name)) +
              (q.drive.section ? ' · ' + Dom.escape(Language.text(q.drive.section)) : '') +
              ' · ' +
              src +
              (Language.english ? ' · Question ' : ' · 原题 ') +
              Dom.escape(q.drive.num),
            'text',
          )) +
      (ViewState.course === 'bc' ||
      ViewState.course === 'csa' ||
      Physics.isPhysicsBank() ||
      ViewState.course === 'mech' ||
      ViewState.course === 'stats'
        ? Calculus.calcSourceLinks(q)
        : ViewState.course === 'csp'
          ? ComputerScience.cspSourceLinks(q)
          : '') +
      (ViewState.course === 'stats' && q.drive.src === 'D6'
        ? Language.english
          ? '<small>The original file includes the scoring guide. Your practice images and PDF show only the questions.</small>'
          : '<small>原卷后面含评分说明，练习图和导出的 PDF 只保留题目。</small>'
        : '') +
      (ViewState.course === 'mech' && q.id === 'M080'
        ? Language.english
          ? '<small>We resized the force diagram to fit the page.</small>'
          : '<small>原卷中超出页边的受力图已等比例排回题内。</small>'
        : '') +
      '</div></div>';
    let nav =
      x > 1
        ? '<div class="pn"><button class="light" data-act="stepPaper" data-id="-1" ' +
          (!at ? 'disabled' : '') +
          '>' +
          Dom.icon('left', 15) +
          (Language.english
            ? 'Previous</button><button class="primary" data-act="stepPaper" data-id="1" '
            : '上一题</button><button class="primary" data-act="stepPaper" data-id="1" ') +
          (num === x ? 'disabled' : '') +
          (Language.english ? '>Next' : '>下一题') +
          Dom.icon('right', 15) +
          '</button></div>'
        : '';
    let other =
      '<div class="pActions">' +
      Answers.answerButton() +
      Dom.button(
        'savePractice',
        Dom.icon('download', 16) +
          (Language.english ? 'Download PDF' : DrawPicker.scopeTitle(s) + ' 试卷 PDF'),
        'light',
      ) +
      (s && !s.offline
        ? Dom.button(
            'repeatSet',
            Dom.icon('shuffle', 16) +
              (x > 1
                ? Language.english
                  ? 'Try a new set'
                  : '再抽一组'
                : Language.english
                  ? 'Try another'
                  : '再抽一道'),
            x > 1 ? 'light' : 'primary',
          )
        : '') +
      '</div>';
    let footer =
      (q.book === 'M' ? Answers.answerPanel(q) : '') +
      '<div class="paperFoot">' +
      nav +
      other +
      '</div>';
    Dialogs.modal(
      'practice',
      DrawPicker.scopeTitle(s) + (Language.english ? ' Practice ' : ' 练习　') + num + ' / ' + x,
      head + body + footer,
      'practiceBox',
    );
    Dom.byId('paperScroll').scrollTop = 0;
    document.querySelector('.jumps .current')?.scrollIntoView?.({
      block: 'nearest',
      inline: 'nearest',
    });
  }

  static setPaper(i) {
    if (
      !PracticeView.session ||
      !Number.isInteger(i) ||
      i < 0 ||
      i >= PracticeView.session.items.length
    )
      return;
    const delta = i - PracticeView.session.at;
    PracticeView.session.at = i;
    DrawHistory.storeSet();
    PracticeView.render();
    if (!ViewState.selectedRow && ViewState.page === 'catalog') CatalogActions.catalogRefresh();
    if (delta) Dom.byId('paperScroll').classList.add(delta > 0 ? 'goRight' : 'goLeft');
  }
}
