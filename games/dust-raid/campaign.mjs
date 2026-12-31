// Stage and wave numbers are one-based in gameplay, score receipts and HUD.
export const missions=[
 {title:'제7 전초기지',waves:[4,6,8,10,6],armor:55,boss:'드론 지휘관',tip:'상자 뒤에서 세 갈래 포격을 피하세요.'},
 {title:'빙하 관측소',waves:[5,7,8,9,7],armor:64,boss:'설원 감시자',tip:'감시자가 넓게 퍼지는 탄막을 쏴요. 엄폐물을 이용하세요.'},
 {title:'심야 발전소',waves:[6,7,9,10,8],armor:74,boss:'코어 파괴자',tip:'세 번 연속 조준 사격한 뒤 탄막을 펼쳐요. 계속 이동하세요.'}
]
export function droneStats(stage,wave,id){
 const boss=wave===5&&id===0, heavy=!boss&&wave>1&&id%3===2
 return {boss,heavy,life:boss?missions[stage-1].armor:heavy?7:wave>2?4:3,points:boss?1500:heavy?250:100}
}
export function spawnDelay(stage,wave,sent){
 return sent<3?680:2120-wave*200-(stage-1)*65
}

export const grenadesPerStage=3, fuseMs=950, throwIntervalMs=1200, blastDamage=12, blastRadius=7
