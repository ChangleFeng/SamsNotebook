/** 微积分 AB 和 BC 的知识点、筛选开关和题源规则。 */
class Calculus {
  static bcMapOnly(row) {
    return !!(row?.bcOnly || row?.t?.bcOnly);
  }

  static bcMapBadge(row) {
    return Calculus.bcMapOnly(row) ? '<span class="bcBadge">BC only</span>' : '';
  }

  static bcMapSuffix(row) {
    return Calculus.bcMapOnly(row) ? ' · BC only' : '';
  }

  static calcAlias(x) {
    return (
      {
        M342: 'M340',
        M2163: 'M2166',
        M1831: 'M1840',
      }[x] || x
    );
  }

  static calcModeKey;
  static abOnly = false;

  static calcRestricted() {
    return ViewState.course === 'bc' && Calculus.abOnly;
  }

  // 同时检查题目标记和考纲中仅 BC 适用的知识点。
  static calcOnly(q) {
    return Boolean(q.bcOnly || q.topics.some((id) => Courses.byKey['bc-t-' + id]?.bcOnly));
  }

  static calcTopicTag(t) {
    return ViewState.course === 'bc' && t.bcOnly ? ' · BC only' : '';
  }

  static calcChoiceLetters(q) {
    return Number(q.options ?? q.optionCount) === 4 ? 'ABCD' : 'ABCDE';
  }

  static calcZoneData() {
    return {
      hard: {
        name: Language.english ? 'Harder MCQs' : '综合难题 MCQ',
        icon: 'target',
        book: 'M',
        desc: Language.english
          ? 'Practice harder MCQs that involve several steps, graphs or more than one method.'
          : '练习需要多步推理、识图或综合选法的高难度选择题。',
        get rows() {
          return QuestionBank.questions.filter(
            (q) =>
              q.book === 'M' && QuestionBank.toughIds.has(q.id) && QuestionBank.isEligible(q),
          );
        },
      },
      frq: {
        name: Language.english ? 'FRQs by unit' : '分单元 FRQ',
        icon: 'booklet',
        book: 'F',
        desc: Language.english
          ? 'Find questions by unit. Questions that cover more than one unit only appear once in a practice set.'
          : '按相关单元找题。跨单元题会出现在相关单元，合并抽题时每题只计一次。',
        get rows() {
          return QuestionBank.questions.filter(
            (q) => q.book === 'F' && QuestionBank.isEligible(q),
          );
        },
      },
    };
  }

  static calcToggle() {
    if (Physics.isPhysicsBank() || QuestionSources.dualBank() || ViewState.course === 'stats')
      return Physics.editionPicker();
    if (ViewState.course !== 'bc') return '';
    return (
      '<div class="calcFilter"><button type="button" data-act="calcToggle" aria-pressed="' +
      Calculus.abOnly +
      '"><span class="calcBox" aria-hidden="true">' +
      (Calculus.abOnly ? Dom.icon('ok', 15) : '') +
      (Language.english ? '</span>AB only</button>' : '</span>只抽 AB</button>') +
      '<span>' +
      (Calculus.abOnly
        ? Language.english
          ? 'Questions with BC-only parts are hidden'
          : '已排除含 BC 专属小问的整题'
        : Language.english
          ? 'Includes AB and BC questions'
          : '当前可抽 AB 和 BC 全部内容') +
      '</span></div>'
    );
  }

  static calcBankInfo() {
    const only = QuestionBank.questions.filter(Calculus.calcOnly).length;
    return (
      '<div class="calcTools">' +
      Calculus.calcToggle() +
      (Language.english
        ? '<details class="cspNote"><summary>What’s included</summary><p>Total '
        : '<details class="cspNote"><summary>题目范围与标记</summary><p>共 ') +
      QuestionBank.questions.length +
      (Language.english ? ' questions, AB students can try ' : ' 道原题，AB 可练 ') +
      (QuestionBank.questions.length - only) +
      (Language.english ? ' questions, BC only ' : ' 道，BC only ') +
      only +
      (Language.english
        ? ' questions. We check every part of each question. AB practice also includes questions from BC exams ' +
          'that cover AB topics only.</p>'
        : ' 道。根据整题考点区分范围，来自 BC 试卷的共通题也能在 AB 模式下抽到。</p>') +
      (Language.english
        ? '<p>“AB only” applies to questions, practice sets and review. Your progress stays saved. The map ' +
          'always includes all BC topics. We estimate difficulty from the steps needed to solve a question and ' +
          'only show exam estimates when we have enough data.</p></details></div>'
        : '<p>「只抽 AB」适用于本课程的题库、知识地图抽题、专项和错题重练。切换范围会保留记录，知识地图始终显示完整 BC 考纲。难度按解题步骤估计，考查概率缺少依据时标为待定。</p></details></div>')
    );
  }

