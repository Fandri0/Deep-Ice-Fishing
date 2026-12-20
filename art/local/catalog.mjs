import {stages,fish as original,names as titles} from '../game/catalog.mjs'
export {stages}
const additions=[
 ['clown','Мандаринка'],['puffer','Ёж-шар'],['trout','Радужная форель'],['catfish','Усатый сом'],
 ['sail','Алый парусник'],['shark','Рифовая акула'],['lantern','Глубинный удильщик'],['crown','Царь льдов']
]
export const fish=[...original,...additions.map(([id])=>id)]
export const names=[...titles,...additions.map(([,name])=>name)]

// Same deployment slot, tow socket and scale as the standard machine.
export const variants={0:['snowcat','Ратрак'],1:['monster','Монстр-трак'],2:['lattice','Гусеничный кран'],3:['tandem','Вертолёт «Тандем»']}
export const machine=(fleet,stage)=>fleet.includes(stage)?variants[stage]:stages[stage]

// Location keys are saved, favourite fish use stable model IDs (not depth order).
export const locations={
 bay:{name:'Снежная бухта',special:['perch','carp','shovel','pike']},
 forest:{name:'Янтарная тайга',special:['trout','catfish','snag','maple']},
 aurora:{name:'Ледяные арки',special:['snowball','needle','lantern','crown']},
 volcano:{name:'Остров огня',special:['clown','puffer','sail','shark']}
}
export const localCatch=(location,id)=>locations[location].special.includes(fish[id])
