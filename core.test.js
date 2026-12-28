'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {defaults, label, layout, fitImage, move, pngDensity} = require('./core');

test('automatic sequences extend beyond Z and can be hidden', () => {
  assert.equal(label(25,'ABC'),'Z');
  assert.equal(label(26,'ABC'),'AA');
  assert.equal(label(27,'(a)'),'(ab)');
  assert.equal(label(2,'abc'),'c');
  assert.equal(label(4,'123'),'5');
  assert.equal(label(1,'none'),'');
});
test('reorder preserves input, identity and unaffected relative order', () => {
  const source = Object.freeze(['a','b','c']);
  assert.deepEqual(move(source,0,2), ['b','c','a']);
  assert.deepEqual(move(source,2,0), ['c','a','b']);
  assert.deepEqual(move(source,1,3), source);
});
test('millimetres, physical text sizes and dpi stay independent of zoom', () => {
  const sample = layout(4,defaults);
  assert.equal(sample.px,4323);
  assert.equal(sample.py,3255);
  const small = layout(2,{...defaults,width:89,columns:1,dpi:300});
  assert.deepEqual([small.px,small.py],[1051,1525]);
  assert.equal(sample.cells[0].font,small.cells[0].font);
});
test('all panel counts stay in bounds at narrowest width and largest spacing', () => {
  for(let count=1;count<=36;count++) {
    for(let columns=1;columns<=4;columns++) {
      const plan=layout(count,{...defaults,width:80,margin:12,gap:10,columns});
      assert.equal(plan.cells.length,count);
      for(const [i,c] of plan.cells.entries()) {
        assert.ok(c.w>0 && c.h>c.band);
        assert.ok(c.x+c.w<=68.00001 && c.y+c.h<=plan.height-11.99999);
        if(i>=columns) assert.ok(c.y>plan.cells[i-columns].y+c.h);
      }
    }
  }
});
test('disabling labels removes reserved space; oversize exports are blocked', () => {
  assert.equal(layout(1,{...defaults,style:'none'}).cells[0].band,0);
  assert.equal(layout(36,{...defaults,columns:1}).printable,false);
  assert.equal(layout(4,defaults).printable,true);
  assert.equal(layout(0,defaults).cells.length,0);
});
test('fit and centered crop do not distort image aspect ratios', () => {
  const cell={x:0,y:0,w:100,h:110,band:10};
  assert.deepEqual(fitImage(cell,200,100,'contain'),{x:0,y:35,w:100,h:50});
  assert.deepEqual(fitImage(cell,200,100,'cover'),{x:-50,y:10,w:200,h:100});
});
test('PNG pHYs is inserted, then replaced without duplicating or altering IDAT', async () => {
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
  const first=Buffer.from(await pngDensity(png,300).arrayBuffer());
  const second=Buffer.from(await pngDensity(first,600).arrayBuffer());
  assert.equal(first.length,png.length+21);
  assert.equal(second.length,first.length);
  assert.equal(second.indexOf('pHYs'),37);
  assert.equal(first.readUInt32BE(41),11811);
  assert.equal(second.readUInt32BE(41),23622);
  assert.equal(second.readUInt32BE(45),23622);
  assert.equal(second[49],1);
  assert.deepEqual(second.subarray(54),png.subarray(33));
});
