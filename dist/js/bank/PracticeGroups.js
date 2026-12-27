/** 综合难题、实验题和按单元分类的专项练习。 */
class PracticeGroups {
  static buildPracticeGroups() {
    QuestionBank.setsByZone =
      ViewState.course === 'csa'
        ? {
            hard: Calculus.calcZoneData().hard,
            frq: {
              name: Language.english ? 'Java FRQ' : 'Java 编程 FRQ',
              icon: 'booklet',
              book: 'F',
              desc: Language.english ? 'Practice programming by topic.' : '按知识点练习编程题。',
              rows: QuestionBank.questions.filter((q) => q.book === 'F'),
            },
          }
        : ViewState.course === 'bc'
          ? Calculus.calcZoneData()
          : ViewState.course === 'geo'
            ? Geography.geoZoneData()
            : ViewState.course === 'csp'
              ? ComputerScience.cspZoneData()
              : {
                  hard: {
                    name: Language.english ? 'Harder MCQs' : '综合难题 MCQ',
                    icon: 'target',
                    book: 'M',
                    desc:
                      ViewState.course === 'stats'
                        ? Language.english
                          ? 'Levels 4–5. Work through problems that take several steps or involve more than one condition.'
                          : '难度 4–5 级，练习多步计算、条件判断和综合推理。'
                        : Language.english
                          ? 'Levels 4–5. Practice choosing a model and putting several ideas together.'
                          : '难度 4–5 级，练习多步推理、模型选择或综合判断。',
                    rows: QuestionBank.questions.filter((q) => QuestionBank.toughIds.has(q.id)),
                  },
                  lab: {
                    name: Language.english ? 'Lab questions' : '实验题',
                    icon: 'flask',
                    book: 'E',
                    desc:
                      ViewState.course === 'stats'
                        ? Language.english
                          ? 'Practice random assignment, controls and matched pairs. Use the results to decide whether a treatment worked.'
                          : '练习随机分配、对照与配对设计，以及如何从实验数据判断处理效果。'
                        : Language.english
                          ? 'Practice setting up experiments, taking measurements and working with data. Pick MCQs or FRQs separately.'
                          : '练习实验设计、测量与数据分析。选择题和解答题分别抽取。',
                    rows: QuestionBank.questions.filter(
                      (q) => q.book === 'E' || QuestionBank.labIds.has(q.id),
                    ),
                  },
                  frq: {
                    name: Language.english ? 'FRQs by unit' : '分单元 FRQ',
                    icon: 'booklet',
                    book: 'F',
                    desc: Language.english
                      ? 'You’ll find each question in every unit it covers. It only appears once in a set. Lab FRQs have their own section.'
                      : '可从各关联单元找到同一道题，抽题时只计一次。实验 FRQ 单独练习。',
                    rows: QuestionBank.questions.filter((q) => q.book === 'F'),
                  },
                };
  }

  static zone = 'hard';
  static zoneUnit = 0;
  static labType = 'E';

  static zoneType() {
    return PracticeGroups.zone === 'lab'
      ? PracticeGroups.labType
      : QuestionBank.setsByZone[PracticeGroups.zone].book;
  }

  static sectionNav() {
    if (!QuestionBank.hasBank()) return '';
    return (
      (Language.english
        ? '<div class="sectionNav"><b>More practice</b><div>'
        : '<div class="sectionNav"><b>专项练习</b><div>') +
      Object.entries(QuestionBank.setsByZone)
        .map(([key, z]) =>
          Dom.button(
            'zone',
            Dom.icon(z.icon, 16) +
              '<span>' +
              z.name +
              '</span><small>' +
              z.rows.filter(QuestionBank.isEligible).length +
              '</small>',
            ViewState.page === 'practiceZone' && PracticeGroups.zone === key ? 'active' : '',
            key,
            z.name +
              ' · ' +
              z.rows.filter(QuestionBank.isEligible).length +
              (Language.english ? ' questions' : ' 道'),
          ),
        )
        .join('') +
      '</div></div>'
    );
  }

  static zoneScope() {
    let z = QuestionBank.setsByZone[PracticeGroups.zone],
      f = PracticeGroups.zoneType(),
      u = Physics.practiceUnit(PracticeGroups.zoneUnit);
    let qs = z.rows.filter(
      (q) =>
        QuestionBank.isEligible(q) &&
        (!PracticeGroups.zoneUnit || QuestionBank.inPracticeUnit(q, PracticeGroups.zoneUnit)) &&
        q.book === f,
    );
    return {
      k: ViewState.course,
      r: null,
      u,
      zone: PracticeGroups.zone,
      zoneUnit: PracticeGroups.zoneUnit,
      f,
      label:
        z.name +
        ' · ' +
        (u
          ? 'Unit ' + PracticeGroups.zoneUnit + ' ' + u.cn
          : Language.english
            ? 'All units'
            : '全部单元'),
      qs,
    };
  }

