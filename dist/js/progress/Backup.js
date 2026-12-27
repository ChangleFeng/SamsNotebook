/** 进度管理、备份下载和读取旧备份。 */
class Backup {
  static manage() {
    Dialogs.modal(
      'manage',
      Language.english ? 'Settings' : '进度管理',
      (Language.english
        ? '<h3>Physics C Mechanics → Physics 1</h3>' +
          '<p>One-way sync covers 39 shared topics, 61 objectives and 10 science skills. The sync badge applies ' +
          'to shared content only. Fluids stays separate. Individual Physics 1 ratings take priority.</p>' +
          '<div class="pair"><span>Use my Mechanics levels for shared topics</span>'
        : '<h3>物理 C 力学 → 物理 1</h3><p>39 个重叠主题、61 项学习目标和 10 项共同科学技能可以单向跟随。同步标签仅代表共同部分。流体保持独立，物理 1 的单独评级优先。</p>' +
          '<div class="pair"><span>从力学读取共同内容的等级</span>') +
        Dom.button(
          'sync',
          ProgressStore.data.sync
            ? Language.english
              ? 'On · Turn off'
              : '已开启 · 关闭'
            : Language.english
              ? 'Off · Turn on'
              : '已关闭 · 开启',
          ProgressStore.data.sync ? 'light selected' : 'light',
        ) +
        (Language.english
          ? '</div><div class="subsec"><h3>Saved data & backups</h3><p>'
          : '</div><div class="subsec"><h3>本机数据与备份</h3><p>') +
        (ProgressStore.persistent
          ? Language.english
            ? 'Your levels and notes are saved in this browser. Download a backup before switching browsers, moving ' +
              'the file or clearing your data.'
            : '等级和笔记保存在此浏览器。更换浏览器、移动文件或清理缓存前请导出备份。'
          : Language.english
            ? 'This browser can’t save your work. Download a backup before you leave.'
            : '当前环境不允许本机保存，退出前请导出备份。') +
        (Language.english
          ? 'Your backup includes progress and private notes for all 10 courses.</p><p>'
          : '备份包含全部 10 门课的记录与私人笔记。</p><p>') +
        ProgressStore.data.events.length +
        (Language.english ? ' ratings · ' : ' 条等级记录　·　') +
        Object.values(ProgressStore.data.notes).filter((n) => n.text).length +
        (Language.english ? ' notes · ' : ' 条笔记　·　') +
        ProgressStore.data.review.length +
        (Language.english ? ' Statistics reviews · ' : ' 条统计复测记录　·　') +
        (ProgressStore.data.mechReview || []).length +
        (Language.english ? ' Mechanics reviews · ' : ' 条力学复测记录　·　') +
        (ProgressStore.data.cspReview || []).length +
        (Language.english ? ' CSP reviews · ' : ' 条 CSP 复测记录　·　') +
        (ProgressStore.data.geoReview || []).length +
        (Language.english ? ' Geography reviews · ' : ' 条人地复测记录　·　') +
        (ProgressStore.data.bcReview || []).length +
        (Language.english
          ? ' Calculus reviews</p><div class="actions">'
          : ' 条微积分复测记录</p><div class="actions">') +
        Dom.button(
          'export',
          Dom.icon('download') + (Language.english ? 'Download backup' : '导出备份'),
          'primary',
        ) +
        Dom.button(
          'import',
          Dom.icon('upload') + (Language.english ? 'Import backup' : '导入备份'),
          'light',
        ) +
        (Language.english
          ? '</div></div><div class="subsec"><h3>About the map</h3>' +
            '<p>Based on College Board course and exam descriptions for 2026–27. Study summaries are adapted for ' +
            'Sam’s Notebook. Shared objectives are rated in each context and counted once per code in the navigation. CSP ' +
            'uses big ideas. Cybersecurity skills follow official categories. The link between CSP 6.B and 5.6 is ' +
            'supplemental.</p>'
          : '</div></div><div class="subsec"><h3>关于这份地图</h3>' +
            '<p>依据 College Board 2026–27 学年课程与考试说明整理。中文标题与要点为学习摘要，同一目标在多个主题出现时按情境分别评级。导航处的学习目标数量按编号去重。CSP ' +
            '按大概念分组，网络安全的具体技能关联根据官方类别细分。CSP 的 6.B 安全使用与 5.6 安全计算为站内补充关联。</p>') +
        Dom.externalLink(
          Courses.catalog[ViewState.course].url,
          Language.english ? 'Official course guide' : '当前课程官方考纲',
          'text',
        ) +
        '</div>',
    );
  }

  static download() {
    let url = URL.createObjectURL(
        new Blob([JSON.stringify(ProgressStore.data, null, 2)], {
          type: 'application/json',
        }),
      ),
      a = document.createElement('a');
    a.href = url;
    a.download = 'SamsNotebook-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  // 页面启动时绑定一次事件。
  static listen() {
    Dom.byId('file').addEventListener('change', async (e) => {
      let f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        if (f.size > 12000000) throw Error('too big');
        let data = ProgressStore.validate(JSON.parse(await f.text()));
        let merged = ProgressStore.combine(ProgressStore.data, data);
        ViewState.pending = data;
        Dialogs.modal(
          'import',
          Language.english ? 'Combine your records' : '合并进度备份',
          (Language.english ? '<p>This will add ' : '<p>将新增 ') +
            (merged.events.length - ProgressStore.data.events.length) +
            (Language.english ? ' ratings. You’ll then have ' : ' 条评级记录，合并后有 ') +
            Object.values(merged.notes).filter((n) => n.text).length +
            (Language.english ? ' notes and ' : ' 条笔记和 ') +
            merged.review.length +
            (Language.english ? ' Statistics reviews,' : ' 条统计复测记录、') +
            merged.mechReview.length +
            (Language.english ? ' Mechanics reviews,' : ' 条力学复测记录、') +
            merged.cspReview.length +
            (Language.english ? ' CSP reviews,' : ' 条 CSP 复测记录、') +
            merged.geoReview.length +
            (Language.english ? ' Geography reviews,' : ' 条人地复测记录、') +
            merged.bcReview.length +
            (Language.english ? ' Calculus reviews,' : ' 条微积分复测记录、') +
            merged.p1Review.length +
            (Language.english ? ' Physics 1 reviews,' : ' 条物理 1 复测记录、') +
            merged.p2Review.length +
            (Language.english ? ' Physics 2 reviews,' : ' 条物理 2 复测记录、') +
            merged.emReview.length +
            (Language.english
              ? ' E&M reviews.</p><p>Sam’s Notebook keeps the latest level and note for each topic, along with your past ' +
                'ratings. The backup will set your sync options. You can back up your current work first.</p><div class="actions">'
              : ' 条电磁学复测记录。</p><p>同一项目取时间较新的等级和笔记，保留原有评级历史。同步开关采用备份中的设置。导入前可先导出当前备份。</p><div class="actions">') +
            Dom.button('merge', Language.english ? 'Combine records' : '确认合并', 'primary') +
            Dom.button('export', Language.english ? 'Back up first' : '先备份当前进度', 'light') +
            '</div>',
        );
      } catch {
        Dom.notify(
          Language.english
            ? 'Couldn’t import this file. Choose a JSON backup from Sam’s Notebook.'
            : '导入失败，请选择本应用导出的有效 JSON 备份',
        );
      }
    });
  }
}
