/* THE LAST CLEANUP v24 — LIFE TRACES narrative gameplay layer.
   Uses the existing WebGL game objects; no external library or network calls. */
(function(){
'use strict';
const E=id=>document.getElementById(id);
if(typeof target!=='function'||typeof compile!=='function'||typeof phase==='undefined')return;
// Bedroom accessibility fix is enabled for every v24 entry point.
const bedroomFix=true;
// Presentation: quiet, optional memory ledger rather than another modal banner.
const style=document.createElement('style');style.textContent=`
#lifeLedger{position:fixed;right:18px;bottom:46px;max-width:min(245px,40vw);padding:10px 13px;background:#121712bb;color:#eee6d1;font:12px/1.55 system-ui,sans-serif;border-left:2px solid #9d946d;z-index:2;pointer-events:auto;opacity:.86;transition:opacity .4s}
#lifeLedger b{font-size:11px;letter-spacing:.07em;color:#c4bc9f}#lifeLedger span{display:block;color:#e0d3b9;margin-top:5px}#lifeLedger button{background:none;border:none;color:#c6c0a5;font-size:11px;padding:3px 0;cursor:pointer}
#lifeLedger.ambient{opacity:.48}#lifeLedger.ambient span{display:none}
#lifeScene{width:min(100%,480px);padding:18px 5px}#lifeScene .meta{font:12px system-ui;color:#bca98a;letter-spacing:.14em}#lifeScene h2{font:400 29px/1.3 Georgia,'Malgun Gothic',serif;color:#f3e4c9;margin:12px 0 18px}#lifeScene p{font:16px/1.8 'Malgun Gothic',system-ui;color:#e7ddc9}#lifeScene .handwriting{margin:20px 0;padding:24px;background:#e1d6ba;color:#4b4335;font:19px/1.9 Georgia,'Malgun Gothic',serif;transform:rotate(-1deg);box-shadow:0 8px 25px #0004}#lifeScene .stampcard{background:#c9bc94;color:#58462b;padding:17px;margin:17px 0;letter-spacing:.16em;text-align:center;border:1px solid #8f7b58}#lifeScene .meal{font-size:58px;text-align:center;filter:drop-shadow(0 4px 8px #0009);animation:mealLift 2.4s ease-in-out infinite alternate}@keyframes mealLift{to{transform:translateY(-6px)}}
#sens{z-index:3}#lifeLedger{z-index:2}
`;
document.head.appendChild(style);
const ledger=document.createElement('section');ledger.id='lifeLedger';ledger.className='ambient';ledger.innerHTML='<b>남겨진 하루 · 아직 아무것도 모른다</b><span></span><button type="button">기록 펼치기</button>';
document.body.appendChild(ledger);
let ledgerOpen=false,lifeCount=0;
const entries=new Map(), seen=new Set();
const ledgerList=ledger.querySelector('span');
ledgerList.style.cssText='max-height:34vh;overflow-y:auto;white-space:pre-line';
function toggleLedger(){ledgerOpen=!ledgerOpen;ledger.classList.toggle('ambient',!ledgerOpen);ledger.querySelector('button').textContent=ledgerOpen?'기록 접기 [L]':'기록 펼치기 [L]';}
ledger.querySelector('button').onclick=toggleLedger;
ledger.querySelector('button').textContent='기록 펼치기 [L]';
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='l'&&!e.repeat&&started&&!modal&&!task&&!inspectView&&!ended){e.preventDefault();toggleLedger();}},true);
function note(head,body){if(entries.has(head))return;entries.set(head,body);lifeCount=entries.size;ledger.querySelector('b').textContent='남겨진 하루 · 흔적 '+lifeCount+'개';ledgerList.textContent=Array.from(entries,([h,b])=>h+' — '+b).join('\n\n');}

