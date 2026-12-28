const cn=()=>document.documentElement.lang.startsWith('zh')
function trPro(a,b){return cn()?b:a}
const skies=['Clear','Rain','Snow','Hail','Wind'],zhSky=['晴天','雨天','雪地','冰雹','大风']
const views=['Broadcast','Tactical','Close follow','Behind goal'],zhView=['转播','战术俯视','近景跟随','球门后方']
function startFixture40(q,watch){
 if(!cup||!cup.pairs.includes(q)||played(q)||(!watch&&!mine(q)))return
 const season=cup,round=cup.round,comp=mode,flip=q.b===0&&!watch
 const ids=flip?[q.b,q.a]:[q.a,q.b]
 const teams=ids.map(i=>{
  const t=season.list[i],ids=smallLineup(t.ids,comp)
  return {...t,ids,f:ids.length===5?'1-2-1':ids.length===7?'2-2-2':t.f}
 })
 const game={teams,watch,knock:!league()&&round>=3,done:false,scorers:[new Map(),new Map()],stops:[0,0],
  commit(goals,pk,et,appeared){
   if(game.done||season!==cup||comp!==mode||round!==cup.round||played(q))return
   game.done=true
   for(let t=0;t<2;t++){
    let keeper=roster[teams[t].ids[0]].name
    credit(ids[t],keeper,0,game.stops[t],true,goals[1-t]===0)
    for(const [name,count] of game.scorers[t])credit(ids[t],name,count,0,name===keeper,false)
   }
   const side=ids.indexOf(0)
   if(side>=0){
    let stats=[...appeared[side].values()].map(p=>({...p,scored:game.scorers[side].get(p.name)||0,stops:p.r==='GK'?game.stops[side]:0}))
    record30(stats,goals[1-side],teams[side].name);grow(stats,goals[1-side],true)
   }
   const ordered=x=>x&&(flip?[x[1],x[0]]:[...x])
   saveResult(q,{score:ordered(goals),pk:ordered(pk),et,threeD:true,fixed:true})
   advanceRound()
  }}
 play34(game)
}
function fixtureButtons40(parent,q,item){
 let box=item(parent,'div','','actions40')
 for(let watch of mine(q)?[false,true]:[true]){
  let b=item(box,'button',watch?trPro('Watch 3D','3D 观战'):trPro('Play 3D','3D 参赛'),'watchBtn')
  b.setAttribute('translate','no')
  b.dataset.camera=watch?'watch':'play'
  b.onclick=()=>startFixture40(q,watch)
 }
}

