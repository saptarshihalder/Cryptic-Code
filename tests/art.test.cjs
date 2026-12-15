const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')

function size(name) {
  const png = readFileSync(__dirname + '/../relay/pixel/' + name + '.png')
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a', name)
  return [png.readUInt32BE(16), png.readUInt32BE(20)]
}

test('every district has aligned scenery for daylight and Echo sight', () => {
  for (let i = 0; i < 7; i++) {
    for (const plane of ['ground', 'sky', 'echo']) {
      assert.deepEqual(size(plane + '-' + i), [640, 336])
    }
  }
})

test('the pixel sheets match the sprite coordinates and interface grids', () => {
  assert.deepEqual(size('cast'), [240, 192])
  assert.deepEqual(size('objects'), [144, 96])
  assert.deepEqual(size('faces'), [3 * 48, 2 * 48])
  assert.deepEqual(size('items'), [4 * 32, 3 * 32])
  assert.deepEqual(size('ledge'), [72, 27])
  assert.deepEqual(size('core'), [64, 64])
  assert.deepEqual(size('crystal'), [21, 35])
})