  static calcModeChange() {
    if (ViewState.course !== 'bc' || !['', 'drawOptions', 'learn'].includes(ViewState.popup))
      return;
    Calculus.abOnly = !Calculus.abOnly;
    try {
      localStorage.setItem(Calculus.calcModeKey, Calculus.abOnly ? '1' : '0');
    } catch {
      Dom.notify(
        Language.english
          ? 'This change only lasts until you close the page.'
          : '当前浏览器无法保存设置，本次切换仍有效。',
      );
    }
    CatalogFilters.catalogState().offset = 0;
    KnowledgeMap.topicSizes.clear();
    // Refresh the counts behind the overlay, keeping the selected topic and unit.
    Layout.refresh();
    if (ViewState.popup === 'drawOptions' && DrawPicker.selection) {
      DrawPicker.selection.scope = RandomDraw.basePickerScope();
      DrawPicker.showDrawOptions();
    }
    if (ViewState.popup === 'learn') ReviewPlan.showPlan();
    document
      .querySelector(
        (ViewState.popup ? '#dialog' : ViewState.selectedRow ? '#sheet' : '#page') +
          ' [data-act="calcToggle"]',
      )
      ?.focus?.({
        preventScroll: true,
      });
  }

  static calcNoMatch(scope) {
    const topic = scope.r?.t || scope.r || Statistics.statLesson(scope.topic);
    const u = scope.zoneUnit || (!scope.r && !scope.zone ? scope.u?.id : null);
    const only =
      topic?.bcOnly ||
      (u && Courses.catalog.bc.units[Number(u) - 1]?.topics.every((t) => t.bcOnly));
    return only
      ? Language.english
        ? 'This topic is BC only. Turn off “AB only” to practice it.'
        : '这个模块属于 BC only。关闭「只抽 AB」即可练习。'
      : Language.english
        ? 'No AB questions match. Try another topic or question type, or turn off “AB only”.'
        : '当前条件下没有可抽的 AB 题目。可更换考点、题型或关闭「只抽 AB」。';
  }

  static calcSourceLinks(q) {
    return (q.other || [])
      .filter((d) => QuestionBank.driveDocs[d.src]?.url)
      .map((d) =>
        Dom.externalLink(
          QuestionBank.driveDocs[d.src].url + '#page=' + d.page,
          (Language.english ? 'Also appears in · ' : '同题 · ') +
            Dom.escape(Language.text(QuestionBank.driveDocs[d.src].name)) +
            (d.section ? ' · ' + Dom.escape(Language.text(d.section)) : '') +
            (Language.english ? ' p. ' : ' 第 ') +
            Dom.escape(d.num) +
            (Language.english ? ' questions · ' : ' 题 · ') +
            QuestionSources.pageRef(d),
          'text',
        ),
      )
      .join('');
  }

  static calcAnswerSource(a) {
    const url = a.url || QuestionBank.driveDocs[a.src]?.url;
    if (!url) return '';
    const ref = a.page
      ? ' · ' +
        QuestionSources.pageRef({
          ...a,
          end: a.end || a.page,
        })
      : '';
    return Dom.externalLink(
      url + (a.page ? '#page=' + a.page : ''),
      (a.handwritten
        ? Language.english
          ? 'Handwritten answer'
          : '手写参考'
        : a.inferred
          ? Language.english
            ? 'Source'
            : '题目来源'
          : Language.english
            ? 'Scoring guide'
            : '评分卷') +
        (a.num ? (Language.english ? ' · Question ' : ' · 原题 ') + Dom.escape(a.num) : '') +
        ref,
      'text keyLink',
    );
  }

  static calcUnverified(q, a, id) {
    const link = a && Calculus.calcAnswerSource(a),
      doc = QuestionBank.driveDocs[q.drive.src];
    const original = Dom.externalLink(
      doc.url + '#page=' + q.drive.page,
      (Language.english ? 'View exam · ' : '查看原卷 · ') + QuestionSources.drivePage(q),
      'text keyLink',
    );
    const images = a?.images?.length ? Answers.solutionImages(id, a) : '';
    return (
      '<div class="answerRow"><b>' +
      (images
        ? a.handwritten
          ? Language.english
            ? 'Handwritten solution'
            : '手写参考答案'
          : Language.english
            ? 'Exam scoring guide'
            : '原卷评分资料'
        : Language.english
          ? 'Answer not confirmed'
          : '暂未核实答案') +
      '</b>' +
      (link || original) +
      '</div>' +
      images +
      (images
        ? ''
        : Language.english
          ? '<p class="answerNote">We haven’t confirmed the answer yet, so your choice won’t be marked right or wrong.</p>'
          : '<p class="answerNote">这道题暂时没有核实过的答案，所选选项不会自动判分。</p>')
    );
  }

  // 恢复本机保存的状态。
  static restore() {
    Calculus.calcModeKey = QuestionBank.bankKey('bc') + '.abOnly';
    try {
      Calculus.abOnly = localStorage.getItem(Calculus.calcModeKey) === '1';
    } catch {}
  }
}
