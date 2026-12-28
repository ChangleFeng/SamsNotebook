/** 亮色/深色不随课程切换。没有设置时保留网站原配色。 */
class Appearance {
  static key = 'zhitu.ap.atlas.appearance';
  static night = false;
  static init() {
    try { Appearance.night = localStorage.getItem(Appearance.key) === 'dark'; } catch {}
    Appearance.apply();
  }
  static apply() {
    document.documentElement.dataset.theme = Appearance.night ? 'dark' : 'light';
  }
  static button() {
    const title = Appearance.night
      ? (Language.english ? 'Switch to light mode' : '切换到浅色模式')
      : (Language.english ? 'Switch to dark mode' : '切换到深色模式');
    return Dom.button('night', Dom.icon(Appearance.night ? 'sun' : 'moon', 18),
      'viewMode', '', title);
  }
  static toggle() {
    Appearance.night = !Appearance.night;
    Appearance.apply();
    try { localStorage.setItem(Appearance.key, Appearance.night ? 'dark' : 'light'); } catch {}
    const current = document.querySelector('.viewMode');
    if (current) {
      current.outerHTML = Appearance.button();
      document.querySelector('.viewMode')?.focus({ preventScroll: true });
    }
  }
}
Appearance.init();
