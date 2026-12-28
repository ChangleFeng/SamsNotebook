// 从维护用原包生成首屏公共数据及独立题库。修改 atlas-data.js 后执行此命令。
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';

const folder = new URL('../dist/data/', import.meta.url);
const original = readFileSync(new URL('atlas-data.js', folder), 'utf8');
const json = JSON.parse(gunzipSync(Buffer.from(original.split('`')[1], 'base64')));
const check = process.argv.includes('--check');
if (!check) mkdirSync(new URL('banks/', folder), { recursive: true });
function emit(name, prefix, payload) {
  const zip = gzipSync(JSON.stringify(payload), { level: 9 });
  const body = prefix + ' = `\n' + zip.toString('base64').match(/.{1,104}/g).join('\n') + '\n`;\n';
  const dest = new URL(name, folder);
  if (check) assert(readFileSync(dest, 'utf8') === body, '请重新运行 node tools/build-courses.mjs 生成 ' + name);
  else writeFileSync(dest, body);
  return createHash('sha256').update(zip).digest('hex').slice(0, 14);
}
const { answers, assetPaths, physicsBanks, ...core } = json;
core.banks = {};
core.reviewIndex = {};
const mech = ['bank', 'loMatch', 'driveDocs', 'special', 'volumes'];
const pieces = {};
for (const id of Object.keys(json.courses)) {
  const bank = id === 'mech'
    ? Object.fromEntries(mech.map(k => [k, json[k]]))
    : physicsBanks[id] || json[id + 'Bank'];
  if (!bank) continue;
  if (id === 'mech') for (const k of mech) delete core[k];
  else delete core[id + 'Bank'];
  core.reviewIndex[id] = Object.fromEntries(bank.bank.map(q => [q.id, q.topics]));
  pieces[id] = { bank, answers: {}, assets: {} };
}
for (const [id, val] of Object.entries(answers)) pieces[id.split('-')[0]].answers[id] = val;
for (const [key, paths] of Object.entries(assetPaths)) {
  const [kind, subject] = key.split('-');
  const id = kind === 'guide' && subject === 'statskey' ? 'stats'
    : kind === 'plate' && !pieces[subject] ? 'mech' : subject;
  assert(pieces[id], key);
  pieces[id].assets[key] = paths;
}
for (const [id, piece] of Object.entries(pieces)) {
  const paths = [...new Set(Object.values(piece.assets).flat())];
  core.banks[id] = {
    rev: emit('banks/' + id + '.js', 'CoursePacks.payloads.' + id, piece),
    count: piece.bank.bank.length,
    bytes: paths.reduce((sum, path) => sum + statSync(new URL('../' + path, folder)).size, 0),
  };
  for (const q of piece.bank.bank) {
    assert(piece.answers[id + '-' + q.id]);
    const key = 'plate-' + (id === 'mech' ? '' : id + '-') + q.id;
    if (assetPaths[key]) assert(piece.assets[key]);
  }
}
emit('atlas-core.js', 'const atlasArchive', core);
console.log(check ? '题库分包校验通过' : '已生成课程包', Object.keys(pieces).length);
