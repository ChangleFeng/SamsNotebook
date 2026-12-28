/** 掌握概览、等级筛选和按学科技能查看进度。 */
class Overview {
  static sectionType = 't';
  static threshold = -2;

  static line(r) {
    let tag =
      r.type === 's'
        ? r.group
        : r.type === 't'
          ? Language.english
            ? Courses.unitName(r.k, r.u)
            : r.en
          : r.t.id + ' ' + r.t.cn;
    return Dom.button(
      'open',
      '<span class="code">' +
        Dom.escape(r.id) +
        '</span><span class="linebody"><b>' +
        Dom.escape(r.cn) +
        Calculus.bcMapBadge(r) +
        '</b><small>' +
        Dom.escape(tag) +
        (r.ls?.length ? '　·　' + r.ls.length + (Language.english ? ' goals' : ' 项目标') : '') +
        '</small></span>' +
        Levels.status(r) +
        Dom.icon('right', 15),
      'line',
      r.key,
    );
  }

  static skills(c) {
    let groups = [...new Set(c.ss.map((s) => s.group))];
    return (
      (Language.english
        ? '<div class="card panel"><div class="paneltop"><div><h2>Skills</h2><p>'
        : '<div class="card panel"><div class="paneltop"><div><h2>考纲技能</h2><p>') +
      groups.length +
      (Language.english ? ' skill groups · Rated ' : ' 类技能　·　已评级 ') +
      Levels.count(c.ss) +
      ' / ' +
      c.ss.length +
      (Language.english
        ? ' · Select a skill to see its topics</p></div>'
        : '　·　点开查看关联主题</p></div>') +
      Dom.button(
        'rubric',
        Dom.icon('info', 16) + (Language.english ? 'Level guide' : '评级标准'),
        'text',
      ) +
      '</div><div class="listwrap skills">' +
      groups
        .map(
          (g, i) =>
            '<h3' +
            CourseTheme.paint(i) +
            '><i></i>' +
            Dom.escape(g) +
            '</h3>' +
            c.ss
              .filter((x) => x.group === g)
              .map(Overview.line)
              .join(''),
        )
        .join('') +
      '</div></div>'
    );
  }

  static sectionRows(c) {
    return Overview.sectionType === 's' ? c.ss : Overview.sectionType === 'l' ? c.ls : c.ts;
  }

  static wanted(r) {
    return Overview.threshold === -2 || (Levels.grade(r).level ?? -1) === Overview.threshold;
  }

  static render(c) {
    let rows = Overview.sectionRows(c),
      groups = [-1, 0, 1, 2, 3, 4, 5],
      records = rows.filter(Overview.wanted);
    let dist = (rs) =>
      groups.map((i) => rs.filter((r) => (Levels.grade(r).level ?? -1) === i).length);
    let numbers = dist(rows);
    let bar = (rs) =>
      '<div class="breakdown">' +
      dist(rs)
        .map((num, i) =>
          num
            ? '<span style="background:' +
              (Levels.colors[i - 1] || '#e7ecf4') +
              ';width:' +
              (100 * num) / rs.length +
              '%" title="' +
              (i ? 'L' + (i - 1) : Language.english ? 'Not rated' : '待验证') +
              ' · ' +
              num +
              '"></span>'
            : '',
        )
        .join('') +
      '</div>';
    let bucket =
      Overview.sectionType === 's'
        ? [...new Set(rows.map((r) => r.group))].map((g) => [
            g,
            rows.filter((r) => r.group === g),
          ])
        : c.units.map((u) => [
            Courses.unitName(ViewState.course, u) + '　' + u.cn,
            rows.filter((r) => r.u === u),
          ]);
    return (
      (QuestionBank.hasBank() ? Insights.render(c) : '') +
      (Language.english
        ? '<div class="card panel"><div class="paneltop"><div><h2>Progress</h2><p>'
        : '<div class="card panel"><div class="paneltop"><div><h2>掌握概览</h2><p>已评级 ') +
      Levels.count(rows) +
      (Language.english ? ' of ' : ' / ') +
      rows.length +
      (Language.english ? ' rated · ' : '　·　L4 及以上 ') +
      Levels.count(rows, 4) +
      (Language.english
        ? ' at L4 or higher</p></div><div class="toggle">'
        : ' 项</p></div><div class="toggle">') +
      ['t', 'l', 's']
        .map((a) =>
          Dom.button('cat', Labels.rowTypes[a], Overview.sectionType === a ? 'on' : '', a),
        )
        .join('') +
      '</div></div><div class="listwrap">' +
      '<div class="filter">' +
      [-2, ...groups]
        .map((i) =>
          Dom.button(
            'threshold',
            '<i style="--tone:' +
              (Levels.colors[i] || '#c0ccdd') +
              '"></i>' +
              (i === -2
                ? Language.english
                  ? 'All '
                  : '全部'
                : i === -1
                  ? Language.english
                    ? 'Not rated'
                    : '待验证'
                  : 'L' + i) +
              ' <b>' +
              (i === -2 ? rows.length : numbers[i + 1]) +
              '</b>',
            Overview.threshold === i ? 'chosen' : '',
            i,
            i >= 0
              ? Labels.levels[i]
              : i === -1
                ? Language.english
                  ? 'Not rated'
                  : '待验证'
                : Language.english
                  ? 'All '
                  : '全部',
          ),
        )
        .join('') +
      '</div>' +
      (Overview.sectionType === 'l'
        ? Language.english
          ? '<p class="fine">A goal can appear in several topics. You can set a level for each one.</p>'
          : '<p class="fine">同一目标出现在多个主题时，按情境分别统计。</p>'
        : '') +
      (records.length
        ? bucket
            .map(([title, rs]) => {
              let visible = rs.filter(Overview.wanted);
              if (!visible.length) return '';
              return (
                '<details class="summaryrow"' +
                (Overview.threshold !== -2 ? ' open' : '') +
                '><summary><span><b>' +
                Dom.escape(title) +
                '</b><small>' +
                (Overview.threshold === -2
                  ? (Language.english ? 'Rated ' : '已评级 ') + Levels.count(rs)
                  : (Language.english ? 'Matches ' : '符合 ') + visible.length) +
                ' / ' +
                rs.length +
                '</small></span>' +
                bar(rs) +
                '</summary>' +
                visible.map(Overview.line).join('') +
                '</details>'
              );
            })
            .join('')
        : Language.english
          ? '<div class="blank">Nothing at this level yet.</div>'
          : '<div class="blank">该等级暂时没有记录。</div>') +
      '</div>' +
      KnowledgeMap.legend() +
      '</div>'
    );
  }
}
