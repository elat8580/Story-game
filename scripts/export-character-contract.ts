import {writeFileSync} from 'node:fs';
import {ALL_CHARACTER_SPECS,allCharacterDeliverables} from '../src/art/production';
import {SPECIAL_IDS,extensionLayoutOf,DRAGON_POSE_MAP,DRAGON_ACTING} from '../src/art/specialRigs';
writeFileSync('../full-v3.json',JSON.stringify(allCharacterDeliverables(),null,2));
writeFileSync('../specs-v3.json',JSON.stringify(ALL_CHARACTER_SPECS,null,2));
writeFileSync('../special-rigs-v3.json',JSON.stringify({version:3,extensions:Object.fromEntries(SPECIAL_IDS.map(id=>[id,extensionLayoutOf(id)])),dragonPoses:DRAGON_ACTING,dragonStoryMapping:DRAGON_POSE_MAP},null,2));