// Custom printed documents: readable 2D inspection previews and real in-world WebGL textures.
function documentArt(id,heading,lines,ink='#37433b',paper='#e9dfc9'){
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');
 ctx.fillStyle=paper;ctx.fillRect(0,0,512,512);ctx.strokeStyle='#9c8c6f';ctx.lineWidth=3;ctx.strokeRect(19,19,474,474);
 for(let i=0;i<450;i++){const x=(i*97)%512,y=(i*139)%512;ctx.fillStyle=i%3===0?'#8b78531b':'#ffffff22';ctx.fillRect(x,y,3,2)}
 ctx.fillStyle=ink;ctx.textAlign='center';ctx.font='bold 33px "Malgun Gothic",system-ui';ctx.fillText(heading,256,103);
 ctx.strokeStyle=ink;ctx.globalAlpha=.34;ctx.beginPath();ctx.moveTo(62,134);ctx.lineTo(450,134);ctx.stroke();ctx.globalAlpha=1;
 ctx.font='24px "Malgun Gothic",system-ui';ctx.textAlign='left';lines.forEach((s,i)=>{ctx.fillText(s,56,192+i*52,400)});
 ctx.font='16px "Malgun Gothic",system-ui';ctx.fillStyle='#877965';ctx.fillText('오래 보관한 종이',56,459);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);materials[id]=tex;documentPictures[id]=c.toDataURL('image/png');
}
documentArt('lifeMedicine','약 봉투',['복용 시간  아침 · 저녁','다음 주 수요일','오후 2시 진료 예약']);
documentArt('lifeResume','이 력 서',['지원 분야  사무 보조','12월 3일 오전 10시','면접 장소 확인','이력서 1부 지참']);
documentArt('lifeCoupon','우리동네 식당',['도장 10 / 10','● ● ● ● ●','● ● ● ● ●','한 끼 식사 무료'], '#1f3854','#d7dcdf');
documentArt('lifeWish','',['면접 끝나고','먹기! :)'], '#364255','#d7dcdf');
documentArt('lifeJacket','일정표',['12월 3일 오전 10:00','정장 · 구두 · 이력서','서랍 열쇠 챙기기']);
documentArt('memoArt','장보기',['이번 달엔 배달 줄이기','우유 사기','세제 사기']);
documentArt('envelopeArt','다음 달 월세',['12월 월세','납부 전']);
function addLifeTarget(name,s,x,y,z,w,h,d,ink,storyKey,hidden=false){
 const t=target(name,s,x,y,z,w,h,d,()=>{paperCard(x,y,z,w,d,ink,storyKey==='fullCoupon'?'lifeWish':'paper',.08)},{special:'memo',storyKey,hidden});
 t.g.tree=makeTree(t.g.data);t.g.batches=compile(t.g.data);delete t.g.data;t.g.target=t;return t;
}
const medicine=addLifeTarget('약봉투',2,-1.82,.965,-2.08,.30,.15,.22,'lifeMedicine','medicine');
const resumePaper=addLifeTarget('접어 둔 서류',3,-.35,.89,-3.19,.36,.15,.25,'lifeResume','resume');
const suitCard=addLifeTarget('정장과 종이 한 장',4,1.35,bedroomFix ? .89 : .71,-2.54,bedroomFix ? .44 : .36,.16,bedroomFix ? .32 : .27,'lifeJacket','suit');
const lastCoupon=addLifeTarget('낡은 식당 쿠폰',5,-.78,.73,1.70,.30,.15,.24,'lifeCoupon','fullCoupon',true);
// 3D suit (tilted jacket over a bed): make a distinct silhouette beyond the paper tag.
const jacketVisual=useGroup(()=>{const dy=bedroomFix ? .17 : 0;box(1.59,.62+dy,-2.58,.29,.055,.47,'dark',false,.36);cloth(1.54,.63+dy,-2.58,.34,'dark');box(1.43,.675+dy,-2.48,.12,.018,.07,'cream',false,.25)});
jacketVisual.tree=makeTree(jacketVisual.data);jacketVisual.batches=compile(jacketVisual.data);delete jacketVisual.data;
if(bedroomFix)jacketVisual.target=suitCard;
// Warm distant neighborhood exterior, an environmental backdrop with no collision objects.
const neighborhood=useGroup(()=>{
 for(const [x,z,w,h] of [[-8,12,4,6],[-4.4,13.5,3.1,5.3],[7.1,11.4,3.8,6.2],[10.8,15.1,5.3,7.4]]){
  box(x,h/2-.8,z,w,h,2.4, 'brick');
  for(let j=0;j<2;j++)for(let i=0;i<2;i++)box(x+(i-.5)*.8,.7+j*.85,z-1.25,.28,.42,.04,'screen');
 }
 for(let k=0;k<3;k++)pipe([-8.8,4.1+k*.2,9],[9.0,3.9+k*.13,10],.008,'cable',48);
});
neighborhood.tree=makeTree(neighborhood.data);neighborhood.batches=compile(neighborhood.data);delete neighborhood.data;
// Separate deceased person's coupon from the *player's* 9-stamp morning coupon.
coupon.done=true;coupon.optional=true;coupon.g.visible=false;
// Replace indiscriminate completion with a small set of meaningful actions.
// A single representative box clears its contiguous pile; untouched little litter stays optional.
const gateGroups=new Map();
for(const t of targets){if(t.gate&&t.s>=0&&t.s<=6){let bucket=t.s+'_'+(t.s===4&&t.z< -1.5?'closet':'passage');if(!gateGroups.has(bucket))gateGroups.set(bucket,[]);gateGroups.get(bucket).push(t)}}
const leaders=new Set();const gateLookup=new Map();
for(const group of gateGroups.values()){
 group.sort((a,b)=>a.y-b.y);
 const leader=group[0];leaders.add(leader);gateLookup.set(leader,group);
 for(let i=1;i<group.length;i++){group[i].optional=true;group[i].g.target=leader;}
 leader.name=leader.s===4&&leader.z< -1.5?'수납장 앞에 쌓인 택배 묶음':'통로를 막은 상자 묶음';
}
const keep=new Set([flashCover,flashlightItem,mug,handwrittenMemo,drawer,bathroomLaundry,bathroomMirror,puzzleBook,blanket,key,openDrawer,rentEnvelope,shoes,finalSweep,medicine,resumePaper,suitCard,lastCoupon]);
const bear=targets.find(t=>t.name==='낡은 인형');if(bear)keep.add(bear);
for(const t of targets){if(t.s<0||t.s>6||t.special==='clue')continue;if(!keep.has(t)&&!leaders.has(t))t.optional=true;if(t.boxType==='carton'&&!leaders.has(t))t.foldBox=false;}
// Only two boxes need full folding interaction in the entire experience.
let folds=0;for(const leader of leaders){leader.foldBox=folds++<2;leader.tapeDirection=folds%2?-1:1;}
const life={medicine:false,resume:false,suit:false,bear:false,key:false,fullCoupon:false,shoes:false,rent:false};
const observations=new Map([[mug,'컵 안쪽에 커피 자국이 남아 있다.'],[handwrittenMemo,'이번 달엔 배달 줄이기. 우유 사기.'],[medicine,'다음 주 수요일 오후 2시. 진료 예약.'],[resumePaper,'12월 3일 오전 10시. 면접.'],[suitCard,'옷깃이 반듯하고 작은 가격표가 남아 있다. 종이에는 면접 일정이 적혀 있다.'],[bear,'한쪽 귀에 색이 다른 실밥이 여러 겹 남아 있다.'],[rentEnvelope,'다음 달 월세.'],[shoes,'밑창에 흙이 묻어 있지 않다.'],[lastCoupon,'도장 열 칸이 모두 채워져 있다. 뒷면에도 글씨가 있다.']]);
const origConfigureTask=configureTask;
configureTask=function(){origConfigureTask();if(task?.kind==='inspect'&&(observations.has(task.t)||task.t===lastCoupon)){E('taskDesc').textContent='마우스로 돌려 살피기 · 휠 확대 · E 정리 / Q 내려놓기';}};
const traceHeads=new Map([[mug,'거실 · 머그잔'],[handwrittenMemo,'거실 · 장보기 메모'],[medicine,'욕실 · 약봉투'],[resumePaper,'서재 · 이력서'],[suitCard,'침실 · 정장'],[bear,'침실 · 낡은 인형'],[rentEnvelope,'거실 · 다음 달 월세'],[shoes,'현관 · 새 구두'],[lastCoupon,'서랍 · 식당 쿠폰']]);
const documentKinds=new Map([[medicine,'lifeMedicine'],[resumePaper,'lifeResume'],[suitCard,'lifeJacket'],[lastCoupon,'lifeCoupon'],[handwrittenMemo,'memoArt'],[rentEnvelope,'envelopeArt']]);
let detailView=null;
function revealDetail(v){
 if(!v||inspectView!==v||detailView===v||!observations.has(v.t))return;
 detailView=v;seen.add(v.t);const t=v.t,kind=documentKinds.get(t);
 if(kind){E('docPreview').style.display='block';E('docPreview').dataset.kind=kind;E('docImage').src=documentPictures[kind];E('docImage').alt=t.name;}
 const line=E('lifeDetail');if(line){line.textContent=observations.get(t);line.style.color='#dfd7c5';}
 if(traceHeads.has(t))note(traceHeads.get(t),observations.get(t));
}
const origOpenInspection=openInspection;
openInspection=function(t,commit=false){
 origOpenInspection(t,commit);if(!inspectView||inspectView.t!==t||!observations.has(t))return;
 const v=inspectView;detailView=null;
 if(documentKinds.has(t))E('docPreview').style.display='none';
 const h=E('inspectHUD'),line=document.createElement('div');line.id='lifeDetail';line.style.cssText='font-size:13px;line-height:1.6;color:#b7b09f;margin:6px 0;';line.textContent='천천히 살펴보기';h.insertBefore(line,h.querySelector('small'));
 // Turn the object to discover detail; a short still-view fallback keeps the same information accessible.
 if(seen.has(t))revealDetail(v);else setTimeout(()=>revealDetail(v),1800);
};
const origInspectMove=inspectMove;
inspectMove=function(dx,dy){
 origInspectMove(dx,dy);const v=inspectView;if(!v)return;
 if(v.rotated>=48)revealDetail(v);
 if(v.t===lastCoupon&&detailView===v){const back=v.pitch<-.23;E('docImage').src=documentPictures[back?'lifeWish':'lifeCoupon'];E('docImage').alt=back?'쿠폰 뒷면 손글씨':'식당 쿠폰 앞면';if(back){const line=E('lifeDetail');if(line)line.textContent='면접 끝나고 먹기! :)';note('서랍 · 쿠폰 뒷면','면접 끝나고 먹기! :)');}}
};
const origComplete=complete;
complete=function(t){
 if(t.done)return;
 const prev=phase;origComplete(t);
 if(t===puzzleBook)coupon.g.visible=false;
 if(t===openDrawer){lastCoupon.g.visible=true;message('서랍이 열렸다.',1600)}
 if(gateLookup.has(t)){
  for(const other of gateLookup.get(t)){if(other===t)continue;other.done=true;other.g.visible=false;}
  for(const v of screens)if(v.gate.every(x=>x.done))v.g.visible=false;
  if(loftGate.every(x=>x.done)&&!blanket.done){blanket.g.visible=true;}
 }
 if(phase!==prev){for(const v of targets){if(v.s===prev&&v.optional&&!v.done){v.done=true;v.g.visible=false;}}}
 
 
 if(t===medicine){life.medicine=true;}
 if(t===resumePaper){life.resume=true;}
 if(t===suitCard){if(bedroomFix&&t.done)jacketVisual.visible=false;life.suit=true;}
 if(t===bear){life.bear=true;}
 if(t===key){life.key=true;note('옷더미 · 작은 열쇠','옷 아래에서 열쇠를 발견했다.');}
 if(t===rentEnvelope){life.rent=true;}
 if(t===lastCoupon){life.fullCoupon=true;}
 if(t===shoes){life.shoes=true;}
};
const origFinishTask=finishTask;
finishTask=function(){if(task&&task.t?.special==='epilogueFinish'){
 const t=task.t;cancelTask(false);t.done=true;ended=true;presentMeal(0);return;
 }origFinishTask();};
