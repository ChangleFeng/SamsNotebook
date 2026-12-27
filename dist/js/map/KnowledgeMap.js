/** 学科知识地图、单元、主题节点和翻页。 */
class KnowledgeMap {
  static topicSizes = new Map();
  static focusedMap = false;
  static unitPhrases = [
    '单变量数据探索|与数据收集',
    '概率、随机变量|与概率分布',
    '分类数据推断：|总体比例',
    '定量数据推断：|总体均值',
    '转动系统的|能量与动量',
    '力矩与|转动动力学',
    '电荷、电场|与高斯定律',
    '电场力、|电场与电势',
    '波、声|与物理光学',
    '导数的定义|与基本法则',
    '复合函数、|隐函数与|反函数求导',
    '变化率与导数|的实际应用',
    '积分与|变化量的累积',
    '参数方程、|极坐标与|向量值函数',
    '人口与迁移|的格局及过程',
    '农业与乡村|土地利用的|格局及过程',
    '城市与城市|土地利用的|格局及过程',
    '工业与经济发展|的格局及过程',
  ].map((v) => v.split('|'));
  static shortLabel(title) {
    const chunks = KnowledgeMap.unitPhrases.find((v) => v.join('') === title);
    return chunks
      ? chunks.map((v) => '<span class="phrase">' + Dom.escape(v) + '</span>').join('<wbr>')
      : Dom.escape(title);
  }

  static render(c, u) {
    let size = u.topics.length,
      num = Math.ceil(size / 6),
      step = Math.ceil(size / num);
    ViewState.mapPage = Math.min(ViewState.mapPage, num - 1);
    let nodes = u.topics.slice(ViewState.mapPage * step, (ViewState.mapPage + 1) * step);
    let controls =
      num > 1 && ViewState.mapMode === 'map'
        ? '<div class="pager">' +
          Array.from(
            {
              length: num,
            },
            (_, i) =>
              Dom.button(
                'batch',
                u.topics[i * step].id +
                  ' – ' +
                  u.topics[Math.min(size - 1, (i + 1) * step - 1)].id,
                ViewState.mapPage === i ? 'on' : '',
                i,
              ),
          ).join('') +
          '</div>'
        : '';
    const unitLabel =
      (ViewState.course === 'csp' ? 'BIG IDEA ' : 'UNIT ') + CoverArt.padUnit(u.id);
    const toolbar =
      '<div class="atlasToolbar"><div class="unitIntro"><div><span>' +
      unitLabel +
      '</span><h2>' +
      Dom.escape(u.cn) +
      Calculus.bcMapBadge(u) +
      '</h2></div><p>' +
      size +
      (Language.english ? ' topics' : ' 个主题') +
      (u.weight
        ? '<em>·</em>' +
          (ViewState.course === 'bc' ? 'BC ' : '') +
          (Language.english ? 'MCQ exam weight ' : '选择题权重 ') +
          Dom.escape(u.weight)
        : '') +
      (Language.english ? '<em>·</em>' : '<em>·</em>已评级 ') +
      Levels.count(u.topics) +
      (Language.english
        ? ' rated</p></div><div class="atlasActions">'
        : ' 项</p></div><div class="atlasActions">') +
      Statistics.statLaunch() +
      '<div class="toggle">' +
      Dom.button(
        'mode',
        Dom.icon('graph', 16) + (Language.english ? 'Map' : '地图'),
        ViewState.mapMode === 'map' ? 'on' : '',
        'map',
      ) +
      Dom.button(
        'mode',
        Dom.icon('list', 16) + (Language.english ? 'List' : '列表'),
        ViewState.mapMode === 'list' ? 'on' : '',
        'list',
      ) +
      '</div>' +
      DrawPicker.entry(null) +
      Dom.button(
        'focusMap',
        Dom.icon(KnowledgeMap.focusedMap ? 'shrink' : 'expand', 17),
        'focusTool',
        '',
        KnowledgeMap.focusedMap
          ? Language.english
            ? 'Exit focus mode'
            : '退出专注模式'
          : Language.english
            ? 'Focus mode'
            : '进入专注模式',
      ) +
      '</div></div>';
    return (
      '<div class="card panel atlasPanel">' +
      toolbar +
      (ViewState.mapMode === 'map'
        ? '<div class="mapField">' + KnowledgeMap.drawMap(u, nodes) + controls + '</div>'
        : '<div class="listwrap">' + u.topics.map(Overview.line).join('') + '</div>') +
      KnowledgeMap.legend() +
      '</div>' +
      '<div class="under"><span>' +
      Dom.icon('info', 15) +
      (QuestionBank.hasBank()
        ? Language.english
          ? 'Choose a topic to read the notes, set your level or practice.'
          : '点击主题查看学案、评级或抽取原题'
        : Language.english
          ? 'Choose a topic to see the notes, learning goals and your level.'
          : '点击主题查看学案、学习目标与掌握等级') +
      '</span>' +
      (['p1', 'mech'].includes(ViewState.course)
        ? Dom.button(
            'manage',
            Dom.icon('link', 15) +
              (Language.english ? 'Mechanics → Physics 1 ' : '力学 → 物理 1　') +
              (ProgressStore.data.sync
                ? Language.english
                  ? 'Sync on'
                  : '同步开启'
                : Language.english
                  ? 'Off'
                  : '已关闭'),
            'text',
          )
        : Dom.externalLink(
            c.url,
            Language.english ? 'Official course guide' : 'College Board · 课程框架',
            'text',
          )) +
      '</div>'
    );
  }

