/** 学案链接、下载按钮和 PDF 页码定位。 */
class StudyGuides {
  static staticAssets;

  static guideURL(key) {
    return StudyGuides.staticAssets['guide-' + key]?.[0] || '';
  }

  static guidePanel(c, t) {
    if (!c.book || !t.pages?.length) return '';
    const url = StudyGuides.guideURL(t.k);
    if (!url)
      return Language.english
        ? '<div class="pdf"><small>Download the full Sam’s Notebook page and open it in a browser to see this guide.</small></div>'
        : '<div class="pdf"><small>请下载完整的 Sam’s Notebook 网页，用浏览器打开后再查看学案。</small></div>';
    const toPage = (p) => url + '#page=' + p;
    const title = Dom.externalLink(
      toPage(t.pages[0]),
      Dom.icon('book', 16) + (Language.english ? 'Study guide (PDF)' : '我的 PDF 学案'),
      'guideTitle',
    );
    const save =
      '<a class="guideSave" download="' +
      Dom.escape(c.book) +
      '" href="' +
      Dom.escape(url) +
      (Language.english ? '" title="Download guide ' : '" title="保存整本 ') +
      Dom.escape(c.book) +
      '">' +
      Dom.icon('download', 15) +
      (Language.english ? 'Download guide</a>' : '保存整本</a>');
    const targets = t.pages
      .map(
        (p) =>
          '<a class="guidePage" href="' +
          Dom.escape(toPage(p)) +
          '" target="_blank" rel="noopener noreferrer" aria-label="' +
          Dom.escape(c.name) +
          (Language.english ? 'Study guide p. ' : '学案第 ') +
          p +
          (Language.english ? ' · Open in a new tab">p. ' : ' 页，在新标签页打开">第 ') +
          p +
          (Language.english ? ' ' : ' 页') +
          Dom.icon('up', 13) +
          '</a>',
      )
      .join('');
    return (
      '<div class="pdf"><div class="guideRow">' +
      title +
      save +
      '</div><div class="guidePages">' +
      targets +
      '</div></div>'
    );
  }

  static recallCard(t) {
    const prompts = t.los?.map((x) => x[1]) || [];
    return (
      (Language.english
        ? '<details class="scaleHelp recallMini"><summary>Quick check · '
        : '<details class="scaleHelp recallMini"><summary>闭卷自检 · ') +
      Dom.escape(t.id) +
      (Language.english
        ? '</summary><p>Close the hint and explain this in your own words “'
        : '</summary><p>合上提示，尝试用自己的话解释「') +
      Dom.escape(t.cn) +
      '」。</p><ul>' +
      (prompts.length ? prompts : [t.goal || t.en])
        .map((x) => '<li>' + Dom.escape(x) + '</li>')
        .join('') +
      (Language.english
        ? '</ul><details><summary>Check your answer</summary><p>'
        : '</ul><details><summary>核对要点</summary><p>') +
      Dom.escape(t.insight) +
      '</p></details></details>'
    );
  }

  // 索引学案和题图的本地路径。
  static loadLinks() {
    StudyGuides.staticAssets = App.data.assetPaths;
  }
}
