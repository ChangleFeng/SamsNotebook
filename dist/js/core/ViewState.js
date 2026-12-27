/** 当前课程、导航页和弹窗状态。持久化进度由 ProgressStore 管理。 */
class ViewState {
  static page = 'catalog';
  static mapMode = 'map';
  static unitIndex = 0;
  static mapPage = 0;
  static course = 'mech';
  static selectedRow = null;
  static trail = [];
  static popup = '';
  static pending = null;
  static muted = false;
  static returnView;
}
