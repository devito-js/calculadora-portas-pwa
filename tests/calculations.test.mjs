import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateDoors,calculateDrawers} from '../calculations.mjs';

test('porta embutida calcula largura e altura esperadas',()=>{
  const result=calculateDoors({width:900,height:645,doors:2,mount:'inset',side:2,center:2,top:2,bottom:2,cup:35,k:5,hinges:3,endDistance:100});
  assert.deepEqual(result.errors,[]);
  assert.equal(result.doorWidth,447);
  assert.equal(result.doorHeight,641);
  assert.equal(result.centerHole,22.5);
  assert.equal(result.hingeCount,6);
});

test('porta sobreposta soma sobreposições',()=>{
  const result=calculateDoors({width:900,height:645,doors:1,mount:'overlay',side:15,center:0,top:10,bottom:10,cup:35,k:5,hinges:2,endDistance:100});
  assert.deepEqual(result.errors,[]);
  assert.equal(result.doorWidth,930);
  assert.equal(result.doorHeight,665);
});

test('porta rejeita combinação impossível',()=>{
  const result=calculateDoors({width:100,height:200,doors:2,mount:'inset',side:40,center:10,top:100,bottom:100,cup:35,k:5,hinges:3,endDistance:100});
  assert.ok(result.errors.length>0);
});

test('gaveta embutida calcula medidas principais',()=>{
  const result=calculateDrawers({width:500,height:300,depth:450,qty:1,board:15,slideClearance:12.5,frontMount:'inset',frontSideGap:2,frontGap:2,frontTopGap:2,frontOverlap:15,bottomMode:'under',grooveDepth:8,boxHeight:120});
  assert.deepEqual(result.errors,[]);
  assert.equal(result.outer,475);
  assert.equal(result.frontWidth,496);
  assert.equal(result.frontHeight,296);
  assert.equal(result.crossWidth,445);
});

test('gaveta rejeita quantidade inválida',()=>{
  const result=calculateDrawers({width:500,height:300,depth:450,qty:13,board:15,slideClearance:12.5,frontMount:'inset',frontSideGap:2,frontGap:2,frontTopGap:2,frontOverlap:15,bottomMode:'under',grooveDepth:8,boxHeight:120});
  assert.ok(result.errors.length>0);
});
