/** 点击考点后打开详情，显示自评、学案、练习和笔记。 */
class TopicDetails {
  // 记住来源页，以便关闭详情后回到相同位置。
  static open(key, reset = false) {
    if (!Object.hasOwn(Courses.byKey, key)) return;
    const subject = Courses.byKey[key].k;
    if (QuestionBank.hasBank(subject) && !CoursePacks.loaded.has(subject))
      return CoursePacks.navigate(subject).then(ok => { if (ok) TopicDetails.open(key, reset); });
    if (ViewState.popup) Dialogs.dismiss();
    let r = Courses.byKey[key];
    if (!ViewState.returnView && r.k === ViewState.course && ViewState.page !== 'map')
      ViewState.returnView = {
        page: ViewState.page,
        course: ViewState.course,
        unit: ViewState.unitIndex,
        batch: ViewState.mapPage,
        y: window.scrollY || 0,
        expanded: Array.from(document.querySelectorAll('.summaryrow'), (el, i) =>
          el.open ? i : -1,
        ).filter((i) => i >= 0),
      };
    if (r.k !== ViewState.course) {
      ViewState.course = r.k;
      ViewState.unitIndex = 0;
      ViewState.mapPage = 0;
      reset = true;
    }
    if (reset) ViewState.trail = [];
    else if (ViewState.selectedRow && ViewState.selectedRow.key !== key)
      ViewState.trail.push(ViewState.selectedRow.key);
    if (r.u) {
      ViewState.unitIndex = Courses.catalog[ViewState.course].units.indexOf(r.u);
      let total = r.u.topics.length,
        step = Math.ceil(total / Math.ceil(total / 6));
      ViewState.mapPage = Math.floor(r.u.topics.indexOf(r.t || r) / step);
      ViewState.page = 'map';
    } else ViewState.page = 'skills';
    ViewState.selectedRow = r;
    Layout.render();
    TopicDetails.render(false);
  }

