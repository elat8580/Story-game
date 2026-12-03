import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {createElement} from 'react';
import {extensionLayoutOf,DRAGON_BODY,DRAGON_ACTING,DRAGON_POSE_MAP,SPECIAL_IDS,safePose} from '../src/art/specialRigs';
import {ALL_CHARACTER_SPECS,characterDeliverables,layoutOf,FACE_CELLS,BODY_TROUSERED} from '../src/art/production';
import {POSES} from '../src/story/staging';
import {RasterPuppet} from '../src/art/raster/RasterPuppet';
import type {RasterRig} from '../src/art/raster/rig';
describe('special anatomy contract',()=>{
 it('required extension boxes are bounded, disjoint and importable',()=>{
  for(const id of SPECIAL_IDS){const layout=extensionLayoutOf(id);expect(layout.length).toBeGreaterThan(0);
   for(const a of layout){expect(a.optional).not.toBe(true);expect(a.x+a.w).toBeLessThanOrEqual(1024);expect(a.y+a.h).toBeLessThanOrEqual(1536);for(const p of Object.values(a.pivots))for(const v of p)expect(v>=0&&v<=1).toBe(true)}
   for(let i=0;i<layout.length;i++)for(let j=i+1;j<layout.length;j++){const a=layout[i],b=layout[j];expect(a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h).toBe(false)}
   expect(characterDeliverables(ALL_CHARACTER_SPECS.find(c=>c.id===id)!).some(d=>d.file===`${id}_extensions.png`)).toBe(true);
  }
 });
 it('retains the original body layout for completed characters',()=>{expect(layoutOf('adrian')).toBe(BODY_TROUSERED);expect(extensionLayoutOf('adrian')).toEqual([])});
 it('maps all story requests to explicit quadruped alternatives',()=>{for(const p of POSES)expect(DRAGON_ACTING[DRAGON_POSE_MAP[p]]).toBeDefined();expect(layoutOf('ember')).toBe(DRAGON_BODY);expect(DRAGON_BODY.some(r=>/hand|skirt/.test(r.name))).toBe(false)});
 it('uses non-romantic staging for Little Red',()=>{for(const p of ['kiss','wed','kneel_propose'] as const)expect(safePose('redhood',p)).toBe('shy');expect(safePose('lucifer','kiss')).toBe('kiss')});
 it('renders every anatomy and pose with finite transforms and all required extensions',()=>{
  // Synthetic metadata tests geometry only, never delivered as artwork.
  for(const id of SPECIAL_IDS){const rig:RasterRig={id,body:ALL_CHARACTER_SPECS.find(c=>c.id===id)!.body,parts:{},faces:{},calibration:{scale:1,head:{scale:1,dx:0,dy:0},parts:{}}};
   for(const r of [...layoutOf(id),...extensionLayoutOf(id)])rig.parts[r.name]={file:`${r.name}.webp`,w:r.w,h:r.h,z:r.z,pivots:Object.fromEntries(Object.entries(r.pivots).map(([k,p])=>[k,[p[0]*r.w,p[1]*r.h]]))};
   for(const e of FACE_CELLS)rig.faces[e]={file:`${e}.webp`,w:200,h:250,neck:[100,240]};
   for(const pose of POSES){const html=renderToStaticMarkup(createElement(RasterPuppet,{rig,pose,resolve:f=>'/test/'+f}));expect(html).not.toMatch(/NaN|Infinity|undefined/);for(const part of extensionLayoutOf(id))expect(html).toContain(`${part.name}.webp`);if(id==='ember')expect(html).toContain('data-anatomy="quadruped"')}
  }
 });
});