  static zoneView() {
    const z = QuestionBank.setsByZone[PracticeGroups.zone],
      scope = PracticeGroups.zoneScope(),
      f = PracticeGroups.zoneType(),
      rows = z.rows.filter((q) => QuestionBank.isEligible(q) && q.book === f);
    const counts = [
      rows.length,
      ...Courses.catalog[ViewState.course].units.map(
        (u) => rows.filter((q) => QuestionBank.inPracticeUnit(q, u.id)).length,
      ),
    ];
    const tabs =
      PracticeGroups.zone === 'lab'
        ? '<div class="labSwitch">' +
          ['E', 'M']
            .map(
              (b) =>
                '<button type="button" aria-pressed="' +
                (b === f) +
                '" data-act="labType" data-id="' +
                b +
                '">' +
                (b === 'E'
                  ? Language.english
                    ? 'Lab FRQ'
                    : '实验 FRQ'
                  : Language.english
                    ? 'Lab MCQ'
                    : '实验 MCQ') +
                '<span>' +
                z.rows.filter((q) => QuestionBank.isEligible(q) && q.book === b).length +
                '</span></button>',
            )
            .join('') +
          '</div>'
        : '';
    const selectors = counts
      .map((n, i) => {
        const code = i ? Number(Courses.catalog[ViewState.course].units[i - 1].id) : 0;
        return (
          '<button type="button" data-act="zoneUnit" data-id="' +
          code +
          '" aria-pressed="' +
          (PracticeGroups.zoneUnit === code) +
          '" ' +
          (!n ? 'disabled' : '') +
          '><span>' +
          (i ? 'Unit ' + code : Language.english ? 'All units' : '全部单元') +
          '<small>' +
          n +
          (Language.english ? ' questions</small></span><b>' : ' 道</small></span><b>') +
          Dom.escape(
            i
              ? Courses.catalog[ViewState.course].units[i - 1].cn
              : Language.english
                ? ' Mixed practice'
                : '跨单元练习',
          ) +
          '</b></button>'
        );
      })
      .join('');
    const cards = scope.qs
      .slice()
      .sort(Difficulty.difficultyCompare)
      .map((q) => {
        let main = QuestionBank.primaryUnit(q),
          tags = q.topics
            .slice()
            .sort((a, b) => Number(b.startsWith(main + '.')) - Number(a.startsWith(main + '.')));
        return (
          '<button type="button" class="zoneQuestion" data-act="zoneOpen" data-id="' +
          q.id +
          '"><span class="zNum">' +
          q.id +
          '</span><span class="zBody"><b>' +
          QuestionTags.badges(q) +
          'U' +
          main +
          ' · ' +
          Dom.escape(Language.text(q.group)) +
          '</b><small>' +
          tags
            .map((t) => Dom.escape(t + ' ' + Courses.byKey[ViewState.course + '-t-' + t].cn))
            .join('　') +
          (Language.english
            ? '</small></span><span class="zRate">Difficulty '
            : '</small></span><span class="zRate">难度 ') +
          q.difficulty +
          '/5</span>' +
          Dom.icon('right', 16) +
          '</button>'
        );
      })
      .join('');
    return (
      '<section class="card panel zonePanel"><div class="zoneHead"><span class="zoneIcon">' +
      Dom.icon(z.icon, 22) +
      '</span><div><h2>' +
      z.name +
      '</h2><p>' +
      z.desc +
      '</p></div></div>' +
      tabs +
      '<div class="zUnits' +
      (ViewState.course === 'stats' ||
      ViewState.course === 'geo' ||
      ViewState.course === 'csp' ||
      ViewState.course === 'bc'
        ? ' zStats'
        : '') +
      '">' +
      selectors +
      '</div>' +
      '<div class="zonePicker">' +
      DrawPicker.picker(RandomDraw.createDraw(scope, undefined, f)) +
      (Language.english
        ? '</div><div class="zoneRoster"><div class="pair"><h3>Questions</h3><small>'
        : '</div><div class="zoneRoster"><div class="pair"><h3>原题目录</h3><small>') +
      scope.qs.length +
      (Language.english ? ' questions</small>' : ' 道</small>') +
      Difficulty.sortField('zoneSort') +
      '</div>' +
      cards +
      '</div></section>'
    );
  }

  static handleZone(act, id) {
    if (act === 'zone' && Object.hasOwn(QuestionBank.setsByZone, id)) {
      PracticeGroups.zone = id;
      PracticeGroups.zoneUnit = 0;
      ViewState.page = 'practiceZone';
      Layout.render();
    } else if (
      act === 'zoneUnit' &&
      ViewState.page === 'practiceZone' &&
      /^[0-9]{1,2}$/.test(id) &&
      (!Number(id) || Physics.practiceUnit(id))
    ) {
      PracticeGroups.zoneUnit = Number(id);
      Layout.render();
    } else if (
      act === 'labType' &&
      ViewState.page === 'practiceZone' &&
      PracticeGroups.zone === 'lab' &&
      ['E', 'M'].includes(id)
    ) {
      PracticeGroups.labType = id;
      if (PracticeGroups.zoneUnit && !PracticeGroups.zoneScope().qs.length)
        PracticeGroups.zoneUnit = 0;
      Layout.render();
    } else if (
      act === 'zoneOpen' &&
      ViewState.page === 'practiceZone' &&
      Object.hasOwn(QuestionBank.byId, id)
    ) {
      const s = PracticeGroups.zoneScope();
      PracticeView.beginPractice(RandomDraw.createDraw(s, 1, s.f), [], QuestionBank.byId[id]);
      return;
    } else return;
    if (act === 'zone') window.scrollTo?.(0, 0);
  }
}
