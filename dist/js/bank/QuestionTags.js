/** 组合原卷、旧版、长题干和 BC only 等题目标签。 */
class QuestionTags {
  static badges(q) {
    return ReleasedExams.cbBadge(q) + QuestionTags.existingBadge(q) + LongQuestions.longBadge(q);
  }

  static existingBadge(q) {
    if (QuestionSources.dualBank()) return QuestionSources.extraOrigin(q);
    if (q.historical || (q.cbNew && Physics.isPhysicsBank()))
      return q.historical
        ? Language.english
          ? '<span class="edTag">Older topics</span>'
          : '<span class="edTag">旧纲拓展</span>'
        : '';
    return QuestionTags.itemTag(q);
  }

  static itemTag(q) {
    return q.legacyOnly
      ? Language.english
        ? '<span class="edTag">Older topics</span>'
        : '<span class="edTag">旧纲拓展</span>'
      : Physics.isPhysicsBank()
        ? Physics.physicsBadge(q)
        : ViewState.course === 'bc' && Calculus.calcOnly(q)
          ? '<span class="bcBadge">BC only</span>'
          : '';
  }
}
