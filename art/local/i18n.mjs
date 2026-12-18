import {names as original,stages} from '../game/catalog.mjs'
import {crew,lock,rods} from './rules.mjs'
export const bridge=__BRIDGE__?window.bridge:null
export const ru=bridge?bridge.platform.language==='ru':true
export const tr=(r,e)=>ru?r:e
export const mobile=bridge?['mobile','tablet'].includes(bridge.device?.type):matchMedia('(pointer:coarse)').matches
export const names=tr([...original,'Клюквинка','Парусник','Нарвал','Огненная крылатка','Фонарь','Комета','Ледокрыл','Левиафан'],
 ['Striped perch','Snowball','Copper needle','Shovelnose','Driftwood','Amber carp','Saw pike','Leaftail','Berryfin','Sailfish','Narwhal','Fire lionfish','Lanternfish','Comet','Icewing','Leviathan'])
export const rigNames=tr(stages.map(r=>r[1]),['Tractor','Hauler','Mobile crane','Helicopter','Jet','Ice dragon','Alien ship','Orbital station','Solar station'])
export const rodNames=tr(rods.map(r=>r[1]),['Splinter','Tide','Tug','Amethyst','Zenith'])
export const zoneNames=tr(['Светлая вода','Затонувший лес','Ледяные арки','Светящаяся впадина'],['Sunlit water','Sunken forest','Ice arches','Glowing trench'])
export const rarity=tr(['Обычная','Необычная','Редкая','Эпическая','Гигант'],['Common','Uncommon','Rare','Epic','Giant'])
export const locale=tr('ru-RU','en-US')
export const num=n=>n.toLocaleString(locale)
export const meters=n=>num(n)+tr(' м',' m')
export const perSec=tr(' ★/с',' ★/s')
export function condition(run,i){
  switch(lock(run,i)){
    case 'depth':return tr('Открой ','Unlock ')+meters(crew[i].depth)
    case 'tractor':return tr('Подними рыбу с 40 м с трактором','Land a fish at 40 m with the tractor')
    case 'hangar':return tr('Нужен ангар ','Hangar required · ')+crew[i].bay
    default:return tr('Техника недоступна','Rig unavailable')
  }
}
export function localize(){
  const $=s=>document.querySelector(s)
  document.documentElement.lang=tr('ru','en')
  document.documentElement.classList.toggle('touch',mobile)
  document.title=tr('Ледовая бригада','Ice Brigade')
  $('#loading').textContent=document.title
  if(ru)return
  const texts={'#base span':'Catch','#log span':'Journal','#shop span':'Gear','#train span':'Depth','#cast span':'Fish',
    '#depthControl b':'0 m','#skip':'Cast now','#training>span':'Tap inside the green zone','#leaveTrain':'Leave',
    '#hit':'Lift','#keep':'Store','#tank':'Aquarium','#loading':'Ice Brigade'}
  for(const [sel,label] of Object.entries(texts))$(sel).textContent=label
  for(const [sel,label] of Object.entries({'nav.left':'Fish','nav.right':'Gear','#rail':'Hook depth','#full':'Full screen',
    '#pause':'Pause','#close':'Close','#shallower':'Reel up','#deeper':'Lower hook','#sound':'Sound','#aimPad':'Aim at the moving marker'})){
    $(sel).setAttribute('aria-label',label)
    if($(sel).title)$(sel).title=label
  }
}
