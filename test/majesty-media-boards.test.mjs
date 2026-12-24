import test from 'node:test';
import assert from 'node:assert/strict';
import {collections} from '../src/collections.mjs';
import {hotels} from '../src/hotels.mjs';
import {renderHotel} from '../src/render.mjs';
import {editorialCollectionBoard,editorialMediaCatalog,editorialPagePhoto} from '../src/collections-royale.mjs';
test('M04.2 each collection has four distinct existing references with explicit roles',()=>{
 const catalog=new Set(editorialMediaCatalog().map(x=>x.key));
 for(const c of collections){
  const board=editorialCollectionBoard(c.id);
  assert.deepEqual(board.map(x=>x.role),['Identity','Interior','Dining inspiration','Architectural setting']);
  assert.equal(new Set(board.map(x=>x.key)).size,4,c.id);
  assert.ok(board.every(x=>catalog.has(x.key)));
  assert.equal(editorialPagePhoto(c.id,'gallery'),board[3].key);
  assert.equal(editorialPagePhoto(c.id,'restaurant'),board[2].key);
 }
});
test('M04.2 gallery renders four distinct credited references and room page avoids duplicate first interior',()=>{
 for(const hotel of hotels){
  const html=renderHotel(hotel,'page=gallery&variant=editorial');
  // Count the visible photographs separately from full-screen copies.
  const board=html.replace(/<dialog\b[\s\S]*?<\/dialog>/g,'');
  const keys=[...board.matchAll(/data-media-key="([^"]+)"/g)].map(x=>x[1]);
  assert.equal(keys.length,4,hotel.style);
  assert.equal(new Set(keys).size,4,hotel.style);
  assert.match(html,/EDITORIAL MOODBOARD/);
  if(hotel.slug==='ivory-house'){
   assert.deepEqual(keys,editorialCollectionBoard(hotel.style).map(asset=>asset.key));
   assert.equal((html.match(/command="show-modal"/g)||[]).length,4);
  }
  const rooms=renderHotel(hotel,'page=rooms&variant=editorial');
  assert.match(rooms,/mj-room-reference-note/);
  const roomKeys=[...rooms.matchAll(/data-media-key="([^"]+)"/g)].map(x=>x[1]);
  assert.equal(new Set(roomKeys).size,roomKeys.length,hotel.style);
 }
});
