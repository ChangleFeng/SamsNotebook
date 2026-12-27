/** 课程切换、主题搜索与匹配列表。 */
class Search {
  static courseModal() {
    Dialogs.modal(
      'courses',
      Language.english ? 'Switch courses' : '切换课程',
      '<div class="coursegrid">' +
        Courses.courseIds
          .map((k) => {
            let c = Courses.catalog[k];
            return Dom.button(
              'course',
              '<span class="symbol">' +
                Dom.icon(c.icon, 22) +
                '</span><span class="linebody"><b>' +
                Dom.escape(c.name) +
                '</b><small class="courseAlias">' +
                Dom.escape(c.en) +
                '</small><small>' +
                c.units.length +
                (k === 'csp'
                  ? Language.english
                    ? ' big ideas'
                    : ' 个大概念'
                  : Language.english
                    ? ' units'
                    : ' 个单元') +
                ' · ' +
                Levels.count(c.ts) +
                ' / ' +
                c.ts.length +
                (Language.english
                  ? ' Topics rated</small></span>'
                  : ' 主题已评级</small></span>') +
                (k === ViewState.course ? Dom.icon('ok') : ''),
              k === ViewState.course ? 'chosen' : '',
              k,
            );
          })
          .join('') +
        '</div>',
      'wide',
    );
  }

  static searchResults(str) {
    let s = str.trim().toLowerCase(),
      c = Courses.catalog[ViewState.course],
      matches = (s ? c.rows : c.ts)
        .filter(
          (r) =>
            !s ||
            [
              r.id,
              Language.bilingualSearch.get(r),
              r.cn,
              r.en,
              r.group,
              r.goal,
              r.insight,
              r.type === 't' && r.bcOnly ? 'BC only 仅 BC 仅BC' : '',
              r.recall ? Object.values(r.recall).join(' ') : '',
              r.key === 'stats-t-3.8'
                ? Language.english
                  ? 'Type I error Type II error Type 1 error Type 2 error 第一类错误 第二类错误 功效 power false positive false negative'
                  : 'Type I error Type II error Type 1 error Type 2 error 第一类错误 第二类错误 功效 power 假阳性 假阴性'
                : '',
              ProgressStore.data.notes[r.key]?.text,
            ]
              .join(' ')
              .toLowerCase()
              .includes(s),
        )
        .sort((a, b) => Number(b.id.toLowerCase() === s) - Number(a.id.toLowerCase() === s));
    const example =
      QuestionBank.hasBank() && /^[MFEDSR]?\d{1,4}$/i.test(s)
        ? QuestionLookup.numLookup(s)
        : null;
    const found = example
      ? '<div class="learnExtra">' +
        Dom.button(
          'learnFind',
          Dom.icon('booklet', 15) +
            (Language.english ? 'Practice ' : '练原题 ') +
            Dom.escape(example.id) +
            ' · ' +
            Dom.escape(Labels.typeText[example.book]) +
            QuestionTags.badges(example),
          'light',
          example.id,
        ) +
        example.topics
          .map((k) =>
            Dom.button(
              'open',
              (!['mech', 'stats'].includes(ViewState.course)
                ? Language.english
                  ? 'Topic '
                  : '考点 '
                : Language.english
                  ? 'Study guide '
                  : '学案 ') + Dom.escape(k),
              'text',
              Statistics.statLesson(k).key,
            ),
          )
          .join('') +
        '</div>'
      : '';
    Dom.byId('findrows').innerHTML =
      found +
      (Language.english ? '<p>Total ' : '<p>共 ') +
      matches.length +
      (Language.english ? ' </p>' : ' 项</p>') +
      (matches.length
        ? matches.map(Overview.line).join('')
        : Language.english
          ? '<p>Search by code, or try a keyword in English or Chinese.</p>'
          : '<p>可尝试考纲编号、中文或英文关键词。</p>');
  }

  static searchModal() {
    Dialogs.modal(
      'search',
      (Language.english ? 'Search · ' : '搜索 · ') + Courses.catalog[ViewState.course].name,
      '<input type="search" placeholder="' +
        (QuestionBank.hasBank()
          ? Language.english
            ? 'Topic, keyword or question ID'
            : '考点、原题号（如 M013）、关键词'
          : Language.english
            ? 'Code, topic, skill or note'
            : '输入编号、主题、技能或笔记关键词') +
        '" id="find" autocomplete="off"><div id="findrows"></div>',
    );
    Search.searchResults('');
    Dom.byId('find').focus();
  }
}