const originalSetup=play34
play34=function(game=null){
 const T=trPro
 $('proOptions').innerHTML='<label>'+T('Weather','天气')+'<select id="proWeather">'+[T('Random','随机'),...(cn()?zhSky:skies)].map((s,i)=>'<option value="'+(i-1)+'">'+s+'</option>').join('')+'</select></label><label>'+T('Wind direction','风向')+'<select id="windPro">'+[T('Variable','动态'), '→','↓','←','↑'].map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')+'</select></label><label>'+T('Goalkeeper lock · Space to dive','门将模式 · 空格扑救')+'<input type="checkbox" id="gkPro"></label><label>'+T('Injuries & medical cart','受伤与医疗推车')+'<input type="checkbox" checked id="injPro"></label>'
 $('proTip').textContent=T('Simple uses random weather. C cycles cameras. Hold K to charge. B bends, N bounces, M plays a ping-pong shot.','简单模式随机天气。C 切视角，长按 K 蓄力。B 香蕉球，N 弹力球，M 乒乓球。')
 $('auto35').disabled=!!game
 if(game){
  const old=$('auto35').checked
  $('auto35').checked=game.watch
  $('setup35').addEventListener('close',()=>{$('auto35').checked=old},{once:true})
 }
 $('apex35').disabled=!!game
 originalSetup(game)
 if(game)$('proTip').textContent=trPro('Official fixture · Full time saves the result. Exit early to leave it unplayed.','正式赛程 · 完场自动记录赛果，提前退出不计成绩。')
 const sync=()=>{$('gkPro').disabled=game?game.watch:$('auto35').checked}
 $('auto35').onchange=sync;sync()
}
function match35(opt){
let overtime=false,penalties=null
const appeared=opt.sides.map(t=>new Map(t.lineup.map(p=>[p.name,{...p}])))
const T=trPro,advanced=!$('extra35').hidden,keeper=advanced&&!opt.auto&&$('gkPro').checked,injuries=!advanced||$('injPro').checked
let goalPan=0,camera=0,weather,wind,elapsed=0,charge=0,charging=null,lastTouch,scene,styleTime,medicalTime,official,trail=[],dive=0,saveCD=0,bench,swapMenu=false
const initial=opt.sides.map(t=>t.lineup.slice())
const names=[['Power & hang time','蓄力重炮'],['Close control','贴身控球'],['Acceleration','爆发加速'],['Trick dribble','花式盘带'],['Heavy strike','强力射门'],['Precision pass','精准长传'],['Long reach','大范围扑救'],['Banana shot','强力弧线'],['Ball winner','抢断大师']]
function trait(p){
 if(!p||!opt.power)return -1
 if(p.skillName===p.name)return p.skillIndex
 p.skillName=p.name
 return p.skillIndex=[/Cristiano Ronaldo/i,/Lionel Messi/i,/Mbapp/i,/Neymar/i,/Haaland/i,/De Bruyne|Modri/i,/Neuer|Buffon|Courtois/i,/Roberto Carlos|Beckham/i,/Van Dijk|Maldini/i].findIndex(r=>r.test(p.name))
}
function ability(p){return names[trait(p)]?.[cn()?1:0]||''}
function setCamera(i){endDrag();camera=i%4;
 if(!opt.auto&&!keeper)$('keys35').textContent=$('keys35').textContent.replace(/[↑→]/,camera===3?'↑':'→')
 $('cameraPro').textContent='C  ·  '+(cn()?zhView:views)[camera]}
function initPro(){
 elapsed=dive=saveCD=0;charging=scene=lastTouch=null;trail=[];styleTime=3;medicalTime=25+Math.random()*30
 weather=advanced?+$('proWeather').value:-1
 if(weather<0)weather=Math.floor(Math.random()*5)
 wind=advanced?+$('windPro').value:0
 official={x:-7,y:5,air:0}
 bench=teams.map((t,i)=>{
 t.lineup=initial[i].slice()
 let ids=[...new Set([...t.ids,...(t.subs||reserveIds(t.ids))])]
 return ids.filter(id=>roster[id]&&!t.lineup.some(q=>q.id===id||q.name===roster[id].name)).map(id=>({...boostCard(roster[id]),id})).slice(0,5)
 })
}
function breeze(){
 let a=wind?(wind-1)*Math.PI/2:elapsed*.103+.55
 let v=[1,4,3,6,11][weather]*(.8+.2*Math.sin(elapsed*.75))
 return [Math.cos(a)*v,Math.sin(a)*v]
}
function startSwap(p,idx,medical){
 if(!p||!bench[p.i][idx])return
 scene={type:'swap',p,idx,medical,time:0,duration:medical?5.6:3.4,x:p.x,y:p.y}
 key.clear();charging=null
}
function subMenu(){
 if(opt.fixture?.watch||scene||!remain||delay||paused)return
 let list=players.filter(p=>!p.i&&p.j)
 if(!bench[0].length||!list.length){announce(T('No substitutes left','没有可用替补'));return}
 const fill=(id,arr)=>$(id).replaceChildren(...arr.map((p,i)=>new Option(p.name+' · '+(p.rating||p.o),i)))
 fill('outPro',list);fill('inPro',bench[0])
 $('outPro').selectedIndex=Math.max(0,list.indexOf(me))
 let d=$('swapPro');swapMenu=true;key.clear();charging=null
 d.onclose=()=>{swapMenu=false}
 $('confirmPro').onclick=()=>{d.close();startSwap(list[+$('outPro').value],+$('inPro').value,false)}
 d.showModal()
}
function progressScene(dt){
 let s=scene;s.time+=dt
 if(s.time<s.duration)return
 if(s.type==='goal')reset(1-s.team)
 else{
 let p=s.p,q=bench[p.i].splice(s.idx,1)[0]
 appeared[p.i].set(q.name,{...q});teams[p.i].lineup[p.j]=q;cards[p.i][p.j]=0
 announce(p.name+' ⇢ '+q.name)
 Object.assign(p,{seed:q.id,pace:0,name:q.name,rating:q.o,slideX:0,slideY:0,show:0,air:0})
 }
 scene=null
}
function shoot(p,kind='drive',power=0){
 const sign=p.i?-1:1,d=50-p.x*sign,skill=trait(p),curve=kind==='curve',rubber=kind==='rubber',ping=kind==='ping'
 const side=manual(p)?dy()||-Math.sign(players.find(q=>q.i!==p.i&&!q.j)?.y||1):Math.random()<.5?-1:1
 let v=(curve?31:ping?43:35)*factor(p)*(skill===0?1.19:skill===4?1.16:1)*(1+power*(skill===0?.58:.36))
 let bend=curve?side*(skill===7?1.02:.73):0
 let aim=side*(curve?3.9:manual(p)?(dy()?3.55:2.25):3.5+(Math.random()-.5)*(6.5-difficulty*1.2))
 kick(50*sign,aim-bend*Math.min(16,d*d/(2*v)),v,ping?2.8:rubber?5.5:clamp(d/v*4.95+.6,1.6,7))
 Object.assign(ball,{kind,spin:bend*sign})
 if(kind!=='drive')announce(p.name+' · '+(curve?T('Banana shot','香蕉球'):rubber?T('Super bounce','弹力球'):T('Ping-pong','乒乓球')))
}
function airStep(b,dt){
 const [wx,wy]=breeze(),air=b.z>.35||b.vz>.45,spin=b.spin||0
 let drag=air?.12:[.41,.26,.78,.33,.4][weather],vx=b.vx,vy=b.vy
 b.vx+=(wx*(air?.27:.025)-spin*vy-drag*vx)*dt
 b.vy+=(wy*(air?.27:.025)+spin*vx-drag*vy)*dt
 b.spin=spin*Math.exp(-dt*.58)
 b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=9.81*dt
 if(b.z<=.33){
 b.z=.33
 let e=b.kind==='rubber'?.94:b.kind==='ping'?.88:[.57,.39,.21,.66,.56][weather]
 b.vz=Math.abs(b.vz)>.8?-b.vz*e:0
 if(b.kind==='ping'&&b.vz>1)b.vy+=Math.sin(elapsed*20)*6
 }
 if(Math.abs(b.x)>49.65&&Math.abs(b.x)<50.5&&((Math.abs(Math.abs(b.y)-4.7)<.24&&b.z<3.5)||(Math.abs(b.z-3.3)<.21&&Math.abs(b.y)<4.8))){
 b.x=Math.sign(b.x)*49.6;b.vx*=-.76;b.vy+=2*Math.sign(b.y);b.spin=0;announce(T('Woodwork!','击中门框！'))
 }
 trail.push({...b});if(trail.length>21)trail.shift()
}

const box=$('arena34'),cv=$('view34'),g=cv.getContext('2d'),teams=opt.sides,key=new Set(),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
let players=[],me,owner,ball,lock,age,remain,score,paused=true,msg='Kick off',delay=0,previous=0,cam=0,frame,cool=0
$('home34').textContent=teams[0].name
$('away34').textContent=teams[1].name
function reset(t){
 players=[]
 teams.forEach((team,i)=>shape(team.f||'4-3-3').forEach(({x,y},j)=>{
 if(cards[i][j]===2)return
 let a=(i?-1:1)*(x*.61-48),b=(y-50)*.66
 players.push({x:a,y:b,a,b,i,j,name:team.lineup[j].name,rating:team.lineup[j].o,seed:team.lineup[j].id??(i*11+j),pace:0,angle:i?Math.PI:0,travel:i?Math.PI:0,step:(j*2.399+i*1.74),dir:i?-1:1})
 }))
 owner=players.filter(p=>p.i===t&&p.j).sort((a,b)=>dist(a,{x:0,y:0})-dist(b,{x:0,y:0}))[0]
 owner??=players.find(p=>p.i===t)
 owner.x=t?1:-1;owner.y=0
 ball={x:0,y:0,z:.33,vx:0,vy:0,vz:0}
 trail=[];me=keeper?players.find(p=>!p.i&&!p.j):t?nearest(0):owner;age=lock=cool=0
}
const levels=['Random','Beginner','Intermediate','Challenging','Expert','Unbeatable']
let difficulty,cards,notice='',ttl=0,contact=0
const manual=p=>!opt.auto&&(keeper?!p.i&&!p.j:p===me)
const factor=p=>opt.power?clamp(1+(p.rating-85)*.006,.8,1.24):1
function announce(s){notice=s;ttl=3}
function fresh(){
 initPro();difficulty=opt.level||1+Math.floor(Math.random()*5)
 cards=teams.map(t=>t.lineup.map(()=>0))
 score=[0,0];remain=+$('lengthPick').value;delay=ttl=contact=0;reset(0)
}
function nearest(i){return players.filter(p=>p.i===i&&p.j).sort((a,b)=>dist(a,ball)-dist(b,ball))[0]||players.find(p=>p.i===i)}
function take(p){owner=p;age=0;lastTouch=p;trail=[];if(!p.i&&!keeper)me=p}
function kick(x,y,v,h){
 lastTouch=owner||lastTouch;trail=[];ball.kind="drive";ball.spin=0;
 if(owner){owner.strike=.35;owner.angle=Math.atan2(y-ball.y,x-ball.x)}
 let d=Math.hypot(x-ball.x,y-ball.y)||1
 Object.assign(ball,{vx:v*(x-ball.x)/d,vy:v*(y-ball.y)/d,vz:h})
 owner=null;lock=.15
}
function axis(a,b,c,d){return +(key.has(a)||key.has(b)) - +(key.has(c)||key.has(d))}
const horizontal=()=>axis('KeyD','ArrowRight','KeyA','ArrowLeft'),vertical=()=>axis('KeyS','ArrowDown','KeyW','ArrowUp')
const dx=()=>camera===3?-vertical():horizontal(),dy=()=>camera===3?horizontal():vertical()
function pause(){if(opt.fixture?.done){box.close();return}charging=null;if(!remain)fresh();paused=!paused;key.clear();$('pause34').textContent=paused?'Resume':'Pause';msg='Paused'}
function challenge(p,hard=false){
 if(!owner||p.i===owner.i||contact>0)return
 contact=.5
 if(opt.ref&&p.j&&Math.random()<(hard?.14:.009)){
 let red=Math.random()<.05
 if(!red&&opt.messi&&p.name==='Lionel Messi'&&Math.random()<.7){announce('Messi Mode · Yellow withdrawn');return}
 let c=cards[p.i];c[p.j]=red?2:c[p.j]+1
 let rec=appeared[p.i].get(p.name)
 if(rec){if(!red)rec.yellow=c[p.j];if(c[p.j]===2)rec.sentOff=true}
 announce((c[p.j]===2?(red?'🟥 Straight red':'🟨 🟥 Second yellow'):'🟨 Yellow card')+' · '+p.name)
 official.air=1.4;if(c[p.j]===2){players=players.filter(q=>q!==p);if(p===me)me=nearest(0)}
 age=0;contact=1.1;return
 }
 if(trait(owner)===1&&Math.random()<.28)return
 if(trait(owner)===3&&Math.random()<.42){owner.show=1.05;announce(owner.name+' · '+T('Rainbow flick','彩虹过人'));return}
 if(!p.j||hard||trait(p)===8||Math.random()<(manual(p)?.75:.36+.105*(p.i||opt.auto?difficulty:2)))take(p)
}
function pass(p,kind){
 let sign=p.i?-1:1,human=manual(p)
 let rank=q=>{let d=dist(p,q)||1;return ((q.x-p.x)*(human?(dx()||(!dy()?sign:0)):sign)+(q.y-p.y)*(human?dy():0))/d-d*.015}
 let target=players.filter(q=>p.i===q.i&&q!==p&&q.j).sort((a,b)=>rank(b)-rank(a))[0]
 if(!target)return
 let cross=kind==='cross',lead=kind==='through'?6:0,d=dist(p,target),v=cross?clamp(d/.86,12,38):26
 kick(clamp(target.x+sign*lead,-48,48),target.y,v*(trait(p)===5?1.22:1),cross?7:1)
 if(human&&!keeper)me=target
}
function input(e){
 if(!box.open||swapMenu)return
 let k=e.code
 if(!/^(Key[WASDJKLQUIECBNMR]|Arrow.*|Shift.*|Escape|Space)$/.test(k))return
 e.stopImmediatePropagation();e.preventDefault()
 if(e.type==='keyup'){key.delete(k);if(k==='KeyK'&&charging){if(!paused&&!scene&&owner===charging)shoot(me,'drive',charge);charging=null;charge=0}return}
 if(e.repeat)return
 if(k==='Escape'||(paused&&k==='Space'))return pause()
 if(k==='KeyC'){setCamera(camera+1);return}
 if(k==='KeyR'){subMenu();return}
 if(paused||delay||scene||opt.auto)return
 if(keeper&&owner!==me&&(k==='Space'||k==='KeyK')&&saveCD<=0){me.diveSide=(dy()||Math.sign(ball.y-me.y)||1);dive=.5;saveCD=1.1;return}
 key.add(k)
 let less=opt.ctrl==='Less',more=opt.ctrl==='More'
 if(!keeper&&!less&&k==='KeyQ'&&owner!==me)me=nearest(0)
 if(!keeper&&!less&&k==='KeyL'&&!cool){cool=.65;if(owner?.i===1&&dist(me,owner)<3.4)challenge(me,true)}
 if(owner!==me)return
 if(k==='KeyK'){charging=me;charge=0;return}
 if(k==='Space')shoot(me)
 if(!less&&['KeyB','KeyN','KeyM'].includes(k))shoot(me,({KeyB:'curve',KeyN:'rubber',KeyM:'ping'})[k])
 if(more&&k==='KeyE')shoot(me,'curve')
 if(!less&&k==='KeyJ')pass(me)
 if(more&&(k==='KeyU'||k==='KeyI'))pass(me,k==='KeyU'?'cross':'through')
}
function tick(dt){
 if(paused)return
  if(swapMenu)return
 if(scene){progressScene(dt);return}
 goalPan+=((opt.auto?ball.y:me.y)*.84-goalPan)*Math.min(1,dt*5);elapsed+=dt;dive=Math.max(0,dive-dt);saveCD-=dt
 if(charging&&owner===charging)charge=Math.min(1,charge+dt*(trait(me)===0?1.9:1.2))
 else {charging=null;charge=0}
 official.x+=(ball.x-5-official.x)*dt*1.5
 official.y+=(ball.y+5-official.y)*dt*1.5
 official.air=Math.max(0,official.air-dt)
 if(opt.ref&&Math.floor(elapsed/17)>Math.floor((elapsed-dt)/17))official.air=1.4
 if(injuries&&elapsed>=medicalTime){
 medicalTime=elapsed+75+Math.random()*40
 let eligible=players.filter(p=>p.j&&bench[p.i].length)
 if(eligible.length){startSwap(eligible[Math.floor(Math.random()*eligible.length)],0,true);return}
 }
 if(opt.auto&&elapsed>styleTime&&owner?.j){
 owner.show=1.05;styleTime=elapsed+6+Math.random()*8;announce(owner.name+' · '+T('Rainbow flick','彩虹过人'))
 }
 if(keeper)me=players.find(p=>!p.i&&!p.j)
 ttl-=dt;contact-=dt
 if(delay>0){delay=Math.max(0,delay-dt);return}
 remain=Math.max(0,remain-dt)
 if(!remain){
  const game=opt.fixture
  if(game&&game.knock&&score[0]===score[1]){
   if(!overtime||!pref30.shootout){
    overtime=true;remain=+$('lengthPick').value/3
    reset(1);announce(T('Extra time','加时赛'));return
   }
   penalties=[0,0]
   for(let i=0;i<5||penalties[0]===penalties[1];i++){
    for(let t of [0,1])if(Math.random()<.76)penalties[t]++
    if(i>=30&&penalties[0]===penalties[1]){penalties[Math.random()<.5?0:1]++;break}
   }
  }
  paused=true;msg='Full time'
  if(game){
   game.commit(score,penalties,overtime,appeared)
   const result=penalties||score
   msg=(result[0]===result[1]?T('Draw','平局'):teams[result[0]>result[1]?0:1].name+T(' wins',' 获胜'))+(penalties?T(' · Pens ',' · 点球 ')+penalties.join('–'):overtime?T(' · AET',' · 加时'):'')
   $('pause34').textContent=T('Standings','返回赛事')
  }else $('pause34').textContent='Rematch'
  return
 }

 age+=dt;lock-=dt;cool=Math.max(0,cool-dt)
 let chase=[nearest(0),nearest(1)]
 if(!keeper&&opt.ctrl==='Less'&&owner!==me)me=chase[0]
 for(let p of players){
 let sign=p.i?-1:1,x=p.a+ball.x*.53+sign*(owner?.i===p.i?16:4),y=p.b+ball.y*.26,v=6.1
 let skill=p.i||opt.auto?difficulty:2
 if(p.show>0)p.show-=dt
 if(manual(p)){
 x=p.x+dx()*12;y=p.y+dy()*12;v=opt.ctrl==='Less'||key.has('ShiftLeft')||key.has('ShiftRight')?12:8.8
 }else if(p===owner){
 x=sign*50;y=0;v=7
 if(!p.j&&age>.48)kick(sign*4,Math.random()*20-10,27,6)
 else if(p.j&&!(p.show>0)&&p.x*sign>34-skill*2&&age>.52-.07*skill){
 shoot(p,Math.random()<.35?['curve','rubber','ping'][Math.floor(Math.random()*3)]:'drive')
 }else if(p.j&&!(p.show>0)&&age>1.2&&Math.random()<dt*(.25+skill*.12)&&players.some(q=>q.i===p.i&&(q.x-p.x)*sign>4))pass(p,opt.head&&Math.random()<.32?'cross':'ground')
 }else if(!p.j){x=-sign*47;y=clamp(ball.y*.52,-4,4);v=5}
 else if(p===chase[p.i]&&owner?.i!==p.i){x=ball.x;y=ball.y;v=7.8}
 else {
  // Hold the defensive line, offer midfield passing angles and stagger forward runs.
  const role=teams[p.i].lineup[p.j].r,attack=owner?.i===p.i
  const wave=Math.sin(elapsed*(.78+(p.seed%5)*.09)+p.j*2.4)
  if(role==='DF'){
   x-=sign*(attack?5:2);y=p.b+ball.y*.19
   if(!attack){
    let mark=players.find(q=>q.i!==p.i&&q.j&&Math.abs(q.y-y)<7&&(q.x-x)*sign<9)
    if(mark){x+=(mark.x-sign*2-x)*.34;y+=(mark.y-y)*.6}
   }
  }else if(role==='FW'){
   x+=sign*(attack?wave*5+2:wave*2);y+=wave*2.4
  }else{
   x+=sign*wave*2.2;y+=Math.cos(elapsed*.9+p.j)*2
  }
  x=clamp(x,-43,43);y=clamp(y,-28,28)
  v*=.88+(p.seed%9)*.026
  if(Math.hypot(x-p.x,y-p.y)<.58){x=p.x;y=p.y}
 }
 if(trait(p)===2)v*=1.24;if(manual(p)&&dive>0){x=p.x;y=p.y+me.diveSide*10;v=8.4*dive*2}
 v*=opt.speeds[p.i]*factor(p)*(manual(p)?1:.72+skill*.14)
 let u=x-p.x,w=y-p.y,d=Math.hypot(u,w),s=Math.min(1,v*dt/(d||1))
 let grip=Math.min(1,dt*[38,5,8,4,32][weather])
 p.slideX=(p.slideX||0)*(1-grip)+u*s/dt*grip
 p.slideY=(p.slideY||0)*(1-grip)+w*s/dt*grip
 const ox=p.x,oy=p.y
 p.x=clamp(p.x+p.slideX*dt,-49,keeper&&manual(p)?-33:49);p.y=clamp(p.y+p.slideY*dt,-31,31)
 const vx=p.x-ox,vy=p.y-oy,travelled=Math.hypot(vx,vy)
 p.pace+=(travelled/dt-p.pace)*Math.min(1,dt*19)
 if(travelled>dt*.12)p.travel=Math.atan2(vy,vx)
 p.step+=travelled*(1.72+(p.seed%11)*.034)
 p.strike=Math.max(0,(p.strike||0)-dt)
 p.jump=Math.max(0,(p.jump||0)-dt)
 let look=p.pace>.36?p.travel:p===owner?p.angle:Math.atan2(ball.y-p.y,ball.x-p.x)
 if(!p.j&&p!==owner)look=manual(p)&&dive>0?0:Math.atan2(ball.y-p.y,ball.x-p.x)
 let delta=look-p.angle
 if(p.strike<.18)p.angle+=clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-dt*17,dt*17)
 p.dir=Math.sign(Math.cos(p.angle))||sign
 }
 if(owner){
 ball.x=clamp(owner.x+Math.cos(owner.angle)*.85,-49.9,49.9);ball.y=clamp(owner.y+Math.sin(owner.angle)*.85,-31.95,31.95);ball.z=.33
 if(owner.show>0){let f=1-owner.show/1.05;ball.x=owner.x+owner.dir*(2*f-1);ball.y+=Math.sin(6.28*f);ball.z+=4*Math.sin(Math.PI*f)}
 let thief=players.find(p=>p.i!==owner.i&&dist(p,ball)<(p.j?1.25:1.7))
 if(thief&&age>.48&&!(owner.show>0))challenge(thief)
 }else{
 let b=ball
 airStep(b,dt)
 if(Math.abs(b.x)>=50&&Math.abs(b.y)<4.7&&b.z<3.3){
 let t=+(b.x<0);score[t]++
 if(opt.fixture&&lastTouch?.i===t){
  const map=opt.fixture.scorers[t]
  map.set(lastTouch.name,(map.get(lastTouch.name)||0)+1)
 }
 msg='GOAL  ·  '+teams[t].name;scene={type:'goal',time:0,duration:2.5,team:t,p:lastTouch?.i===t?lastTouch:nearest(t)};charging=null;key.clear();return
 }
 if(Math.abs(b.x)>50){b.vx*=-.65;b.x=Math.sign(b.x)*49.99}
 if(Math.abs(b.y)>32){b.vy*=-.65;b.y=Math.sign(b.y)*31.99}
 if(lock<=0){
 let p=players.find(p=>dist(p,b)<(p.j?1.15:(manual(p)&&dive>0?4.3:1.85)+(trait(p)===6?.48:0))&&b.z<(p.j?1.5:manual(p)&&dive>0?3.4:2.4))
 if(p&&p.j&&b.kind==='ping'&&Math.hypot(b.vx,b.vy)>14){b.vx*=-.87;b.vy+=Math.random()*10-5;b.vz=2.7;lock=.16}
 else if(p){if(opt.fixture&&!p.j&&lastTouch&&lastTouch.i!==p.i&&Math.abs(b.vx)>9)opt.fixture.stops[p.i]++;take(p)}
 else if(opt.head&&b.z>=1.5&&b.z<=3.1&&b.vz<0){
 let h=players.find(q=>q.j&&dist(q,b)<(trait(q)===0?2.5:1.8))
 if(h){lastTouch=h;kick(h.i?-50:50,manual(h)?dy()*3.6:Math.random()*8-4,(trait(h)===0?31:24)*factor(h),1);announce('Header · '+h.name);h.jump=.34}
 }
 }
 }
}
const lens=()=>({zoom:1,x:0,y:0,target:1,tx:0,ty:0,anchor:null})
const lenses=views.map(lens),events=new AbortController()
let drag=null
const listen=(name,fn)=>cv.addEventListener(name,fn,{passive:false,signal:events.signal})
function bounds(l){
 const limit=Math.max(0,l.target*.5-.29)
 l.tx=clamp(l.tx,-limit,limit);l.ty=clamp(l.ty,-limit,limit)
}
function resetLens(){
 const l=lenses[camera]
 Object.assign(l,{target:1,tx:0,ty:0,anchor:null})
}
function endDrag(){
 if(drag&&cv.hasPointerCapture(drag.id))cv.releasePointerCapture(drag.id)
 drag=null;cv.style.cursor='grab'
}
listen('wheel',e=>{
 if(swapMenu||!e.deltaY)return
 e.preventDefault()
 const l=lenses[camera],r=cv.getBoundingClientRect()
 const unit=e.deltaMode===1?16:e.deltaMode===2?r.height:1
 const next=clamp(l.target*Math.exp(-clamp(e.deltaY*unit,-220,220)*(e.ctrlKey?.009:.00185)),.65,4)
 const k=next/l.target
 l.tx=k*l.tx+(1-k)*((e.clientX-r.left)/r.width-.5)
 l.ty=k*l.ty+(1-k)*((e.clientY-r.top)/r.height-.5)
 l.target=next;bounds(l)
})
listen('pointerdown',e=>{
 if(e.button!==0||drag||swapMenu)return
 cv.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 cv.style.cursor='grabbing'
})
listen('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const l=lenses[camera],dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!dx&&!dy)return
 if(!scene&&!l.anchor)l.anchor={cam,goalPan,cx:opt.auto?ball.x:me.x,cy:opt.auto?ball.y:me.y}
 l.tx+=dx/cv.clientWidth;l.ty+=dy/cv.clientHeight;bounds(l)
 drag.x=e.clientX;drag.y=e.clientY
})
for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(event,endDrag)
listen('dblclick',resetLens)
cv.style.cursor='grab'
cv.title=T('Scroll to zoom · Drag to pan · Double-click to reset','滚轮缩放 · 拖动平移 · 双击复位')
$('lensPro').onclick=resetLens
$('lensPro').title=cv.title
function adjustLens(dt){
 const l=lenses[camera],a=1-Math.exp(-dt*22)
 for(const [key,target] of [['zoom','target'],['x','tx'],['y','ty']]){
  l[key]+=a*(l[target]-l[key])
  if(Math.abs(l[target]-l[key])<.0001)l[key]=l[target]
 }
 const name=(l.anchor?'✥ ':'')+Math.round(l.zoom*100)+'% ↺'
 if($('lensPro').textContent!==name)$('lensPro').textContent=name
}

