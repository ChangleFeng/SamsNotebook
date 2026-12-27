/** 统计、人文地理和 CSP 的长题干、长选项筛选。 */
class LongQuestions {
  static readCourses = ['stats', 'csp', 'geo'];

  // 题干长或选项长都计入阅读量标签。
  static longReason(q) {
    return q?.book === 'M' && LongQuestions.readCourses.includes(ViewState.course)
      ? Labels.readLabels[q.longRead] || ''
      : '';
  }

  static longBadge(q) {
    const why = LongQuestions.longReason(q);
    return why
      ? '<span class="longReadTag" title="' +
          why +
          (Language.english ? '">Long question</span>' : '">长题干</span>')
      : '';
  }

  static canReadFilter(f) {
    return (
      LongQuestions.readCourses.includes(ViewState.course) &&
      (!f.kind || CatalogFilters.catalogBook(f.kind) === 'M')
    );
  }

  static longReadFilter(s) {
    if (s.chosen || !LongQuestions.canReadFilter(s.filter)) return '';
    return (
      '<button type="button" class="pkLong" aria-pressed="' +
      s.filter.longOnly +
      (Language.english
        ? '" data-act="pkLong" aria-label="Long questions only" title="Show MCQs with long questions, passages ' +
          'or answer choices"><span class="pkLongTick">'
        : '" data-act="pkLong" aria-label="只看长题干" title="只筛选择题，题干、共用材料或选项较长均计入"><span class="pkLongTick">') +
      Dom.icon('ok', 14) +
      (Language.english
        ? '</span>Long questions only<small>Includes long choices</small></button>'
        : '</span>只看长题干<small>含长选项</small></button>')
    );
  }
}
