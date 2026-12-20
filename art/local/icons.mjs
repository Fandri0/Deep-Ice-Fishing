// The same artwork is used on the main controls and their corresponding panels.
const glyphs={
 full:'M3 9V3H9M15 3H21V9M21 15V21H15M3 15V21H9',
 restore:'M9 3V9H3M21 9H15V3M15 21V15H21M3 15H9V21',
 pause:'M7 5H9V19H7ZM15 5H17V19H15Z', x:'M5 5L19 19M5 19L19 5',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 10L21 15M16 15L21 10',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 15V16',
 check:'M3 12L9 18L21 5',up:'M12 21V3M4 11L12 3L20 11',down:'M12 3V21M4 13L12 21L20 13'
}
const shine='<path fill="#fff" stroke="none" d="M12 4Q13 13 21 14Q13 15 12 24Q11 15 3 14Q11 13 12 4"/>'
const fish=`<path fill="#ff9a16" d="M25 22L30 11L41 21L51 19L59 12L58 34L48 29L28 38Z"/>
 <path fill="#22deff" d="M6 28Q17 5 46 23L50 25L45 29Q21 48 6 28Z"/>
 <path fill="#fffed0" stroke="none" d="M9 29Q25 31 44 27Q24 43 9 29Z"/>
 <path stroke="#0c75c4" d="M33 19L32 25M40 22L39 25"/><circle fill="white" cx="19" cy="24" r="5.4"/><circle fill="#12213e" stroke="none" cx="18" cy="24" r="2.7"/>`
