/** Version 3 extension contract. Existing 25 sheets/pivots remain byte compatible. */
import type { Rect } from './production';
import type { Pose } from '../story/staging';
export const SPECIAL_IDS = ['lucifer','lilith','fenrir','ember','gabriel','beast','redhood','wolf'] as const;
export type SpecialId = typeof SPECIAL_IDS[number];
const rect = (name:string,x:number,y:number,w:number,h:number,bone:string,z:number,pivots:Record<string,[number,number]>,note:string):Rect => ({name,x,y,w,h,bone,z,pivots,note});
const tail = rect('tail',0,0,512,1024,'hip',8,{root:[.8,.06]},'Complete tail, root at upper right, curving down and left. Rounded overlapping root, no body.');
const wings = [
 rect('wing_far',0,0,512,1024,'torso',9,{root:[.9,.35]},'Complete far wing, root at right, tip extending upper left. Closed rounded root.'),
 rect('wing_near',512,0,512,1024,'torso',11,{root:[.1,.35]},'Complete near wing, root at left, tip extending upper right. Closed rounded root.')
];
export const extensionLayoutOf = (id:string):Rect[] => {
 if (['lucifer','wolf'].includes(id)) return [tail];
 if (['lilith','gabriel'].includes(id)) return wings;
 if (id==='redhood') return [rect('cape_back',0,0,768,1536,'torso',4,{neck:[.5,.04]},'Crimson cloak below hood, neck at top, wide hem, no head or body.'),rect('braid_front',768,0,256,1024,'head',45,{crown:[.5,.03]},'One chestnut braid, top root at upper end, falling down over front shoulder. No face.')];
 if (['fenrir','beast'].includes(id)) return [...(id==='fenrir'?[{...tail,x:512}]:[]),rect('hind_paw',0,0,512,512,'hock',22,{hock:[.38,.05],sole:[.5,.96]},'Separate digitigrade paw, hock top, claws forward RIGHT, rounded upper overlap; no human shoe.')];
 if(id==='ember') return [...wings,rect('tail',0,1024,1024,512,'hip',8,{root:[.94,.5]},'Dragon tail horizontal, root right, tapering left. Rounded root cap.')];
 return [];
};
export const DRAGON_BODY:Rect[] = [
 rect('torso',0,0,1024,512,'root',30,{hip:[.23,.6],shoulder:[.76,.6],neck:[.85,.22],wing:[.55,.18]},'Horizontal quadruped ribcage, pelvis LEFT, chest RIGHT. No legs neck head wings or tail.'),
 rect('neck',0,512,512,512,'torso',35,{base:[.25,.9],head:[.75,.1]},'Curved dragon neck rising up-right, lower base at left, head socket upper right; no head.'),
 rect('fore_upper',512,512,256,512,'shoulder',40,{shoulder:[.5,.04],elbow:[.5,.96]},'Foreleg upper segment down, rounded shoulder and elbow.'),
 rect('fore_lower',768,512,256,512,'elbow',41,{elbow:[.5,.04],sole:[.5,.96]},'Foreleg lower segment with complete clawed paw pointing right, downwards.'),
 rect('hind_upper',0,1024,512,512,'hip',20,{hip:[.5,.04],knee:[.65,.96]},'Powerful folded dragon hind thigh, down-right, rounded ends.'),
 rect('hind_lower',512,1024,512,512,'knee',21,{knee:[.65,.04],sole:[.5,.96]},'Digitigrade dragon lower hind leg with hock and clawed paw pointing right, no boot.')
];
export const DRAGON_POSES = ['stand','bow','crouch','stride','recoil','reach','guard','roar','rest'] as const;
export type DragonPose=typeof DRAGON_POSES[number];
/** Semantic substitutions are explicit, not a humanoid skeleton fallback. */
export const DRAGON_POSE_MAP:Record<Pose,DragonPose> = {
 stand:'stand',lean_in:'bow',shy:'bow',kneel_propose:'crouch',receive_proposal:'recoil',wed:'reach',embrace:'guard',kiss:'bow',dance:'stride',argue:'roar',glare:'guard',cry:'rest',laugh:'roar',celebrate:'roar',flee:'stride',cower:'crouch',surprised:'recoil',reject:'recoil',reconcile:'reach',give:'reach',cast:'roar',crowned:'stand',protect:'guard',sign:'bow'
};
export const DRAGON_ACTING:Record<DragonPose,{neck:number;head:number;fore:number;hind:number;wing:number;tail:number;drop:number}> = {
 stand:{neck:0,head:0,fore:0,hind:0,wing:0,tail:0,drop:0},
 bow:{neck:16,head:12,fore:0,hind:0,wing:4,tail:-4,drop:0},
 crouch:{neck:10,head:-5,fore:30,hind:-30,wing:12,tail:8,drop:90},
 stride:{neck:-8,head:4,fore:-25,hind:22,wing:-8,tail:-10,drop:0},
 recoil:{neck:-18,head:-10,fore:10,hind:-10,wing:-14,tail:12,drop:0},
 reach:{neck:8,head:5,fore:-45,hind:0,wing:6,tail:-5,drop:0},
 guard:{neck:-5,head:5,fore:-10,hind:10,wing:-28,tail:8,drop:0},
 roar:{neck:-18,head:-15,fore:0,hind:0,wing:-35,tail:-12,drop:0},
 rest:{neck:25,head:15,fore:32,hind:-32,wing:15,tail:15,drop:100}
};
export function safePose(id:string,pose:Pose):Pose {
 if(id==='redhood' && ['lean_in','kneel_propose','receive_proposal','wed','kiss'].includes(pose)) return 'shy';
 return pose;
}
