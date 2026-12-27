/** 新旧版来源、题号别名和版本标签。 */
class QuestionSources {
  static dualBank(k = ViewState.course) {
    return k === 'em' || k === 'csa' || k === 'mech';
  }

  static extraOrigin(q) {
    const tags = [];
    if (q.historical || q.legacyOnly) tags.push(Language.english ? 'Older topics' : '旧纲拓展');
    if (QuestionSources.dualBank() && App.data.answers[ViewState.course + '-' + q.id]?.noGrade)
      tags.push(Language.english ? 'Not scored' : '不计分');
    if (q.modern)
      tags.push(
        q.legacy
          ? Language.english
            ? 'Both editions'
            : '新旧共有'
          : Language.english
            ? '2026 edition'
            : '2026 新版',
      );
    else if (q.legacy) tags.push(Language.english ? 'Older edition' : '旧版');
    if (q.sample && !q.cb) tags.push(Language.english ? 'Official sample' : '官方样题');
    if (q.progress) tags.push(Language.english ? 'Progress check' : '进度检测');
    return [...new Set(tags)]
      .map(
        (t) =>
          '<span class="edTag' +
          (q.modern && t.includes(Language.english ? 'New edition' : '新版') ? ' fresh' : '') +
          '">' +
          t +
          '</span>',
      )
      .join('');
  }

  static dualInfo() {
    let both = 0,
      added = 0,
      old = 0,
      other = 0;
    for (const q of QuestionBank.questions) {
      if (q.modern) {
        if (q.legacy) both++;
        else added++;
      } else if (q.legacy) old++;
      else other++;
    }
    const label =
      ViewState.course === 'mech'
        ? Language.english
          ? 'The older Mechanics bank includes past AP questions. After removing repeats, 607 of the 678 entries ' +
            'in the new edition remain. Answer choices can differ by edition. Where no scoring guide is ' +
            'available, you’ll see a suggested answer or method.'
          : '力学旧版含本次更新前收录的 CB 真题。新版 678 个题号去重后共 607 道。不同版本可能调整选项。评分册未覆盖的新增题标有推导选项或参考思路。'
        : ViewState.course === 'em'
          ? Language.english
            ? 'E&M questions follow Physics C Units 8–13. Lab questions have their own section. When there’s no ' +
              'scoring guide, we mark our suggested answers and tips.'
            : '电磁题按物理 C 的 U8–U13 分类，实验题单列。未附评分材料的题会标明推导答案或参考思路。'
          : Language.english
            ? 'Java questions are grouped into four units. Older topics are marked. Question images keep the ' +
              'original code and answer choices.'
            : '只收 Java 题，按四个单元归类。旧纲内容单独标识，程序代码和原题选项保留在题图中。';
    return (
      '<div class="calcTools">' +
      Physics.editionPicker() +
      (Language.english
        ? '<details class="cspNote"><summary>What’s in each edition · '
        : '<details class="cspNote"><summary>版本与去重说明 · ') +
      (ViewState.course === 'mech' ? 'v12' : 'v11') +
      (Language.english ? '</summary><p>New edition ' : '</summary><p>新版 ') +
      (added + both) +
      (Language.english ? ' questions, older edition ' : ' 道，旧版 ') +
      (old + both) +
      (Language.english ? ' questions, including ' : ' 道，其中 ') +
      both +
      (Language.english
        ? ' in both editions. Select “New questions only” to see '
        : ' 道新旧共有。选「仅新版新增」可找到 ') +
      added +
      (Language.english
        ? ' questions that appear only in the new edition.'
        : ' 道未在旧版匹配到的题。') +
      (other
        ? (Language.english ? 'Another ' : '另有 ') +
          other +
          (Language.english ? ' questions have no edition listed.' : ' 道未归入新旧两版的题目。')
        : '') +
      (Language.english
        ? '</p><p>Each question appears once. You’ll find other sources below it. Use the answer choices you see here.'
        : '</p><p>同题只抽一次，其他出处保留在题目下方。以网页实际展示的选项为准。') +
      label +
      (Language.english
        ? '</p><p>For MCQs, the percentage shows how much of the exam covers that unit. For FRQs, we count how ' +
          'many years the first topic appeared in similar past questions. Use this to plan your review. It ' +
          'can’t tell you which questions will appear on your exam.</p></details></div>'
        : '</p><p>选择题显示考纲单元权重。解答题按本站收录的同类型 CB 真题，统计该题首个考点出现过的年份数。仅供复习排序，不能预测某道题的命中率。</p></details></div>')
    );
  }

  static dualFrequency(q) {
    if (q.historical || q.legacyOnly) return Language.english ? 'Older topics' : '旧纲拓展';
    if (q.book === 'M') return Physics.physicsFrequency(q);
    return q.cbYears
      ? (Language.english ? 'Topic appeared in ' : '同考点真题 · ') +
          q.cbYears +
          (Language.english ? ' years' : ' 年')
      : Language.english
        ? 'No past exam data'
        : '同考点考频待定';
  }

  static mechAlias(x) {
    return Object.hasOwn(App.data.mechAliases || {}, x) ? App.data.mechAliases[x] : x;
  }

  static emAlias(x) {
    return Object.hasOwn(App.data.emAliases || {}, x) ? App.data.emAliases[x] : x;
  }

  static preserveSet(z) {
    const a = z.items.map(QuestionBank.canonicalRef);
    if (
      (ViewState.course === 'em' || ViewState.course === 'mech') &&
      a.length !== new Set(a).size &&
      Number.isInteger(z.at) &&
      a[z.at]
    ) {
      z.items = [...new Set(a)];
      z.at = z.items.indexOf(a[z.at]);
    } else z.items = a;
  }

  static pageRef(q) {
    return (
      (Language.english ? 'p. ' : '第 ') +
      q.page +
      (q.end && q.end !== q.page ? '–' + q.end : '') +
      (Language.english ? ' ' : ' 页')
    );
  }

  static displayId(q) {
    return q.id;
  }

  static drivePage(q) {
    return q.drive.only
      ? (Language.english ? 'p. ' : '第 ') +
          q.drive.only.join('、') +
          (Language.english ? ' ' : ' 页')
      : QuestionSources.pageRef(q.drive);
  }
}
