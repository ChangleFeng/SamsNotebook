/** 切换中英文，更新课程、菜单和搜索文字。 */
class Language {
  static languageKey = 'zhitu.ap.atlas.language';
  static english = Language.readEnglish();

  // 读取浏览器中保存的语言。首次使用默认中文。
  static readEnglish() {
    try {
      return localStorage.getItem(Language.languageKey) === 'en';
    } catch {
      return false;
    }
  }

  static lexicon;

  static text(s) {
    return Language.english ? Language.lexicon[s] || s : s;
  }

  static translations = [];
  static bilingualSearch = new WeakMap();

  static mapText(o, field, value) {
    if (!o || !o[field]) return;
    const original = o[field],
      en = value || Language.lexicon[original];
    if (en && original !== en) Language.translations.push([o, field, original, en]);
  }

  static englishCourses = {
    mech: 'AP Physics C: Mechanics',
    p1: 'AP Physics 1',
    p2: 'AP Physics 2',
    em: 'AP Physics C: Electricity and Magnetism',
    bc: 'AP Calculus AB/BC',
    csp: 'AP Computer Science Principles',
    csa: 'AP Computer Science A',
    geo: 'AP Human Geography',
    stats: 'AP Statistics',
    cyber: 'AP Cybersecurity',
  };

  static initLanguages() {
    for (const [k, c] of Object.entries(Courses.catalog)) {
      Language.mapText(c, 'name', Language.englishCourses[k]);
      for (const u of c.units) Language.mapText(u, 'cn', u.en);
      for (const r of c.rows) {
        Language.mapText(r, 'cn', r.en);
        for (const key of ['goal', 'group', 'insight']) Language.mapText(r, key);
        for (const a of r.los || []) Language.mapText(a, 1);
        for (const key of Object.keys(r.recall || {})) Language.mapText(r.recall, key);
        const words = [
          r.cn,
          r.en,
          r.group,
          r.goal,
          r.insight,
          ...Object.values(r.recall || {}),
        ].filter(Boolean);
        Language.bilingualSearch.set(
          r,
          [...words, ...words.map((w) => Language.lexicon[w])].join(' '),
        );
      }
    }
    Language.applyLanguage();
  }

  static applyLanguage() {
    if (document.documentElement)
      document.documentElement.lang = Language.english ? 'en' : 'zh-CN';
    for (const [obj, key, cn, en] of Language.translations) obj[key] = Language.english ? en : cn;
    CoverArt.covers.clear();
  }

  // 切换语言，重新绘制页面并保留已展开的内容。
  static changeLanguage() {
    const expanded = Array.from(document.querySelectorAll('main details'), (item) => item.open);
    Language.english = !Language.english;
    try {
      localStorage.setItem(Language.languageKey, Language.english ? 'en' : 'zh');
    } catch {
      // 隐私浏览可能禁止保存，但不影响当前页面切换语言。
    }

    Language.applyLanguage();
    Labels.refresh();
    PracticeGroups.buildPracticeGroups();
    Layout.render();

    const details = document.querySelectorAll('main details');
    expanded.forEach((open, index) => {
      if (open && details[index]) details[index].open = true;
    });
    document.querySelector('[data-act="language"]')?.focus?.({ preventScroll: true });
  }

  // 顶部语言按钮显示下一次点击将切换到的语言。
  static languageButton() {
    const language = Language.english ? 'zh-CN' : 'en';
    const label = Language.english ? '中文' : 'EN';
    const hint = Language.english ? '切换为中文' : 'Switch to English';
    const face = Dom.icon('globe', 16) + '<span lang="' + language + '">' + label + '</span>';
    return Dom.button('language', face, 'languageBtn', '', hint);
  }

  // 载入中英文词典。
  static initDictionary() {
    Language.lexicon = App.data.english;
  }
}