function draw(){
 let W=cv.clientWidth,H=cv.clientHeight,r=Math.min(devicePixelRatio,2)
 if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r)}
 g.setTransform(r,0,0,r,0,0)
 const close=scene?.type==='swap',goal=scene?.type==='goal',focus=scene?.p||ball
 const sky=weather===2?'#d7e9f4':weather===0?'#213e62':'#26384d'
 let scale=Math.min(W/70,H/51),white=weather===2?'#37596e':'#ffffffbb'
 let progress=scene?scene.time/scene.duration:0
 const gate=focus.y<0?-32:32,route=close?clamp((progress-.28)/.34,0,1):0
 let cx=close?focus.x:goal?focus.x:opt.auto?ball.x:me.x,cy=close?focus.y+(gate-focus.y)*route:goal?focus.y:opt.auto?ball.y:me.y
 cam+=(clamp(ball.x,-33,33)-cam)*.12
 const lensView=lenses[camera],fixed=scene?null:lensView.anchor
 if(fixed){cx=fixed.cx;cy=fixed.cy}
 function P(x,y,z=0){
 const p=projectPitch(x,y,z),k=lensView.zoom
 p[0]=W*(.5+lensView.x)+(p[0]-W*.5)*k
 p[1]=H*(.5+lensView.y)+(p[1]-H*.5)*k
 p[2]*=k
 return p
 }
 function projectPitch(x,y,z=0){
 if(close||goal){let s=scale*(goal?3.8:2.4);return [W*.5+(x-cx)*s,H*.55+((y-cy)*.66-z*.93)*s,s]}
 if(camera===1){let s=Math.min(W/111,H/72);return [W/2+x*s,H/2+(y-.68*z)*s,s]}
 if(camera===2){let s=scale*1.67*100/(100-.6*(y-cy)-.7*z);return [W/2+(x-cx)*s,H*.55+(.59*(y-cy)-.87*z)*s,s]}
 if(camera===3){
  let s=Math.min(W/48,H/37)*85/(105+x)
  return [W/2+(y-(fixed?.goalPan??goalPan))*s,H*.392-(.328*(x+8)+z)*s,s]
 }
 let s=scale*100/(100-.68*y-.73*z);return [W/2+(x-(fixed?.cam??cam))*s,H*.405+(.73*y-.68*z)*s,s]
 }
 function path(points,color,fill=false,width=1.5){
 g.beginPath();for(let p of points){let [x,y]=P(...p);g.lineTo(x,y)}
 g.lineWidth=width;g.strokeStyle=g.fillStyle=color;fill?g.fill():g.stroke()
 }
 function rect(x,y,w,h,c,f=true){path([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],c,f)}
 function ring(x,y,d,c){path(Array.from({length:49},(_,i)=>[x+d*Math.cos(i*Math.PI/24),y+d*Math.sin(i*Math.PI/24)]),c)}
 function dot(x,y,z,size,c,h=1){let [a,b,s]=P(x,y,z);g.fillStyle=c;g.beginPath();g.ellipse(a,b,s*size,s*size*h,0,0,7);g.fill()}
 function label(txt,x,y,size,color='white'){g.textAlign='center';g.font='bold '+size+'px system-ui';g.fillStyle='#081523';g.fillText(txt,x+1,y+2);g.fillStyle=color;g.fillText(txt,x,y)}
 g.fillStyle=sky;g.fillRect(0,0,W,H)
 for(let i=0;i<1600;i++){g.fillStyle=['#475767','#24374c','#9daaba','#568395'][i%4];g.fillRect((i*137.57)%W,(i*79.11)%(H*.36),3,4)}
 rect(-62,-38,124,105,'#155445')
 for(let x=-50;x<50;x+=5)rect(x,-32,5,64,weather===2?(x%10?'#c2d7de':'#dbe7ef'):weather===1||weather===3?(x%10?'#155948':'#1e6955'):x%10?'#23835c':'#288e62')
 rect(-50,-32,100,64,white,false);path([[0,-32],[0,32]],white);ring(0,0,9,white);dot(0,0,0,.23,white)
 if(camera!==3||scene)for(let i=-10;i<=10;i++){let [x,y]=P(i*12,-35);label(i%2?'FLOODLIGHT  XI':'LGL   /   FOOTBALL',x,y,Math.max(9,scale*.8),i%2?'#d5fa64':'white')}
 for(let t of [-1,1]){
 rect(t*50,-19,-16*t,38,white,false);rect(t*50,-9,-6*t,18,white,false);dot(39*t,0,0,.24,white)
 if(camera===3&&t<0&&!scene)g.globalAlpha=.23
 for(let j=-4.7;j<=4.71;j+=.47)path([[50*t,j,3.3],[52*t,j,3],[52*t,j]],'#ffffff66',false,.8)
 for(let j=0;j<=3;j+=.5)path([[52*t,-4.7,j],[52*t,4.7,j]],white,false,.7)
 path([[50*t,-4.7],[50*t,-4.7,3.3],[50*t,4.7,3.3],[50*t,4.7 ]],'white',false,3);g.globalAlpha=1
 }
 g.lineCap='round'
 // Each pose is built in the player's forward/right/up coordinate frame.
 function athlete(p){
 const {x,y}=p, pos=P(x,y),s=pos[2],party=goal&&p===focus
 if(pos[0]<-90||pos[0]>W+90||pos[1]<-50||pos[1]>H+170)return
 const keeperPose=!p.j&&owner!==p, divePose=manual(p)&&dive>0, seed=p.seed
 const lift=p.jump>0?Math.sin(p.jump/.34*Math.PI):0
 const hop=party?Math.abs(Math.sin(progress*8))*1.25:lift
 const run=scene?0:Math.min(1,p.pace/7),phase=p.step
 const swing=Math.sin(phase)*run,kickLeg=Math.sin(Math.PI*(p.strike||0)/.35)
 const flick=p.show>0?Math.sin(p.show*Math.PI/1.05):0
 const facing=p.angle+(party?progress*5:0),fx=Math.cos(facing),fy=Math.sin(facing)
 const slide=keeperPose?Math.sin(p.travel-facing)*run:0
 const lean=run*.17+kickLeg*.09, crouch=keeperPose?.23:0
 const bob=run*.069*Math.cos(phase*2)+.019*Math.sin(elapsed*3+seed)
 const height=.96+.09*((seed%13)/12),hip=1.37+bob-crouch
 const tilt=divePose?Math.sin(Math.PI*dive/.5)*1.38*p.diveSide:0
 const ct=Math.cos(tilt),st=Math.sin(tilt)
 const project=(u,v,z)=>{
  let lateral=v*ct+(z-1.2)*st,up=1.2+(z-1.2)*ct-v*st
  return P(x+u*fx-lateral*fy,y+u*fy+lateral*fx,up*height+hop)
 }
 const view=close||goal?[0,1]:camera===3?[-1,-y/(105+x)]:[0,1]
 const front=fx*view[0]+fy*view[1],side=-fy*view[0]+fx*view[1]
 const skin=['#b8734e','#79472f','#e9b38c','#995c3c','#d9956a'][seed%5],hair=['#201b18','#392620','#151417','#523724','#281d1b'][seed%5]
 const kit= !p.j?(p.i?'#2bbaa4':'#f6be2d'):p.i?'#e53748':'#1673ee'
 const shade=!p.j?'#263945':p.i?'#8e172c':'#103e9a'
 const shorts=p.j&&p.i?'#e9f1f4':'#122338',trim=p.j?'#f5faff':'#122338'
 const boots=['#192033','#ffad30','#efefef','#10171f','#d3fa56'][seed%5]
 function segment(a,b,w,c){
  g.lineWidth=Math.max(.62,s*w);g.strokeStyle=c;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()
 }
 function oval(a,w,h,c){
  g.fillStyle=c;g.beginPath();g.ellipse(a[0],a[1],s*w,s*h,0,0,7);g.fill()
 }
 function part(a,b,w,c){segment(a,b,w+.045,'#0a192d59');segment(a,b,w,c)}
 dot(x+.16,y+.06,0,.72,'#03233055',.37)
 if(!scene&&(opt.auto?p===owner:p===me))ring(x,y,1.02,'#d5fa64')
 const far=side>0?-1:1
 function leg(j){
  let k=j*swing,advance=k*(.53-.35*Math.abs(slide)),off=j*.17+slide*j*Math.sin(phase)*.28
  let raise=run*Math.max(0,j*Math.cos(phase))*.42
  if(j===1){advance+=kickLeg*.86-flick*.65;raise+=kickLeg*.59+flick*.8}
  let ankle=project(advance,off+j*(.04+crouch),.13+raise)
  let knee=project(.10+advance*.43+raise*.52+crouch,off,.71+raise*.4)
  let top=project(0,j*.15,hip),hem=project(.05+advance*.21+raise*.24,off,hip*.72+raise*.19)
  part(top,knee,.238,skin);part(knee,ankle,.173,skin)
  let sock=knee.map((v,i)=>v*.74+ankle[i]*.26)
  segment(ankle,sock,.19,kit);segment(sock,sock.map((v,i)=>v*.86+ankle[i]*.14),.198,trim)
  segment(top,hem,.326,shorts)
  let toe=project(advance+.225,off+j*(.04+crouch),.095+raise)
  part(ankle,toe,.157,boots)
 }
 function arm(j){
  let high=party||divePose
  let swingArm=-j*swing*.41
  let root=project(lean,j*.33,hip+.91)
  let elbow=project(lean+swingArm-.07,j*(high?.7:.46+crouch),hip+(high?1.22:.5))
  let hand=project(lean+swingArm*1.65+.19,j*(high?.96:.49+crouch*2),hip+(high?1.61:.12+run*.49+crouch))
  part(root,elbow,.203,skin);part(elbow,hand,.149,skin)
  segment(root,root.map((v,i)=>v*.38+elbow[i]*.62),.261,kit)
  oval(hand,keeperPose?.153:.09,keeperPose?.164:.113,keeperPose?'#f6faff':skin)
 }
 leg(far);leg(-far);arm(far)
 const waist=project(0,0,hip),chest=project(lean,0,hip+.82),neck=project(lean+.035,0,hip+1.18)
 segment(waist,project(0,0,hip-.14),.56,shorts)
 segment(chest,neck,.24,skin)
 let breadth=.57+.18*Math.abs(front)
 part(waist,chest,breadth,kit)
 segment(project(.02,far*.24,hip+.04),project(lean,far*.31,hip+.82),.077,shade)
 segment(project(lean,-.31,hip+.91),project(lean,.31,hip+.91),.099,trim)
 let centre=project(lean*.67+Math.sign(front)*.18,0,hip+.54)
 if(front<-.34&&s>7){
  g.fillStyle=trim;g.textAlign='center';g.font='900 '+Math.round(s*.43)+'px system-ui'
  g.fillText(String(teams[p.i].lineup[p.j].num||p.j+1),centre[0],centre[1]+.15*s)
 }else if(front>.1)oval(project(lean+.21,-.15,hip+.77),.068,.082,trim)
 arm(-far)
 let head=project(lean+.075,0,hip+1.38)
 oval(head,.222,.267,skin)
 oval(project(lean+.015,0,hip+1.52),.235,.115+(seed%3)*.026,hair)
 if(front<-.2)oval(project(lean-.043,0,hip+1.38),.219,.191,hair)
 else if(s>12){oval(project(lean+.279,0,hip+1.34),.046,.055,skin);for(let j of [-1,1])oval(project(lean+.26,j*.086,hip+1.41),.018,.019,hair)}
 if(cards[p.i][p.j])dot(x+.72,y,3,.23,'#ffe144',1.35)
 if(!scene&&(opt.auto?p===owner:p===me)){
 let [u,v]=P(x,y,3.69+hop);label(p.name+' · '+p.rating,clamp(u,84,W-84),Math.max(18,v-9),14,'#ebff96');label('▼',u,v+5,11,'#d5fa64')
 }
 }
 for(let p of [...players].sort((a,b)=>camera===3&&!scene?b.x-a.x:a.y-b.y))if(!close||p!==focus)athlete(p)
 function staff(x,y,z,color,med=false){
 let s=P(x,y,z)[2],r=Math.sin(elapsed*11)*.3
 dot(x,y,0,.72,'#04182955',.43)
 for(let i of [-1,1]){
 path([[x+i*.19,y,z+1],[x+i*r,y+i*.18,z+.1]],'#132034',false,s*.27)
 path([[x,y,z+1.78],[x+i*.6,y,z+(z>0?2.3:1.1)]],'#c88d66',false,s*.2)
 }
 path([[x,y,z+1],[x,y,z+1.84]],color,false,s*.84)
 dot(x,y,z+2.38,.38,'#b97951')
 if(med){path([[x-.28,y,z+1.5],[x+.28,y,z+1.5]],'#d33',false,2);path([[x,y,z+1.15],[x,y,z+1.85]],'#d33',false,2)}
 }
 if(opt.ref){
 let rise=official.air>0?Math.sin(Math.PI*official.air/1.4)*6:0
 staff(official.x,official.y,rise,'#131923')
 let [x,y]=P(official.x,official.y,3.5+rise);label(rise?'🟨 !':T('REF','裁判'),x,y,11,'#ffe66b')
 }
 if(close){
 let p=scene.p,q=bench[p.i][scene.idx],x=scene.x,y=scene.y,t=progress
 let teamColor=p.i?'#ff5145':'#258cff',s=P(x,y)[2]
 if(scene.medical){
 let f=t<.24?1-t/.24:route,cart=y+(gate-y)*f
 let lift=clamp((t-.2)/.09,0,1)
 for(let j of [-1,1]){
 staff(x+j*2.35,cart,0,'#f4ffff',true)
 dot(x+j*1.24,cart,.21,.26,'#122033')
 }
 path([[x-1.64,cart,.64],[x+1.64,cart,.64]],'#ef543e',false,s*.42)
 let yy=t<.24?y:cart
 path([[x-1.1,yy,.28+lift*.76],[x+.7,yy,.28+lift*.76]],teamColor,false,s*.56)
 dot(x+1.13,yy,.3+lift*.78,.36,'#c58b6a')
 }else staff(x,y+(gate-y)*clamp(t/.59,0,1),0,teamColor)
 let entry=clamp((t-.55)/.45,0,1)
 staff(x+3*(1-entry),gate+(y-gate)*entry,0,teamColor)
 label(scene.medical?T('MEDICAL TEAM','医疗组进场'):T('SUBSTITUTION','换人'),W/2,35,17,'#c9ff74')
 label(p.name+'  →  '+q.name,W/2,61,18)
 }
 if(goal){
 label('GOAL  ·  '+teams[scene.team].name,W/2,45,26,'#d5fa64')
 label(focus.name,W/2,74,20)
 for(let i=0;i<85;i++){g.fillStyle=['#d5fa64','#fff','#fc6458','#50c8ff'][i%4];g.fillRect((i*147.1+progress*50)%W,(i*79+progress*H*1.4)%H,4,8)}
 }
 for(let j=0;j<trail.length;j++){let q=trail[j];dot(q.x,q.y,q.z,.22*j/trail.length,ball.kind==='curve'?'#ffee70aa':'#ffffff80')}
 if(!scene) dot(ball.x,ball.y,0,.57,'#06252588',.5);dot(ball.x,ball.y,ball.z,.49,'#142230');dot(ball.x,ball.y,ball.z,.41,'white');dot(ball.x,ball.y,ball.z,.17,'#162434')
 g.fillStyle='#071d2dd9';g.fillRect(W-155,H-98,144,88)
 g.strokeStyle='#ffffff88';g.lineWidth=1;g.strokeRect(W-148,H-94,130,80)
 for(let p of [...players,ball]){g.fillStyle=p===ball?'white':(opt.auto?p===owner:p===me)?'#d5fa64':p.i?'#ff6054':'#4caaff';g.fillRect(W-85+p.x*1.3,H-56+p.y*1.24,4,4)}
 const [wx,wy]=breeze()
 if(weather>0&&weather<4){
 g.lineWidth=1.15;g.strokeStyle='#b6e3ff9c';g.fillStyle='#ffffffbd';g.beginPath()
 for(let i=1;i<190;i++){
 let a=((i*157.17+elapsed*wx*17)%W+W)%W,b=(i*71.73+elapsed*[0,590,55,490][weather]*(1+i%3*.2))%H
 if(weather===1){g.moveTo(a,b);g.lineTo(a+wx,b+12)}
 else if(weather===2){g.moveTo(a,b);g.arc(a,b,1+i%3*.54,0,7)}
 else {g.fillRect(a,b,4,4);if(i%5===0)g.fillRect(a,H*.9-14*Math.abs(Math.sin(elapsed*9+i)),3,3)}
 }
 weather===1?g.stroke():g.fill()
 }
 let arrow='→↘↓↙←↖↑↗'[(Math.round(Math.atan2(wy,wx)*4/Math.PI)+8)%8]
 let text=(cn()?zhSky:skies)[weather]+'    '+arrow+' '+Math.hypot(wx,wy).toFixed(1)+' m/s'
 g.fillStyle='#08192cdf';g.fillRect(12,12,155,31);label(text,89,33,14)
 let hero=opt.auto?owner:me
 if(hero&&!scene){
 let skill=ability(hero),line=hero.name+(skill?'  /  '+skill:'')
 g.font='bold 14px system-ui';let w=g.measureText(line).width+30
 g.fillStyle='#08192cdf';g.fillRect(12,H-49,w,36);label(line,12+w/2,H-26,14,'#d5fa64')
 if(charging){g.fillStyle='#fff353';g.fillRect(12,H-17,w*charge,4)}
 }
 if(paused||delay){g.fillStyle='#071622b8';g.fillRect(0,H*.38,W,H*.24);label(msg,W/2,H*.49,28);label(opt.fixture?.done?T('Result saved · Return to competition','赛果已保存 · 返回赛事'):paused?(remain?(camera===3?T('Space to play · Attack ↑','空格开球 · 向上进攻 ↑'):'Space to play  ·  Attack right →'):'Space for rematch'):'Restarting play',W/2,H*.55,15,'#d5fa64')}
 let status=levels[difficulty]+'  ·  '+opt.ctrl+'  /  '+cards.map(side=>side.filter(c=>c!==2).length).join(' v ')+(opt.ref?'   ·   '+cards.map(side=>'🟨 '+side.filter(c=>c===1).length+' 🟥 '+side.filter(c=>c===2).length).join('   |   '):'   ·   No referee')
 let info=ttl>0?notice:status
 if($('feed35').textContent!==info)$('feed35').textContent=info
 $('score34').textContent=score.join('  –  ')
 $('clock34').textContent=Math.floor(Math.ceil(remain)/60)+':'+String(Math.ceil(remain)%60).padStart(2,'0')
}
function loop(now){
 let dt=Math.min(.06,(now-previous)/1000);previous=now;adjustLens(dt)
 while(dt>0){tick(Math.min(.012,dt));dt-=.012}
 draw();frame=requestAnimationFrame(loop)
}
function blur(){if(swapMenu)return;key.clear();if(!paused)pause()}
$('keys35').textContent=(opt.auto?'':'HOME →   ')+opt.help+(opt.auto?'':'   Esc · Pause')
if(!opt.auto&&opt.ctrl!=='Less')$('keys35').textContent+='   ·   '+T('Hold K to charge · B curve · N bounce · M ping-pong','长按 K 蓄力 · B 香蕉球 · N 弹力球 · M 乒乓球')
 if(keeper)$('keys35').textContent=T('Goalkeeper · WASD move · Space dive / clear · J pass','守门员 · WASD 移动 · 空格扑救或解围 · J 传球')
 $('subsPro').hidden=!!opt.fixture?.watch;setCamera(0);$('cameraPro').onclick=()=>setCamera(camera+1)
 $('subsPro').textContent=T('R · Sub','R · 换人');$('subsPro').onclick=subMenu
 $('confirmPro').textContent=T('Confirm substitution','确认换人')
 $('titleSub').textContent=T('Off  →  On','下场  →  上场')
 fresh();box.showModal();paused=false;$('pause34').textContent='Pause'
