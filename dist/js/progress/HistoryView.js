/** 学习记录页、笔记列表和近期等级变化。 */
class HistoryView {
  static historyItem(e) {
    let r = Courses.byKey[e.key];
    return Dom.button(
      'open',
      '<span class="linebody"><b>' +
        Dom.escape(r.id + ' ' + r.cn) +
        Calculus.bcMapBadge(r) +
        '</b><small>' +
        Dom.escape(ProgressStore.moment(e.time)) +
        '　' +
        Labels.ratingSources[e.source] +
        '</small></span>' +
        (e.level === null
          ? ''
          : '<span class="status" style="--tone:' +
            Levels.colors[e.level] +
            '">L' +
            e.level +
            '</span>') +
        Dom.icon('right', 16),
      'line',
      r.key,
    );
  }

  static render(c) {
    let entries = ProgressStore.data.events
        .filter((e) => Courses.byKey[e.key].k === ViewState.course)
        .reverse(),
      noted = c.rows.filter((r) => ProgressStore.data.notes[r.key]?.text);
    return (
      (Language.english
        ? '<div class="card panel"><div class="paneltop"><div><h2>History</h2><p>'
        : '<div class="card panel"><div class="paneltop"><div><h2>学习记录</h2><p>') +
      Dom.escape(c.name) +
      '　·　' +
      entries.length +
      (Language.english ? ' changes · ' : ' 次调整　·　') +
      noted.length +
      (Language.english ? ' notes</p></div>' : ' 条笔记</p></div>') +
      Dom.button(
        'manage',
        Dom.icon('download', 17) + (Language.english ? 'Back up' : '备份'),
        'light',
      ) +
      '</div><div class="listwrap history">' +
      (noted.length
        ? (Language.english ? '<h3>My notes</h3>' : '<h3>我的笔记</h3>') +
          noted.map(Overview.line).join('')
        : '') +
      (entries.length
        ? (Language.english ? '<h3>Level changes</h3>' : '<h3>等级变化</h3>') +
          entries.map(HistoryView.historyItem).join('')
        : '<div class="blank">' +
          Dom.icon('time', 35) +
          (Language.english
            ? '<h3>No levels set yet</h3><p>Choose a topic on the map and set your level.</p>'
            : '<h3>还没有等级记录</h3><p>在知识地图上选择一个主题，标记你的掌握等级。</p>') +
          Dom.button('tab', Language.english ? 'Go to map' : '去看地图', 'primary', 'map') +
          '</div>') +
      '</div></div>'
    );
  }
}