const stickers={
 map:`<path fill="#ffdf76" d="M4 20L21 13L41 20L60 13V51L41 58L21 51L4 58Z"/>
 <path fill="#67e58c" d="M4 33L21 25L41 39L60 24V51L41 58L21 51L4 58Z"/>
 <path stroke="#2294ee" stroke-width="6" d="M7 39L21 36L41 48L57 38"/>
 <path d="M21 13V51M41 20V58" opacity=".55"/>
 <path fill="#ff4f32" d="M31 39Q16 24 16 17A15 15 0 1 1 46 17Q46 25 31 39Z"/><circle cx="31" cy="17" r="6" fill="white"/>`,
 truck:`<path fill="#ffb814" d="M4 23H32V11H46L56 30L61 33V47H4Z"/>
 <path fill="#65e7ff" d="M37 16H44L51 29H37Z"/><path stroke="#fff8cb" d="M9 29H25M54 37H58"/>
 <path stroke="#e04a23" d="M6 36H28"/><circle cx="17" cy="47" r="11" fill="#324a74"/><circle cx="48" cy="47" r="11" fill="#324a74"/>
 <circle cx="17" cy="47" r="6" fill="#ffdf62"/><circle cx="48" cy="47" r="6" fill="#ffdf62"/>`,
 star:`<path fill="#ff9500" d="M32 4L41 21L61 24L47 39L50 59L32 50L14 59L17 39L3 24L23 21Z"/>
 <path fill="#ffe62a" stroke="none" d="M32 8L40 23L57 25L44 36L47 52L32 44L17 52L20 36L7 25L25 23Z"/>
 <path stroke="#fffcb6" stroke-width="4" d="M15 27L26 25L32 14"/>`,
 coin:`<g transform="rotate(-13 32 32)"><circle cx="32" cy="34" r="28" fill="#f38305"/>
 <circle cx="32" cy="30" r="27" fill="#ffcd00"/><circle cx="32" cy="30" r="20" fill="#ffab08" stroke="#d26708"/>
 <path d="M9 30A23 23 0 0 1 44 10" stroke="#fff884" stroke-width="4"/>
 <path fill="#fffaa0" stroke="#ea7f00" stroke-width="1.5" d="M32 12L38 23L50 25L41 34L43 46L32 40L21 46L23 34L14 25L26 23Z"/></g>${shine}`,
 box:`<g transform="rotate(-8 32 32)"><path fill="#ff6051" d="M6 26L55 21L60 28L56 55L48 61L11 57Z"/>
 <path fill="#cc163f" stroke="none" d="M47 33L58 29L54 54L47 58L12 55L12 51L45 52Z"/><path fill="#062e52" d="M4 25L15 19L56 21L60 27L48 33Z"/>
 <g transform="translate(1 -4) rotate(-12 32 30)">${fish}</g>
 <path fill="#fff" d="M4 25L48 29L60 25L60 33L48 38L5 34Z"/><path d="M48 29V38" stroke-width="2.2"/>
 <path fill="#ffca18" d="M21 33L34 34V44L22 43Z"/><path stroke="#fff7ad" d="M25 36H30"/>
 <path stroke="#ffbf8c" d="M14 39L15 46"/></g>`,
 book:`<g transform="rotate(11 32 32)"><path fill="#db4635" d="M9 10Q10 5 18 5H54V60H16Q9 60 9 53Z"/>
 <path fill="#fff4bc" d="M10 48H52V56H15Q9 55 10 48Z"/><path fill="#ff9c0a" d="M9 12Q9 4 16 4H56V48H16Q11 48 9 53Z"/>
 <path fill="#ff5e14" d="M18 5V48H15L9 52V13Q9 4 18 5Z"/>
 <path fill="#f33752" d="M37 51V62L43 58L49 62V51Z" stroke-width="2.5"/>
 <path stroke="#fff891" d="M24 10H50"/><g transform="translate(17 12) scale(.62) rotate(-18 32 24)" stroke-width="4.5">${fish}</g></g>`,
 lift:`<g transform="rotate(-34 32 32)"><rect x="3" y="25" width="58" height="14" rx="4" fill="#739ac9"/>
 <path d="M6 30H57" stroke="#efffff" stroke-width="5"/>
 <g fill="#3374df"><rect x="1" y="18" width="12" height="28" rx="4"/><rect x="51" y="18" width="12" height="28" rx="4"/></g>
 <g fill="#4351a8"><rect x="9" y="11" width="13" height="42" rx="4"/><rect x="42" y="11" width="13" height="42" rx="4"/></g>
 <path stroke="#89dcff" stroke-width="6" d="M15.5 17V34M48.5 17V34"/>
 <path stroke="white" d="M15 17V22M48 17V22M6 23V28M58 23V28"/></g>${shine}`,
 rod:`<path stroke-width="3" d="M53 10L53 44Q54 55 46 55Q39 55 40 47L44 49"/>
 <path fill="#ff9324" d="M10 50Q26 11 52 5Q58 4 54 10Q34 20 18 54Z"/>
 <path stroke="#ffed7e" d="M21 35Q33 16 47 10"/>
 <path fill="#a95b26" d="M4 54L15 34L25 40L13 60Q7 62 4 54Z"/>
 <path d="M13 38L22 43M8 49L16 54" stroke="#ffdd52"/>
 <circle cx="27" cy="42" r="11" fill="#238bea"/><circle cx="27" cy="42" r="5.5" fill="#a8feff"/>
 <path d="M27 42L34 52H39"/><circle cx="39" cy="52" fill="#ffc32f" r="3.5"/>
 <circle cx="53" cy="33" r="7" fill="#ff353a"/><path d="M49 35H57" stroke="white"/>`,
 float:`<g transform="rotate(22 32 32)"><path stroke-width="8" d="M32 5V20"/><path stroke="#ffb21c" stroke-width="3" d="M32 5V20"/>
 <path stroke-width="7" d="M32 37V49C32 64 10 64 10 47L15 50"/><path stroke="#ffe062" stroke-width="2.8" d="M32 38V49C32 64 10 64 10 48L15 50"/>
 <circle cx="32" cy="28" r="17" fill="#ff383c"/><path d="M15 27H49A17 17 0 0 1 15 27Z" fill="#c3eaff"/>
 <path stroke="white" d="M21 22Q24 16 30 16M20 31Q23 39 30 39" stroke-width="4"/></g>${shine}`
}
export function svg(key){
 const prop='aria-hidden="true" focusable="false"'
 if(stickers[key])return `<svg ${prop} class="art" viewBox="0 0 64 64" stroke="#111b37" stroke-width="3.4" fill="none">${stickers[key]}</svg>`
 return `<svg ${prop} class="glyph" viewBox="0 0 24 24"><path d="${glyphs[key]}"/></svg>`
}