$('pause34').onclick=pause;$('exit34').onclick=()=>box.close()
box.oncancel=e=>{e.preventDefault();pause()}
for(let k of ['keydown','keyup'])window.addEventListener(k,input,true)
window.addEventListener('blur',blur)
box.onclose=()=>{if(opt.fixture?.done){render();openCup()}endDrag();events.abort();cancelAnimationFrame(frame);for(let k of ['keydown','keyup'])window.removeEventListener(k,input,true);window.removeEventListener('blur',blur)}
loop(performance.now())
}

const frameStyle=document.createElement('style')
frameStyle.textContent=`
#world .slotRow{flex-wrap:wrap}
#world .slotRow>div:first-child{flex:1 1 164px}
.actions40{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.actions40 button[data-camera]{white-space:nowrap;padding:8px 11px;color:#b7f3ff;border:1px solid #569cad;background:#123440;border-radius:7px;font-size:12px;font-weight:800}
.actions40 button[data-camera=play]{background:#d5fa64;color:#092018;border-color:transparent}
.card.foil40[data-tier]{border:0;padding:0;border-radius:6% 29% 6% 24%;background:linear-gradient(137deg,#784319 0%,#fff1b4 12%,#d39233 25%,#fffce5 35%,var(--gem) 46%,#fff2b6 58%,#a2561d 70%,#ffe697 83%,var(--gem));box-shadow:0 4px 10px #0008,inset 0 0 0 1px #fff6}
.card.foil40[data-tier] .inside{inset:2.8%;border:1px solid #ffe3a897;border-radius:5% 29% 5% 23%;background:radial-gradient(ellipse at 65% 33%,#ffffff44,transparent 50%),linear-gradient(var(--axis),var(--kit) 12%,var(--second) 52%,var(--kit) 85%);isolation:isolate}
.card.foil40 .inside:before{content:'';inset:0;position:absolute;background:repeating-conic-gradient(from var(--axis) at 65% 37%,#ffffff1f 0 4deg,transparent 5deg 15deg);mask-image:linear-gradient(#000,transparent 80%)}
.card.foil40[data-tier] .inside svg{width:100%;height:100%;top:0;left:0;right:auto;bottom:auto;display:block}
.card.foil40 .inside:after{z-index:4;animation:glint40 6s ease-in-out infinite;animation-delay:var(--delay);background:linear-gradient(110deg,transparent 34%,#fff3 41%,#fff9 45%,#97faff55 48%,transparent 57%);pointer-events:none}
.card.foil40 .inside>*{pointer-events:none}
@keyframes glint40{0%,66%{transform:translateX(-130%)}96%,100%{transform:translateX(130%)}}
.card.foil40:hover{filter:brightness(1.1);box-shadow:0 0 18px var(--gem)}
.card.foil40[data-tier] .name{font:1000 10cqw/1.12 Arial,sans-serif;transform:none;bottom:14%;text-align:center;padding:18% 0 2%;color:#fff9e6;letter-spacing:-.38cqw;text-shadow:0 1px 3px #000;background:linear-gradient(transparent,#071021ef 60%,#071021);width:100%;left:0}
.card.foil40[data-tier] .rating{font:1000 19cqw/.99 Arial;top:6%;left:4%;text-align:center;text-shadow:0 1px 4px #001127;letter-spacing:-1.2cqw}
.card.foil40 .rating b{font:900 9cqw/1.25 Arial;letter-spacing:0}
.card.foil40 .rating b:last-child{font-size:13cqw}
.card.foil40[data-tier] .stats{background:#071021;color:#fff1b8;font:bold 7.8cqw/1.2 monospace;padding:2% 0 4%;text-align:center}
.card.foil40 .stamp{top:61%;left:4%;right:auto;padding:1% 4%;font:800 6.3cqw monospace;background:#071021ce;color:#ffe8af;border-radius:2px}
.card.foil40.chosen:after{top:42%;right:0;z-index:5}
@media(prefers-reduced-motion:reduce){.card.foil40 .inside:after{animation:none}}
`
document.head.append(frameStyle)
function foil40(b,id,p,number){
 const {e,era,tier}=profile(roster[id]),serial=(id+1).toString(36).toUpperCase().padStart(3,'0')+'-'+e
 let seed=2166136261
 for(let c of p.name+serial)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0
 const hue=seed%360,gem='hsl('+((hue+57+tier*22)%360)+' 88% 73%)'
 const nation={'🇵🇹':['#a60925','#005333'],'🇦🇷':['#3d99d8','#e2f4ff'],'🇧🇷':['#00804b','#f7c624'],'🇫🇷':['#0a3076','#e33b41'],'🇩🇪':['#25242c','#ae2a20'],'🇪🇸':['#b4192b','#efaa26'],'🇨🇳':['#a00926','#ef9b26'],'🇮🇹':['#097455','#c32238'],'🇬🇧':['#152c70','#bb2541']}
 let [kit,second]=nation[p.flag]||['hsl('+hue+' 73% 29%)','hsl('+((hue+82)%360)+' 78% 58%)']
 const ref=p.name==='Cristiano Ronaldo'?(e===1||e===3?2:0):p.name==='Lionel Messi'?1:/^Neymar( Jr\.?)?$/.test(p.name)?3:-1
 if(ref===0||ref===2){kit='#005031';second='#bd1022'}
 if(ref===1){kit='#227abf';second='#cceaff'}
 if(ref===3){kit='#06744d';second='#f4c92a'}
 b.classList.add('foil40');b.dataset.serial=serial
 b.style.cssText+=';--gem:'+gem+';--kit:'+kit+';--second:'+second+';--axis:'+(seed%165+5)+'deg;--delay:-'+(seed%600)/100+'s'
 b.title+=' · #'+serial
 const svg=b.querySelector('svg'),num=Number(number||p.num)||id%99+1
 svg.setAttribute('viewBox','0 0 100 134');svg.setAttribute('preserveAspectRatio','none')
 let leaves=''
 for(let i=0;i<7;i++)leaves+='<g transform="rotate('+(i*13-80)+' 60 46)"><path d="M96 47Q89 42 94 38Q98 41 96 47M97 47Q103 43 100 37Q96 40 97 47" fill="#fce395" stroke="#784b17" stroke-width=".5"/></g>'
 let skin=['#8e4e30','#c38053','#e6ac7e','#68371f','#b56639','#f1c59c'][seed%6],hair=['#19161a','#482615','#261818','#6f4126','#1d1512'][(seed>>4&15)%5]
 let face=15+(seed%4),style=(seed>>>5)%5,beard=(seed>>>8)%4
 let shirt=era?.[2]||kit
 let art=`<path fill="${shirt}" stroke="#faf0bc" stroke-width="1" d="M14 103L22 70Q23 66 47 59L72 59Q96 66 98 70L108 109Z"/>
 <path fill="none" stroke="${second}" stroke-width="4" d="M26 73L45 65M75 65L94 73M35 78L31 105M85 78L90 105"/>
 <path d="M25 72L45 64M75 64L94 72M45 63Q60 85 75 63" stroke="#fff7db" fill="none" stroke-width="1.7"/>
 <path d="M51 49L50 63L60 71L70 63L69 49" fill="${skin}"/><path d="M51 51L69 51L68 58L51 64Z" fill="#391e1e55"/>
 <g transform="translate(60 37) rotate(${(seed%11)-5}) scale(${face/17} 1)">
 <ellipse cx="-17" cy="5" rx="3" ry="6" fill="${skin}"/><ellipse cx="17" cy="5" rx="3" ry="6" fill="${skin}"/>
 <path d="M-17 -11Q0 -29 17 -11L16 9Q13 21 3 23H-3Q-15 18 -16 8Z" fill="${skin}"/>
 <path fill="#fff3" d="M-15 -8L-9 -14L1 -14L-4 -5L-11 1L-9 9L-13 8Z"/>
 <path fill="#47252444" d="M4 -14L16 -9L15 10L7 18L10 8L6 4L14 0Z"/>
 <path d="${['M-17 3L-20 -13Q-13 -28 13 -20L19 -13L17 4L12 -11L-13 -9Z','M-17 4L-19 -12L-13 -23L-6 -21L0 -26L8 -21L15 -22L19 -10L17 5L12 -11L-12 -12Z','M-17 5Q-23 -19 -5 -20Q16 -32 21 -14L17 4L12 -12Q-4 -1 -14 -9Z','M-18 1Q-23 -25 0 -22Q23 -23 18 1L13 -12L-13 -12Z','M-17 4Q-30 -3 -20 -12Q-23 -24 -11 -22Q-3 -29 6 -23Q22 -26 20 -14Q28 -7 17 4L12 -11L-12 -10Z'][style]}" fill="${hair}"/>
 <path d="M-13 -3L-4 -2M4 -2L13 -3" stroke="${hair}" stroke-width="2.4"/>
 <path d="M-13 1Q-8 -2 -4 2Q-8 4 -13 1M4 2Q8 -2 13 1Q8 4 4 2" fill="#fff6db"/>
 <g fill="#251a1d"><circle cx="-8" cy="1.3" r="1.7"/><circle cx="8" cy="1.3" r="1.7"/></g>
 <path d="M0 0L-3 8L2 8" stroke="#663220" fill="none" stroke-width="1"/>
 ${beard===1||beard===3?'<path fill="'+hair+'" opacity=".79" d="M-16 5L-8 14L0 10L8 14L16 5L13 18L4 24H-4L-13 18Z"/>':''}
 <path d="M-6 14Q0 ${seed%2?18:14} 6 14" stroke="#5b2c22" fill="none" stroke-width="1.5"/>
 </g><text x="60" y="90" text-anchor="middle" fill="#fff" stroke="#112033" stroke-width=".5" style="font:bold 17px Arial">${num}</text>`
 svg.innerHTML='<path d="M0 0H100V134H0Z" fill="#041229" opacity=".22"/><path d="M-4 108L87 0H111L17 110Z" fill="'+gem+'" opacity=".22"/><circle cx="60" cy="46" r="37" fill="none" stroke="#ffe3a5" stroke-width=".8"/>'+'<g class="drawing">'+art+'</g><g class="wreath">'+leaves+'</g>'+'<path d="M0 0H32L28 52L0 65Z" fill="#081a35" opacity=".39"/>'
 if(!p.en && typeof watchPortrait==='function')watchPortrait(b,p.name)
 const tag=document.createElement('span');tag.textContent='◆ '+serial;tag.style.cssText='position:absolute;top:2%;left:36%;font:900 5.6cqw monospace;color:#fff4c7;text-shadow:0 1px 2px black';b.firstChild.append(tag)
}
render()
