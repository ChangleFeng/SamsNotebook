/** 通用按钮、链接、图标、文本转义和短消息。 */
class Dom {
  static byId(id) {
    return document.getElementById(id);
  }

  static escape(v) {
    return String(v ?? '').replace(
      /[&<>"']/g,
      (c) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[c],
    );
  }

  static icon(id, n = 18) {
    return (
      '<svg viewBox="0 0 24 24" width="' +
      n +
      '" height="' +
      n +
      ('" focusable="false" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" ' +
        'stroke-linejoin="round" stroke-linecap="round"><path d="') +
      Icons.paths[id] +
      '"/></svg>'
    );
  }

  static button(act, html, cl = '', arg = '', title = '') {
    return (
      '<button type="button" class="' +
      cl +
      '" data-act="' +
      act +
      '" data-id="' +
      Dom.escape(arg) +
      '"' +
      (title ? ' title="' + Dom.escape(title) + '" aria-label="' + Dom.escape(title) + '"' : '') +
      '>' +
      html +
      '</button>'
    );
  }

  static externalLink(url, label, cl = '') {
    return (
      '<a class="' +
      cl +
      '" target="_blank" rel="noopener noreferrer" href="' +
      Dom.escape(url) +
      '">' +
      label +
      Dom.icon('up', 15) +
      '</a>'
    );
  }

  static toastTimer;

  static notify(msg) {
    clearTimeout(Dom.toastTimer);
    Dom.byId('toast').textContent = msg;
    Dom.byId('toast').classList.add('on');
    Dom.toastTimer = setTimeout(() => Dom.byId('toast').classList.remove('on'), 3200);
  }
}
