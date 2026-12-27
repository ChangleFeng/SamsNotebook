/** 题库页的搜索、课程范围、题型与过滤条件。 */
class CatalogFilters {
  static catalogPrefs = new Map();
  static catalogSize = 12;

  static catalogState() {
    if (!CatalogFilters.catalogPrefs.has(ViewState.course))
      CatalogFilters.catalogPrefs.set(ViewState.course, {
        cb: false,
        cbYear: '',
        cbTrack: '',
        cbForm: '',
        kind: 'M',
        unit: 0,
        topic: '',
        level: '',
        text: '',
        status: '',
        offset: 0,
        qty: 3,
      });
    return CatalogFilters.catalogPrefs.get(ViewState.course);
  }

  static courseKinds() {
    return ViewState.course === 'csa'
      ? {
          M: Language.english ? 'MCQ' : '选择题 MCQ',
          F: Language.english ? 'Java FRQ' : 'Java 编程 FRQ',
          H: Language.english ? 'Harder MCQs' : '综合难题 MCQ',
        }
      : ViewState.course === 'bc'
        ? Labels.calcKinds
        : ViewState.course === 'geo'
          ? Labels.geoKinds
          : ViewState.course === 'csp'
            ? Labels.cspKinds
            : Labels.catalogTypes;
  }

  static catalogBook(k) {
    return ['L', 'H', 'S', 'D', 'P'].includes(k) ? 'M' : k;
  }

  static catalogKind(q, k) {
    return ViewState.course === 'geo'
      ? Geography.geoKind(q, k)
      : k === 'S'
        ? q.book === 'M' && !q.multiple
        : k === 'D'
          ? q.book === 'M' && q.multiple
          : k === 'H'
            ? QuestionBank.toughIds.has(q.id)
            : k === 'L'
              ? q.book === 'M' && QuestionBank.labIds.has(q.id)
              : q.book === k;
  }

  static catalogQuery(q) {
    return [
      q.id,
      LongQuestions.longReason(q)
        ? (Language.english ? 'Long question ' : '长题干 ') + LongQuestions.longReason(q)
        : '',
      q.cb
        ? (Language.english ? 'Past AP exams ' : 'CB 历年真题 ') +
          q.cb.map(ReleasedExams.cbName).join(' ')
        : '',
      q.method,
      q.group,
      Language.lexicon[q.method],
      Language.lexicon[q.group],
      ...(Physics.isPhysicsBank() || QuestionSources.dualBank()
        ? [
            q.historical ? (Language.english ? 'Older topics' : '旧纲拓展') : '',
            q.modern && q.legacy ? (Language.english ? 'Both editions' : '新旧共有') : '',
            q.drive.section,
            QuestionBank.driveDocs[q.drive.src].name,
            (Language.english ? 'Questions ' : '原题') + q.drive.num,
            q.modern ? (Language.english ? '2026 edition' : '2026 new 新版') : '',
            q.legacy ? (Language.english ? 'Older edition' : '旧版') : '',
            ...(q.other || []).flatMap((o) => [
              QuestionBank.driveDocs[o.src]?.name,
              o.section,
              (Language.english ? 'Questions ' : '原题') + o.num,
            ]),
          ]
        : []),
      ...(ViewState.course === 'bc'
        ? [
            ...(q.goals || []),
            QuestionBank.driveDocs[q.drive.src].name,
            Calculus.calcOnly(q) ? 'BC only' : 'AB',
            (Language.english ? 'Questions ' : '原题') + q.drive.num,
          ]
        : []),
      ...(ViewState.course === 'geo'
        ? [
            ...q.goals,
            QuestionBank.driveDocs[q.drive.src].name,
            q.year,
            q.sample?.year,
            q.sample ? (Language.english ? 'AP sample' : 'CB 样题') : '',
            (Language.english ? 'Questions ' : '原题') + q.drive.num,
          ]
        : []),
      ...(ViewState.course === 'csp'
        ? [QuestionBank.driveDocs[q.drive.src].name, ...q.goals]
        : []),
      ...q.topics.flatMap((k) => [
        k,
        Language.bilingualSearch.get(Statistics.statLesson(k)),
        Statistics.statLesson(k).cn,
        Statistics.statLesson(k).en,
      ]),
    ]
      .join(' ')
      .toLowerCase();
  }

  static catalogScope() {
    const c = CatalogFilters.catalogState(),
      fmt = CatalogFilters.catalogBook(c.kind);
    const terms = c.text.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const exact = terms.length === 1 ? QuestionLookup.numLookup(terms[0]) : null;
    const progress = c.status ? ReviewLog.reviewLog() : [];
    const marked = new Map(progress.map((e) => [e.ref, e.value]));
    const qs = QuestionBank.questions
      .filter((q) => {
        if (!QuestionBank.isEligible(q)) return false;
        if (!ReleasedExams.cbMatches(q, c)) return false;
        if (
          !CatalogFilters.catalogKind(q, c.kind) ||
          (c.level && Number(c.level) !== q.difficulty)
        )
          return false;
        if (
          c.topic
            ? !q.topics.includes(c.topic)
            : c.unit && !QuestionBank.inPracticeUnit(q, c.unit)
        )
          return false;
        if (
          (c.status === 'wrong' && !(marked.get(q.id) < 2)) ||
          (c.status === 'done' && marked.get(q.id) !== 2) ||
          (c.status === 'fresh' && marked.has(q.id))
        )
          return false;
        if (exact) return exact === q;
        if (terms.length) {
          const data = CatalogFilters.catalogQuery(q);
          return terms.every((w) => data.includes(w));
        }
        return true;
      })
      .sort(Difficulty.difficultyCompare);
    const section = c.topic
      ? c.topic + ' ' + Statistics.statLesson(c.topic).cn
      : ViewState.course === 'csp'
        ? c.unit
          ? (Language.english ? 'Big idea ' : '大概念 ') + c.unit
          : Language.english
            ? 'All big ideas'
            : '全部大概念'
        : c.unit
          ? 'Unit ' + c.unit
          : Language.english
            ? 'All units'
            : '全部单元';
    return {
      k: ViewState.course,
      r: null,
      u: Physics.practiceUnit(c.unit),
      zone: 'catalog',
      zoneUnit: c.unit,
      f: fmt,
      topic: c.topic,
      catalogKey: JSON.stringify([
        c.kind,
        ...(c.cb ? ['CB', c.cbYear, c.cbForm, c.cbTrack] : []),
        c.topic,
        c.level,
        c.status,
        c.text.trim().toLowerCase(),
        ...(ViewState.course === 'geo' && c.kind === 'F' ? [c.year || '', c.form || ''] : []),
      ]),
      label:
        QuestionBank.bankName() +
        ' · ' +
        section +
        ' · ' +
        CatalogFilters.courseKinds()[c.kind] +
        (c.cb ? (Language.english ? ' · Past AP exam ' : ' · CB 真题 ') + (c.cbYear || '') : ''),
      qs,
    };
  }
}