const origMsg=message;
message=function(s,ms){
 if(s==='다음 달 월세 봉투. 아직 이어질 일상을 준비하고 있었구나.')s='다음 달 월세 봉투를 정리했다.';
 if(s.includes('옷더미를 깊게 뒤지자 아래에서 열쇠가 나왔다'))s='정장 밑에 조심스럽게 넣어 둔 열쇠가 나타났다.';
 if(s.includes('자신이 매일 가던 식당이다. 쿠폰의 도장도 아홉 개다.'))s='도장을 모두 채웠지만 사용하지 못한 쿠폰이다.';
 origMsg(s,ms);
};
function presentMeal(step){
 const full=life.fullCoupon;
 let content='',label='';
 if(step===0){content=`<span class="meta">EPILOGUE · 우리동네 식당</span><h2>같은 식당, 다른 저녁</h2><p>아침에는 도장 하나만 생각했다.<br>지금은 누군가 이곳을 열 번이나 찾아왔다는 게 마음에 남는다.</p><div class="stampcard">● ● ● ● ●<br>● ● ● ● ●<br><small>사용하지 않은 식사 쿠폰</small></div><p>${full?'서랍에서 발견한 쿠폰을 조심스럽게 꺼냈다.':'서랍에서 보았던 낡은 쿠폰이 떠오른다.'}</p>`;label='고인의 쿠폰을 내밀기';}
 else if(step===1){content='<span class="meta">따뜻한 식사 한 끼</span><h2>“이걸로 식사할 수 있을까요?”</h2><p>식당 주인은 오래된 도장들을 한 번 본다.<br>그리고 평소처럼 자리를 안내한다.</p><div class="handwriting">면접 끝나고 먹기!</div>';label='밥을 받기';}
 else {content='<span class="meta">작업 번호 041 · 정리 완료</span><h2>비웠지만, 아무것도 없던 방은 아니었다.</h2><div class="meal">🍚</div><p>약을 챙기고, 이력서를 쓰고, 새 구두를 아껴 두고,<br>인형의 찢어진 귀를 다시 꿰매며 살았던 하루들이 있었다.</p><p>나는 방을 비웠다. 그리고 그 사람이 끝내 쓰지 못한 쿠폰으로 밥을 먹었다.</p><p><i>다시 처음으로 돌아간다면, 그 식당의 도장이 조금 다르게 보일 것이다.</i></p>';label='다시, 처음의 식당으로';}
 show('<div id="lifeScene">'+content+'<button id="mealNext">'+label+'</button></div>');
 E('mealNext').onclick=()=>{if(step===0){playFx('cloth');presentMeal(1)}else if(step===1){playFx('switch');presentMeal(2)}else{try{sessionStorage.setItem('cleanupReplayed','yes')}catch(e){}location.reload();}};
}
// Give the prologue stamp room to breathe, without adding a lengthy text cutscene.
const dinerBtn=E('dinerAction'),dinerCaption=E('dinerCaption'),dinerCoupon=E('dinerCoupon');
if(dinerBtn&&dinerCaption&&dinerCoupon){let step=0;dinerBtn.textContent='식사를 마치고 쿠폰 꺼내기';
 dinerBtn.onclick=()=>{
  if(step===0){step=1;dinerCoupon.classList.add('visible');dinerCaption.innerHTML='익숙한 식당의 점심 냄새.<br>오늘도 작은 쿠폰을 계산대에 올려둔다.';dinerBtn.textContent='쿠폰을 건네기';return;}
  if(step===1){step=2;dinerCaption.innerHTML='“벌써 아홉 번째네요.”<br>식당 주인은 도장 칸을 천천히 세어 본다.';dinerBtn.textContent='아홉 번째 도장 받기';return;}
  if(step===2){step=3;dinerBtn.disabled=true;dinerBtn.textContent='도장이 마르는 중…';E('stampTool').classList.add('press');setTimeout(()=>{E('stamp8').classList.remove('blank');E('stamp8').classList.add('ink');playFx('switch')},790);setTimeout(()=>{dinerCaption.innerHTML='“다음번엔 따뜻한 밥 한 끼 무료예요.”<br>별다를 것 없는, 익숙한 한마디였다.';E('stampTool').classList.remove('press');dinerBtn.disabled=false;dinerBtn.textContent='식당을 나와 현장으로 가기'},2400);return;}
  if(step===3){step=4;E('dinerBlack').classList.add('on');setTimeout(()=>{E('prologue').style.display='none';E('start').click()},1200);}
 };
}
try{if(sessionStorage.getItem('cleanupReplayed')==='yes'){E('dinerCaption').innerHTML='같은 식당을 다시 마주한다.<br>이번에는 작은 도장 하나도 눈에 들어온다.';sessionStorage.removeItem('cleanupReplayed')}}catch(e){}
// Bedroom recovery opens the same inspection task; no objective is auto-completed.
const bedroomRemaining=()=>targets.filter(t=>t.s===4&&!t.done&&!t.optional);
const bedroomLast=()=>{const left=bedroomRemaining();return phase===4&&!outside&&hasKey&&left.length===1&&active(left[0])?left[0]:null;};
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='h'||e.repeat||modal||!started||ended||task||inspectView)return;const t=bedroomLast();if(!t)return;e.preventDefault();e.stopImmediatePropagation();action(t);},true);
// HUD objectives guide attention to meaningful object relationships, not trash counts.
const originalHud=hud;hud=function(){originalHud();if(phase>=0&&phase<=6&&!epilogue){const guidance=[
 '먼지 속 손전등을 찾고 거실로 통하는 길을 정리하자.',
 '일상의 흔적을 살피자. 잠긴 서랍은 나중에 돌아올 수 있다.',
 '욕실을 살피고 몸을 낮춰 이동하자.',
 '책상과 책장 주변을 살펴보자.',
 '침실에 남은 물건과 옷더미를 살펴보자.',
 '침실에서 찾은 열쇠로 서랍을 열어 보자.',
 '현관과 구두를 확인하자. 이제 모든 준비가 끝나면 직접 나갈 수 있다.'
 ];E('sub').textContent=guidance[phase]+' · 주요 작업 '+countPhase(phase)+'개';if(bedroomFix&&phase===4){const remaining=bedroomRemaining();if(remaining.length>0&&remaining.length<=3)E('sub').textContent+=' · 남은 물건: '+remaining.map(t=>t.name).join(', ');if(bedroomLast())E('sub').textContent+=' · H: 마지막 물건 작업 시작';}}}
window.cleanupLifeV24={state:()=>({life:{...life},majorRemaining:countPhase(phase),bedroomFix,remainingNames:targets.filter(t=>t.s===phase&&!t.done&&!t.optional).map(t=>t.name),gatePiles:gateGroups.size,epilogue,phase,recorded:entries.size,ledgerOpen}),isDetailVisible:t=>detailView===inspectView&&inspectView?.t===t,presentMeal};
})();