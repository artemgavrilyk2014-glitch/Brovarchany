let nova269=null
const parcel269=document.createElement('div')
parcel269.id='parcel269';parcel269.hidden=true;document.body.append(parcel269)
function endNova269(){
 nova269=null;IA.nova269=false;parcel269.hidden=true
}
function delivery269(){
 const n=nova269
 if(!n||IA.menu||IA.garage||!IA.drive||CQ.crashed){parcel269.hidden=true;return}
 parcel269.hidden=false
 const left=n.target-CQ.d,stopped=Math.abs(CQ.kmh)<3
 let message
 if(n.index===3)message='Рейс завершено · +450 ₴'
 else if(left>28)message='Точка '+(n.index+1)+'/3 · '+Math.ceil(left)+' м'+(left<120?' · Гальмуй':'')
 else if(left< -28){n.target=CQ.d+220;n.hold=0;n.note=performance.now()+2300;message='Пропуск · наступна точка за 220 м'}
 else if(!stopped){n.hold=0;message='Зупинись для видачі посилки'}
 else{
  n.hold+=Math.min(.1,IA.dt||.016)
  message='Видача посилки · '+Math.min(100,Math.floor(n.hold*50))+'%'
  if(n.hold>=2){
   if(!window.novaPay269()){message='Перевір збереження';n.hold=0}
   else{n.index++;n.hold=0;n.target=CQ.d+500;n.note=performance.now()+2200;message=n.index===3?'Рейс завершено · +450 ₴':'Доставлено · +150 ₴'}
  }
 }
 if(n.index<3&&n.note>performance.now()&&n.msg&&left>28)message=n.msg
 if(left>28)n.hold=0
 if(n.msg!==message){n.msg=message;parcel269.textContent='Нова пошта  /  '+message}
}
Cw("nova269",()=>Z3("chill",null,null,true))