  static render(preserve = true) {
    let r = ViewState.selectedRow;
    if (!r) return;
    let c = Courses.catalog[r.k],
      t = r.type === 's' ? null : r.t || r,
      g = Levels.grade(r),
      base = Courses.byKey[r.base],
      top = preserve ? Dom.byId('sheet')?.scrollTop || 0 : 0,
      record = ProgressStore.data.events
        .filter((e) => e.key === r.key)
        .slice(-3)
        .reverse();
    let inherited = base
      ? '<div class="bridge">' +
        Dom.icon('link', 15) +
        '<span>' +
        (ProgressStore.data.sync
          ? g.inherited
            ? (Language.english ? 'Using your level from Mechanics  ' : '沿用力学 ') +
              base.id +
              (Language.english
                ? ' for shared topics. You can set a different level here.'
                : ' 共同内容的等级，单独评级可覆盖。')
            : Levels.grades[r.key] && Levels.grades[r.key].source !== 'inherit'
              ? Language.english
                ? 'You set a separate level in Physics 1.'
                : '已在物理 1 单独设置。'
              : (Language.english ? 'Linked to Mechanics ' : '跟随力学 ') +
                base.id +
                (Language.english ? '. You haven’t set a level there yet.' : '，源项目待验证。')
          : Language.english
            ? 'Sync with Mechanics is off.'
            : '力学同步已关闭。') +
        '</span>' +
        (Levels.grades[r.key] &&
        Levels.grades[r.key].source !== 'inherit' &&
        ProgressStore.data.sync
          ? Dom.button('inherit', Language.english ? 'Turn sync back on' : '恢复同步', 'text')
          : '') +
        '</div>'
      : '';
    let info = t
      ? '<div class="insight"><div class="pair"><h3>' +
        Dom.icon('book') +
        (Language.english ? 'Study notes</h3>' : '随身学案</h3>') +
        Dom.externalLink(
          c.url + '#page=' + t.page,
          (Language.english ? 'Course guide p. ' : '考纲第 ') +
            t.page +
            (Language.english ? ' ' : ' 页'),
          'text',
        ) +
        '</div><p>' +
        Dom.escape(t.insight) +
        '</p>' +
        StudyGuides.guidePanel(c, t) +
        '</div>'
      : '<div class="insight"><h3>' +
        Dom.escape(r.group) +
        '</h3><p>' +
        Dom.escape(r.goal) +
        '</p>' +
        Dom.externalLink(c.url, Language.english ? 'Open course guide' : '查看官方考纲', 'text') +
        '</div>';
    const study = t?.recall && QuestionBank.hasBank(r.k);
    if (study) info = Statistics.statStudy(t);
    else if (t) info += StudyGuides.recallCard(t);
    let more =
      r.type === 't'
        ? (Language.english
            ? '<div class="subsec"><h3>Learning goal <small>'
            : '<div class="subsec"><h3>学习目标 <small>') +
          (r.ls.length || (Language.english ? 'Apply what you know' : '综合应用')) +
          '</small></h3>' +
          (r.ls.length
            ? r.ls
                .map((l) =>
                  Dom.button(
                    'open',
                    '<span><small>' +
                      Dom.escape(l.id) +
                      Calculus.bcMapBadge(l) +
                      (QuestionBank.hasBank()
                        ? ' · ' +
                          Translation.questionTally(RandomDraw.scopeFor(l).qs.length || 0) +
                          (Language.english ? '' : ' 道原题')
                        : '') +
                      '</small>' +
                      Dom.escape(l.cn) +
                      '</span>' +
                      Levels.status(l) +
                      Dom.icon('right', 14),
                    'objective',
                    l.key,
                  ),
                )
                .join('')
            : '<p>' + Dom.escape(r.goal) + '</p>') +
          '</div>'
        : r.type === 'l'
          ? (Language.english
              ? '<div class="subsec"><h3>Main topic</h3>'
              : '<div class="subsec"><h3>所属主题</h3>') +
            Overview.line(t) +
            '</div>'
          : (Language.english
              ? '<div class="subsec"><h3>Related topics <small>'
              : '<div class="subsec"><h3>关联主题 <small>') +
            r.ts.length +
            '</small></h3>' +
            (r.ts.length
              ? r.ts.map(Overview.line).join('')
              : Language.english
                ? '<p>You can rate this skill on its own. The course guide uses it across topics.</p>'
                : '<p>这项能力贯穿课程，可以单独评估。课程没有把它单列为某个主题的建议技能。</p>') +
            '</div>';
    if (t)
      more +=
        '<div class="subsec"><h3>' +
        (ViewState.course === 'cyber'
          ? Language.english
            ? 'Related skills '
            : '相关技能 · 按技能类别细分'
          : Language.english
            ? 'Related skills'
            : '关联技能') +
        '</h3><div class="chips">' +
        t.ss
          .map((s) =>
            Dom.button(
              'open',
              Dom.escape(s.id + ' ' + s.cn) +
                (Levels.grade(s).level == null ? '' : ' · L' + Levels.grade(s).level),
              'light',
              s.key,
            ),
          )
          .join('') +
        '</div></div>';
    Dom.byId('over').innerHTML =
      '<div class="veil" data-act="close"></div><aside id="sheet" class="sheet' +
      (preserve ? ' reframe' : '') +
      '" role="dialog" aria-modal="true" aria-label="' +
      Dom.escape(r.cn) +
      '"><div class="sheetbar">' +
      (ViewState.trail.length
        ? Dom.button('back', Dom.icon('left', 16) + (Language.english ? 'Back' : '返回'), 'text')
        : '<span>' + Dom.escape(c.name) + '</span>') +
      Dom.button(
        'close',
        Dom.icon('close', 22),
        'square',
        '',
        Language.english ? 'Close details' : '关闭详情',
      ) +
      '</div><div class="sheetbody"><div class="eyebrow">' +
      Labels.rowTypes[r.type] +
      '　' +
      Dom.escape(r.id) +
      Calculus.bcMapBadge(r) +
      '</div><h2>' +
      Dom.escape(r.cn) +
      '</h2><p class="en' +
      (Language.english && r.en ? ' isDuplicate' : '') +
      '">' +
      Dom.escape(r.en || r.t?.en || r.group) +
      '</p>' +
      (study ? info + DrawPicker.entry(r, true) + Statistics.statWrap(t) : '') +
      (Language.english
        ? '<div class="selfAssess"><div class="pair"><h3>Your level</h3>'
        : '<div class="selfAssess"><div class="pair"><h3>掌握等级</h3>') +
      Levels.status(r, true) +
      '</div><div class="levels">' +
      Labels.levels
        .map((s, i) =>
          Dom.button(
            'rate',
            '<b style="--tone:' + Levels.colors[i] + '">L' + i + '</b><small>' + s + '</small>',
            g.level === i ? 'active' : '',
            i,
          ),
        )
        .join('') +
      '</div><div class="pair fine"><span>' +
      (g.level == null
        ? Language.english
          ? 'Pick the level that fits you best.'
          : '点击等级即可自评'
        : (g.inherited ? (Language.english ? 'From Mechanics · ' : '力学同步 · ') : '') +
          Labels.ratingSources[g.source] +
          ' · ' +
          ProgressStore.moment(g.time)) +
      '</span>' +
      Dom.button('reset', Language.english ? 'Clear rating' : '设为待验证', 'text') +
      '</div>' +
      inherited +
      '</div>' +
      (study ? '' : DrawPicker.entry(r, true) + info) +
      more +
      (Language.english
        ? '<div class="subsec"><div class="pair"><h3>My notes</h3><small id="noteSave">'
        : '<div class="subsec"><div class="pair"><h3>我的笔记</h3><small id="noteSave">') +
      (ProgressStore.persistent
        ? Language.english
          ? 'Saved automatically'
          : '本机自动保存'
        : Language.english
          ? 'Download a backup'
          : '请导出备份') +
      (Language.english
        ? '</small></div><textarea id="note" rows="3" maxlength="12000" placeholder="Write a note, explain a ' +
          'tricky step or save a page number…">'
        : '</small></div><textarea id="note" rows="3" maxlength="12000" placeholder="记下卡住的步骤、自己的解释或学案位置…">') +
      Dom.escape(ProgressStore.data.notes[r.key]?.text || '') +
      '</textarea></div>' +
      (record.length
        ? (Language.english
            ? '<div class="subsec"><h3>Recent changes</h3>'
            : '<div class="subsec"><h3>近期变化</h3>') +
          record.map(HistoryView.historyItem).join('') +
          '</div>'
        : '') +
      '</div></aside>';
    Dialogs.finishOverlay();
    Dom.byId('sheet').scrollTop = top;
    if (!preserve)
      Dom.byId('sheet').querySelector('button')?.focus({
        preventScroll: true,
      });
  }
}
