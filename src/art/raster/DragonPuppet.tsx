import type { ReactNode } from 'react';
import type { RasterPuppetProps } from './RasterPuppet';
import { DRAGON_ACTING, DRAGON_POSE_MAP } from '../specialRigs';
type Point=[number,number];
/** Dedicated quadruped hierarchy. No human arm/hand/skirt pose data. */
export function DragonPuppet({rig,emotion='neutral',pose='stand',facing='right',height,crop='full',title,resolve=()=>null}:RasterPuppetProps) {
 const action=DRAGON_POSE_MAP[pose];const p=DRAGON_ACTING[action];const cal=rig.calibration;
 const frame=(name:string,pivot:string,at:Point,angle=0,children?:(point:(k:string)=>Point)=>ReactNode,dim=false):ReactNode=>{
  const part=rig.parts[name];if(!part)return null;const c=cal.parts[name]??{};const scale=c.scale??1;const a=part.pivots[pivot]??[0,0];
  const pt=(key:string):Point=>{const q=part.pivots[key]??a;return [(q[0]-a[0])*scale,(q[1]-a[1])*scale]};
  return <g className="pp-joint" data-part={name} transform={`translate(${at[0]+(c.dx??0)} ${at[1]+(c.dy??0)})`}><g className="pp-joint" style={{transform:`rotate(${angle+(c.rot??0)}deg)`,transformOrigin:'0px 0px'}}>
   <image href={resolve(part.file)??undefined} x={-a[0]*scale} y={-a[1]*scale} width={part.w*scale} height={part.h*scale} style={dim?{filter:'brightness(.8)'}:undefined}/>{children?.(pt)}
  </g></g>;
 };
 const torso=rig.parts.torso;if(!torso)return null;const c=cal.parts.torso??{};const scale=c.scale??1;const anchor=torso.pivots.hip;
 const root:Point=[380,1000+p.drop];const t=(key:string):Point=>{const a=torso.pivots[key]??anchor;return [root[0]+(a[0]-anchor[0])*scale+(c.dx??0),root[1]+(a[1]-anchor[1])*scale+(c.dy??0)]};
 const leg=(fore:boolean,far:boolean)=>{const a=t(fore?'shoulder':'hip');a[0]+=far?-35:25;const angle=(fore?p.fore:p.hind)*(far?-1:1);return frame(fore?'fore_upper':'hind_upper',fore?'shoulder':'hip',a,angle,pt=>frame(fore?'fore_lower':'hind_lower',fore?'elbow':'knee',pt(fore?'elbow':'knee'),-angle*.7,undefined,far),far)};
 const head=(at:Point)=>{const f=rig.faces[emotion]??rig.faces.neutral;const blink=rig.faces.blink;const h=cal.head;const img=(v:typeof f,cls?:string)=>v?<image href={resolve(v.file)??undefined} x={-v.neck[0]*h.scale} y={-v.neck[1]*h.scale} width={v.w*h.scale} height={v.h*h.scale} className={cls}/>:null;return <g className="pp-joint pp-head" transform={`translate(${at[0]+h.dx} ${at[1]+h.dy})`}><g className="pp-joint" style={{transform:`rotate(${p.head}deg)`,transformOrigin:'0px 0px'}}>{img(f)}{blink&&img(blink,'rr-blink')}</g></g>};
 return <svg viewBox={crop==='bust'?'450 350 700 750':'0 0 1536 1536'} height={height??'100%'} width={height} className={`raster-puppet dragon-puppet pose-${pose} emo-${emotion}`} data-anatomy="quadruped" data-supported-pose={action} aria-label={title} role="img" style={{overflow:crop==='bust'?'hidden':'visible'}}>
 <g transform={facing==='left'?'translate(1536 0) scale(-1 1)':undefined}><g transform={`translate(768 1500) scale(${cal.scale}) translate(-768 -1500)`}>
 <ellipse cx={700} cy={1496} rx={380} ry={24} opacity={.22}/>
 {frame('tail','root',t('hip'),p.tail)}{frame('wing_far','root',t('wing'),-p.wing,undefined,true)}{leg(true,true)}{leg(false,true)}
 {frame('torso','hip',root)}{frame('neck','base',t('neck'),p.neck,pt=>head(pt('head')))}
 {leg(false,false)}{leg(true,false)}{frame('wing_near','root',t('wing'),p.wing)}
 </g></g></svg>;
}