  static drawMap(u, nodes) {
    let n = nodes.length,
      wires = '',
      cards = '';
    nodes.forEach((t, i) => {
      let left = i % 2 === 0,
        num = left ? Math.ceil(n / 2) : Math.floor(n / 2),
        idx = Math.floor(i / 2);
      let y = num === 1 ? 50 : num === 2 ? [29, 71][idx] : [18.5, 50, 81.5][idx];
      const side = left ? 'west' : 'east',
        g = Levels.grade(t),
        tone = g.level == null ? '#6993fc' : Levels.colors[g.level];
      const d =
        'M 32.75 ' +
        y +
        ' C 41.7 ' +
        (y + 0.65) +
        ' 39.15 ' +
        (49.4 + (i % 3) * 0.45) +
        ' 50 50 M 33.65 ' +
        (y - 1.22) +
        ' L 32.75 ' +
        y +
        ' 33.56 ' +
        (y + 1.41);
      wires +=
        '<g' +
        (left ? '' : ' transform="translate(100 0) scale(-1 1)"') +
        '><path d="' +
        d +
        '" stroke="' +
        tone +
        '" stroke-width="1.8" opacity=".98" vector-effect="non-scaling-stroke"/></g>';
      if (QuestionBank.hasBank() && !KnowledgeMap.topicSizes.has(t.key))
        KnowledgeMap.topicSizes.set(t.key, RandomDraw.scopeFor(t).qs.length);
      const meta = Language.english
        ? [
            t.ls.length ? t.ls.length + (t.ls.length === 1 ? ' goal' : ' goals') : 'Applications',
            t.ss.length + (t.ss.length === 1 ? ' skill' : ' skills'),
          ]
        : [
            t.ls.length
              ? t.ls.length + (Language.english ? ' goals' : ' 项目标')
              : Language.english
                ? 'Apply what you know'
                : '综合应用',
            t.ss.length + (Language.english ? ' skills' : ' 项技能'),
          ];
      if (QuestionBank.hasBank())
        meta.push(
          Language.english && KnowledgeMap.topicSizes.get(t.key) === 1
            ? '1 question'
            : KnowledgeMap.topicSizes.get(t.key) + (Language.english ? ' questions' : ' 道原题'),
        );
      const body =
        '<span class="topicHead"><span class="topicNo">' +
        Dom.escape(t.id) +
        '</span>' +
        Calculus.bcMapBadge(t) +
        Levels.status(t) +
        '</span><strong>' +
        Dom.escape(t.cn) +
        '</strong><span class="topicMeta"><span>' +
        meta.join('<em>·</em>') +
        '</span>' +
        Dom.icon('east', 15) +
        '</span><i class="port" style="--tone:' +
        tone +
        '"></i>';
      cards +=
        '<div class="slot ' +
        side +
        '" style="--y:' +
        y +
        '%">' +
        Dom.button(
          'open',
          body,
          'node',
          t.key,
          t.id +
            ' ' +
            t.cn +
            Calculus.bcMapSuffix(t) +
            (Language.english ? '' : ' · ' + t.en) +
            ' · ' +
            Levels.ratingText(t),
        ) +
        '</div>';
    });
    const icon = ['p1', 'mech'].includes(ViewState.course)
      ? Icons.unitIcons[ViewState.unitIndex]
      : Courses.catalog[ViewState.course].icon;
    const center =
      '<span class="coreLabel">' +
      Dom.icon(icon, 29) +
      '</span><strong class="' +
      (Language.english && u.cn.length > 34 ? 'long longest' : u.cn.length > 10 ? 'long' : '') +
      '">' +
      KnowledgeMap.shortLabel(u.cn) +
      '</strong><small>' +
      (ViewState.course === 'csp' ? 'BIG IDEA ' : 'UNIT ') +
      CoverArt.padUnit(u.id) +
      '</small>';
    return (
      '<div class="diagram"><svg class="branches" viewBox="0 0 100 100" fill="none" preserveAspectRatio="none" aria-hidden="true">' +
      wires +
      '</svg>' +
      '<div class=marginPair>' +
      StickFigures.mapStudent(ViewState.unitIndex) +
      CoverArt.marginNote(ViewState.course, u.id) +
      '</div>' +
      Dom.button(
        'mode',
        center,
        'hub',
        'list',
        (Language.english ? 'View as list ' : '以列表查看 ') +
          u.cn +
          (Language.english ? '' : ' · ' + u.en),
      ) +
      cards +
      '</div>'
    );
  }

  static legend() {
    return (
      (Language.english
        ? '<div class="legend"><b>Levels</b>'
        : '<div class="legend"><b>掌握等级</b>') +
      Labels.levels
        .map(
          (v, i) =>
            '<span style="--tone:' +
            Levels.colors[i] +
            '"><i></i><b>L' +
            i +
            '</b> ' +
            v +
            '</span>',
        )
        .join('') +
      Dom.button(
        'rubric',
        Dom.icon('info', 16),
        'text',
        '',
        Language.english ? 'What do the levels mean?' : '查看评级标准',
      ) +
      '</div>'
    );
  }
}
