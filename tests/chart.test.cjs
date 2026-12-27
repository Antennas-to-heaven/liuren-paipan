// 金标准来自改版前 c1fc371 的实际输出，不是古籍书例。
// 保留完整盘面与四柱，略去未显示的浮点中间量太阳黄经。
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const html = readFileSync(require.resolve('../index.html'), 'utf8');
const engine = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const {sizhu, paipan} = runInNewContext(engine + '\n({sizhu, paipan})');

function chart(input) {
  const {lambda, ...pillars} = sizhu(...input);
  const {day, yuejiang, shichen} = pillars;
  const result = paipan(day.g, day.z, yuejiang, shichen);
  // 转为与快照相同的本地对象，避免跨 VM 原型差异。
  return structuredClone({pillars, ...result});
}

for (const {label, input, expected} of require('./golden.json')) {
  test(label + ' ' + input.join('/'), () => {
    assert.deepEqual(chart(input), expected);
  });
}
