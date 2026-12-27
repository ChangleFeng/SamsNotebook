/** 保留原文，按需调用浏览器本地翻译。 */
class Translation {
  static originalBilingual(s) {
    if (!Language.english || !/[\u3400-\u9fff]/.test(s || '')) return Dom.escape(s);
    return '<span class="authored" lang="zh-CN">' + Dom.escape(s) + '</span>';
  }

  static installedTranslator;
  static translatedNotes = new Map();

  static async translateNotes(root) {
    if (!Language.english || !root?.querySelectorAll || !window.Translator) return;
    const cells = Array.from(root.querySelectorAll('.authored[lang="zh-CN"]'));
    if (!cells.length) return;
    try {
      const pair = {
        sourceLanguage: 'zh',
        targetLanguage: 'en',
      };
      if (!Translation.installedTranslator) {
        if ((await window.Translator.availability(pair)) !== 'available') return;
        Translation.installedTranslator = window.Translator.create(pair);
      }
      const engine = await Translation.installedTranslator;
      for (const cell of cells) {
        if (!Language.english || !cell.isConnected) break;
        const raw = cell.textContent;
        const word = Translation.translatedNotes.get(raw) || (await engine.translate(raw));
        if (!word || !Language.english || !cell.isConnected) continue;
        if (Translation.translatedNotes.size > 250) Translation.translatedNotes.clear();
        Translation.translatedNotes.set(raw, word);
        const text = document.createElement('span'),
          toggle = document.createElement('button');
        text.textContent = word;
        toggle.type = 'button';
        toggle.className = 'showSource';
        toggle.textContent = 'On-device translation · View original';
        toggle.addEventListener('click', () => {
          const original = text.lang !== 'zh-CN';
          text.lang = original ? 'zh-CN' : 'en';
          text.textContent = original ? raw : word;
          toggle.textContent = original
            ? 'View English'
            : 'On-device translation · View original';
        });
        cell.lang = 'en';
        cell.replaceChildren(text, toggle);
      }
    } catch {
      Translation.installedTranslator = undefined;
    }
  }

  static questionTally(n) {
    return Language.english ? n + (n === 1 ? ' question' : ' questions') : n;
  }

  static englishStudyPoint(q, r) {
    if (!Language.english || !/[\u3400-\u9fff]/.test(r.why || '')) return '';
    const t = Statistics.statLesson(
      q.topics.find((id) => id.startsWith(QuestionBank.primaryUnit(q) + '.')) || q.topics[0],
    );
    return (
      '<div class="mcReason studyPoint"><p><b>Method</b> ' +
      Dom.escape(Language.text(q.method)) +
      '</p>' +
      (t?.insight
        ? '<p><b>Key idea · ' + Dom.escape(t.id) + '</b> ' + Dom.escape(t.insight) + '</p>'
        : '') +
      '</div>'
    );
  }
}
