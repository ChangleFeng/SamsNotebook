// 课程包、暗色偏好、离线资源选择和旧备份的跨课校验。
export default async function testPacks(load, assert) {
  const site = await load('#mech-paper');
  const { App, Actions, CoursePacks, ProgressStore, Offline, QuestionBank } = site;
  assert.deepEqual(site.loadedBanks, ['mech.js']);
  assert(!Object.hasOwn(App.data.answers, 'stats-M001'));
  assert.equal(QuestionBank.byCourse.stats, null);
  assert(QuestionBank.hasBank('stats'));
  assert(!QuestionBank.hasBank('cyber'));
  const saved = JSON.stringify(ProgressStore.data);
  const validated = ProgressStore.validate(JSON.parse(saved));
  assert.equal(JSON.stringify(validated), saved);
  const ids = new Set(['M001', 'F01']);
  const images = Offline.files('mech', ids);
  for (const ref of ids) {
    for (const path of App.data.assetPaths['plate-' + ref]) assert(images.includes(path));
  }
  for (const path of App.data.assetPaths['solution-mech-F01']) assert(images.includes(path));
  assert(!images.includes(App.data.assetPaths['plate-M002'][0]));
  assert(Offline.files('mech', null).length > images.length);
  const [first, second] = await Promise.all([CoursePacks.load('geo'), CoursePacks.load('geo')]);
  assert.equal(first, second);
  assert.deepEqual(site.loadedBanks, ['mech.js', 'geo.js']);
  assert(Offline.files('geo', new Set(['F025'])).includes('data/geo-F025-1.webp'));
  await Actions.action('night');
  const dark = await load('#bc-paper');
  assert.equal(dark.document.documentElement.dataset.theme, 'dark');
  await dark.Actions.action('night');
  assert.equal(dark.document.documentElement.dataset.theme, 'light');
  assert.deepEqual(dark.loadedBanks, ['bc.js']);
  assert.equal(dark.App.data.banks.bc.count, dark.QuestionBank.questions.length);
  assert.equal(dark.ProgressStore.persistent, true);
  console.log('通过：课程按需加载、跨学科历史校验、离线题图和评分资料、深浅色切换。');
}
