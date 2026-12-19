// ==UserScript==
// @name         Pocket Memo 💜
// @namespace    pocket-memo-independent
// @version      2.1.4
// @updateURL    https://raw.githubusercontent.com/qwerty1816/pocket-memo/main/pocket-memo.user.js
// @downloadURL  https://raw.githubusercontent.com/qwerty1816/pocket-memo/main/pocket-memo.user.js
// @icon         https://raw.githubusercontent.com/qwerty1816/pocket-memo/main/pocket-memo-icon.png
// @description  라벤더 레이스 메모장 · 편지지 위젯 · 리본 접기 · 방별 저장 · 스토리 달력 · 체크리스트 · 대화 북마크
// @match        https://crack.wrtn.ai/*
// @match        https://crack.wrtn.com/*
// @run-at       document-idle
// @grant        none
// @noframes
// ==/UserScript==
(() => {
'use strict';
if (window.__pocketMemoV1 || document.getElementById('pocket-memo-root')) {
 console.warn('[Pocket Memo] 포켓메모가 이미 실행 중이에요. 중복 설치 여부를 확인해 주세요.');return;
}
window.__pocketMemoV1 = true;
const PREFIX='pocket-memo:v1:';
const $=(s,base=document)=>base.querySelector(s);
const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const room=()=>{const p=location.pathname;return (p.match(/^\/stories\/[^/]+\/episodes\/([^/?#]+)/)||p.match(/^\/characters\/[^/]+\/chats\/([^/?#]+)/)||p.match(/^\/u\/[^/]+\/c\/([^/?#]+)/)||[])[1]||''};
const initial=()=>({version:1,folders:[],notes:[]});
let calendarTab='memo',archiveModule;
let current=room(),data=initial(),selected='',filter='',folderFilter='',panelOpen=false,editorTab='content',foldMoveId='',viewMode='read',saveFailed=false;
const key=id=>PREFIX+'room:'+id;
function read(id){if(!id)return initial();try{const x=JSON.parse(localStorage.getItem(key(id))||'null');if(x&&Array.isArray(x.notes)&&Array.isArray(x.folders)){if(x.version>1){alert('이 메모는 더 최신 버전에서 저장되었습니다. 덮어쓰지 않도록 주의하세요.');}return x;}}catch(e){console.warn('[Pocket Memo] read',e)}return initial()}
function persist(){if(!current)return false;try{localStorage.setItem(key(current),JSON.stringify(data));saveFailed=false;return true}catch(e){saveFailed=true;console.error('[Pocket Memo] save failed',e);showSaveWarning();return false}}
function showSaveWarning(){let w=$('#pm-save-warning',root);if(!w){w=document.createElement('div');w.id='pm-save-warning';w.style.cssText='position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:2147483646;background:#fff1f2;color:#9f1239;border:2px solid #fb7185;padding:12px;border-radius:12px;max-width:90vw;font-size:14px;box-shadow:0 5px 20px #0004';root.appendChild(w)}w.textContent='⚠️ 메모 저장 실패! 이 페이지를 닫거나 새로고침하지 마세요. 포켓 메모의 백업 버튼으로 먼저 데이터를 내보내 주세요.';w.hidden=false}
const noteById=id=>data.notes.find(n=>n.id===id);
const deviceClass=()=>innerWidth<=650?'mobile':'desktop';const posKey=id=>PREFIX+'positions:'+deviceClass()+':'+id;function getDevicePos(n){try{return JSON.parse(localStorage.getItem(posKey(current))||'{}')[n.id]||null}catch{return null}}function saveDevicePos(n){try{const k=posKey(current),p=JSON.parse(localStorage.getItem(k)||'{}');p[n.id]={x:n.x,y:n.y,width:n.width,height:n.height};localStorage.setItem(k,JSON.stringify(p))}catch(e){console.warn('[Pocket Memo] position save',e)}}
// Pattern backgrounds are generated locally with CSS. No remote images or assets.
const PAPER_PATTERNS=[['plain','기본 단색'],['lines','클래식 줄노트'],['grid','파스텔 모눈'],['lace','레이스 편지지'],['vintage','빈티지 양피지'],['floral','잔꽃 패턴'],['frame','클래식 프레임'],['gingham','깅엄 체크'],['moon','달빛 별자리'],['watercolor','수채화 번짐']];
function paperBackground(st){
 const bg=/^#[0-9a-f]{6}$/i.test(st?.bg||'')?st.bg:'#fff8fe';
 const k=Math.max(0,Math.min(100,Number(st?.patternStrength??35)))/100;
 const a=(v)=>Math.min(.9,v*k).toFixed(3);
 const violet=(v)=>`rgba(157,112,194,${a(v)})`;
 const pink=(v)=>`rgba(236,142,186,${a(v)})`;
 const blue=(v)=>`rgba(133,164,223,${a(v)})`;
 const green=(v)=>`rgba(130,178,151,${a(v)})`;
 let layers='';
 switch(st?.patternEnabled===false?'plain':(st?.pattern||'plain')){
  case 'lines': layers=`repeating-linear-gradient(0deg,transparent 0px,transparent 27px,${violet(.55)} 28px,transparent 29px)`;break;
  case 'grid': layers=`linear-gradient(${violet(.42)} 1px,transparent 1px),linear-gradient(90deg,${violet(.42)} 1px,transparent 1px)`;break;
  case 'lace': layers=`radial-gradient(circle at 9px 9px,transparent 5px,${violet(.42)} 5.8px,transparent 7px),radial-gradient(circle at 20px 20px,${pink(.28)} 2px,transparent 3px)`;break;
  case 'vintage': layers=`radial-gradient(ellipse at 12% 10%,rgba(191,151,88,${a(.48)}),transparent 65%),radial-gradient(ellipse at 88% 90%,rgba(175,126,73,${a(.45)}),transparent 70%),linear-gradient(125deg,rgba(232,198,143,${a(.38)}),transparent)`;break;
  case 'floral': layers=`radial-gradient(circle at 12px 12px,${pink(.8)} 2px,transparent 3px),radial-gradient(circle at 16px 12px,${pink(.65)} 2px,transparent 3px),radial-gradient(circle at 14px 16px,${pink(.65)} 2px,transparent 3px),radial-gradient(ellipse at 22px 23px,${green(.7)} 3px,transparent 4px)`;break;
  case 'frame': layers=`linear-gradient(90deg,${violet(.65)},${violet(.65)}) left 11px top 12px / calc(100% - 22px) 1px no-repeat,linear-gradient(90deg,${violet(.65)},${violet(.65)}) left 11px bottom 12px / calc(100% - 22px) 1px no-repeat,linear-gradient(${violet(.65)},${violet(.65)}) left 11px top 12px / 1px calc(100% - 24px) no-repeat,linear-gradient(${violet(.65)},${violet(.65)}) right 11px top 12px / 1px calc(100% - 24px) no-repeat`;break;
  case 'gingham': layers=`linear-gradient(90deg,${pink(.33)} 50%,transparent 50%),linear-gradient(${pink(.33)} 50%,transparent 50%)`;break;
  case 'moon': layers=`radial-gradient(circle at 15px 12px,${violet(.8)} 1.5px,transparent 2px),radial-gradient(circle at 35px 35px,${blue(.7)} 1px,transparent 2px),radial-gradient(circle at 44px 15px,${violet(.5)} 2px,transparent 3px)`;break;
  case 'watercolor': layers=`radial-gradient(ellipse at 12% 17%,${pink(.8)},transparent 55%),radial-gradient(ellipse at 85% 24%,${violet(.8)},transparent 60%),radial-gradient(ellipse at 46% 87%,${blue(.7)},transparent 65%),radial-gradient(ellipse at 75% 77%,${pink(.45)},transparent 55%)`;break;
 }
 const sizes={grid:'22px 22px,22px 22px',lace:'28px 28px,28px 28px',floral:'64px 64px,64px 64px,64px 64px,64px 64px',gingham:'24px 24px,24px 24px',moon:'58px 58px,58px 58px,58px 58px'};
 return {background:layers?layers+','+bg:bg,backgroundSize:st?.patternEnabled===false?'auto':(sizes[st?.pattern]||'auto')};
}
function paperCss(st){const p=paperBackground(st);return `background:${p.background};background-size:${p.backgroundSize};`}
const MARK_COLORS=[['레몬','#FFE878'],['핑크','#FFC0D5'],['라벤더','#D9C5FF'],['민트','#B9EBD5'],['하늘','#B9DEFF'],['피치','#FFD4B2']];
const EMOJI_CATEGORIES={'기본':['💌','🎀','🌷','🐰','🧸','🦋','🌙','🪻'],'러블리':['🩰','🪞','🪮','💗','💕','💞','💓','💝','💋','🪽','🫧'],'꽃·자연':['🌸','🌹','🥀','💐','🌼','🌺','🪷','🍀','🌿','🪴','🍃'],'몽환':['🌛','🌜','🌚','🌝','⭐','🌟','✨','💫','🌌','🪐','☁️','🌈','❄️'],'빈티지':['🕯️','🗝️','🔐','🪶','🕰️','⏳','🪄','🔮','🏺','🪙','🧿','🪡','🧵'],'기록':['📖','📚','📜','📝','📔','📓','📒','📕','📌','📎','🖇️','✒️','🖋️','🗒️'],'일상':['☕','🍵','🫖','🍰','🧁','🍮','🍪','🍓','🍒','🍑','🍯','🥐','🥛','🍬'],'동물':['🐈','🐈‍⬛','🐇','🦢','🦌','🐻','🐼','🦊','🐿️','🐾','🕊️','🦭','🐚','🪼'],'장식':['💎','💍','👑','🪩','🩷','🤍','💜','🩵','🖤','🩶','💛','🧡','❤️']};
let emojiCategory='기본',emojiSearch='';
const validHex=c=>/^#[0-9a-fA-F]{6}$/.test(String(c||''));
const markColor=n=>validHex(n.style?.markColor)?n.style.markColor:'#FFE878';
const FORMAT_DEFAULTS={'==':{highlight:true,bold:false,underline:false,color:'#FFE878'},'**':{highlight:false,bold:true,underline:false,color:'#D9C5FF'}};
function noteFormats(n){const src=n.formats||{};return Object.fromEntries(['==','**'].map(k=>[k,{...FORMAT_DEFAULTS[k],...(src[k]||{})}]));}
function formatSpan(text,fmt){const color=validHex(fmt.color)?fmt.color:'#FFE878';let css='';if(fmt.bold)css+='font-weight:700;';if(fmt.underline)css+='text-decoration:underline;text-underline-offset:2px;';if(fmt.highlight)css+=`background:${color};box-decoration-break:clone;-webkit-box-decoration-break:clone;`;return css?`<span class="pm-formatted" style="${css}">${esc(text)}</span>`:esc(text)}
function highlightedHtml(n){
 const raw=String(n.text||'');const formats=noteFormats(n);const rules=Array.isArray(n.highlights)?n.highlights:[];
 const plain=(text)=>{const candidates=[];for(const r of rules){if(!r||!r.phrase)continue;const term=String(r.phrase).slice(0,300);if(!term)continue;let at=0,count=0;while((at=text.indexOf(term,at))!==-1&&count++<500){candidates.push({start:at,end:at+term.length,fmt:r.format||{highlight:true,bold:false,underline:false,color:r.color||'#FFE878'}});at+=term.length}}candidates.sort((a,b)=>a.start-b.start||(b.end-b.start)-(a.end-a.start));let out='',last=0;for(const c of candidates){if(c.start<last)continue;out+=esc(text.slice(last,c.start))+formatSpan(text.slice(c.start,c.end),c.fmt);last=c.end}return out+esc(text.slice(last))};
 let out='',cursor=0;const re=/(==|\*\*)([^\n]+?)\1/g;let m;while((m=re.exec(raw))){out+=plain(raw.slice(cursor,m.index))+formatSpan(m[2],formats[m[1]]);cursor=re.lastIndex}return out+plain(raw.slice(cursor));
}
function rememberEmoji(emoji){try{const k=PREFIX+'recent-emoji',a=JSON.parse(localStorage.getItem(k)||'[]');localStorage.setItem(k,JSON.stringify([emoji,...a.filter(x=>x!==emoji)].slice(0,16)))}catch{}}
function recentEmojis(){try{return JSON.parse(localStorage.getItem(PREFIX+'recent-emoji')||'[]')}catch{return []}}
function emojiPicker(n){const cats={...EMOJI_CATEGORIES};const recent=recentEmojis();if(recent.length)cats['최근 사용']=recent;const all=[...new Set(Object.values(cats).flat())];const chosen=emojiSearch.trim()?all.filter(x=>x.includes(emojiSearch.trim())):(cats[emojiCategory]||cats['기본']);return `<label class="pm-label">메모 이모지</label><input id="pm-emoji-search" class="pm-input" placeholder="🔎 이모지 검색 (예: 🌷)" value="${esc(emojiSearch)}"><div class="pm-emoji-tabs">${Object.keys(cats).map(cat=>`<button type="button" data-emoji-category="${esc(cat)}" class="${cat===emojiCategory?'active':''}">${esc(cat)}</button>`).join('')}</div><div class="pm-emoji-grid">${chosen.map(e=>`<button type="button" data-emoji="${esc(e)}" class="${n.emoji===e?'pm-primary':''}" title="${esc(e)}">${esc(e)}</button>`).join('')||'<span class="pm-muted">일치하는 이모지가 없어요.</span>'}</div>`}
function markerEditor(n){const fmts=noteFormats(n);return `<div class="pm-marker"><label class="pm-label">🖍️ 텍스트 강조 · 메모별 설정</label><div class="pm-muted">==문구== 또는 **문구**를 입력하세요. 두 기호 모두 아래에서 원하는 서식을 복수 선택할 수 있어요.</div>${['==','**'].map(k=>{const f=fmts[k],key=k==='=='?'eq':'star';return `<div class="pm-format-group"><b>${esc(k)} 기호</b><div class="pm-row">${[['highlight','🖍️ 형광펜'],['bold','굵게'],['underline','밑줄']].map(([field,label])=>`<label class="pm-format-check"><input type="checkbox" data-format-toggle="${field}" data-format-key="${key}" ${f[field]?'checked':''}> ${label}</label>`).join('')}</div><div class="pm-muted">형광펜 색상</div><div class="pm-palette">${MARK_COLORS.map(([name,hex])=>`<button type="button" data-format-color="${hex}" data-format-key="${key}" title="${name}" style="background:${hex};${f.color.toLowerCase()===hex.toLowerCase()?'outline:2px solid #8255ad;outline-offset:2px;':''}"></button>`).join('')}</div><div class="pm-row"><input type="color" data-format-custom="${key}" value="${validHex(f.color)?f.color:'#FFE878'}" aria-label="${esc(k)} 직접 색상 지정"><span class="pm-muted">${esc(f.color)}</span></div><div class="pm-muted">미리보기: ${formatSpan('머리카락 넘기기',f)}</div></div>`}).join('')}<label class="pm-label">🔎 문구 입력으로 강조</label><div class="pm-row"><input id="pm-mark-phrase" class="pm-input" placeholder="예: 머리카락 넘기기" style="flex:1;min-width:130px" ${n.contentLocked?'disabled':''}><select id="pm-phrase-format" class="pm-input" style="width:auto"><option value="==">== 설정 사용</option><option value="**">** 설정 사용</option></select><button type="button" data-action="add-highlight" ${n.contentLocked?'disabled':''}>＋ 강조</button></div><div class="pm-muted">같은 문구는 모두 적용돼요. 한 곳만 지정하려면 본문에 기호를 사용하세요.</div>${(n.highlights||[]).map((h,i)=>`<div class="pm-row pm-highlight-rule"><span>${formatSpan(h.phrase,h.format||{highlight:true,color:h.color||'#FFE878'})}</span><button type="button" data-remove-highlight="${i}" ${n.contentLocked?'disabled':''}>삭제</button></div>`).join('')}</div>`}
const newNote=()=>({id:uid(),title:'새 메모',text:'',folder:'',tags:[],pinned:false,shown:false,positionLocked:false,contentLocked:false,x:20,y:Math.round(innerHeight*.22),width:270,height:210,folded:false,emoji:'💌',style:{bg:'#fff8fe',fg:'#34264a',header:'#f1ddf5',opacity:100,fontSize:14,radius:14,pattern:'plain',patternEnabled:false,patternStrength:35,markColor:'#FFE878'},formats:JSON.parse(JSON.stringify(FORMAT_DEFAULTS)),highlights:[],updated:Date.now()});
const root=document.createElement('div');root.id='pocket-memo-root';document.documentElement.appendChild(root);
const style=document.createElement('style');style.textContent=`
#pocket-memo-root{font-family:system-ui,-apple-system,sans-serif;color:#382a49;position:relative;z-index:2147483000}#pocket-memo-root *{box-sizing:border-box}
#pocket-memo-root button,#pocket-memo-root input,#pocket-memo-root textarea,#pocket-memo-root select{font:inherit}#pocket-memo-root button{border:1px solid #d5bfe8;border-radius:9px;padding:7px 9px;background:#f5edfc;color:#59367d;cursor:pointer}#pocket-memo-root button:disabled{opacity:.5;cursor:not-allowed}
#pm-launch{position:fixed;right:14px;bottom:180px;width:28px;height:28px;touch-action:none;user-select:none;-webkit-user-select:none;border-radius:50%!important;background:#8152ba!important;color:white!important;font-size:15px!important;padding:0!important;z-index:2147483003;box-shadow:0 4px 16px #0004}
#pm-panel{position:fixed;right:14px;top:7vh;width:min(380px,calc(100vw - 20px));max-height:70dvh;overflow:auto;background:#fffafd;border:1px solid #d8c3ed;border-radius:18px;padding:14px;box-shadow:0 12px 38px #0004;z-index:2147483004}
#pm-panel[hidden],.pm-widget[hidden]{display:none!important}.pm-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:8px 0}.pm-row.space{justify-content:space-between}.pm-muted{font-size:12px;color:#7b7086}.pm-input{width:100%;border:1px solid #d2bee3;border-radius:9px;padding:9px;background:#fff;color:#34264a}.pm-card{padding:10px;border:1px solid #e6d9ef;border-radius:12px;background:white;margin:7px 0}.pm-card.active{border-color:#9362c3;background:#faf3ff}.pm-card-title{font-weight:700;font-size:14px}.pm-small{font-size:12px}.pm-label{font-size:12px;font-weight:650;display:block;margin:9px 0 4px}.pm-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px}.pm-grid input{min-width:0}.pm-separator{border:0;border-top:1px solid #eadff2;margin:13px 0}
.pm-widget{position:fixed;z-index:2147483002;border:1px solid #c9a6e7;box-shadow:0 6px 25px #0003;padding:9px;display:flex;flex-direction:column;overflow:hidden;min-width:170px;min-height:120px;max-width:100vw;max-height:100dvh}.pm-widget-head{display:flex;align-items:center;justify-content:space-between;gap:4px;touch-action:none;cursor:move;user-select:none}.pm-drag-handle{touch-action:none!important;user-select:none;-webkit-user-select:none;cursor:grab!important;min-width:49px}.pm-widget-head strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;font-size:13px}.pm-widget-actions{display:flex;flex-shrink:0;gap:3px}.pm-widget-actions button{font-size:12px;padding:4px 6px!important;background:#ffffffb8!important;color:#34264a!important}.pm-widget textarea{flex:1;width:100%;min-height:45px;border:0;background:transparent;outline:none;resize:none;margin-top:7px;line-height:1.5}.pm-resize{position:absolute;bottom:0;right:0;width:23px;height:23px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 60%,#9c75bf 61%,#9c75bf 67%,transparent 68%)}
@media(max-width:650px){#pm-panel{top:auto;bottom:8px;left:3%;right:3%;width:94%;max-height:calc(100dvh - 24px);border-radius:18px}#pm-launch{right:14px;bottom:180px}}

/* 1.0.2 Lavender Lace redesign */
#pm-panel{background:#f9f4ff;border:1px solid #dbc7ec;box-shadow:0 14px 46px #35204745;padding:16px;color:#634b7d;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
#pm-panel .pm-titlebar{background:#fffaff;border:1px solid #e7d8f0;border-radius:15px;padding:12px;margin-bottom:10px}
#pm-panel .pm-brand{font-size:17px;color:#694b87;letter-spacing:.1px}
#pm-panel .pm-lace{text-align:center;color:#b48bc8;font-size:14px;margin:7px 0}
#pm-panel button{border:1px solid #e2d3ee;background:#fffafd;color:#755995;border-radius:12px;min-height:35px}
#pm-panel button:hover{background:#f0e5fa}
#pm-panel .pm-primary{background:#a58acb;color:#fff;border-color:#a58acb}
#pm-panel .pm-input{border-color:#e3d7ee;background:#fff;border-radius:12px}
#pm-panel .pm-card{background:#fffdfd;border:1px solid #ecdef4;border-radius:14px;padding:12px;margin:8px 0}
#pm-panel .pm-card.active{background:#f5eafb;border-color:#bca0d9}
#pm-panel .pm-card-title{color:#644b80}
#pm-panel .pm-editor{background:#fffdfd;border:1px solid #e6d5f0;border-radius:15px;padding:12px;margin-top:10px}
#pm-panel .pm-tabs{display:flex;gap:5px;margin:10px 0}
#pm-panel .pm-tabs button{flex:1;padding:7px 3px;font-size:12px;white-space:nowrap}
#pm-panel .pm-tabs button.active{background:#a58acb;color:#fff;border-color:#a58acb}
#pm-panel .pm-switch{display:flex;justify-content:space-between;align-items:center;padding:10px 3px;border-bottom:1px solid #f0e6f5;gap:10px}
#pm-panel .pm-switch input{width:19px;height:19px;accent-color:#a58acb}
#pm-panel .pm-palette{display:flex;gap:7px;flex-wrap:wrap;margin:7px 0}
#pm-panel .pm-palette button{width:27px;height:27px;min-height:27px;padding:0;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #d9c7e8}
#pm-panel .pm-preview{padding:14px;border:1px solid #e5d2ef;margin:9px 0;white-space:pre-wrap;overflow-wrap:anywhere}
.pm-widget{padding:0!important;border:1px solid #dcc4e7!important;box-shadow:0 6px 25px #0003;min-width:170px;min-height:120px}
.pm-widget:not(.pm-folded) .pm-widget-head{background:var(--pm-header,#f1ddf5);padding:7px 8px;border-bottom:1px solid #e5d5ee;min-height:39px;cursor:default}
.pm-widget .pm-widget-head strong{font-weight:650;font-size:13px}
.pm-widget .pm-widget-actions button{border-radius:7px!important;min-width:25px;min-height:27px;padding:3px 4px!important}
.pm-widget .pm-widget-actions{gap:3px}
.pm-widget .pm-drag-handle{min-width:30px!important}
.pm-widget .pm-paperline{padding:1px 9px;text-align:center;font-size:10px;opacity:.65;pointer-events:none}
.pm-widget textarea{margin:0!important;padding:8px 11px 20px;min-height:0!important;line-height:1.55}
.pm-widget.pm-folded{min-width:0!important;min-height:0!important;width:40px!important;height:40px!important;border-radius:50%!important;overflow:visible!important;box-shadow:0 3px 14px #0004;background:var(--pm-header,#d7b9ed)!important;opacity:1!important}
.pm-fold-button{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border:0!important;border-radius:50%!important;background:transparent!important;font-size:21px!important;padding:0!important;cursor:grab;touch-action:none}
.pm-fold-handle{position:absolute;left:43px;right:auto;top:4px;width:32px;height:32px;border-radius:50%!important;background:#fff7ff!important;color:#795c9a!important;box-shadow:0 2px 8px #0003;touch-action:none!important;cursor:grab!important;padding:0!important}
.pm-folded .pm-fold-handle[hidden]{display:none!important}
@media(max-width:650px){#pm-panel{max-height:calc(100dvh - 24px);padding:12px}#pm-panel .pm-row{gap:5px}#pm-panel button{font-size:12px}#pm-panel .pm-tabs button{font-size:11px}}
.pm-read-body{height:auto;max-height:none;overflow:visible;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.7;padding:12px;background:#fff;border:1px solid #e8d8f1;border-radius:12px;user-select:text;-webkit-user-select:text}.pm-read-body:empty:before{content:'내용이 없어요';color:#887b92}.pm-read-head{display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap}.pm-editor textarea{max-height:none}#pm-panel{overscroll-behavior:contain}@media(max-width:650px){#pm-panel{max-height:calc(100dvh - 24px)!important}}

#pm-panel .pm-paper-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0 12px}
#pm-panel .pm-paper-choice{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0;padding:7px 5px;border:1px solid #e2d3ee;border-radius:12px;font-size:11px;line-height:1.3}
#pm-panel .pm-paper-choice.active{border:2px solid #a58acb;background:#f2e8fa}
#pm-panel .pm-paper-swatch{width:100%;height:52px;border-radius:7px;border:1px solid #e9daed;display:block}
`;style.textContent+=`
#pm-panel .pm-format-group{border:1px solid #eadcf3;border-radius:10px;padding:10px;margin:10px 0;background:#fff}#pm-panel .pm-format-check{font-size:12px;display:inline-flex;gap:4px;align-items:center}#pm-panel .pm-marker{margin:12px 0;padding:12px;border:1px solid #e7d5f1;border-radius:13px;background:#fffafd}
#pm-panel .pm-emoji-tabs{display:flex;gap:5px;overflow-x:auto;margin:8px 0;padding-bottom:5px;-webkit-overflow-scrolling:touch}
#pm-panel .pm-emoji-tabs button{flex:none;font-size:12px;white-space:nowrap}
#pm-panel .pm-emoji-tabs button.active{background:#d7b8ee;color:#45215e}
#pm-panel .pm-emoji-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));gap:5px;margin:7px 0}
#pm-panel .pm-emoji-grid button{min-height:37px;font-size:20px;padding:5px}
#pm-panel .pm-highlight-rule{justify-content:space-between;gap:10px}
#pm-panel .pm-highlight-rule mark{padding:2px 5px;border-radius:3px;overflow-wrap:anywhere}
#pocket-memo-root .pm-highlight{color:inherit;padding:0 1px;border-radius:2px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
#pocket-memo-root .pm-widget-read{flex:1;min-height:0;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;margin-top:7px;line-height:1.5;user-select:text;-webkit-user-select:text}
#pocket-memo-root .pm-widget-read[hidden],#pocket-memo-root .pm-widget textarea[hidden]{display:none!important}
`;
style.textContent+=`#pocket-memo-root .pm-widget-edit-actions{display:flex;justify-content:flex-end;gap:6px;padding:5px 8px 8px}#pocket-memo-root .pm-widget-edit-actions[hidden]{display:none!important}#pocket-memo-root .pm-widget textarea:not([hidden]){display:block!important;flex:1;min-height:0!important;overflow:auto!important;user-select:text!important;-webkit-user-select:text!important;touch-action:auto!important}#pocket-memo-root .pm-widget textarea[hidden]{display:none!important}`;
document.head.appendChild(style);
root.innerHTML='<button id="pm-launch" title="Pocket Memo">📝</button><section id="pm-panel" hidden></section><div id="pm-widgets"></div>';
const panel=$('#pm-panel',root),widgets=$('#pm-widgets',root);
function update(n,fields){Object.assign(n,fields,{updated:Date.now()});persist()}
function changeRoom(){const next=room();archiveModule?.sync();if(next!==current)pm2SyncUpdateSignal();if(next===current){syncLauncherVisibility();return;}current=next;calLoad();checkLoad();pcRenderWidget();checkRenderSeparateWidget();calendarTab='memo';data=read(current);selected='';filter='';folderFilter='';viewMode='read';foldMoveId='';panelOpen=false;render();syncLauncherVisibility();}
function render(){renderPanel();renderWidgets();checkRenderSeparateWidget();syncLauncherVisibility()}
function renderPanel(){
 if(panelOpen&&current&&calendarTab==='archive'){archiveModule.open();return;}
 archiveModule?.leave();
 panel.hidden=!panelOpen||!current;if(!panelOpen)return;
if(!current){panel.innerHTML='<div class="pm-row space"><b>📒 Pocket Memo</b><button data-action="close">닫기</button></div><p>RP 채팅방에서 메모를 사용할 수 있어요.</p>';bindPanel();return}
if(calendarTab==='calendar'){renderCalendar();return;}
 if(calendarTab==='checklist'){renderChecklist();return;}
const visible=data.notes.filter(n=>(!folderFilter||n.folder===folderFilter)&&(n.title+' '+n.text+' '+n.tags.join(' ')).toLocaleLowerCase().includes(filter.toLocaleLowerCase())).sort((a,b)=>Number(b.pinned)-Number(a.pinned)||b.updated-a.updated);
const n=noteById(selected);
panel.innerHTML=`<div class="pm-titlebar"><div class="pm-row space"><b class="pm-brand">🎀 포켓 메모</b><button data-action="close">닫기 ×</button></div><div class="pm-muted">나만의 작은 기록장 ♡ · 메모 ${data.notes.length}개 · 자동 저장</div><div class="pm-lace">✿ ୨୧ ✿ ୨୧ ✿</div></div>
${pmTabs('memo')}
<div class="pm-row"><button data-action="new">＋ 새 메모 🌷</button><button data-action="folder">📁 폴더 추가</button><button data-action="export">⬇ 백업</button><button data-action="import">⬆ 복원</button></div>
<div class="pm-grid"><input class="pm-input" id="pm-search" placeholder="🔎 메모·태그 검색" value="${esc(filter)}"><select class="pm-input" id="pm-folder-filter"><option value="">전체 폴더</option><option value="__none__" ${folderFilter==='__none__'?'selected':''}>미분류</option>${data.folders.map(f=>`<option value="${esc(f.id)}" ${folderFilter===f.id?'selected':''}>${esc(f.name)}</option>`).join('')}</select></div>
<div class="pm-row">${data.folders.map(f=>`<button data-action="rename-folder" data-id="${esc(f.id)}" title="폴더 이름 수정">📁 ${esc(f.name)}</button>`).join('')}</div>
<div id="pm-list">${visible.filter(x=>folderFilter!=='__none__'||!x.folder).map(x=>{const opened=selected===x.id&&viewMode==='read';return `<div class="pm-card ${opened?'active':''}" data-note-card="${esc(x.id)}" style="${paperCss(x.style||{})}"><div class="pm-row space"><span class="pm-card-title">${x.pinned?'📌 ':''}${esc(x.title||'제목 없음')}</span><button data-action="select" data-id="${esc(x.id)}">${opened?'접기 ⌃':'펼치기 ❯'}</button></div>${opened?`<div class="pm-read-body">${highlightedHtml(x)}</div><div class="pm-muted" style="margin-top:8px">${x.tags.map(t=>'#'+esc(t)).join(' ')} ${esc(data.folders.find(f=>f.id===x.folder)?.name||'')}</div><div class="pm-row" style="justify-content:flex-end"><button data-action="edit-note" data-id="${esc(x.id)}">✏️ 수정하기</button></div>`:`<div class="pm-muted" style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:70dvh;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:3px 0">${highlightedHtml(x)}</div><div class="pm-muted">${x.tags.map(t=>'#'+esc(t)).join(' ')} ${x.shown?'· 위젯 표시 중':''}</div>`}</div>`}).join('')||'<p class="pm-muted">메모가 없어요.</p>'}</div>
${n&&viewMode==='edit'?`<div class="pm-editor"><div class="pm-row space"><b>💌 ${esc(n.title||'메모')}</b><div><button data-action="back">← 목록</button> <button data-action="delete" data-id="${esc(n.id)}">삭제</button></div></div>
<div class="pm-lace">✿ ୨୧ ─── ♡ ─── ୨୧ ✿</div>
${viewMode==='read'?`<div class="pm-read-head"><span class="pm-muted">${n.tags.map(t=>'#'+esc(t)).join(' ')} ${esc(data.folders.find(f=>f.id===n.folder)?.name||'')}</span><button data-action="edit">✏️ 수정하기</button></div><div class="pm-read-body">${highlightedHtml(n)}</div>`:`<div class="pm-tabs"><button data-tab="content" class="${editorTab==='content'?'active':''}">💌 내용·분류</button><button data-tab="style" class="${editorTab==='style'?'active':''}">🎨 꾸미기</button><button data-tab="settings" class="${editorTab==='settings'?'active':''}">🔐 설정</button></div>
${editorTab==='content'?`<label class="pm-label">제목</label><input id="pm-title" class="pm-input" value="${esc(n.title)}" ${n.contentLocked?'disabled':''}>
<label class="pm-label">내용</label><textarea id="pm-text" class="pm-input" rows="12" ${n.contentLocked?'disabled':''}>${esc(n.text)}</textarea>
<label class="pm-label">🌷 폴더</label><select id="pm-note-folder" class="pm-input" ${n.contentLocked?'disabled':''}><option value="">미분류</option>${data.folders.map(f=>`<option value="${esc(f.id)}" ${n.folder===f.id?'selected':''}>${esc(f.name)}</option>`).join('')}</select>
<label class="pm-label">🏷️ 태그 (쉼표로 구분)</label><input id="pm-tags" class="pm-input" value="${esc(n.tags.join(', '))}" ${n.contentLocked?'disabled':''}>`:''}
${editorTab==='style'?`<div class="pm-muted">각 메모를 원하는 색으로 자유롭게 꾸밀 수 있어요 ♡</div><div class="pm-preview" style="${paperCss(n.style)}color:${esc(n.style.fg)};border-radius:${Number(n.style.radius)||0}px;font-size:${Number(n.style.fontSize)||14}px">${esc(n.emoji||'💌')} ${esc(n.title)}<div class="pm-lace">✉ ─── ♡ ─── ✉</div>${highlightedHtml({...n,text:n.text.slice(0,180)})}</div>
${markerEditor(n)}${emojiPicker(n)}
<div class="pm-grid"><label class="pm-label">배경색<input id="pm-bg" class="pm-input" type="color" value="${esc(n.style.bg)}"></label><label class="pm-label">글씨색<input id="pm-fg" class="pm-input" type="color" value="${esc(n.style.fg)}"></label><label class="pm-label">제목줄 색상<input id="pm-header-color" class="pm-input" type="color" value="${esc(n.style.header||'#f1ddf5')}"></label></div>
<div class="pm-label">추천 메모지 색상</div><div class="pm-palette">${['#fff8fe','#f2e8ff','#ffebf3','#fff2d8','#e6f4ec','#ffffff','#30283b'].map(c=>`<button data-palette="bg" data-color="${c}" style="background:${c}" title="${c}"></button>`).join('')}</div>
<div class="pm-label">추천 글씨색</div><div class="pm-palette">${['#34264a','#684c73','#ad638b','#6b80ac','#ffffff','#90673d'].map(c=>`<button data-palette="fg" data-color="${c}" style="background:${c}" title="${c}"></button>`).join('')}</div>
<div class="pm-label" style="margin-top:12px">🎀 메모지 배경 패턴 (선택 사항)</div>
<label class="pm-switch">배경 패턴 사용 <input id="pm-pattern-enabled" type="checkbox" ${n.style.patternEnabled===false||(n.style.pattern||'plain')==='plain'&&n.style.patternEnabled!==true?'':'checked'}></label>
<div class="pm-muted">끄면 선택한 배경색만 표시돼요. 패턴을 꺼도 기존 패턴 선택과 진하기는 기억해요 ♡</div>
<div id="pm-pattern-controls" style="${n.style.patternEnabled===false||(n.style.pattern||'plain')==='plain'&&n.style.patternEnabled!==true?'display:none;':''}">
<div class="pm-paper-options">${PAPER_PATTERNS.filter(([id])=>id!=='plain').map(([id,name])=>`<button type="button" class="pm-paper-choice ${((n.style.pattern||'plain')===id)?'active':''}" data-paper="${id}" title="${name}"><span class="pm-paper-swatch" style="${paperCss({...n.style,pattern:id,patternEnabled:true,patternStrength:65})}"></span><span>${name}</span></button>`).join('')}</div>
<label class="pm-label">무늬 진하기 (${Math.max(0,Math.min(100,Number(n.style.patternStrength??35)))}%)<input id="pm-pattern-strength" class="pm-input" type="range" min="0" max="100" step="5" value="${Math.max(0,Math.min(100,Number(n.style.patternStrength??35)))}"></label>
</div>
<label class="pm-label">투명도 (${n.style.opacity}%)<input id="pm-opacity" class="pm-input" type="range" min="30" max="100" value="${n.style.opacity}"></label><label class="pm-label">글자 크기 (${n.style.fontSize}px)<input id="pm-fontsize" class="pm-input" type="range" min="11" max="24" value="${n.style.fontSize}"></label><label class="pm-label">모서리 (${n.style.radius}px)<input id="pm-radius" class="pm-input" type="range" min="0" max="30" value="${n.style.radius}"></label>`:''}
${editorTab==='settings'?`<label class="pm-switch">📌 상단 고정 <input id="pm-pinned" type="checkbox" ${n.pinned?'checked':''}></label><label class="pm-switch">💌 위젯 표시 <input id="pm-shown" type="checkbox" ${n.shown?'checked':''}></label><label class="pm-switch">🔑 위치·크기 잠금 <input id="pm-poslock" type="checkbox" ${n.positionLocked?'checked':''}></label><label class="pm-switch">📄🔒 위젯 내용 수정 잠금 <input id="pm-contentlock" type="checkbox" ${n.contentLocked?'checked':''}></label><label class="pm-switch">🎀 쪽지로 접기 <input id="pm-folded" type="checkbox" ${n.folded?'checked':''}></label><div class="pm-muted">잠금 기능은 서로 독립적이에요. 접힌 쪽지는 위치 잠금이 꺼져 있으면 리본을 직접 끌어서 이동할 수 있어요.</div>`:''}
` }
</div>`:''}
<input id="pm-import-file" type="file" accept=".json,application/json" hidden>`;
bindPanel();}
function bindPanel(){panel.querySelectorAll('[data-pc-tab]').forEach(b=>b.onclick=()=>{calendarTab=b.dataset.pcTab;renderPanel();panel.scrollTop=0});panel.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{const a=b.dataset.action,id=b.dataset.id;if(a==='close'){panelOpen=false;renderPanel()}else if(a==='back'){viewMode='read';renderPanel()}else if(a==='edit'){viewMode='edit';editorTab='content';renderPanel()}else if(a==='move-folded'){foldMoveId=foldMoveId===selected?'':selected;render()}else if(a==='new'){const n=newNote();data.notes.unshift(n);selected=n.id;editorTab='content';viewMode='edit';persist();render()}else if(a==='select'){const wasOpen=selected===id&&viewMode==='read';const oldScroll=panel.scrollTop;selected=wasOpen?'':id;viewMode='read';renderPanel();panel.scrollTop=oldScroll}else if(a==='edit-note'){const oldScroll=panel.scrollTop;selected=id;viewMode='edit';editorTab='content';renderPanel();panel.scrollTop=oldScroll;const editor=$('.pm-editor',panel);if(editor)editor.scrollIntoView({block:'nearest',behavior:'instant'})}else if(a==='delete'){if(!confirm('이 메모를 삭제할까요?'))return;data.notes=data.notes.filter(n=>n.id!==id);selected='';persist();render()}else if(a==='folder'){const name=prompt('새 폴더 이름');if(!name?.trim())return;data.folders.push({id:uid(),name:name.trim()});persist();renderPanel()}else if(a==='rename-folder'){const f=data.folders.find(x=>x.id===id);if(!f)return;const name=prompt('폴더 이름 (빈칸 입력 시 삭제)',f.name);if(name===null)return;if(!name.trim()){if(!confirm('폴더를 삭제할까요? 메모는 미분류로 이동합니다.'))return;data.folders=data.folders.filter(x=>x.id!==id);data.notes.forEach(n=>{if(n.folder===id)n.folder=''});if(folderFilter===id)folderFilter='';}else f.name=name.trim();persist();renderPanel()}else if(a==='export')exportFile();else if(a==='import')$('#pm-import-file',panel).click()});
panel.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{editorTab=b.dataset.tab;renderPanel()});
const search=$('#pm-search',panel);if(search)search.oninput=e=>{filter=e.target.value;const pos=e.target.selectionStart;renderPanel();const next=$('#pm-search',panel);next.focus();next.setSelectionRange(pos,pos)};
const ff=$('#pm-folder-filter',panel);if(ff)ff.onchange=e=>{folderFilter=e.target.value;renderPanel()};
const file=$('#pm-import-file',panel);if(file)file.onchange=async e=>{const f=e.target.files?.[0];if(f)await importFile(f)};
const n=noteById(selected);if(!n)return;
const bind=(id,event,fn,refresh=false)=>{const el=$('#'+id,panel);if(el)el.addEventListener(event,e=>{fn(e.target);if(refresh)render();else syncWidgets()})};
bind('pm-title','input',e=>update(n,{title:e.value}));bind('pm-text','input',e=>update(n,{text:e.value}));bind('pm-tags','change',e=>update(n,{tags:[...new Set(e.value.split(',').map(s=>s.trim().replace(/^#/, '')).filter(Boolean))]}),true);
bind('pm-note-folder','change',e=>update(n,{folder:e.value}),true);bind('pm-pinned','change',e=>update(n,{pinned:e.checked}),true);bind('pm-shown','change',e=>update(n,{shown:e.checked}),true);bind('pm-poslock','change',e=>update(n,{positionLocked:e.checked}),true);bind('pm-contentlock','change',e=>update(n,{contentLocked:e.checked}),true);bind('pm-folded','change',e=>update(n,{folded:e.checked}),true);
panel.querySelectorAll('[data-emoji]').forEach(b=>b.onclick=()=>{rememberEmoji(b.dataset.emoji);update(n,{emoji:b.dataset.emoji});render()});
panel.querySelectorAll('[data-emoji-category]').forEach(b=>b.onclick=()=>{emojiCategory=b.dataset.emojiCategory;emojiSearch='';renderPanel()});
const emojiInput=$('#pm-emoji-search',panel);if(emojiInput)emojiInput.oninput=e=>{emojiSearch=e.target.value;const pos=e.target.selectionStart;renderPanel();const el=$('#pm-emoji-search',panel);el?.focus();el?.setSelectionRange(pos,pos)};
const formatKey=v=>v==='star'?'**':'==';
panel.querySelectorAll('[data-format-toggle]').forEach(el=>el.onchange=()=>{const k=formatKey(el.dataset.formatKey);n.formats=noteFormats(n);n.formats[k][el.dataset.formatToggle]=el.checked;update(n,{});renderPanel();syncWidgets()});
panel.querySelectorAll('[data-format-color]').forEach(el=>el.onclick=()=>{const k=formatKey(el.dataset.formatKey);n.formats=noteFormats(n);n.formats[k].color=el.dataset.formatColor;update(n,{});renderPanel();syncWidgets()});
panel.querySelectorAll('[data-format-custom]').forEach(el=>el.oninput=()=>{if(!validHex(el.value))return;const k=formatKey(el.dataset.formatCustom);n.formats=noteFormats(n);n.formats[k].color=el.value;update(n,{});const label=el.nextElementSibling;if(label)label.textContent=el.value;syncWidgets()});
const addHighlight=panel.querySelector('[data-action="add-highlight"]');if(addHighlight)addHighlight.onclick=()=>{if(n.contentLocked)return;const phrase=$('#pm-mark-phrase',panel)?.value.trim();if(!phrase)return;if(!n.text.includes(phrase)){alert('메모 내용에서 해당 문구를 찾지 못했어요.');return}const k=$('#pm-phrase-format',panel)?.value==='**'?'**':'==';n.highlights=Array.isArray(n.highlights)?n.highlights:[];n.highlights=n.highlights.filter(h=>h.phrase!==phrase);n.highlights.push({phrase,format:{...noteFormats(n)[k]}});update(n,{});renderPanel();syncWidgets()};
panel.querySelectorAll('[data-remove-highlight]').forEach(el=>el.onclick=()=>{if(n.contentLocked)return;n.highlights=(n.highlights||[]).filter((_,i)=>i!==Number(el.dataset.removeHighlight));update(n,{});renderPanel();syncWidgets()});
const patternToggle=$('#pm-pattern-enabled',panel);if(patternToggle)patternToggle.onchange=e=>{n.style.patternEnabled=e.target.checked;if(e.target.checked&&(!n.style.pattern||n.style.pattern==='plain'))n.style.pattern='watercolor';update(n,{});renderPanel();syncWidgets()};
panel.querySelectorAll('[data-paper]').forEach(b=>b.onclick=()=>{n.style.pattern=b.dataset.paper;n.style.patternEnabled=true;update(n,{});renderPanel();syncWidgets()});
const patternSlider=$('#pm-pattern-strength',panel);if(patternSlider)patternSlider.oninput=e=>{n.style.patternStrength=Number(e.target.value);update(n,{});const preview=$('.pm-preview',panel);if(preview){const p=paperBackground(n.style);preview.style.background=p.background;preview.style.backgroundSize=p.backgroundSize}const label=e.target.closest('label');if(label)label.firstChild.textContent='무늬 진하기 ('+n.style.patternStrength+'%)';syncWidgets();};
panel.querySelectorAll('[data-palette]').forEach(b=>b.onclick=()=>{n.style[b.dataset.palette]=b.dataset.color;update(n,{});render()});
for(const [id,prop] of [['pm-bg','bg'],['pm-fg','fg'],['pm-header-color','header'],['pm-opacity','opacity'],['pm-fontsize','fontSize'],['pm-radius','radius']])bind(id,'input',e=>{n.style[prop]=['bg','fg','header'].includes(prop)?e.value:Number(e.value);update(n,{})});
}
function renderWidgets(){widgets.replaceChildren();if(!current)return;for(const n of data.notes.filter(n=>n.shown)){
const el=document.createElement('section');el.className='pm-widget'+(n.folded?' pm-folded':'');el.dataset.id=n.id;
const bg=n.style?.bg||'#fff8fe',fg=n.style?.fg||'#34264a',header=n.style?.header||'#f1ddf5';
const dp=getDevicePos(n)||n;const w=Math.max(170,Math.min(innerWidth-12,Number(dp.width)||270)),h=Math.max(120,Math.min(innerHeight-12,Number(dp.height)||210));const x=Math.max(0,Math.min(innerWidth-(n.folded?40:Math.min(w,60)),Number(dp.x)||0)),y=Math.max(0,Math.min(innerHeight-(n.folded?40:Math.min(h,50)),Number(dp.y)||0));
el.style.cssText=`left:${x}px;top:${y}px;width:${n.folded?40:w}px;height:${n.folded?40:h}px;${n.folded?`background:${bg};`:paperCss(n.style)}color:${fg};opacity:${n.folded?1:n.style.opacity/100};border-radius:${n.folded?50:n.style.radius}px;font-size:${n.style.fontSize}px;--pm-header:${header}`;
if(n.folded){
 el.innerHTML=`<button class="pm-fold-button" type="button" title="메모 펼치기">🎀</button><button class="pm-fold-handle" type="button" title="끌어서 위치 이동" ${n.positionLocked?'disabled':''} ${foldMoveId===n.id&&!n.positionLocked?'':'hidden'}>✥</button>`;
 const fold=$('.pm-fold-button',el),handle=$('.pm-fold-handle',el);
 // Drag the folded ribbon itself; a short tap still unfolds it.
 let activeFold=null, suppressFoldClick=false;
 const foldStart=(x,y,type,id)=>{
   if(n.positionLocked)return;
   const r=el.getBoundingClientRect();
   activeFold={x,y,type,id,left:r.left,top:r.top,moved:false};
 };
 const foldMove=(x,y)=>{
   if(!activeFold)return;
   const dx=x-activeFold.x,dy=y-activeFold.y;
   if(!activeFold.moved&&Math.hypot(dx,dy)<7)return;
   activeFold.moved=true;
   el.style.left=Math.max(0,Math.min(innerWidth-40,activeFold.left+dx))+'px';
   el.style.top=Math.max(0,Math.min(innerHeight-40,activeFold.top+dy))+'px';
 };
 const foldFinish=()=>{
   if(!activeFold)return;
   const moved=activeFold.moved;
   activeFold=null;
   if(moved){
     suppressFoldClick=true;
     update(n,{x:parseFloat(el.style.left)||0,y:parseFloat(el.style.top)||0});
     saveDevicePos(n);
   }
 };
 fold.addEventListener('touchstart',e=>{
   if(e.touches.length!==1)return;
   const t=e.changedTouches[0];foldStart(t.clientX,t.clientY,'touch',t.identifier);
 },{passive:true});
 fold.addEventListener('touchmove',e=>{
   if(activeFold?.type!=='touch')return;
   const t=[...e.changedTouches].find(t=>t.identifier===activeFold.id);
   if(!t)return;
   if(e.cancelable)e.preventDefault();
   foldMove(t.clientX,t.clientY);
 },{passive:false});
 fold.addEventListener('touchend',e=>{
   if(activeFold?.type==='touch'&&[...e.changedTouches].some(t=>t.identifier===activeFold.id))foldFinish();
 });
 fold.addEventListener('touchcancel',foldFinish);
 fold.addEventListener('pointerdown',e=>{
   if(e.pointerType==='touch'||e.button!==0)return;
   foldStart(e.clientX,e.clientY,'pointer',e.pointerId);
   try{fold.setPointerCapture(e.pointerId)}catch{}
 });
 fold.addEventListener('pointermove',e=>{
   if(activeFold?.type==='pointer'&&activeFold.id===e.pointerId)foldMove(e.clientX,e.clientY);
 });
 fold.addEventListener('pointerup',e=>{
   if(activeFold?.type==='pointer'&&activeFold.id===e.pointerId)foldFinish();
 });
 fold.addEventListener('pointercancel',foldFinish);
 fold.onclick=e=>{
   if(suppressFoldClick){e.preventDefault();suppressFoldClick=false;return}
   foldMoveId='';update(n,{folded:false});render();
 };
 fold.oncontextmenu=e=>e.preventDefault();

}else{
 el.innerHTML=`<div class="pm-widget-head"><strong>${esc(n.emoji||'💌')} ${esc(n.title)}</strong><div class="pm-widget-actions"><button data-action="read-toggle" title="위젯에서 내용 수정">✏️</button><button data-action="fold" title="리본으로 접기">▾</button><button class="pm-drag-handle" type="button" title="누른 채 이동" ${n.positionLocked?'disabled':''}>✥</button><button data-action="position" title="위치·크기 잠금">${n.positionLocked?'🔐':'🔓'}</button><button data-action="content" title="위젯 내용 수정 잠금">${n.contentLocked?'📄🔒':'📝'}</button><button data-action="hide" title="위젯 숨기기">×</button></div></div><div class="pm-paperline">✉ ───── ♡ ───── ✉</div><div class="pm-widget-read"></div><textarea placeholder="메모 내용" hidden></textarea><div class="pm-widget-edit-actions" hidden><button type="button" data-action="cancel-edit">취소</button><button type="button" data-action="save-edit">💾 저장</button></div>${n.positionLocked?'':'<div class="pm-resize" title="크기 조절"></div>'}`;
 // Calendar and memo share the ORIGINAL floating note frame, its drag handle and resize grip.
 if(true){
  const line=el.querySelector('.pm-paperline');
  const tabs=document.createElement('div');tabs.className='pm-pc-widget-tabs';
  tabs.innerHTML='<button type="button" data-pmw-tab="memo">💌 메모</button>'+(cal.settings?.widgetShown&&cal.settings?.widgetInMemo!==false?'<button type="button" data-pmw-tab="calendar">📅 달력</button>':'')+(checklist.settings?.inMemo!==false?'<button type="button" data-pmw-tab="checklist">☑️ 체크</button>':'');
  line.before(tabs);
  const calendarPane=document.createElement('div');calendarPane.className='pm-pc-widget-calendar';
  const readPane=el.querySelector('.pm-widget-read');
  const textareaPane=el.querySelector('textarea');
  const editPane=el.querySelector('.pm-widget-edit-actions');
  const applyTab=()=>{
   const mode=window.__pmCalendarWidgetTab===n.id?'calendar':window.__pmChecklistWidgetTab===n.id&&checklist.settings?.inMemo!==false?'checklist':'memo';
   const on=mode!=='memo';
   tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.pmwTab===mode));
   line.hidden=on;readPane.hidden=on;textareaPane.hidden=on||textareaPane.hidden;
   editPane.hidden=on||editPane.hidden;
   calendarPane.hidden=!on;
   el.querySelectorAll('.pm-widget-actions [data-action="read-toggle"],.pm-widget-actions [data-action="content"]').forEach(b=>b.hidden=on);
   if(mode==='checklist'){
    calendarPane.innerHTML=pmChecklistHtml(true);
    pmBindChecklist(calendarPane,true);
   }
   if(mode==='calendar'){
    const t=cal.timelines.find(x=>x.id===calTimeline);
    const items=pcDateEvents(calDate).filter(e=>!e.widgetHidden&&!e.hidden);
    const widgetEvents=pcDateEvents(calDate).filter(e=>!e.widgetHidden&&!e.hidden);
    const timelines=cal.timelines.map(t=>'<button type="button" data-pmw-timeline="'+pcEsc(t.id)+'" class="'+(t.id===calTimeline?'active':'')+'">'+pcEsc(t.name)+'</button>').join('');
    const eventRows=widgetEvents.map(e=>'<div class="pcw-item"><button type="button" data-pmw-edit="'+pcEsc(e.id)+'">✏️ '+pcEsc(e.emoji||'💌')+' '+pcEsc(e.title||'제목 없음')+'</button></div>').join('')||'<div class="pcw-item">미기록</div>';
    calendarPane.innerHTML='<div class="pm-pc-widget-cal-title">📅 시간선별 달력</div><div class="pmw-timelines">'+timelines+'</div><div class="pmw-cal-nav"><button type="button" data-pmw-month="prev">‹</button><b>'+pcEsc(calMonth)+'</b><button type="button" data-pmw-month="next">›</button></div>'+pcCalendarBody()+'<div class="pmw-date-head"><b>📅 '+pcEsc(calDate)+'</b><button type="button" data-pmw-new>＋ 일정 추가</button></div><div class="pm-pc-widget-cal-events">'+eventRows+'</div><button type="button" data-pmw-compare>🔀 시간선 비교</button> <button type="button" class="pm-pc-widget-open">달력 관리 열기</button><div class="pmw-inline-editor" hidden></div>';
    const inline=calendarPane.querySelector('.pmw-inline-editor');
    const openInline=(event)=>{
      const isNew=!event;
      const draft=isNew?pcNew():{...event};
      inline.hidden=false;
      inline.innerHTML='<div class="pmw-edit-title">'+(isNew?'＋ 새 일정':'✏️ 일정 수정')+'</div><label>제목<input data-pmw-field="title" value="'+pcEsc(draft.title||'')+'"></label><label>날짜<input type="date" data-pmw-field="date" value="'+pcEsc(draft.date||calDate)+'"></label><label>시간<input type="time" data-pmw-field="time" value="'+pcEsc(draft.time||'')+'"></label><label>내용<textarea data-pmw-field="text" rows="3">'+pcEsc(draft.text||'')+'</textarea></label><label>상태<select data-pmw-field="status">'+Object.entries(pcStatus).map(([k,v])=>'<option value="'+k+'" '+(draft.status===k?'selected':'')+'>'+pcEsc(v)+'</option>').join('')+'</select></label><label>시간선<select data-pmw-field="timeline">'+cal.timelines.map(t=>'<option value="'+pcEsc(t.id)+'" '+(draft.timeline===t.id?'selected':'')+'>'+pcEsc(t.name)+'</option>').join('')+'</select></label><div class="pmw-edit-actions"><button type="button" data-pmw-save>💾 저장</button><button type="button" data-pmw-cancel>취소</button></div>';
      inline.querySelector('[data-pmw-cancel]').onclick=()=>{inline.hidden=true;inline.innerHTML=''};
      inline.querySelector('[data-pmw-save]').onclick=()=>{
        if(event?.locked){alert('잠긴 일정입니다. 달력 관리에서 잠금을 해제해 주세요.');return}
        inline.querySelectorAll('[data-pmw-field]').forEach(field=>{draft[field.dataset.pmwField]=field.value});
        if(!draft.title.trim()){alert('일정 제목을 입력해 주세요.');return}
        if(isNew)cal.events.push(draft);else Object.assign(event,draft);
        calDate=draft.date;calTimeline=draft.timeline;calMonth=calDate.slice(0,7);calSave();applyTab();
      };
    };
    calendarPane.querySelectorAll('[data-pmw-timeline]').forEach(b=>b.onclick=()=>{calTimeline=b.dataset.pmwTimeline;applyTab()});
    calendarPane.querySelectorAll('[data-pc-day]').forEach(b=>b.onclick=()=>{calDate=b.dataset.pcDay;applyTab()});
    calendarPane.querySelectorAll('[data-pmw-month]').forEach(b=>b.onclick=()=>{const [y,m]=calMonth.split('-').map(Number);const d=new Date(y,m-1+(b.dataset.pmwMonth==='next'?1:-1),1);calMonth=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');calDate=calMonth+'-01';applyTab()});
    calendarPane.querySelector('[data-pmw-new]').onclick=()=>openInline(null);
    calendarPane.querySelectorAll('[data-pmw-edit]').forEach(b=>b.onclick=()=>openInline(cal.events.find(e=>e.id===b.dataset.pmwEdit)));
    calendarPane.querySelector('[data-pmw-compare]').onclick=()=>{
      const compare=cal.timelines.map(t=>{const ev=cal.events.filter(e=>e.timeline===t.id&&e.date===calDate);return t.name+': '+(ev.length?ev.map(e=>e.title+' ('+(pcStatus[e.status]||'미정')+')').join(', '):'미기록')}).join('\n');
      alert(calDate+' 시간선 비교\n\n'+compare);
    };
    calendarPane.querySelector('.pm-pc-widget-open').onclick=()=>{calendarTab='calendar';calEdit='';panelOpen=true;renderPanel()};
   }
  };
  line.after(calendarPane);
  tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>{window.__pmCalendarWidgetTab=b.dataset.pmwTab==='calendar'?n.id:null;window.__pmChecklistWidgetTab=b.dataset.pmwTab==='checklist'?n.id:null;renderWidgets()});
  applyTab();
 }
 const ta=$('textarea',el),readEl=$('.pm-widget-read',el),editActions=$('.pm-widget-edit-actions',el),editButton=$('[data-action="read-toggle"]',el);
 let editing=false;
 ta.value=n.text;ta.style.color=fg;readEl.innerHTML=highlightedHtml(n);
 const setEditing=on=>{editing=on;readEl.hidden=on;ta.hidden=!on;editActions.hidden=!on;editButton.textContent=on?'📖':'✏️';editButton.title=on?'읽기로 돌아가기':'위젯에서 내용 수정';if(on){ta.value=n.text;ta.focus()}else{readEl.innerHTML=highlightedHtml(n)}};
 el.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{
  const a=b.dataset.action;
  if(a==='read-toggle'){
   if(editing){if(ta.value!==n.text&&!confirm('저장하지 않은 수정 내용을 버릴까요?'))return;setEditing(false)}
   else{if(n.contentLocked){alert('내용 수정 잠금이 켜져 있어요. 📝 버튼으로 잠금을 해제해 주세요.');return}setEditing(true)}
   return;
  }
  if(a==='save-edit'){
   if(n.contentLocked){alert('내용 수정 잠금이 켜져 있어요.');return}
   if(ta.value!==n.text){const previous=n.text;update(n,{text:ta.value});if(saveFailed){n.text=previous;return}}
   setEditing(false);
   const editor=$('#pm-text',panel);if(editor&&selected===n.id&&document.activeElement!==editor)editor.value=n.text;
   return;
  }
  if(a==='cancel-edit'){if(ta.value!==n.text&&!confirm('수정 내용을 버릴까요?'))return;setEditing(false);return}
  if(editing&&ta.value!==n.text&&!confirm('저장하지 않은 수정 내용이 있어요. 계속할까요?'))return;
  if(a==='hide')update(n,{shown:false});
  if(a==='position')update(n,{positionLocked:!n.positionLocked});
  if(a==='content')update(n,{contentLocked:!n.contentLocked});
  if(a==='fold')update(n,{folded:true});
  render();
 });
 if(!n.positionLocked){attachDrag($('.pm-drag-handle',el),el,n,'move',false);const grip=$('.pm-resize',el);if(grip)attachDrag(grip,el,n,'resize',false)}
}
widgets.appendChild(el);
}}
function syncWidgets(){const expected=new Set(data.notes.filter(n=>n.shown).map(n=>n.id));const existing=[...widgets.querySelectorAll('.pm-widget')];if(existing.length!==expected.size||existing.some(el=>!expected.has(el.dataset.id))){renderWidgets();return}for(const el of existing){const n=noteById(el.dataset.id);if(!n)continue;const ta=$('textarea',el);if(ta&&document.activeElement!==ta&&ta.value!==n.text)ta.value=n.text;const readEl=$('.pm-widget-read',el);if(readEl)readEl.innerHTML=highlightedHtml(n);const title=$('.pm-widget-head strong',el);if(title)title.textContent=(n.emoji||'💌')+' '+n.title;if(!n.folded){const p=paperBackground(n.style);el.style.background=p.background;el.style.backgroundSize=p.backgroundSize}}}
// Touch Events are used explicitly for iOS STAY compatibility. Pointer Events handle mouse/pen.
function attachDrag(handle,el,n,kind,ignoreButtons){
  if(!handle)return;
  let active=null;
  const begin=(x,y,type,id)=>{
    if(active||n.positionLocked)return;
    const rect=el.getBoundingClientRect();
    active={type,id,x,y,left:rect.left,top:rect.top,width:rect.width,height:rect.height,moved:false};
  };
  const move=(x,y)=>{
    if(!active)return;
    const dx=x-active.x,dy=y-active.y;
    if(Math.abs(dx)+Math.abs(dy)>3)active.moved=true;
    if(kind==='move'){
      el.style.left=Math.max(0,Math.min(innerWidth-(n.folded?40:50),active.left+dx))+'px';
      el.style.top=Math.max(0,Math.min(innerHeight-(n.folded?40:40),active.top+dy))+'px';
    }else{
      el.style.width=Math.max(170,Math.min(innerWidth-active.left,active.width+dx))+'px';
      el.style.height=Math.max(120,Math.min(innerHeight-active.top,active.height+dy))+'px';
    }
  };
  const finish=()=>{
    if(!active)return;
    const changed=active.moved;active=null;
    if(changed){
      update(n,{x:parseFloat(el.style.left)||0,y:parseFloat(el.style.top)||0,...(n.folded?{}:{width:el.offsetWidth,height:el.offsetHeight})});saveDevicePos(n);
    }
  };
  handle.addEventListener('touchstart',e=>{
    if(ignoreButtons&&e.target.closest('button'))return;
    if(e.touches.length!==1)return;
    const t=e.changedTouches[0];begin(t.clientX,t.clientY,'touch',t.identifier);
  },{passive:true});
  handle.addEventListener('touchmove',e=>{
    if(!active||active.type!=='touch')return;
    const t=[...e.changedTouches].find(t=>t.identifier===active.id);
    if(!t)return;
    if(e.cancelable)e.preventDefault();
    move(t.clientX,t.clientY);
  },{passive:false});
  handle.addEventListener('touchend',e=>{
    if(active?.type==='touch'&&[...e.changedTouches].some(t=>t.identifier===active.id))finish();
  });
  handle.addEventListener('touchcancel',()=>finish());
  handle.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'||e.button!==0)return;
    if(ignoreButtons&&e.target.closest('button'))return;
    e.preventDefault();begin(e.clientX,e.clientY,'pointer',e.pointerId);
    try{handle.setPointerCapture(e.pointerId)}catch{}
  });
  handle.addEventListener('pointermove',e=>{
    if(active?.type==='pointer'&&active.id===e.pointerId)move(e.clientX,e.clientY);
  });
  handle.addEventListener('pointerup',e=>{if(active?.type==='pointer'&&active.id===e.pointerId)finish()});
  handle.addEventListener('pointercancel',()=>finish());
  if(handle.classList.contains('pm-drag-handle'))handle.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
}
function exportFile(){if(!current)return;const backup={format:'pocket-memo-backup',version:1,roomId:current,exportedAt:new Date().toISOString(),data};const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='PocketMemo-'+current.slice(0,24)+'-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
async function importFile(file){if(file.size>5*1024*1024){alert('백업 파일이 5MB를 초과해요.');return}let parsed;try{parsed=JSON.parse(await file.text())}catch{alert('JSON 파일을 읽을 수 없어요.');return}if(parsed?.format!=='pocket-memo-backup'||parsed.version!==1||!Array.isArray(parsed.data?.notes)||!Array.isArray(parsed.data?.folders)){alert('Pocket Memo v1 백업 파일이 아니에요.');return}if(parsed.roomId!==current){alert('이 백업은 다른 RP방의 파일이에요. 방별 분리를 위해 가져오지 않았어요.');return}const incoming=parsed.data;if(incoming.notes.length>10000||incoming.folders.length>1000){alert('백업 항목이 너무 많아요.');return}const duplicateCount=incoming.notes.filter(n=>data.notes.some(x=>x.id===n.id)).length;const preview='백업 미리보기\n현재 '+data.notes.length+'개 / 백업 '+incoming.notes.length+'개\n중복 ID '+duplicateCount+'개 / 새 메모 '+(incoming.notes.length-duplicateCount)+'개\n\n';const mode=prompt(preview+'백업 복원 방법을 선택해 주세요.\n1 = 기존 메모와 병합 (같은 ID는 기존 메모 유지)\n2 = 현재 방 메모를 백업으로 교체\n취소 = 복원하지 않음','1');if(mode!=='1'&&mode!=='2')return;if(mode==='2'&&!confirm('현재 방 메모가 백업 내용으로 교체됩니다. 계속할까요?'))return;
const normalize=n=>{const base=newNote();return {...base,...n,id:String(n.id||uid()),title:String(n.title||''),text:String(n.text||''),folder:String(n.folder||''),tags:Array.isArray(n.tags)?n.tags.map(String):[],style:{...base.style,...(n.style&&typeof n.style==='object'?n.style:{})},formats:{...base.formats,...(n.formats&&typeof n.formats==='object'?n.formats:{})},highlights:Array.isArray(n.highlights)?n.highlights.filter(h=>h&&typeof h.phrase==='string'&&(h.format||validHex(h.color))).slice(0,500):[],folded:!!n.folded,emoji:String(n.emoji||'💌'),shown:!!n.shown,positionLocked:!!n.positionLocked,contentLocked:!!n.contentLocked}};
const folders=incoming.folders.filter(f=>f&&typeof f.id==='string'&&typeof f.name==='string').map(f=>({id:f.id,name:f.name}));const notes=incoming.notes.filter(n=>n&&typeof n==='object').map(normalize);
const oldData=JSON.parse(JSON.stringify(data));if(mode==='2'){data={version:1,folders,notes}}else{const folderIds=new Set(data.folders.map(f=>f.id)),noteIds=new Set(data.notes.map(n=>n.id));for(const f of folders)if(!folderIds.has(f.id)){data.folders.push(f);folderIds.add(f.id)}for(const n of notes)if(!noteIds.has(n.id)){data.notes.push(n);noteIds.add(n.id)}}if(!persist()){data=oldData;alert('복원 저장에 실패했습니다. 기존 데이터를 유지합니다.');return}selected='';viewMode='read';render();alert('메모 복원이 완료됐어요.')}
// Independent launcher: layout-viewport coordinates, never follow another widget or composer.
const launcher=$('#pm-launch',root);
const launcherKey=PREFIX+'launcher-position:free:v1';
const legacyLauncherKey=PREFIX+'launcher-position:v3';
let launcherPosition=null,legacyLauncherPosition=null,launcherDrag=null,suppressLauncherClick=false;
function readLauncherPos(key){try{const p=JSON.parse(localStorage.getItem(key)||'null');return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?p:null}catch{return null}}
launcherPosition=readLauncherPos(launcherKey);legacyLauncherPosition=readLauncherPos(legacyLauncherKey);
function launcherLayout(){return {width:document.documentElement.clientWidth||innerWidth,height:document.documentElement.clientHeight||innerHeight}}
function launcherVisibleBounds(){const v=window.visualViewport,l=launcherLayout();return {left:v?.offsetLeft||0,top:v?.offsetTop||0,width:v?.width||l.width,height:v?.height||l.height};}
let launcherBounds=launcherLayout(),launcherPlaced=false;
function clampLauncher(x,y,b={left:0,top:0,...launcherBounds}){const w=launcher.offsetWidth||28,h=launcher.offsetHeight||28;return {x:Math.max(b.left+4,Math.min(b.left+b.width-w-4,x)),y:Math.max(b.top+4,Math.min(b.top+b.height-h-4,y))};}
function pmSceneExpanded(){return !!document.querySelector('[data-scene-comfort="expanded"]');}
function launcherEditing(){const e=document.activeElement;return !!(e&&(e.matches('textarea,input,[contenteditable=true]')||e.closest('[contenteditable=true]')));}
function launcherRectFits(r,b){return r.width>0&&r.height>0&&r.left>=b.left-1&&r.top>=b.top-1&&r.right<=b.left+b.width+1&&r.bottom<=b.top+b.height+1;}
function persistLauncherPosition(p){try{localStorage.setItem(launcherKey,JSON.stringify(p))}catch{}}
function chatComposer(){return [...document.querySelectorAll('.__chat_input_textarea[contenteditable=true],.tiptap.ProseMirror[contenteditable=true],[contenteditable=true][data-placeholder*=메시지],textarea[placeholder*=메시지]')].find(e=>e.getClientRects().length&&!root.contains(e)&&!e.closest('[role=dialog]'))}
// Protect the *rendered* composer shell, including its top HUD, send row,
 // and the band beneath a bottom-docked composer. Never modify native layers.
function pmComposerCover(){
 const v=launcherVisibleBounds(),c=chatComposer();
 if(!c)return {rect:null,nodes:[]};
 // Scene Controller's collapsed shell is visually absent; protect only
 // its actual visible reopen pill, rather than the hidden textarea.
 if(c.closest('[data-scene-folded]')){
   const pill=document.querySelector('.scene-write-pill');
   if(!pill||getComputedStyle(pill).visibility==='hidden'||!pill.getClientRects().length)return {rect:null,nodes:[]};
   const r=pill.getBoundingClientRect();
   return {rect:{top:r.top-8,left:r.left-8,right:r.right+8,bottom:r.bottom+8},nodes:[pill]};
 }
 const cr=c.getBoundingClientRect(),nodes=[c];
 let top=cr.top,left=cr.left,right=cr.right,bottom=cr.bottom;
 const maxHeight=Math.max(cr.height,Math.min(v.height*.76,Math.max(280,cr.height+300)));
 for(let e=c.parentElement,i=0;e&&e!==document.body&&e!==document.documentElement&&i<12;e=e.parentElement,i++){
   // The conversation's common ancestor is not an input overlay.
   if(e.matches('main,[role="log"],[data-message-group-id]')||e.querySelector('[data-message-group-id]'))break;
   const r=e.getBoundingClientRect(),st=getComputedStyle(e);
   if(!r.width||!r.height||r.height>maxHeight||st.display==='none'||st.visibility==='hidden')break;
   if(r.width+2<cr.width||r.height+2<cr.height)continue;
   nodes.push(e);top=Math.min(top,r.top);left=Math.min(left,r.left);right=Math.max(right,r.right);bottom=Math.max(bottom,r.bottom);
 }
 if(bottom<=v.top||top>=v.top+v.height||right<=v.left||left>=v.left+v.width)return {rect:null,nodes};
 // Cover the entire lower chat band if the composer is docked near the
 // viewport bottom. This includes adjacent HUD and safe-area controls.
 const docked=bottom>=v.top+v.height-Math.max(44,Math.min(90,v.height*.14));
 if(docked){left=v.left;right=v.left+v.width;bottom=v.top+v.height;}
 return {rect:{top:top-8,left:left-8,right:right+8,bottom:bottom+8},nodes};
}
function pmRectIntersects(a,b){return !!b&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;}
function chatAnchor(c){let best=c;const cr=c.getBoundingClientRect();for(let e=c.parentElement,i=0;e&&i<12;e=e.parentElement,i++){const r=e.getBoundingClientRect(),st=getComputedStyle(e);if(r.height>Math.max(420,cr.height+260)||r.width>cr.width+120)break;if(r.width>=cr.width&&r.height>=cr.height){best=e;if(parseFloat(st.borderTopWidth)>0&&parseFloat(st.borderRadius)>4)return e;}}return best;}
function pmLauncherMenuRect(e){if(!e?.isConnected||root.contains(e)||e.closest('[hidden],[inert],[aria-hidden="true"],[data-state="closed"]'))return null;const st=getComputedStyle(e);if(st.display==='none'||st.visibility!=='visible'||Number(st.opacity)===0||st.pointerEvents==='none')return null;const r=e.getBoundingClientRect(),w=document.documentElement.clientWidth||innerWidth,h=document.documentElement.clientHeight||innerHeight;if(Math.min(r.right,w)-Math.max(r.left,0)<24||Math.min(r.bottom,h)-Math.max(r.top,0)<24)return null;return r;}
function pmLauncherMenuOpen(){const html=document.documentElement,w=html.clientWidth||innerWidth;
 if([...document.querySelectorAll('dialog[open],[role="dialog"],[role="alertdialog"],[aria-modal="true"],[data-radix-dialog-content],[data-vaul-drawer]')].some(e=>{const r=pmLauncherMenuRect(e);return r&&r.width>=24&&r.height>=24;}))return true;
 // PC Base marks its own open overlay regions; a permanent desktop left sidebar is not a popup.
 if([...document.querySelectorAll('[data-cpb-region="right"][data-cpb-open],[data-cpb-region="left"][data-cpb-open]')].some(e=>pmLauncherMenuRect(e)))return true;
 const right='main .border-l.border-outline_tertiary,[data-cpb-region="right"],main [class*="w-[260px]"]';
 const isRight=e=>{const r=pmLauncherMenuRect(e);return r&&r.width>120&&r.height>=180&&r.left<w-100&&r.right>=w-32&&r.width<=Math.min(640,w*.98)&&!/^(MAIN|BODY|HTML)$/.test(e.tagName);};
 if([...document.querySelectorAll(right)].some(e=>isRight(e)&&/채팅방 설정|스토리 고급 설정|유저 사칭 방지|나의 크래커|키보드 단축키/.test(e.textContent||'')))return true;
 // Fallback for native menu class changes: require two exact menu labels and a right-edge panel.
 for(const label of document.querySelectorAll('main p,main span,main h2,main h3,main [role="heading"]')){if(label.childElementCount||! /^(스토리 고급 설정|나의 크래커|채팅방 설정)$/.test((label.textContent||'').trim()))continue;for(let e=label.parentElement,n=0;e&&n<8;n++,e=e.parentElement){if(e.matches('main')||e.querySelector('.__chat_input_textarea,[data-message-group-id]'))break;if(isRight(e)&&/유저 사칭 방지|상황 이미지 보기|키보드 단축키|유저 노트/.test(e.textContent||''))return true;}}
 if(w<=820&&[...document.querySelectorAll('.bg-sidebar,[data-crack-ui-mobile-chat-list-popover="1"],[data-crack-ui-chat-list-panel="1"]')].some(e=>{const r=pmLauncherMenuRect(e);return r&&r.width>120&&r.height>180&&r.left<32&&r.right>100&&!e.querySelector('.__chat_input_textarea');}))return true;
 return false;}
// CSS fixed offsets may differ from rendered coordinates under transformed site/theme containers.
function setLauncherXY(x,y){launcher.style.right='auto';launcher.style.bottom='auto';launcher.style.left=x+'px';launcher.style.top=y+'px';for(let i=0;i<3;i++){const r=launcher.getBoundingClientRect();if(!r.width||!r.height)break;const dx=x-r.left,dy=y-r.top;if(Math.abs(dx)<.5&&Math.abs(dy)<.5)break;launcher.style.left=(parseFloat(launcher.style.left)+dx)+'px';launcher.style.top=(parseFloat(launcher.style.top)+dy)+'px';}}
function placeLauncher(c){if(launcherDrag)return;const next=launcherLayout(),v=launcherVisibleBounds(),editing=launcherEditing();if(next.width!==launcherBounds.width&&!editing){launcherBounds=next;launcherPlaced=false;}
 if(!launcherPlaced){if(!launcherPosition){if(legacyLauncherPosition&&c){const a=chatAnchor(c).getBoundingClientRect();launcherPosition=clampLauncher(a.left+legacyLauncherPosition.x,a.top+legacyLauncherPosition.y);}else{launcherPosition=clampLauncher(launcherBounds.width-84,launcherBounds.height*.42);}persistLauncherPosition(launcherPosition);}
 const p=clampLauncher(launcherPosition.x,launcherPosition.y);setLauncherXY(p.x,p.y);launcherPlaced=true;}
 // Never chase the keyboard or pinch zoom. Recover only an actually unreachable launcher.
 if(editing||Math.abs((window.visualViewport?.scale||1)-1)>.02)return;
 const r=launcher.getBoundingClientRect();if(launcherRectFits(r,v))return;
 const p=clampLauncher(v.left+v.width-84,v.top+v.height*.42,v);setLauncherXY(p.x,p.y);
 const fixed=launcher.getBoundingClientRect();if(launcherRectFits(fixed,v)){launcherPosition={x:fixed.left,y:fixed.top};persistLauncherPosition(launcherPosition);}
}
function syncLauncherVisibility(){const c=chatComposer(),show=!!(room()&&current&&c&&!pmLauncherMenuOpen());if(show){if(launcher.style.display==='none')launcher.style.display='';placeLauncher(c);if(launcher.style.visibility==='hidden')launcher.style.visibility='';}else{if(launcherDrag){launcherDrag=null;suppressLauncherClick=true;}if(launcher.style.visibility!=='hidden')launcher.style.visibility='hidden';if(launcher.style.display!=='none')launcher.style.display='none';}archiveModule?.reflect();}
function launcherBegin(x,y,type,id){if(launcherDrag)return;const r=launcher.getBoundingClientRect();launcherDrag={x,y,left:r.left,top:r.top,type,id,moved:false};suppressLauncherClick=false;}
function launcherMove(x,y){const a=launcherDrag;if(!a)return;const dx=x-a.x,dy=y-a.y;if(Math.abs(dx)+Math.abs(dy)>5)a.moved=true;if(a.moved){const p=clampLauncher(a.left+dx,a.top+dy,launcherVisibleBounds());setLauncherXY(p.x,p.y);}}
function launcherFinish(){if(!launcherDrag)return;if(launcherDrag.moved){const r=launcher.getBoundingClientRect();launcherPosition={x:r.left,y:r.top};persistLauncherPosition(launcherPosition);suppressLauncherClick=true;}launcherDrag=null;}
launcher.addEventListener('touchstart',e=>{if(e.touches.length!==1)return;const t=e.changedTouches[0];launcherBegin(t.clientX,t.clientY,'touch',t.identifier)},{passive:true});
launcher.addEventListener('touchmove',e=>{if(launcherDrag?.type!=='touch')return;const t=[...e.changedTouches].find(t=>t.identifier===launcherDrag.id);if(!t)return;launcherMove(t.clientX,t.clientY);if(launcherDrag?.moved&&e.cancelable)e.preventDefault()},{passive:false});
launcher.addEventListener('touchend',e=>{if(launcherDrag?.type==='touch'&&[...e.changedTouches].some(t=>t.identifier===launcherDrag.id))launcherFinish()});
launcher.addEventListener('touchcancel',launcherFinish);
launcher.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0)return;launcherBegin(e.clientX,e.clientY,'pointer',e.pointerId);try{launcher.setPointerCapture(e.pointerId)}catch(err){}});
launcher.addEventListener('pointermove',e=>{if(launcherDrag?.type==='pointer'&&launcherDrag.id===e.pointerId)launcherMove(e.clientX,e.clientY)});
launcher.addEventListener('pointerup',e=>{if(launcherDrag?.type==='pointer'&&launcherDrag.id===e.pointerId)launcherFinish()});
launcher.addEventListener('pointercancel',launcherFinish);
launcher.addEventListener('click',e=>{
  if(suppressLauncherClick){suppressLauncherClick=false;e.preventDefault();return;}
  changeRoom();panelOpen=!panelOpen;renderPanel();
});
document.addEventListener('focusin',syncLauncherVisibility,true);
document.addEventListener('focusout',()=>setTimeout(syncLauncherVisibility,80),true);
window.addEventListener('resize',()=>{syncLauncherVisibility();renderWidgets()},{passive:true});
window.addEventListener('scroll',()=>{if(!archiveModule?.busy())syncLauncherVisibility()},{passive:true,capture:true});
window.addEventListener('orientationchange',syncLauncherVisibility,{passive:true});
window.visualViewport?.addEventListener('resize',syncLauncherVisibility,{passive:true});
window.visualViewport?.addEventListener('scroll',syncLauncherVisibility,{passive:true});

// Calendar data lives outside original Pocket Memo storage.
const PC_PREFIX='pocket-story-calendar:v2:room:';
let checklist={lists:[]},checklistSelected='',checklistFilter='',checklistTimeline='original',checklistWidgetEnabled=true;
const PM_CHECK_PREFIX='pocket-checklist:v1:room:';
function checkLoad(){checklist={lists:[],settings:{inMemo:true,separate:false}};try{const v=JSON.parse(localStorage.getItem(PM_CHECK_PREFIX+current)||'null');if(v&&Array.isArray(v.lists))checklist=v}catch(e){console.warn('[Pocket Checklist] read',e)}checklistSelected='';checklistTimeline=calTimeline||'original';checkCustomEmojis=checklist.customEmojis||[]}
function checkSave(){try{localStorage.setItem(PM_CHECK_PREFIX+current,JSON.stringify(checklist));return true}catch(e){alert('체크리스트 저장에 실패했어요. 저장 공간을 확인해 주세요.');return false}}
let cal={timelines:[{id:'original',name:'원래 시간선'}],events:[],settings:{weekStart:0,view:'month'}},calTimeline='original',calDate='',calMonth='',calEdit='',calEditTab='content',calFilter='',calWidgetShown=false;
const pcToday=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
function calLoad(){cal={timelines:[{id:'original',name:'원래 시간선'}],events:[],settings:{weekStart:0,view:'month'}};try{const x=JSON.parse(localStorage.getItem(PC_PREFIX+current)||'null');if(x&&Array.isArray(x.timelines)&&Array.isArray(x.events)&&x.timelines.length)cal=x;}catch(e){console.warn('[Story Calendar] load',e)}if(cal.settings.widgetFolded===undefined)cal.settings.widgetFolded=true;if(!cal.settings.widgetMode)cal.settings.widgetMode='companion';if(cal.settings.widgetInMemo===undefined)cal.settings.widgetInMemo=!!cal.settings.widgetShown&&cal.settings.widgetMode!=='independent';if(cal.settings.widgetSeparate===undefined)cal.settings.widgetSeparate=!!cal.settings.widgetShown&&cal.settings.widgetMode==='independent';calTimeline=cal.timelines.some(t=>t.id===calTimeline)?calTimeline:cal.timelines[0].id;calDate=pcToday();calMonth=calDate.slice(0,7);calEdit='';}
function calSave(){try{localStorage.setItem(PC_PREFIX+current,JSON.stringify(cal));return true}catch(e){alert('달력 저장에 실패했습니다. 저장 공간을 확인해 주세요.');return false}}
const pcEsc=v=>esc(String(v??''));
const pcEvents=()=>cal.events.filter(e=>e.timeline===calTimeline);
const pcEmojiDefaults=['💌','🎀','🌷','💍','💜','💕','🦋','🌙','⭐','🎂','🎁','📖','📍','🗓️','🕊️','🥀','🌸','🧸','🍀','☕','✈️','🏠','💐','✨'];
function pcEmojiChoices(){return [...new Set([...pcEmojiDefaults,...(cal.settings.customEmojis||[])])]}
function pcTimelineChips(){return `<div class="pc-timeline-chips">${cal.timelines.map(t=>`<button type="button" data-pc-timeline="${pcEsc(t.id)}" class="${t.id===calTimeline?'active':''}">${pcEsc(t.name)} ${t.id===calTimeline?'✓':''}</button>`).join('')}</div><div class="pm-muted">선택: ${pcEsc(cal.timelines.find(t=>t.id===calTimeline)?.name||'')} · 시간선별 일정은 서로 독립 저장</div>`}
const pcStatus={planned:'예정',ongoing:'진행 중',confirmed:'확정',done:'완료',unknown:'미정',cancelled:'취소',na:'해당 없음'};
function pcStyle(e){const s=e.style||{};return `background:${/^#[0-9a-f]{6}$/i.test(s.bg||'')?s.bg:'#fff8fe'};color:${/^#[0-9a-f]{6}$/i.test(s.fg||'')?s.fg:'#34264a'};border-radius:${Math.max(0,Math.min(30,Number(s.radius)||12))}px;font-size:${Math.max(11,Math.min(24,Number(s.fontSize)||14))}px;opacity:${Math.max(.3,Math.min(1,(Number(s.opacity)||100)/100))};${s.pattern==='dots'?'background-image:radial-gradient(#d5b9e155 1px,transparent 1px);background-size:13px 13px;':s.pattern==='lines'?'background-image:repeating-linear-gradient(0deg,transparent 0px,transparent 23px,#d5b9e155 24px);':''}`}
function pcDateEvents(day){return pcEvents().filter(e=>e.date===day).sort((a,b)=>(a.time||'').localeCompare(b.time||''))}
function pcCalendarBody(){const [year,month]=calMonth.split('-').map(Number);const first=new Date(year,month-1,1).getDay();const offset=(first-(Number(cal.settings.weekStart)||0)+7)%7;const days=new Date(year,month,0).getDate();const names=['일','월','화','수','목','금','토'];const header=Array.from({length:7},(_,i)=>`<span>${names[(i+(Number(cal.settings.weekStart)||0))%7]}</span>`).join('');const cells=Array.from({length:Math.ceil((offset+days)/7)*7},(_,i)=>{const d=i-offset+1;if(d<1||d>days)return '<span class="pc-empty"></span>';const date=calMonth+'-'+String(d).padStart(2,'0');const events=pcDateEvents(date).filter(e=>!e.hidden);return `<button class="pc-day ${date===calDate?'active':''}" data-pc-day="${date}"><b>${d}</b>${events.length?`<small>${events.slice(0,3).map(e=>pcEsc(e.emoji||'💌')).join('')}${events.length>3?'+':''}</small>`:''}</button>`}).join('');return `<div class="pc-week">${header}</div><div class="pc-days">${cells}</div>`}
function pcFormat(text,style){const fm=style.formats||{};let out=pcEsc(text);for(const key of ['==','**']){const f=fm[key]||{highlight:key==='==',bold:key==='**',underline:false,color:key==='=='?(style.highlight||'#FFE878'):'#D9C5FF'};let st='';if(f.highlight)st+='background:'+pcSafeColor(f.color,'#FFE878')+';';if(f.bold)st+='font-weight:700;';if(f.underline)st+='text-decoration:underline;';const rx=key==='=='?/==([^\n]+?)==/g:/\*\*([^\n]+?)\*\*/g;out=out.replace(rx,(_,v)=>'<span style="'+st+'">'+v+'</span>')}return out.replace(/__([^\n]+?)__/g,'<u>$1</u>')}
function pcLinkedChecklists(e){return checklist.lists.filter(l=>l.eventId===e.id);}
function pcLinkedCheckHtml(e){return `<div class="pm-row">${pcLinkedChecklists(e).map(l=>`<button type="button" data-pc-open-check="${pcEsc(l.id)}">☑️ ${pcEsc(l.title)} · ${(l.items||[]).filter(i=>i.done).length}/${(l.items||[]).length}</button>`).join('')}<button type="button" data-pc-new-check="${pcEsc(e.id)}">＋ 체크리스트</button></div>`;}
function pcOpenChecklist(l){if(!l)return;checklistTimeline=cal.timelines.some(t=>t.id===l.timeline)?l.timeline:cal.timelines[0].id;checklistSelected=l.id;checklistFilter='';checkEditorTab='content';checkCreating=false;checkEditingItem=-1;checkEditingTitle=false;checkItemEmojiPicker=false;calendarTab='checklist';panelOpen=true;renderPanel();panel.scrollTop=0;}
function pcEventCard(e){return `<div class="pc-event" style="${pcStyle(e)}"><div class="pm-row space"><strong style="color:${/^#[0-9a-f]{6}$/i.test(e.style?.titleColor||'')?e.style.titleColor:'#765591'}">${pcEsc(e.emoji||'💌')} ${pcEsc(e.title||'제목 없음')}</strong><span>${pcEsc(pcStatus[e.status]||'미정')}</span></div><div class="pm-muted">${pcEsc(e.date||'날짜 미정')} ${pcEsc(e.time||'')} ${pcEsc(e.category||'')} ${pcEsc((e.tags||[]).map(t=>'#'+t).join(' '))}</div><div style="white-space:pre-wrap;overflow-wrap:anywhere">${pcFormat(e.text||'',e.style||{})}</div>${pcLinkedCheckHtml(e)}<div class="pm-row"><button data-pc-edit="${pcEsc(e.id)}">✏️ 수정</button><button data-pc-copy="${pcEsc(e.id)}">복사</button><button data-pc-delete="${pcEsc(e.id)}">삭제</button></div></div>`}
function pcDecorationFields(e){const s=e.style||{};const fmt=s.formats||{};const palettes=['#FFE878','#F4BCD2','#D9C5FF','#BCE8D6','#B8D9FF','#F8D5B2'];const preview=(key)=>{const f=fmt[key]||{highlight:key==='==',bold:key==='**',underline:false,color:key==='=='?'#FFE878':'#D9C5FF'};let st='';if(f.highlight)st+='background:'+pcSafeColor(f.color,key==='=='?'#FFE878':'#D9C5FF')+';';if(f.bold)st+='font-weight:700;';if(f.underline)st+='text-decoration:underline;';return '<span style="'+st+'">머리카락 넘기기</span>'};const group=(key)=>{const f=fmt[key]||{highlight:key==='==',bold:key==='**',underline:false,color:key==='=='?'#FFE878':'#D9C5FF'};return `<div class="pm-format-group"><b>${key} 기호</b><div class="pm-row">${[['highlight','🖍️ 형광펜'],['bold','굵게'],['underline','밑줄']].map(([k,label])=>`<label class="pm-format-check"><input type="checkbox" data-pc-fmt="${key}" data-pc-fmt-key="${k}" ${f[k]?'checked':''}> ${label}</label>`).join('')}</div><div class="pm-muted">형광펜 색상</div><div class="pm-palette">${palettes.map(c=>`<button type="button" data-pc-fmt-color="${key}" data-pc-color="${c}" title="${c}" style="background:${c};${(f.color||'').toLowerCase()===c.toLowerCase()?'outline:2px solid #8255ad;outline-offset:2px':''}"></button>`).join('')}</div><div class="pm-row"><input type="color" data-pc-fmt-custom="${key}" value="${pcSafeColor(f.color,key==='=='?'#FFE878':'#D9C5FF')}"><span class="pm-muted">${pcEsc(f.color||'')}</span></div><div class="pm-muted">미리보기: ${preview(key)}</div></div>`};return `<div class="pm-muted">각 일정을 원하는 색으로 자유롭게 꾸밀 수 있어요 ♡</div><div class="pc-event" style="${pcStyle(e)}"><strong style="color:${pcSafeColor(s.titleColor,'#765591')}">${pcEsc(e.emoji||'💌')} ${pcEsc(e.title||'일정 미리보기')}</strong><div class="pm-muted">${pcEsc(e.date||'')} ${pcEsc(pcStatus[e.status]||'')}</div><div>${pcFormat(e.text||'==머리카락 넘기기==',s)}</div></div><label class="pm-label">🎨 일정 카드 색상</label><div class="pc-date-time"><label class="pm-label">배경색<input class="pm-input" type="color" data-pc-style="bg" value="${pcSafeColor(s.bg,'#fff8fe')}"></label><label class="pm-label">글씨색<input class="pm-input" type="color" data-pc-style="fg" value="${pcSafeColor(s.fg,'#34264a')}"></label></div><label class="pm-label">제목줄 색상<input class="pm-input" type="color" data-pc-style="titleColor" value="${pcSafeColor(s.titleColor,'#765591')}"></label><label class="pm-label">이모티콘 선택</label><div class="pc-emoji-list">${pcEmojiChoices().map(x=>`<button type="button" data-pc-emoji="${pcEsc(x)}" class="${e.emoji===x?'active':''}">${pcEsc(x)}</button>`).join('')}</div><div class="pm-row"><input class="pm-input" id="pc-custom-emoji" placeholder="직접 이모티콘 추가 (예: 🪻)"><button type="button" data-pc-action="emoji-add">＋ 추가</button></div><label class="pm-label">🖍️ 텍스트 강조 · 일정별 설정</label><div class="pm-muted">본문에 ==문구== 또는 **문구**를 입력하세요. 두 기호 모두 아래에서 원하는 서식을 복수 선택할 수 있어요.</div>${group('==')}${group('**')}<label class="pm-label">🔎 문구 입력으로 강조</label><div class="pm-row"><input class="pm-input" id="pc-mark-phrase" placeholder="예: 머리카락 넘기기" style="flex:1;min-width:110px"><select class="pm-input" id="pc-mark-kind" style="width:auto"><option value="==">== 설정 사용</option><option value="**">** 설정 사용</option></select><button type="button" data-pc-action="phrase-add">＋ 강조</button></div><div class="pm-muted">본문에 있는 같은 문구를 강조 기호로 감싸요.</div><label class="pm-label">글자 크기 (${Number(s.fontSize)||14}px)<input class="pm-input" type="range" min="11" max="24" data-pc-style="fontSize" value="${Number(s.fontSize)||14}"></label><label class="pm-label">투명도 (${Number(s.opacity)||100}%)<input class="pm-input" type="range" min="30" max="100" data-pc-style="opacity" value="${Number(s.opacity)||100}"></label><label class="pm-label">모서리<input class="pm-input" type="range" min="0" max="30" data-pc-style="radius" value="${Number(s.radius)||12}"></label>`}
function pcSafeColor(c,def){return /^#[0-9a-f]{6}$/i.test(c||'')?c:def}
function pcEditor(e){const s=e.style||{};const tab=`<div class="pm-tabs"><button data-pc-etab="content" class="${calEditTab==='content'?'active':''}">💌 내용·분류</button><button data-pc-etab="style" class="${calEditTab==='style'?'active':''}">🎨 꾸미기</button><button data-pc-etab="settings" class="${calEditTab==='settings'?'active':''}">🔒 설정</button></div>`;let fields='';if(calEditTab==='content')fields=`<label class="pm-label">제목</label><input class="pm-input" data-pc-field="title" value="${pcEsc(e.title)}" ${e.locked?'disabled':''}><div class="pc-date-time"><label class="pm-label">날짜<input class="pm-input" type="date" data-pc-field="date" value="${pcEsc(e.date)}" ${e.locked?'disabled':''}></label><label class="pm-label">시간<input class="pm-input" type="time" data-pc-field="time" value="${pcEsc(e.time)}" ${e.locked?'disabled':''}></label></div><label class="pm-label">상세 내용</label><textarea class="pm-input" rows="8" data-pc-field="text" ${e.locked?'disabled':''}>${pcEsc(e.text)}</textarea><label class="pm-label">분류</label><input class="pm-input" data-pc-field="category" value="${pcEsc(e.category)}" placeholder="결혼식, 약속, 사건 등"><label class="pm-label">태그 (쉼표 구분)</label><input class="pm-input" data-pc-field="tags" value="${pcEsc((e.tags||[]).join(', '))}"><label class="pm-label">시간선</label><select class="pm-input" data-pc-field="timeline">${cal.timelines.map(t=>`<option value="${pcEsc(t.id)}" ${t.id===e.timeline?'selected':''}>${pcEsc(t.name)}</option>`).join('')}</select><label class="pm-label">진행 상태</label><select class="pm-input" data-pc-field="status">${Object.entries(pcStatus).map(([k,v])=>`<option value="${k}" ${e.status===k?'selected':''}>${v}</option>`).join('')}</select>`;
if(calEditTab==='style')fields=pcDecorationFields(e);

if(calEditTab==='settings')fields=`<div class="pc-setting-card"><label class="pc-setting-row">🔒 일정 수정 잠금 <input type="checkbox" data-pc-field="locked" ${e.locked?'checked':''}></label><label class="pc-setting-row">📌 일정 고정 <input type="checkbox" data-pc-field="pinned" ${e.pinned?'checked':''}></label><label class="pc-setting-row">👁️ 달력에서 일정 숨기기 <input type="checkbox" data-pc-field="hidden" ${e.hidden?'checked':''}></label><label class="pc-setting-row">📅 위젯에서 일정 숨기기 <input type="checkbox" data-pc-field="widgetHidden" ${e.widgetHidden?'checked':''}></label></div><div class="pm-muted">잠금 상태에서는 일정 수정이 제한돼요. 잠금 해제는 여기서 할 수 있어요.</div><div class="pc-setting-card"><b>🎀 달력 위젯 공통 설정</b><label class="pc-setting-row">📅 메모 위젯 안에 달력 탭 표시 <input type="checkbox" id="pc-widget-enabled" ${cal.settings.widgetInMemo?'checked':''}></label><label class="pc-setting-row">🪟 별도 달력 위젯도 표시 (선택) <input type="checkbox" id="pc-widget-independent" ${cal.settings.widgetSeparate?'checked':''}></label><label class="pc-setting-row">🎀 리본처럼 접힌 상태로 시작 <input type="checkbox" id="pc-widget-folded" ${cal.settings.widgetFolded?'checked':''}></label><label class="pc-setting-row">🔑 위젯 위치·크기 잠금 <input type="checkbox" id="pc-widget-poslocked" ${cal.settings.widgetPositionLocked?'checked':''}></label></div>`;
return `<div class="pm-editor"><div class="pm-row space"><b>🎀 일정 편집</b><button data-pc-action="back">← 달력</button></div>${tab}${fields}<div class="pm-row"><button data-pc-action="save">💾 저장</button></div></div>`}
function renderCalendar(){panel.innerHTML=`<div class="pm-titlebar"><div class="pm-row space"><b class="pm-brand">🎀 포켓 메모</b><button data-pc-action="close">닫기 ×</button></div><div class="pm-muted">나만의 작은 기록장 ♡ · 자동 저장</div><div class="pm-lace">✿ ୨୧ ✿ ୨୧ ✿</div></div>${pmTabs('calendar')}<div class="pm-row space"><select class="pm-input" id="pc-timeline">${cal.timelines.map(t=>`<option value="${pcEsc(t.id)}" ${calTimeline===t.id?'selected':''}>${pcEsc(t.name)}</option>`).join('')}</select><button data-pc-action="timeline-add">＋ 시간선</button><button data-pc-action="timeline-rename">이름 변경</button></div>${pcTimelineChips()}${calEdit?pcEditor(cal.events.find(e=>e.id===calEdit)||{}):`<div class="pm-row space"><button data-pc-action="prev">‹ 이전</button><b>${pcEsc(calMonth)} </b><button data-pc-action="next">다음 ›</button></div>${pcCalendarBody()}<div class="pm-row space"><b>📅 ${pcEsc(calDate)}</b><button data-pc-action="new">＋ 새 일정</button></div><div class="pm-grid"><input class="pm-input" id="pc-filter" placeholder="🔎 일정·태그 검색" value="${pcEsc(calFilter)}"><select class="pm-input" id="pc-view"><option value="day" ${cal.settings.view!=='list'?'selected':''}>선택 날짜</option><option value="list" ${cal.settings.view==='list'?'selected':''}>시간선 전체 목록</option></select></div>${(cal.settings.view==='list'?pcEvents():pcDateEvents(calDate)).filter(e=>(e.title+' '+e.text+' '+(e.tags||[]).join(' ')).toLowerCase().includes(calFilter.toLowerCase())).sort((a,b)=>Number(b.pinned)-Number(a.pinned)||(a.date||'').localeCompare(b.date||'')||(a.time||'').localeCompare(b.time||'')).map(pcEventCard).join('')||'<p class="pm-muted">등록된 일정이 없어요. (미기록)</p>'}<div class="pm-row"><button data-pc-action="compare">🔀 같은 날짜 비교</button><label class="pc-widget-toggle"><input type="checkbox" id="pc-widget-enabled" ${cal.settings.widgetShown?'checked':''}> 📅 메모 위젯 안에 달력 탭 표시</label><label class="pc-widget-toggle"><input type="checkbox" id="pc-widget-independent" ${cal.settings.widgetSeparate?'checked':''}> 별도 달력 위젯도 표시</label><button data-pc-action="backup">⬇ 달력 백업</button><button data-pc-action="restore">⬆ 달력 복원</button></div><div class="pm-row"><label class="pm-label">시작 요일 <select id="pc-weekstart" class="pm-input"><option value="0" ${!cal.settings.weekStart?'selected':''}>일요일</option><option value="1" ${cal.settings.weekStart===1?'selected':''}>월요일</option></select></label></div>`}<input type="file" id="pc-import" accept=".json,application/json" hidden>`;bindCalendar()}
function pcNew(){return {id:uid(),timeline:calTimeline,title:'',date:calDate,time:'',text:'',category:'',tags:[],emoji:'💌',status:'planned',style:{bg:'#fff8fe',fg:'#34264a',fontSize:14,opacity:100,radius:12},locked:false,pinned:false}}
function pcExport(){const backup={format:'pocket-story-calendar-backup',version:2,roomId:current,exportedAt:new Date().toISOString(),data:cal};const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='PocketStoryCalendar-'+current.slice(0,20)+'-'+pcToday()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function pcCompare(){const msg=cal.timelines.map(t=>{const ev=cal.events.filter(e=>e.timeline===t.id&&e.date===calDate);return t.name+'\n'+(ev.length?ev.map(e=>'• '+(e.title||'제목 없음')+' ['+(pcStatus[e.status]||'미정')+']').join('\n'):'미기록')}).join('\n\n');alert(calDate+' 시간선 비교\n\n'+msg)}
function bindCalendar(){
 panel.querySelectorAll('[data-pc-open-check]').forEach(b=>b.onclick=()=>pcOpenChecklist(checklist.lists.find(l=>l.id===b.dataset.pcOpenCheck)));
 panel.querySelectorAll('[data-pc-new-check]').forEach(b=>b.onclick=()=>{const e=cal.events.find(x=>x.id===b.dataset.pcNewCheck);if(!e)return;const title=prompt('연결할 새 체크리스트 이름',e.title||'새 체크리스트');if(!title?.trim())return;const l={id:uid(),title:title.trim(),emoji:'☑️',timeline:e.timeline,eventId:e.id,items:[],formats:checkFmtDefaults()};checklist.lists.push(l);if(!checkSave()){checklist.lists=checklist.lists.filter(x=>x.id!==l.id);return;}pcOpenChecklist(l);});
 panel.querySelectorAll('[data-pc-tab]').forEach(b=>b.onclick=()=>{calendarTab=b.dataset.pcTab;renderPanel();panel.scrollTop=0});panel.querySelectorAll('[data-pc-timeline]').forEach(b=>b.onclick=()=>{calTimeline=b.dataset.pcTimeline;renderPanel();pcRenderWidget()});panel.querySelectorAll('[data-pc-emoji]').forEach(b=>b.onclick=()=>{const e=cal.events.find(x=>x.id===calEdit);if(!e||e.locked)return;e.emoji=b.dataset.pcEmoji;calSave();renderPanel()});panel.querySelectorAll('[data-pc-day]').forEach(b=>b.onclick=()=>{calDate=b.dataset.pcDay;renderPanel()});panel.querySelectorAll('[data-pc-edit]').forEach(b=>b.onclick=()=>{calEdit=b.dataset.pcEdit;calEditTab='content';renderPanel()});panel.querySelectorAll('[data-pc-copy]').forEach(b=>b.onclick=()=>{const e=cal.events.find(x=>x.id===b.dataset.pcCopy);if(!e)return;cal.events.push({...JSON.parse(JSON.stringify(e)),id:uid(),title:e.title+' (복사)',locked:false});calSave();renderPanel()});panel.querySelectorAll('[data-pc-delete]').forEach(b=>b.onclick=()=>{const e=cal.events.find(x=>x.id===b.dataset.pcDelete);if(!e||!confirm('이 일정을 삭제할까요?'))return;cal.events=cal.events.filter(x=>x.id!==e.id);calSave();renderPanel()});panel.querySelectorAll('[data-pc-etab]').forEach(b=>b.onclick=()=>{calEditTab=b.dataset.pcEtab;renderPanel()});panel.querySelectorAll('[data-pc-field]').forEach(el=>{el.onchange=()=>{const e=cal.events.find(x=>x.id===calEdit);if(!e)return;const f=el.dataset.pcField;if(e.locked&&f!=='locked')return;if(f==='tags')e.tags=el.value.split(',').map(x=>x.trim()).filter(Boolean);else if(['locked','pinned','hidden','widgetHidden'].includes(f))e[f]=el.checked;else e[f]=el.value;calSave();pcRenderWidget()}});panel.querySelectorAll('[data-pc-fmt]').forEach(el=>el.onchange=()=>{const e=cal.events.find(x=>x.id===calEdit);if(!e||e.locked)return;e.style=e.style||{};e.style.formats=e.style.formats||{};const k=el.dataset.pcFmt;const f=e.style.formats[k]||(e.style.formats[k]={highlight:k==='==',bold:k==='**',underline:false,color:k==='=='?'#FFE878':'#D9C5FF'});f[el.dataset.pcFmtKey]=el.checked;calSave();renderPanel()});panel.querySelectorAll('[data-pc-fmt-color],[data-pc-fmt-custom]').forEach(el=>{const fn=()=>{const e=cal.events.find(x=>x.id===calEdit);if(!e||e.locked)return;e.style=e.style||{};e.style.formats=e.style.formats||{};const k=el.dataset.pcFmtColor||el.dataset.pcFmtCustom;const f=e.style.formats[k]||(e.style.formats[k]={highlight:k==='==',bold:k==='**',underline:false});f.color=el.dataset.pcColor||el.value;calSave();renderPanel()};el.addEventListener('click',()=>{if(el.dataset.pcFmtColor)fn()});if(el.dataset.pcFmtCustom)el.addEventListener('change',fn)});panel.querySelectorAll('[data-pc-style]').forEach(el=>el.onchange=()=>{const e=cal.events.find(x=>x.id===calEdit);if(!e||e.locked)return;e.style=e.style||{};e.style[el.dataset.pcStyle]=el.value;calSave();renderPanel()});panel.querySelectorAll('[data-pc-action]').forEach(b=>b.onclick=()=>{const a=b.dataset.pcAction;if(a==='close'){panelOpen=false;renderPanel()}else if(a==='back'){calEdit='';renderPanel()}else if(a==='save'){calEdit='';calSave();renderPanel()}else if(a==='new'){const e=pcNew();cal.events.push(e);calEdit=e.id;calEditTab='content';calSave();renderPanel()}else if(a==='prev'||a==='next'){const [y,m]=calMonth.split('-').map(Number);const d=new Date(y,m-1+(a==='next'?1:-1),1);calMonth=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');calDate=calMonth+'-01';renderPanel()}else if(a==='timeline-add'){const name=prompt('새 시간선 이름 (예: 1차 회귀)');if(!name?.trim())return;const t={id:uid(),name:name.trim()};cal.timelines.push(t);calTimeline=t.id;calSave();pcRenderWidget();renderPanel()}else if(a==='timeline-rename'){const t=cal.timelines.find(x=>x.id===calTimeline);if(!t)return;const name=prompt('시간선 이름 변경',t.name);if(!name?.trim())return;t.name=name.trim();calSave();renderPanel()}else if(a==='phrase-add'){const e=cal.events.find(x=>x.id===calEdit);const phrase=panel.querySelector('#pc-mark-phrase')?.value.trim();const kind=panel.querySelector('#pc-mark-kind')?.value||'==';if(!e||e.locked||!phrase)return;const body=e.text||'';if(!body.includes(phrase)){alert('상세 내용에 해당 문구가 없습니다.');return}e.text=body.split(phrase).join(kind+phrase+kind);calSave();renderPanel()}else if(a==='emoji-add'){const v=panel.querySelector('#pc-custom-emoji')?.value.trim();if(!v)return;cal.settings.customEmojis=cal.settings.customEmojis||[];if(!cal.settings.customEmojis.includes(v))cal.settings.customEmojis.push(v);const e=cal.events.find(x=>x.id===calEdit);if(e&&!e.locked)e.emoji=v;calSave();renderPanel()}else if(a==='widget'){cal.settings.widgetShown=!cal.settings.widgetShown;calSave();renderWidgets();pcRenderWidget();renderPanel()}else if(a==='compare')pcCompare();else if(a==='backup')pcExport();else if(a==='restore')panel.querySelector('#pc-import').click()});const sel=panel.querySelector('#pc-timeline');if(sel)sel.onchange=()=>{calTimeline=sel.value;renderPanel()};const view=panel.querySelector('#pc-view');if(view)view.onchange=()=>{cal.settings.view=view.value;calSave();renderPanel()};const start=panel.querySelector('#pc-weekstart');if(start)start.onchange=()=>{cal.settings.weekStart=Number(start.value);calSave();renderPanel()};const f=panel.querySelector('#pc-filter');if(f)f.onchange=()=>{calFilter=f.value;renderPanel()};const foldInput=panel.querySelector('#pc-widget-folded');if(foldInput)foldInput.onchange=()=>{cal.settings.widgetFolded=foldInput.checked;calSave();pcRenderWidget()};const lockInput=panel.querySelector('#pc-widget-poslocked');if(lockInput)lockInput.onchange=()=>{cal.settings.widgetPositionLocked=lockInput.checked;calSave();pcRenderWidget()};const wEnabled=panel.querySelector('#pc-widget-enabled');if(wEnabled)wEnabled.onchange=()=>{cal.settings.widgetInMemo=wEnabled.checked;cal.settings.widgetShown=!!(cal.settings.widgetInMemo||cal.settings.widgetSeparate);calSave();renderWidgets();pcRenderWidget();renderPanel()};const wIndependent=panel.querySelector('#pc-widget-independent');if(wIndependent)wIndependent.onchange=()=>{cal.settings.widgetSeparate=wIndependent.checked;cal.settings.widgetShown=!!(cal.settings.widgetInMemo||cal.settings.widgetSeparate);calSave();renderWidgets();pcRenderWidget();renderPanel()};const imp=panel.querySelector('#pc-import');if(imp)imp.onchange=async()=>{const file=imp.files?.[0];if(!file)return;try{const x=JSON.parse(await file.text());if(x.format!=='pocket-story-calendar-backup'||!Array.isArray(x.data?.events)||!Array.isArray(x.data?.timelines))throw Error('달력 백업 파일이 아닙니다');if(x.roomId!==current&&!confirm('다른 채팅방에서 만든 백업입니다. 현재 방에 복원할까요?'))return;if(!confirm('현재 방의 달력 데이터를 백업 내용으로 교체합니다. 계속할까요?'))return;cal=x.data;calTimeline=cal.timelines[0]?.id||'original';calSave();renderPanel()}catch(e){alert('복원 실패: '+e.message)}}}

// Checklist: room-local, with independent or event-linked lists.
function pmCheckLists(){return checklist.lists.filter(x=>x.timeline===checklistTimeline)}
let checkEditorTab='content',checkCreating=false,checkEditingItem=-1,checkEditingTitle=false,checkCustomEmojis=[],checkItemEmojiPicker=false,checkContentDecorOpen=false;
const checkEmojiBase=['💌','🎀','🌷','💍','💜','💕','🦋','🌙','⭐','🎂','🎁','📖','📍','🗓️','🕊️','🥀','🌸','🧸','🍀','☕','✈️','🏠','💐','✨','🔎','🏥','📜','⚖️','🗝️'];
const checkFmtDefaults=()=>({'==':{highlight:true,bold:false,underline:false,color:'#FFE878'},'**':{highlight:false,bold:true,underline:false,color:'#D9C5FF'}});
function checkFormats(l){return {'==':{...checkFmtDefaults()['=='],...(l.formats?.['==']||{})},'**':{...checkFmtDefaults()['**'],...(l.formats?.['**']||{})}}}
function checkFormatText(text,l){const formats=checkFormats(l);return pcEsc(text).replace(/(==|\*\*)([^\n]+?)\1/g,(_,key,content)=>{const f=formats[key];let css='';if(f.highlight)css+='background:'+pcSafeColor(f.color,'#FFE878')+';';if(f.bold)css+='font-weight:700;';if(f.underline)css+='text-decoration:underline;text-underline-offset:2px;';return '<span style="'+css+'">'+content+'</span>'})}
function checkSelected(){return pmCheckLists().find(x=>x.id===checklistSelected)||pmCheckLists()[0]}
function pmCheckItemHtml(l){return (l.items||[]).map((it,i)=>`<div class="pm-check-item"><label><input type="checkbox" data-check-toggle="${pcEsc(l.id)}" data-check-index="${i}" ${it.done?'checked':''} ${l.locked?'disabled':''}> <span class="${it.done?'pm-check-done':''}">${it.emoji?pcEsc(it.emoji)+' ':''}${checkFormatText(it.text,l)}</span></label>${!l.locked?`<button type="button" data-check-edit-item="${i}" title="수정">✏️</button><button type="button" data-check-remove="${pcEsc(l.id)}" data-check-index="${i}" title="삭제">×</button>`:''}</div>${checkEditingItem===i&&!l.locked?`<div class="pm-check-item-editor"><div class="pm-row"><input class="pm-input pm-check-new-input" data-check-edit-value value="${pcEsc(it.text)}"><button data-check-action="save-item">저장</button><button data-check-action="cancel-item">취소</button></div><div class="pm-row"><button type="button" data-check-action="toggle-item-emoji">${it.emoji?pcEsc(it.emoji):'😀'} 항목 이모티콘 ${checkItemEmojiPicker?'▴':'▾'}</button>${it.emoji?'<button type="button" data-check-action="clear-item-emoji">이모티콘 제거</button>':''}</div>${checkItemEmojiPicker?`<div class="pc-emoji-list">${[...new Set([...checkEmojiBase,...checkCustomEmojis])].map(e=>`<button type="button" data-check-item-emoji="${pcEsc(e)}" class="${it.emoji===e?'active':''}">${pcEsc(e)}</button>`).join('')}</div><div class="pm-row"><input class="pm-input pm-check-new-input" data-check-item-custom-emoji placeholder="직접 이모티콘 추가 (예: 🧳)"><button type="button" data-check-action="add-item-emoji">＋ 추가</button></div>`:''}</div>`:''}`).join('')||'<div class="pm-muted">아직 항목이 없어요.</div>'}
function checkDecorHtml(l){const fm=checkFormats(l),pal=['#FFE878','#FFC0D5','#D9C5FF','#B9EBD5','#B9DEFF','#FFD4B2'];const fmtHtml=key=>{const f=fm[key];return `<div class="pm-format-group"><b>${key} 기호</b><div class="pm-row">${[['highlight','🖍️ 형광펜'],['bold','굵게'],['underline','밑줄']].map(([k,label])=>`<label class="pm-format-check"><input type="checkbox" data-check-format="${key}" data-check-prop="${k}" ${f[k]?'checked':''} ${l.locked?'disabled':''}> ${label}</label>`).join('')}</div><div class="pm-palette">${pal.map(c=>`<button type="button" data-check-color="${key}" data-check-color-value="${c}" style="background:${c};${f.color===c?'outline:2px solid #8255ad;outline-offset:2px':''}" ${l.locked?'disabled':''}></button>`).join('')}</div><label class="pm-label">형광펜 색상 <input type="color" data-check-custom-color="${key}" value="${pcSafeColor(f.color,'#FFE878')}" ${l.locked?'disabled':''}></label><div class="pm-muted">미리보기: ${checkFormatText(key+'머리카락 넘기기'+key,l)}</div></div>`};return `<label class="pm-label">이모티콘 선택</label><div class="pc-emoji-list">${[...new Set([...checkEmojiBase,...checkCustomEmojis])].map(e=>`<button type="button" data-check-emoji="${pcEsc(e)}" class="${l.emoji===e?'active':''}" ${l.locked?'disabled':''}>${pcEsc(e)}</button>`).join('')}</div><div class="pm-row"><input class="pm-input pm-check-new-input" data-check-custom-emoji placeholder="직접 이모티콘 추가 (예: 🪻)" ${l.locked?'disabled':''}><button data-check-action="add-emoji" ${l.locked?'disabled':''}>＋ 추가</button></div><label class="pm-label">🖍️ 텍스트 강조 · 목록별 설정</label><div class="pm-muted">항목에 ==문구== 또는 **문구**를 입력하면 선택한 강조 효과가 적용돼요.</div>${fmtHtml('==')}${fmtHtml('**')}<label class="pm-label">🔎 문구 입력으로 강조</label><div class="pm-row"><input class="pm-input pm-check-new-input" data-check-phrase placeholder="예: 목격자 진술" ${l.locked?'disabled':''}><select class="pm-input" data-check-phrase-kind style="width:auto"><option value="==">== 설정 사용</option><option value="**">** 설정 사용</option></select><button data-check-action="mark-phrase" ${l.locked?'disabled':''}>＋ 강조</button></div><div class="pm-muted">해당 목록의 항목에 포함된 같은 문구를 강조해요.</div>`}
function pmChecklistHtml(widget=false){
 if(!cal.timelines.some(t=>t.id===checklistTimeline))checklistTimeline=cal.timelines[0]?.id||'original';
 const lists=pmCheckLists().filter(x=>(!widget||!x.widgetHidden)&&(!checklistFilter||(x.title+' '+(x.items||[]).map(i=>i.text).join(' ')).toLowerCase().includes(checklistFilter.toLowerCase()))).sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned));
 const selected=lists.find(x=>x.id===checklistSelected)||lists[0];
 const timelines=cal.timelines.map(t=>`<option value="${pcEsc(t.id)}" ${t.id===checklistTimeline?'selected':''}>${pcEsc(t.name)}</option>`).join('');
 const linked=cal.events.find(e=>e.id===selected?.eventId);
 const options=(selected?.eventId&&!linked?`<option value="${pcEsc(selected.eventId)}" selected>기존 연결 일정 없음</option>`:'')+cal.timelines.map(t=>{const events=cal.events.filter(e=>e.timeline===t.id).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.time||'').localeCompare(String(b.time||'')));return events.length?`<optgroup label="${pcEsc(t.name)}">${events.map(e=>`<option value="${pcEsc(e.id)}" ${selected?.eventId===e.id?'selected':''}>${pcEsc((e.date||'날짜 미정')+' · '+(e.title||'제목 없음'))}</option>`).join('')}</optgroup>`:''}).join('');
 const done=selected?(selected.items||[]).filter(x=>x.done).length:0,total=selected?.items?.length||0;
 return `<div class="pm-row space"><b>☑️ 체크리스트</b><button type="button" data-check-action="new">＋ 새 목록</button></div>
 ${checkCreating?`<div class="pm-card"><label class="pm-label">새 체크리스트 이름</label><input class="pm-input" data-check-new-title placeholder="예: 실종 사건, 여행 준비"><div class="pm-row"><button data-check-action="save-new">💾 만들기</button><button data-check-action="cancel-new">취소</button></div></div>`:''}
 ${widget?'':`<div class="pm-row"><button type="button" data-check-action="backup">⬇ 체크리스트 백업</button><button type="button" data-check-action="restore">⬆ 체크리스트 복원</button><input type="file" accept=".json,application/json" data-check-import hidden></div>`}
 <label class="pm-label">시간선</label><select class="pm-input" data-check-timeline style="appearance:auto;-webkit-appearance:menulist;cursor:pointer;padding-right:28px">${timelines}</select><div class="pm-muted">📅 달력에 등록된 시간선 중 선택 · 시간선별 체크리스트 분리</div>
 ${widget?'':`<input class="pm-input" data-check-search placeholder="🔎 목록·항목 검색" value="${pcEsc(checklistFilter)}">`}
 <div class="pm-check-listbar">${lists.map(x=>`<button type="button" class="${x.id===selected?.id?'active':''}" data-check-select="${pcEsc(x.id)}">${pcEsc(x.emoji||'☑️')} ${pcEsc(x.title)}</button>`).join('')||'<span class="pm-muted">등록된 목록이 없어요.</span>'}</div>
 ${selected?`<div class="pm-card"><div class="pm-row space"><b>${pcEsc(selected.emoji||'☑️')} ${pcEsc(selected.title)}</b><span class="pm-muted">${done}/${total} 완료</span></div><div class="pm-check-progress"><div style="width:${total?done/total*100:0}%"></div></div>
 <div class="pm-muted">${selected.eventId?'📅 '+pcEsc(cal.events.find(e=>e.id===selected.eventId)?.title||'연결된 일정 없음'):'📝 독립형 체크리스트'}</div>
 ${widget?'':`<div class="pm-tabs"><button data-check-tab="content" class="${checkEditorTab==='content'?'active':''}">💌 내용·분류</button><button data-check-tab="style" class="${checkEditorTab==='style'?'active':''}">🎨 꾸미기</button><button data-check-tab="settings" class="${checkEditorTab==='settings'?'active':''}">🔐 설정</button></div>`}
 ${widget||checkEditorTab==='content'?`${pmCheckItemHtml(selected)}${!selected.locked?`<div class="pm-row"><input class="pm-input pm-check-new-input" data-check-new-input placeholder="새 항목 입력"><button type="button" data-check-action="add-item">＋ 추가</button></div>`:''}
 ${widget?'':`<div class="pm-row"><button type="button" data-check-action="toggle-content-decor" aria-expanded="${checkContentDecorOpen?'true':'false'}">🎨 이모티콘 · 텍스트 꾸미기 ${checkContentDecorOpen?'▴':'▾'}</button></div>${checkContentDecorOpen?`<div class="pm-check-inline-decor">${checkDecorHtml(selected)}</div>`:''}<label class="pm-label">달력 일정 연결 (선택)</label><select class="pm-input" data-check-event ${selected.locked?'disabled':''}><option value="">연결하지 않음</option>${options}</select><div class="pm-muted">${cal.events.length?'현재 채팅방의 모든 시간선 일정과 연결 가능':'등록된 달력 일정이 없어요. 달력에서 먼저 일정을 추가해 주세요.'}</div><div class="pm-row"><button type="button" data-check-action="open-calendar">${linked?'📅 연결 일정 보기':'📅 달력 열기'}</button></div><div class="pm-row"><button data-check-action="edit-title" ${selected.locked?'disabled':''}>✏️ 목록 이름</button><button data-check-action="delete">🗑️ 목록 삭제</button></div>${checkEditingTitle?`<div class="pm-row"><input class="pm-input pm-check-new-input" data-check-title-value value="${pcEsc(selected.title)}"><button data-check-action="save-title">저장</button><button data-check-action="cancel-title">취소</button></div>`:''}`}`:''}
 ${!widget&&checkEditorTab==='style'?checkDecorHtml(selected):''}
 ${!widget&&checkEditorTab==='settings'?`<label class="pm-switch">🔒 목록 수정 잠금 <input type="checkbox" data-check-setting="locked" ${selected.locked?'checked':''}></label><label class="pm-switch">📌 목록 상단 고정 <input type="checkbox" data-check-setting="pinned" ${selected.pinned?'checked':''}></label><label class="pm-switch">🙈 위젯에서 이 목록 숨기기 <input type="checkbox" data-check-setting="widgetHidden" ${selected.widgetHidden?'checked':''}></label><hr class="pm-separator"><b>🎀 체크리스트 위젯 공통 설정</b><label class="pm-switch">☑️ 메모 위젯 안에 체크 탭 표시 <input type="checkbox" data-check-global="inMemo" ${checklist.settings?.inMemo!==false?'checked':''}></label><label class="pm-switch">📋 별도 체크리스트 위젯 표시 (선택) <input type="checkbox" data-check-global="separate" ${checklist.settings?.separate?'checked':''}></label><label class="pm-switch">🎀 별도 위젯을 접힌 상태로 시작 <input type="checkbox" data-check-global="folded" ${checklist.settings?.folded?'checked':''}></label><label class="pm-switch">🔑 별도 위젯 위치·크기 잠금 <input type="checkbox" data-check-global="positionLocked" ${checklist.settings?.positionLocked?'checked':''}></label><div class="pm-muted">체크리스트를 숨겨도 저장된 목록은 삭제되지 않아요.</div>`:''}</div>`:''}
 ${widget?'<button type="button" data-check-action="open">체크리스트 관리 열기</button>':''}`;
}
function pmBindChecklist(host,widget=false){
 const repaint=()=>{if(widget){host.innerHTML=pmChecklistHtml(true);pmBindChecklist(host,true)}else renderPanel()};
 const chosen=()=>{const id=host.querySelector('[data-check-select].active')?.dataset.checkSelect;return checklist.lists.find(l=>l.id===id);};
 const timeline=host.querySelector('[data-check-timeline]');if(timeline)timeline.onchange=()=>{checklistTimeline=timeline.value;checklistSelected='';repaint()};
 const search=host.querySelector('[data-check-search]');if(search)search.oninput=()=>{checklistFilter=search.value;repaint();host.querySelector('[data-check-search]')?.focus()};
 host.querySelectorAll('[data-check-select]').forEach(b=>b.onclick=()=>{checklistSelected=b.dataset.checkSelect;checkEditingItem=-1;checkItemEmojiPicker=false;checkEditorTab='content';repaint()});
 host.querySelectorAll('[data-check-tab]').forEach(b=>b.onclick=()=>{checkEditorTab=b.dataset.checkTab;repaint()});
 host.querySelectorAll('[data-check-toggle]').forEach(b=>b.onchange=()=>{const l=checklist.lists.find(x=>x.id===b.dataset.checkToggle);const item=l?.items?.[Number(b.dataset.checkIndex)];if(!item||l.locked)return;item.done=b.checked;checkSave();repaint()});
 host.querySelectorAll('[data-check-edit-item]').forEach(b=>b.onclick=()=>{checkEditingItem=Number(b.dataset.checkEditItem);checkItemEmojiPicker=false;repaint();host.querySelector('[data-check-edit-value]')?.focus()});
 host.querySelectorAll('[data-check-remove]').forEach(b=>b.onclick=()=>{const l=checklist.lists.find(x=>x.id===b.dataset.checkRemove);if(!l||l.locked)return;l.items.splice(Number(b.dataset.checkIndex),1);checkSave();repaint()});
 host.querySelectorAll('[data-check-item-emoji]').forEach(b=>b.onclick=()=>{const l=chosen(),it=l?.items?.[checkEditingItem];if(!it||l.locked)return;it.emoji=b.dataset.checkItemEmoji;checkSave();repaint()});
 const event=host.querySelector('[data-check-event]');if(event)event.onchange=()=>{const l=chosen();if(!l||l.locked)return;const prev=l.eventId;if(event.value&&!cal.events.some(e=>e.id===event.value))return;l.eventId=event.value;if(!checkSave())l.eventId=prev;repaint()};
 host.querySelectorAll('[data-check-setting]').forEach(e=>e.onchange=()=>{const l=chosen();if(!l)return;l[e.dataset.checkSetting]=e.checked;checkSave();repaint()});
 host.querySelectorAll('[data-check-global]').forEach(e=>e.onchange=()=>{checklist.settings=checklist.settings||{};checklist.settings[e.dataset.checkGlobal]=e.checked;checkSave();renderWidgets();checkRenderSeparateWidget();repaint()});
 host.querySelectorAll('[data-check-emoji]').forEach(b=>b.onclick=()=>{const l=chosen();if(!l||l.locked)return;l.emoji=b.dataset.checkEmoji;checkSave();repaint()});
 host.querySelectorAll('[data-check-format]').forEach(e=>e.onchange=()=>{const l=chosen();if(!l||l.locked)return;l.formats=checkFormats(l);l.formats[e.dataset.checkFormat][e.dataset.checkProp]=e.checked;checkSave();repaint()});
 host.querySelectorAll('[data-check-color]').forEach(e=>e.onclick=()=>{const l=chosen();if(!l||l.locked)return;l.formats=checkFormats(l);l.formats[e.dataset.checkColor].color=e.dataset.checkColorValue;checkSave();repaint()});
 host.querySelectorAll('[data-check-custom-color]').forEach(e=>e.oninput=()=>{const l=chosen();if(!l||l.locked)return;l.formats=checkFormats(l);l.formats[e.dataset.checkCustomColor].color=e.value;checkSave()});
 host.querySelectorAll('[data-check-action]').forEach(b=>b.onclick=()=>{const a=b.dataset.checkAction,l=chosen();
 if(a==='toggle-content-decor'){checkContentDecorOpen=!checkContentDecorOpen;repaint()}
 else if(a==='new'){checkCreating=true;repaint();host.querySelector('[data-check-new-title]')?.focus()}
 else if(a==='cancel-new'){checkCreating=false;repaint()}
 else if(a==='save-new'){const v=host.querySelector('[data-check-new-title]')?.value.trim();if(!v)return;const x={id:uid(),title:v,emoji:'☑️',timeline:checklistTimeline,eventId:'',items:[],formats:checkFmtDefaults()};checklist.lists.push(x);checklistSelected=x.id;checkCreating=false;checkEditorTab='content';checkSave();repaint()}
 else if(a==='add-item'){const input=host.querySelector('[data-check-new-input]');const v=input?.value.trim();if(!l||l.locked||!v)return;l.items.push({id:uid(),text:v,done:false});checkSave();repaint()}
 else if(a==='toggle-item-emoji'){checkItemEmojiPicker=!checkItemEmojiPicker;repaint()}
 else if(a==='clear-item-emoji'){const it=l?.items?.[checkEditingItem];if(!it||l.locked)return;delete it.emoji;checkSave();repaint()}
 else if(a==='add-item-emoji'){const v=host.querySelector('[data-check-item-custom-emoji]')?.value.trim(),it=l?.items?.[checkEditingItem];if(!v||!it||l.locked)return;checkCustomEmojis=[...new Set([...checkCustomEmojis,v])];checklist.customEmojis=checkCustomEmojis;it.emoji=v;checkSave();repaint()}
 else if(a==='save-item'){const v=host.querySelector('[data-check-edit-value]')?.value.trim();if(!l||l.locked||!v||!l.items[checkEditingItem])return;l.items[checkEditingItem].text=v;checkEditingItem=-1;checkItemEmojiPicker=false;checkSave();repaint()}
 else if(a==='cancel-item'){checkEditingItem=-1;checkItemEmojiPicker=false;repaint()}
 else if(a==='edit-title'){checkEditingTitle=true;repaint()}
 else if(a==='save-title'){const v=host.querySelector('[data-check-title-value]')?.value.trim();if(!l||l.locked||!v)return;l.title=v;checkEditingTitle=false;checkSave();repaint()}
 else if(a==='cancel-title'){checkEditingTitle=false;repaint()}
 else if(a==='delete'){if(!l||l.locked||!confirm('이 체크리스트를 삭제할까요?'))return;checklist.lists=checklist.lists.filter(x=>x.id!==l.id);checklistSelected='';checkSave();repaint()}
 else if(a==='add-emoji'){const v=host.querySelector('[data-check-custom-emoji]')?.value.trim();if(!v||!l||l.locked)return;checkCustomEmojis=[...new Set([...checkCustomEmojis,v])];checklist.customEmojis=checkCustomEmojis;l.emoji=v;checkSave();repaint()}
 else if(a==='mark-phrase'){const phrase=host.querySelector('[data-check-phrase]')?.value.trim();const kind=host.querySelector('[data-check-phrase-kind]')?.value;if(!phrase||!l||l.locked)return;let count=0;for(const it of l.items){if(it.text.includes(phrase)&&!it.text.includes(kind+phrase+kind)){it.text=it.text.split(phrase).join(kind+phrase+kind);count++}}if(!count){alert('일치하는 문구가 없거나 이미 강조되어 있어요.');return}checkSave();repaint()}
 else if(a==='backup'){const blob=new Blob([JSON.stringify({format:'pocket-checklist-backup',version:1,roomId:current,data:checklist},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='PocketChecklist-'+current.slice(0,20)+'-'+pcToday()+'.json';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
 else if(a==='restore'){host.querySelector('[data-check-import]')?.click()}
 else if(a==='open-calendar'){const e=cal.events.find(x=>x.id===l?.eventId);calTimeline=e?.timeline||checklistTimeline;calEdit='';if(e?.date){calDate=e.date;calMonth=e.date.slice(0,7)}calFilter='';calendarTab='calendar';panelOpen=true;renderPanel();panel.scrollTop=0;}
 else if(a==='open'){calendarTab='checklist';panelOpen=true;renderPanel()}
 });
 const file=host.querySelector('[data-check-import]');if(file)file.onchange=async()=>{const f=file.files?.[0];if(!f)return;try{const v=JSON.parse(await f.text());if(v.format!=='pocket-checklist-backup'||!Array.isArray(v.data?.lists))throw Error('형식 오류');if(!confirm('현재 체크리스트를 백업 파일 내용으로 교체할까요? 먼저 현재 목록을 백업해 주세요.'))return;checklist=v.data;checklistSelected='';checkSave();repaint()}catch(e){alert('올바른 체크리스트 백업 파일이 아니에요.')}};
 for(const [selector,action] of [['[data-check-new-input]','add-item'],['[data-check-new-title]','save-new'],['[data-check-edit-value]','save-item'],['[data-check-title-value]','save-title']]){const el=host.querySelector(selector);if(el)el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();host.querySelector('[data-check-action="'+action+'"]')?.click()}}}
}
function renderChecklist(){panel.innerHTML=`<div class="pm-titlebar"><div class="pm-row space"><b class="pm-brand">🎀 포켓 메모</b><button type="button" data-check-close>닫기 ×</button></div><div class="pm-muted">나만의 작은 기록장 ♡ · 자동 저장</div></div>${pmTabs('checklist')}${pmChecklistHtml(false)}`;panel.querySelector('[data-check-close]').onclick=()=>{panelOpen=false;renderPanel()};panel.querySelectorAll('[data-pc-tab]').forEach(b=>b.onclick=()=>{calendarTab=b.dataset.pcTab;renderPanel();panel.scrollTop=0});pmBindChecklist(panel,false)}
function checkRenderSeparateWidget(){let el=document.getElementById('pm-check-separate');if(!current||!checklist.settings?.separate){el?.remove();return}if(!el){el=document.createElement('section');el.id='pm-check-separate';document.body.appendChild(el)}const folded=!!checklist.settings.folded;el.className='pm-check-separate-widget';el.style.cssText='position:fixed;left:'+(checklist.settings.x??24)+'px;top:'+(checklist.settings.y??160)+'px;width:'+(folded?'48px':(checklist.settings.width??300)+'px')+';height:'+(folded?'48px':(checklist.settings.height??350)+'px')+';z-index:2147483002;background:#fffafd;border:1px solid #d8c3ed;border-radius:15px;box-shadow:0 6px 25px #0003;overflow:auto;padding:10px;';el.innerHTML=folded?'<button type="button" data-check-unfold>☑️</button>':'<div class="pm-row space"><b>☑️ 체크리스트</b><button type="button" data-check-fold>🎀 접기</button></div><div data-check-separate-body>'+pmChecklistHtml(true)+'</div><div data-check-resize style="height:14px;cursor:nwse-resize;text-align:right">◢</div>';
 const fold=el.querySelector('[data-check-fold],[data-check-unfold]');if(fold)fold.onclick=()=>{checklist.settings.folded=!folded;checkSave();checkRenderSeparateWidget()};const body=el.querySelector('[data-check-separate-body]');if(body)pmBindChecklist(body,true);
 if(!checklist.settings.positionLocked){const head=el.querySelector('b');if(head){head.style.cursor='move';head.onpointerdown=e=>{if(e.button!==0)return;const x=e.clientX,y=e.clientY,l=el.offsetLeft,t=el.offsetTop;head.setPointerCapture(e.pointerId);head.onpointermove=ev=>{el.style.left=Math.max(0,l+ev.clientX-x)+'px';el.style.top=Math.max(0,t+ev.clientY-y)+'px'};head.onpointerup=()=>{head.onpointermove=null;checklist.settings.x=el.offsetLeft;checklist.settings.y=el.offsetTop;checkSave()}}}const grip=el.querySelector('[data-check-resize]');if(grip)grip.onpointerdown=e=>{const x=e.clientX,y=e.clientY,w=el.offsetWidth,h=el.offsetHeight;grip.setPointerCapture(e.pointerId);grip.onpointermove=ev=>{el.style.width=Math.max(220,w+ev.clientX-x)+'px';el.style.height=Math.max(180,h+ev.clientY-y)+'px'};grip.onpointerup=()=>{grip.onpointermove=null;checklist.settings.width=el.offsetWidth;checklist.settings.height=el.offsetHeight;checkSave()}}}
}

function pcRenderWidget(){
 let el=document.getElementById('pc-calendar-widget');
 const settings=cal.settings||{};
 // A companion calendar follows the visibility of the original memo widget.
 const memoVisible=!!widgets.querySelector('.pm-widget:not([hidden])');
 if(!settings.widgetShown||!current||!settings.widgetSeparate){if(el)el.remove();return}
 if(!el){el=document.createElement('section');el.id='pc-calendar-widget';document.body.appendChild(el)}
 const folded=!!settings.widgetFolded;
 el.classList.toggle('pcw-folded',folded);
 el.classList.toggle('pcw-position-locked',!!settings.widgetPositionLocked);
 const t=cal.timelines.find(x=>x.id===calTimeline);
 const list=pcDateEvents(calDate).filter(e=>!e.widgetHidden&&!e.hidden);
 const timelineTabs=cal.timelines.map(t=>`<button type="button" data-pcw-timeline="${pcEsc(t.id)}" class="${calTimeline===t.id?'active':''}">${pcEsc(t.name)}</button>`).join('');
 const timelineCompare=cal.timelines.map(t=>{const events=cal.events.filter(e=>e.timeline===t.id&&e.date===calDate&&!e.hidden&&!e.widgetHidden);return `<div class="pcw-compare-row"><b>${pcEsc(t.name)}</b><span>${events.length?events.map(e=>pcEsc((e.emoji||'💌')+' '+(e.title||'제목 없음')+' · '+(pcStatus[e.status]||'미정'))).join('<br>'):'미기록'}</span></div>`}).join('');
 el.innerHTML=`<div class="pcw-head"><b>📅 ${pcEsc(t?.name||'달력')}</b><div class="pcw-actions"><button type="button" id="pcw-fold" title="접기/펼치기">${folded?'📅':'▾'}</button><button type="button" id="pcw-open" title="달력 관리창 열기">${folded?'':'✏️'}</button><button type="button" id="pcw-lock" title="위치·크기 잠금">${settings.widgetPositionLocked?'🔒':'🔓'}</button><button type="button" id="pcw-close" title="위젯 숨기기">×</button></div></div>${folded?'':`<div class="pcw-content"><div class="pcw-timelines">${timelineTabs}</div><div class="pcw-date">${pcEsc(calDate)}</div><div class="pcw-month">${pcCalendarBody()}</div><details class="pcw-compare"><summary>🔀 같은 날짜 시간선 비교</summary>${timelineCompare}</details>${list.map(e=>`<div class="pcw-item">${pcEsc(e.emoji||'💌')} ${pcEsc(e.title||'제목 없음')} · ${pcEsc(pcStatus[e.status]||'미정')}</div>`).join('')||'<div class="pcw-item">미기록</div>'}</div>`}${settings.widgetPositionLocked?'':'<span class="pcw-resize" title="크기 조절"></span>'}`;
 el.querySelectorAll('[data-pc-day]').forEach(b=>b.onclick=()=>{calDate=b.dataset.pcDay;pcRenderWidget()});
 el.querySelectorAll('[data-pcw-timeline]').forEach(b=>b.onclick=()=>{calTimeline=b.dataset.pcwTimeline;pcRenderWidget()});
 let pcwDragged=false;
 el.querySelector('#pcw-fold').onclick=ev=>{ev.stopPropagation();if(pcwDragged){pcwDragged=false;return}settings.widgetFolded=!settings.widgetFolded;calSave();pcRenderWidget()};
 // Folded launcher: drag anywhere on the icon; a stationary tap still expands it.
 if(folded&&!settings.widgetPositionLocked){
   const foldBtn=el.querySelector('#pcw-fold');
   foldBtn.style.touchAction='none';
   foldBtn.onpointerdown=ev=>{
     if(ev.button!==0&&ev.pointerType==='mouse')return;
     const startX=ev.clientX,startY=ev.clientY,rect=el.getBoundingClientRect(),left=rect.left,top=rect.top;
     let moved=false;
     foldBtn.setPointerCapture(ev.pointerId);
     foldBtn.onpointermove=e=>{
       if(!foldBtn.hasPointerCapture(e.pointerId))return;
       if(Math.hypot(e.clientX-startX,e.clientY-startY)>5)moved=true;
       if(!moved)return;
       pcwDragged=true;
       el.style.left=Math.max(0,Math.min(innerWidth-40,left+e.clientX-startX))+'px';
       el.style.top=Math.max(0,Math.min(innerHeight-40,top+e.clientY-startY))+'px';
       el.style.right='auto';
     };
     foldBtn.onpointerup=e=>{
       foldBtn.onpointermove=null;foldBtn.onpointerup=null;
       if(moved){settings.widgetPos={left:el.style.left,top:el.style.top};calSave();setTimeout(()=>{pcwDragged=false},350)}
     };
   };
 }
 el.querySelector('#pcw-open').onclick=()=>{calendarTab='calendar';calEdit='';panelOpen=true;render()};
 el.querySelector('#pcw-lock').onclick=()=>{settings.widgetPositionLocked=!settings.widgetPositionLocked;calSave();pcRenderWidget()};
 el.querySelector('#pcw-close').onclick=()=>{settings.widgetShown=false;calSave();pcRenderWidget()};
 const head=el.querySelector('.pcw-head');
 head.onpointerdown=ev=>{if(ev.target.closest('button')||settings.widgetPositionLocked)return;const x=ev.clientX,y=ev.clientY,r=el.getBoundingClientRect(),sx=r.left,sy=r.top;head.setPointerCapture(ev.pointerId);head.onpointermove=e=>{if(!head.hasPointerCapture(e.pointerId))return;el.style.left=Math.max(0,Math.min(innerWidth-45,sx+e.clientX-x))+'px';el.style.top=Math.max(0,Math.min(innerHeight-45,sy+e.clientY-y))+'px';el.style.right='auto'};head.onpointerup=()=>{head.onpointermove=null;settings.widgetPos={left:el.style.left,top:el.style.top};calSave()}};
 const handle=el.querySelector('.pcw-resize');if(handle)handle.onpointerdown=ev=>{ev.preventDefault();ev.stopPropagation();const x=ev.clientX,y=ev.clientY,r=el.getBoundingClientRect(),w=r.width,h=r.height;handle.setPointerCapture(ev.pointerId);handle.onpointermove=e=>{if(!handle.hasPointerCapture(e.pointerId))return;el.style.width=Math.max(190,Math.min(innerWidth-20,w+e.clientX-x))+'px';el.style.height=Math.max(150,Math.min(innerHeight-30,h+e.clientY-y))+'px'};handle.onpointerup=()=>{handle.onpointermove=null;settings.widgetSize={width:el.style.width,height:el.style.height};calSave()}};
 if(settings.widgetPos){el.style.left=settings.widgetPos.left;el.style.top=settings.widgetPos.top;el.style.right='auto'}
 if(settings.widgetSize&&!folded){el.style.width=settings.widgetSize.width;el.style.height=settings.widgetSize.height}
}
// Keep the companion widget in sync when a memo is opened, hidden or folded.
let pcWidgetRefreshQueued=false;
new MutationObserver(()=>{if(pcWidgetRefreshQueued)return;pcWidgetRefreshQueued=true;queueMicrotask(()=>{pcWidgetRefreshQueued=false;const shouldShow=!!cal.settings?.widgetShown&&!!cal.settings.widgetSeparate;if(shouldShow!==!!document.getElementById('pc-calendar-widget'))pcRenderWidget()})}).observe(widgets,{childList:true,subtree:false});
const checkCss=document.createElement('style');checkCss.textContent=`#pm-panel .pc-emoji-list{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}#pm-panel .pc-emoji-list button.active{background:#e5cff5;border:2px solid #9a6cb7}#pm-check-separate .pm-check-item{font-size:13px}#pm-check-separate button{border:1px solid #d5bfe8;border-radius:9px;padding:5px;background:#f5edfc;color:#59367d}#pm-check-separate .pm-input{border:1px solid #d2bee3;border-radius:9px;padding:8px;max-width:100%}#pm-check-separate .pm-check-listbar{display:flex;gap:5px;overflow:auto}#pm-check-separate .pm-check-listbar button{flex:none}#pm-panel .pm-check-listbar,.pm-pc-widget-calendar .pm-check-listbar{display:flex;gap:5px;overflow-x:auto;padding:7px 0}#pm-panel .pm-check-listbar button,.pm-pc-widget-calendar .pm-check-listbar button{flex:none}#pm-panel .pm-check-listbar button.active,.pm-pc-widget-calendar .pm-check-listbar button.active{background:#d8b8e5;color:#342342}.pm-check-item{display:flex;align-items:center;gap:4px;padding:6px 0;border-bottom:1px solid #eee3f5}.pm-check-item label{flex:1;display:flex;gap:6px;align-items:center;min-width:0;overflow-wrap:anywhere}.pm-check-item input{accent-color:#a58acb}.pm-check-item button{padding:3px 6px!important;min-height:25px!important}.pm-check-done{text-decoration:line-through;opacity:.55}.pm-check-progress{height:7px;background:#eee5f5;border-radius:10px;overflow:hidden;margin:8px 0}.pm-check-progress>div{height:100%;background:#a58acb;transition:width .15s}.pm-check-new-input{flex:1;min-width:100px;width:100px!important}.pm-pc-widget-calendar .pm-input{max-width:100%}.pm-pc-widget-tabs button{flex:1}`;document.head.appendChild(checkCss);
const pcCss=document.createElement('style');pcCss.textContent=`#pm-panel .pc-switch{display:flex;gap:8px;margin:10px 0 14px}#pm-panel .pc-switch button{flex:1;padding:11px 8px;border-radius:14px;border:1px solid #b99cbd;background:#f7eef9;color:#5c426a;font-weight:700}#pm-panel .pc-switch button.active{background:#d8b8e5;color:#342342}#pm-panel .pc-week,#pm-panel .pc-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;text-align:center}#pm-panel .pc-week{margin-top:10px;color:#95789e;font-size:12px}#pm-panel .pc-day{min-width:0;min-height:48px;padding:3px 1px;border:1px solid #e9d9ed;border-radius:9px;background:#fff9fe;color:#493454;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px}#pm-panel .pc-day.active{border:2px solid #b17bce;background:#f0e2fa}#pm-panel .pc-day small{font-size:10px;overflow:hidden;max-width:100%}#pm-panel .pc-empty{min-height:48px}#pm-panel .pc-event{border:1px solid #dbc4e3;padding:12px;margin:10px 0;overflow-wrap:anywhere}#pm-panel .pc-event .pm-muted{margin:6px 0}#pm-panel .pc-date-time{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:end;margin:10px 0}#pm-panel .pc-date-time>*{min-width:0;width:100%;box-sizing:border-box}#pm-panel .pc-date-time input{display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;font-size:14px;padding:8px 4px}#pm-panel .pc-timeline-chips{display:flex;gap:7px;flex-wrap:wrap;margin:8px 0}#pm-panel .pc-timeline-chips button{border:1px solid #d6c1e8;border-radius:18px;padding:7px 11px;background:#fff9fe;color:#624a79}#pm-panel .pc-timeline-chips button.active{background:#aa8ac8;color:white}#pm-panel .pc-emoji-list{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#pm-panel .pc-emoji-list button{font-size:21px;border:1px solid #dec7e7;background:#fff;border-radius:12px;padding:6px;min-width:41px}#pm-panel .pc-emoji-list button.active{background:#dfc8f1;border-color:#9670b4}#pc-calendar-widget{position:fixed;z-index:2147483600;top:23%;right:16px;width:min(310px,80vw);min-width:190px;resize:both;overflow:auto;max-height:65vh;border:2px solid #c9a9db;border-radius:16px;background:#fff8fe;color:#4d3861;box-shadow:0 8px 28px #0004;font:14px system-ui,sans-serif}#pc-calendar-widget .pcw-head{touch-action:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px;background:#eddef5;cursor:move}#pc-calendar-widget button{border:1px solid #c8acd9;border-radius:8px;background:white;color:#63477b;padding:5px 8px;margin-left:4px}#pc-calendar-widget .pcw-content{padding:12px}#pc-calendar-widget .pcw-date{font-weight:700;margin-bottom:8px}#pc-calendar-widget .pc-week,#pc-calendar-widget .pc-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;text-align:center}#pc-calendar-widget .pc-day{min-width:0;min-height:31px;border:1px solid #e4cdec;border-radius:5px;background:white;color:#513961;padding:2px;font-size:11px}#pc-calendar-widget .pc-day.active{background:#dfc8f1}#pc-calendar-widget .pc-day small{display:block;font-size:8px}#pc-calendar-widget .pc-week{font-size:10px;margin-bottom:4px}#pc-calendar-widget .pcw-item{padding:6px 0;border-bottom:1px solid #eadbed;overflow-wrap:anywhere}@media(max-width:430px){#pm-panel .pc-date-time{gap:7px}#pm-panel .pc-date-time input{font-size:13px}}`;pcCss.textContent+=`#pm-panel .pc-date-time{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:12px!important}#pm-panel .pc-date-time>label{display:block!important;width:100%!important;min-width:0!important;max-width:100%!important;overflow:hidden!important}#pm-panel .pc-date-time input[type=date],#pm-panel .pc-date-time input[type=time]{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;-webkit-appearance:none;appearance:none;font-size:16px!important;padding:12px!important;border-radius:12px!important}#pm-panel .pc-setting-card{padding:10px;border:1px solid #e4d2ed;border-radius:14px;margin:12px 0}#pm-panel .pc-setting-row,#pm-panel .pc-widget-toggle{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 4px;border-bottom:1px solid #eee0f1;line-height:1.5}#pm-panel .pc-widget-toggle{flex-wrap:wrap}#pm-panel .pc-setting-row input,#pm-panel .pc-widget-toggle input{width:19px;height:19px;flex-shrink:0;accent-color:#a285c8}#pc-calendar-widget.pcw-folded{width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;border-radius:50%!important;resize:none!important;overflow:visible!important;background:#e9d4f1!important}#pc-calendar-widget.pcw-folded .pcw-head{height:100%;padding:0!important;justify-content:center;border-radius:50%;cursor:grab}#pc-calendar-widget.pcw-folded .pcw-head>b,#pc-calendar-widget.pcw-folded .pcw-head .pcw-actions button:not(#pcw-fold){display:none!important}#pc-calendar-widget.pcw-folded #pcw-fold{background:transparent;border:0;font-size:23px;margin:0;padding:0}#pc-calendar-widget.pcw-position-locked{resize:none!important}#pc-calendar-widget .pcw-resize{position:absolute;right:0;bottom:0;width:24px;height:24px;touch-action:none;cursor:nwse-resize;background:linear-gradient(135deg,transparent 57%,#aa8ac8 58%,#aa8ac8 67%,transparent 68%)}#pc-calendar-widget.pcw-folded .pcw-resize{display:none!important}#pc-calendar-widget .pcw-actions{display:flex;align-items:center;gap:2px}#pc-calendar-widget .pcw-actions button{padding:4px 5px;font-size:12px}`;pcCss.textContent+=` .pm-pc-widget-tabs{display:flex;gap:4px;padding:5px 7px;border-bottom:1px solid #e8d5ee}.pm-pc-widget-tabs button{flex:1;min-width:0;border:1px solid #d6bfe4;border-radius:8px;background:#fff9fe;color:#624779;padding:5px 3px;font-size:12px}.pm-pc-widget-tabs button.active{background:#cdaedf;color:#3e2c55;font-weight:700}.pm-pc-widget-calendar{padding:6px 9px;overflow-y:auto;max-height:calc(100% - 105px);font-size:12px}.pm-pc-widget-cal-title{margin:5px 0 9px;font-weight:700}.pm-pc-widget-calendar .pc-week,.pm-pc-widget-calendar .pc-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;text-align:center}.pm-pc-widget-calendar .pc-day{min-width:0;min-height:27px;padding:1px;border:1px solid #e5d6ee;border-radius:5px;background:#fffafd;color:#503a62;font-size:10px}.pm-pc-widget-calendar .pc-day.active{background:#dfc8f1}.pm-pc-widget-calendar .pc-day small{display:block;font-size:8px}.pm-pc-widget-calendar .pc-week{font-size:10px}.pm-pc-widget-calendar .pcw-item{padding:5px 0;border-bottom:1px solid #eadbed}.pm-pc-widget-open{margin:8px 0;padding:6px;border:1px solid #c7abda;border-radius:8px;background:#f7eef9;color:#543d69} `;pcCss.textContent+=` .pm-pc-widget-calendar .pmw-timelines{display:flex;gap:4px;flex-wrap:wrap;margin:5px 0}.pm-pc-widget-calendar .pmw-timelines button{border:1px solid #d7bee6;border-radius:9px;padding:4px 7px;background:#fff9fe;color:#624779;font-size:11px}.pm-pc-widget-calendar .pmw-timelines button.active{background:#bb9dd6;color:#fff}.pm-pc-widget-calendar .pmw-cal-nav,.pm-pc-widget-calendar .pmw-date-head{display:flex;align-items:center;justify-content:space-between;gap:5px;margin:7px 0}.pm-pc-widget-calendar .pmw-cal-nav button,.pm-pc-widget-calendar .pmw-date-head button,.pm-pc-widget-calendar [data-pmw-compare],.pm-pc-widget-calendar .pcw-item button{border:1px solid #d7bee6;border-radius:7px;padding:4px 7px;background:#fff9fe;color:#624779;font-size:11px}.pm-pc-widget-calendar .pmw-inline-editor{margin-top:9px;padding:8px;border:1px solid #d7bee6;border-radius:10px;background:#fffaff}.pm-pc-widget-calendar .pmw-inline-editor label{display:block;font-size:11px;margin:6px 0}.pm-pc-widget-calendar .pmw-inline-editor input,.pm-pc-widget-calendar .pmw-inline-editor textarea,.pm-pc-widget-calendar .pmw-inline-editor select{display:block;width:100%;min-width:0;box-sizing:border-box;padding:7px;border:1px solid #d7bee6;border-radius:7px;background:#fff;color:#493454;font:12px system-ui}.pm-pc-widget-calendar .pmw-edit-actions{display:flex;gap:6px}.pm-pc-widget-calendar .pmw-edit-actions button{padding:6px;border:1px solid #d7bee6;border-radius:8px;background:#f3e7fa}`;pcCss.textContent+=`#pm-panel .pc-decoration-inline{margin:16px 0;padding:12px;border:1px solid #dfc9ed;border-radius:12px;background:#fffaff}#pm-panel .pc-decoration-inline summary{cursor:pointer;font-weight:700;color:#6c4b83;margin-bottom:12px}#pm-panel .pc-decoration-inline .pc-date-time{grid-template-columns:minmax(0,1fr)!important}`;pcCss.textContent+=`#pc-calendar-widget.pcw-folded{width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;max-width:40px!important;max-height:40px!important;padding:0!important}#pc-calendar-widget.pcw-folded .pcw-head{width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center}#pc-calendar-widget.pcw-folded #pcw-fold{display:flex;align-items:center;justify-content:center;width:100%;height:100%;font-size:19px;cursor:pointer}#pm-panel .pc-decoration-inline{display:none!important}`;pcCss.textContent+=`#pc-calendar-widget .pcw-timelines{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px}#pc-calendar-widget .pcw-timelines button{margin:0;border-radius:14px;padding:5px 8px;font-size:11px}#pc-calendar-widget .pcw-timelines button.active{background:#ad8cc7;color:#fff}#pc-calendar-widget .pcw-compare{margin:10px 0;border:1px solid #e4cdec;border-radius:9px;padding:8px;font-size:11px}#pc-calendar-widget .pcw-compare summary{cursor:pointer}#pc-calendar-widget .pcw-compare-row{display:flex;flex-direction:column;gap:3px;padding:7px 0;border-bottom:1px solid #e8d9ee}#pc-calendar-widget .pcw-compare-row:last-child{border-bottom:0}#pc-calendar-widget.pcw-folded #pcw-fold{touch-action:none;cursor:grab}#pc-calendar-widget.pcw-folded #pcw-fold:active{cursor:grabbing}`;document.head.appendChild(pcCss);


/* Pocket Memo 2.0 visual shell. Original memo/calendar/checklist logic and keys remain intact. */
const pm2Version='2.1.4';
const pm2Css=document.createElement('style');
pm2Css.textContent=`
#pm-panel{--p2-bg:#211e2d;--p2-surface:#2b2739;--p2-card:#332e43;--p2-line:#49415a;--p2-text:#f4effb;--p2-muted:#b4a9c5;--p2-accent:#9c7cc7;top:4vh!important;right:4vw!important;left:auto!important;bottom:auto!important;width:min(900px,92vw)!important;height:min(790px,92dvh);max-height:92dvh!important;min-width:min(350px,90vw);min-height:300px;resize:both;overflow:auto!important;padding:18px!important;background:var(--p2-bg)!important;color:var(--p2-text)!important;border:1px solid #5b4c74!important;border-radius:20px!important;box-shadow:0 24px 80px #0009!important;scrollbar-color:#67547d transparent}
#pm-panel .pm-titlebar{position:sticky;top:-18px;z-index:15;margin:-18px -18px 14px!important;padding:12px 20px 10px!important;border:0!important;border-bottom:1px solid var(--p2-line)!important;border-radius:19px 19px 0 0!important;background:#292536!important;backdrop-filter:blur(12px)}
#pm-panel .pm-titlebar .pm-row{margin:0!important;flex-wrap:nowrap!important}
#pm-panel .pm-brand{display:flex;flex-direction:column;gap:3px;font-size:18px!important;font-weight:500!important;color:#e9ddf5!important;letter-spacing:-.2px;line-height:1.25}
#pm-panel .pm2-eyebrow{font-size:9px;font-weight:500;letter-spacing:1.3px;color:#aa96c5;line-height:1.2}
#pm-panel .pm-titlebar>.pm-muted,#pm-panel .pm-titlebar>.pm-lace{display:none!important}
#pm-panel .pm2-meta{font-size:11px;color:#b4a9c5;margin-top:7px;display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap}
#pm-panel .pm2-status{font-size:11px;color:#a7c5b6}
#pm-panel .pm2-status.needs-update{background:linear-gradient(115deg,#70529d,#9575c6);color:#fff;padding:4px 9px;border:1px solid #b49add;border-radius:8px;text-decoration:none;font-weight:700;box-shadow:0 0 0 1px #4e3d67}
#pm-panel .pm2-status.unknown{color:#b4a9c5}
#pm-panel .pm2-actions{display:flex;gap:5px;align-items:center}
#pm-panel .pm2-actions button{min-width:32px!important;min-height:32px!important;padding:4px 7px!important;border:0!important;background:transparent!important;color:#d8cbe9!important;font-size:18px!important}
#pm-panel .pm2-actions button:hover{background:#423952!important}
#pm-panel .pm-titlebar [data-action="close"],#pm-panel .pm-titlebar [data-pc-action="close"],#pm-panel .pm-titlebar [data-check-close]{font-size:0!important;min-width:32px!important;min-height:32px!important;padding:4px!important;background:transparent!important;border:0!important}
#pm-panel .pm-titlebar [data-action="close"]::after,#pm-panel .pm-titlebar [data-pc-action="close"]::after,#pm-panel .pm-titlebar [data-check-close]::after{content:'×';font-size:23px;color:#ded5e8}
#pm-panel .pc-switch{position:sticky;top:55px;z-index:14;display:flex;gap:3px!important;margin:0 0 14px!important;padding:4px!important;border-radius:12px!important;background:#353043!important;border:1px solid #433a55!important}
#pm-panel .pc-switch button{flex:1!important;border:0!important;border-radius:9px!important;background:transparent!important;color:#cfc5de!important;font-weight:600!important;min-height:36px!important;font-size:13px!important;padding:7px 5px!important}
#pm-panel .pc-switch button.active{background:linear-gradient(110deg,#8c70b7,#a38acb)!important;color:white!important;box-shadow:0 2px 7px #100b1a50}
#pm-panel button{border:1px solid #4c425f!important;background:#383147!important;color:#e4d8f3!important;border-radius:10px!important;min-height:34px!important}
#pm-panel button:hover{background:#4a3b61!important}
#pm-panel .pm-primary,#pm-panel button[data-action="new"],#pm-panel button[data-check-new],#pm-panel button[data-pc-action="new"]{background:#9477c0!important;border-color:#a38acb!important;color:white!important}
#pm-panel .pm-card,#pm-panel .pm-editor,#pm-panel .pc-event,#pm-panel .pc-setting-card,#pm-panel .pm-marker,#pm-panel .pm-format-group,#pm-panel .pc-decoration-inline,#pm-panel .pm-check-list,#pm-panel .pm-check-card{background:var(--p2-surface)!important;color:var(--p2-text)!important;border:1px solid var(--p2-line)!important;border-radius:13px!important;box-shadow:none!important}
#pm-panel .pm-card{padding:13px!important;margin:8px 0!important}
#pm-panel .pm-card.active{border-color:#a58acb!important}
#pm-panel .pm-card-title,#pm-panel .pm-label,#pm-panel b,#pm-panel strong{color:#f3edfa}
#pm-panel .pm-muted,#pm-panel .pc-week{color:var(--p2-muted)!important}
#pm-panel .pm-input,#pm-panel input:not([type="checkbox"]):not([type="radio"]):not([type="color"]):not([type="range"]),#pm-panel select,#pm-panel textarea{background:#252131!important;color:#f3ecfb!important;border:1px solid #51465f!important;border-radius:10px!important}
#pm-panel input::placeholder,#pm-panel textarea::placeholder{color:#9d91af!important}
#pm-panel input[type="checkbox"],#pm-panel input[type="radio"],#pm-panel input[type="range"]{accent-color:#aa8bd7}
#pm-panel .pm-lace{opacity:.35;font-size:11px!important}
#pm-panel .pm-tabs{position:sticky;top:105px;z-index:11;background:#292536;padding:5px;border-radius:10px}
#pm-panel .pm-tabs button.active{background:#8e71b9!important;color:white!important}
#pm-panel .pm-read-body{background:#252131!important;color:#f5efff!important;border-color:#4b415b!important}
#pm-panel .pm-editor{padding:16px!important}
#pm-panel .pm-editor textarea#pm-text{min-height:240px!important;resize:vertical!important}
#pm-panel .pc-day{background:#302a3e!important;color:#eee7f9!important;border:1px solid #493d59!important;border-radius:8px!important}
#pm-panel .pc-day.active{background:#8063ab!important;border-color:#ba9bde!important}
#pm-panel .pc-timeline-chips button.active,#pm-panel .pm-emoji-tabs button.active{background:#8f70b8!important;color:#fff!important}
#pm-panel .pm-emoji-grid button,#pm-panel .pc-emoji-list button{background:#3a324b!important}
#pm-panel .pm-palette button,#pm-panel button[data-format-color],#pm-panel button[data-palette]{border:2px solid #a99ab9!important}
#pm-panel .pm-paper-choice{background:#342d44!important;border-color:#5b4b6d!important;color:#f2ecfa!important}
#pm-panel:has(.pm-editor) #pm-list,#pm-panel:has(.pm-editor) #pm-search,#pm-panel:has(.pm-editor) #pm-folder-filter{display:none!important}
#pm-panel:has(.pm-editor) .pm-editor{margin-top:8px!important}
#pm-panel .pm2-editor-hint{color:#b8a9c9;font-size:11px}
#pm-panel.pm2-full{inset:8px!important;width:calc(100vw - 16px)!important;height:calc(100dvh - 16px)!important;max-height:calc(100dvh - 16px)!important;min-width:0!important;resize:none!important}
@media(max-width:650px){#pm-panel{inset:auto 2vw 6px 2vw!important;width:96vw!important;height:82dvh;max-height:calc(100dvh - 12px)!important;min-width:0!important;min-height:200px!important;resize:none!important;padding:12px!important;border-radius:17px!important}#pm-panel .pm-titlebar{top:-12px;margin:-12px -12px 12px!important;padding:10px 12px 9px!important}#pm-panel .pm-brand{font-size:16px!important}#pm-panel .pc-switch{top:51px}#pm-panel .pm-tabs{top:100px}#pm-panel .pm2-actions button{min-width:28px!important;padding:3px!important}#pm-panel.pm2-full{inset:2px!important;width:calc(100vw - 4px)!important;height:calc(100dvh - 4px)!important;max-height:calc(100dvh - 4px)!important;border-radius:10px!important}}
`;
pm2Css.textContent+=`
#pm-panel input[type="color"]{appearance:auto!important;-webkit-appearance:auto!important;background:transparent!important;padding:2px!important;border:1px solid #75668c!important;border-radius:7px!important;min-width:42px!important;min-height:30px!important;color-scheme:light!important}
#pm-panel input[type="color"]::-webkit-color-swatch-wrapper{padding:2px!important}
#pm-panel input[type="color"]::-webkit-color-swatch{border:1px solid #b4a5c9!important;border-radius:3px!important}
#pm-panel .pm-palette button{min-width:27px!important;min-height:27px!important;padding:0!important}

/* Distinct Pocket Memo update notice: quiet lavender label + expandable panel. */
#pm-panel .pm2-meta button.pm2-status.needs-update{display:inline-flex!important;align-items:center!important;min-height:23px!important;padding:3px 9px!important;border:1px solid #9272be!important;border-radius:7px!important;background:#47365d!important;color:#ead9ff!important;box-shadow:none!important;font-size:11px!important;font-weight:650!important;letter-spacing:.1px;cursor:pointer}
#pm-panel .pm2-meta button.pm2-status.needs-update:hover{background:#594170!important}
#pm-panel .pm2-update-detail[hidden]{display:none!important}
#pm-panel .pm2-update-detail{margin-top:10px;padding:11px 12px;border:1px solid #655079;border-radius:10px;background:#352d43;color:#eee4fb;display:flex;flex-direction:column;align-items:flex-start;gap:7px}
#pm-panel .pm2-update-title{font-size:12px;font-weight:700;color:#e8d8ff}
#pm-panel .pm2-update-desc{font-size:11px;color:#bfb1d2}
#pm-panel .pm2-update-link{display:block;text-align:center;width:100%;box-sizing:border-box;padding:9px 10px;border-radius:8px;border:1px solid #8f73b6;background:#49365f;color:#f1e6ff;text-decoration:none;font-size:12px;font-weight:650}
#pm-panel .pm2-update-link:hover{background:#62477e}

#pm-panel .pc-switch button{min-width:0!important;white-space:nowrap;padding-inline:2px!important}
#pm-panel .pc-switch{flex-wrap:nowrap!important}
@media(max-width:385px){#pm-panel .pc-switch button{font-size:12px!important}}
@media(max-width:345px){#pm-panel .pc-switch button span{display:none}}
#pm-panel .pm-book-top{position:sticky;top:-18px;background:#211e2d;z-index:15;margin:-18px -18px 12px;padding:0 18px 9px}
#pm-panel .pm-book-top .pm-titlebar{position:static;margin:0 -18px 9px!important}
#pm-panel .pm-book-top .pc-switch{position:static;margin:0!important}
@media(max-width:650px){#pm-panel .pm-book-top{top:-12px;margin:-12px -12px 8px;padding:0 12px 8px}#pm-panel .pm-book-top .pm-titlebar{margin:0 -12px 8px!important}}
#pm-panel #pm-archive{display:block;min-width:0}
`;document.head.appendChild(pm2Css);
const pm2BadgeCss=document.createElement('style');pm2BadgeCss.textContent='#pm-launch.pm2-version-ready::after{content:"";position:absolute;top:0;right:0;width:8px;height:8px;border-radius:50%;background:#d5a3ff;box-shadow:0 0 0 1px #352c42;pointer-events:none;}';document.head.appendChild(pm2BadgeCss);
const pm2UpdateUrl='https://raw.githubusercontent.com/qwerty1816/pocket-memo/main/pocket-memo.user.js';
const pm2InstallUrl=pm2UpdateUrl;
let pm2Latest=null,pm2CheckState='checking';
// Compare numeric versions and prerelease suffixes without mistaking beta for stable.
const pm2ParseVersion=v=>{const m=String(v||'').match(/^v?(\d+(?:\.\d+)*)(?:-([a-z]+)(?:[.\-]?(\d+))?)?/i);return m?{nums:m[1].split('.').map(Number),pre:(m[2]||'').toLowerCase(),preNum:Number(m[3]||0)}:null};
function pm2Compare(a,b){const A=pm2ParseVersion(a),B=pm2ParseVersion(b);if(!A||!B)return 0;for(let i=0;i<Math.max(A.nums.length,B.nums.length);i++){const d=(A.nums[i]||0)-(B.nums[i]||0);if(d)return d}if(!A.pre&&B.pre)return 1;if(A.pre&&!B.pre)return -1;if(A.pre!==B.pre){const ranks={alpha:1,beta:2,rc:3};return (ranks[A.pre]||0)-(ranks[B.pre]||0)}return A.preNum-B.preNum}
const pm2SafeText=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function pm2HasUpdate(){return pm2CheckState==='ok'&&pm2Latest&&pm2Compare(pm2Latest,pm2Version)>0}
function pm2Status(){if(pm2CheckState==='failed')return '<span class="pm2-status unknown">버전 확인 불가</span>';if(pm2CheckState==='checking')return '<span class="pm2-status unknown">업데이트 확인 중</span>';if(pm2HasUpdate())return '<button type="button" class="pm2-status needs-update" data-pm2-update-toggle aria-expanded="false" title="새 버전 정보 보기">✧ 새 버전 v'+pm2SafeText(pm2Latest)+'</button>';if(pm2Compare(pm2Latest,pm2Version)<0)return '<span class="pm2-status unknown">배포 버전 v'+pm2SafeText(pm2Latest)+'</span>';return '<span class="pm2-status">✓ 최신 버전</span>'}
// Joahbar compatibility: only a confirmed newer version is a notification.
 // The launcher's selector, title and aria-label never include changing versions.
 const pm2SignalStart=Date.now(),pm2AckKey=PREFIX+'dock-ack-version:v1';
 let pm2SignalTimer=0,pm2SignalTarget=null,pm2SignalVersion='',pm2AckVersion='';
 try{pm2AckVersion=localStorage.getItem(pm2AckKey)||''}catch{}
 function pm2BookmarkShortcut(){return document.getElementById('pm-archive')?.shadowRoot?.getElementById('open')||null;}
 function pm2DockTarget(){
   const shortcut=pm2BookmarkShortcut();
   return shortcut?.hasAttribute('data-joahbar-in')&&!launcher.hasAttribute('data-joahbar-in')?shortcut:launcher;
 }
 function pm2ClearSignal(){
   clearTimeout(pm2SignalTimer);pm2SignalTimer=0;
   if(pm2SignalTarget){
     for(const c of [...pm2SignalTarget.classList])if(c.startsWith('pocket-memo-update-'))pm2SignalTarget.classList.remove(c);
     pm2SignalTarget.removeAttribute('data-pm-update-version');
   }
   pm2SignalTarget=null;pm2SignalVersion='';
 }
 function pm2SyncUpdateSignal(){
   // A transient fetch failure must not cause a new signal for a known version.
   const version=pm2Latest&&pm2Compare(pm2Latest,pm2Version)>0?pm2Latest:'';
   if(!version){if(pm2SignalTarget)pm2ClearSignal();return;}
   if(panelOpen&&!panel.hidden){
     if(pm2AckVersion!==version){pm2AckVersion=version;try{localStorage.setItem(pm2AckKey,version)}catch{}}
     if(pm2SignalTarget)pm2ClearSignal();return;
   }
   if(pm2AckVersion===version){if(pm2SignalTarget)pm2ClearSignal();return;}
   if(document.hidden)return;
   const target=pm2DockTarget();
   if(pm2SignalTarget===target&&pm2SignalVersion===version)return;
   pm2ClearSignal();pm2SignalTarget=target;pm2SignalVersion=version;
   // Like Scene Controller, let Joahbar finish its startup discovery first.
   pm2SignalTimer=setTimeout(()=>{
     pm2SignalTimer=0;
     if(pm2SignalTarget!==target||pm2SignalVersion!==version||pm2AckVersion===version)return;
     if(document.hidden||!room()||!target.isConnected||pm2DockTarget()!==target){pm2ClearSignal();return;}
     if(panelOpen&&!panel.hidden){pm2SyncUpdateSignal();return;}
     target.classList.add('pocket-memo-update-'+version.replace(/[^a-z0-9]+/gi,'-'));
     target.setAttribute('data-pm-update-version',version);
   },Math.max(3200,12000-(Date.now()-pm2SignalStart)));
 }
 function pm2RefreshLauncher(){
   const available=!!pm2HasUpdate();
   // The local dot is separate from the dock notification.
   if(launcher.classList.contains('pm2-version-ready')!==available)launcher.classList.toggle('pm2-version-ready',available);
   const name='Pocket Memo';
   if(launcher.title!==name)launcher.title=name;
   if(launcher.getAttribute('aria-label')!==name)launcher.setAttribute('aria-label',name);
   if(launcher.dataset.pmVersion!==pm2Version)launcher.dataset.pmVersion=pm2Version;
   pm2SyncUpdateSignal();
 }
function pm2RefreshStatus(){pm2RefreshLauncher();const meta=panel.querySelector('.pm2-meta');if(!meta)return;meta.innerHTML='<span>ver. '+pm2SafeText(pm2Version)+'</span>'+pm2Status();const toggle=meta.querySelector('[data-pm2-update-toggle]');if(toggle)toggle.onclick=()=>{const detail=panel.querySelector('.pm2-update-detail');if(!detail)return;detail.hidden=!detail.hidden;toggle.setAttribute('aria-expanded',String(!detail.hidden))};const detail=panel.querySelector('.pm2-update-detail');if(detail){detail.hidden=true;detail.innerHTML=pm2HasUpdate()?'<div class="pm2-update-title">✧ 새 업데이트를 사용할 수 있어요</div><div class="pm2-update-desc">설치된 버전 v'+pm2SafeText(pm2Version)+' · 새 버전 v'+pm2SafeText(pm2Latest)+'</div><a class="pm2-update-link" href="'+pm2InstallUrl+'" target="_blank" rel="noopener noreferrer">새 버전 설치하기 ↗</a>':''}}
function pm2Decorate(){if(panel.hidden)return;const head=panel.querySelector('.pm-titlebar');if(!head||head.dataset.pm2==='1')return;head.dataset.pm2='1';const brand=head.querySelector('.pm-brand');if(brand)brand.innerHTML='<span class="pm2-eyebrow">MY LITTLE ARCHIVE</span><span>Pocket Memo ♡</span>';const row=head.querySelector('.pm-row');if(row){const actions=document.createElement('span');actions.className='pm2-actions';const full=document.createElement('button');full.type='button';full.title='전체 화면 / 원래 크기';full.setAttribute('aria-label','전체 화면 전환');full.textContent='⛶';full.onclick=()=>{panel.classList.toggle('pm2-full');full.textContent=panel.classList.contains('pm2-full')?'❐':'⛶'};const close=row.querySelector('[data-action="close"], [data-pc-action="close"], [data-check-close]');actions.appendChild(full);if(close){close.parentNode.removeChild(close);actions.appendChild(close)}row.appendChild(actions)}const meta=document.createElement('div');meta.className='pm2-meta';head.appendChild(meta);const detail=document.createElement('div');detail.className='pm2-update-detail';detail.hidden=true;head.appendChild(detail);pm2RefreshStatus();}
// The dark theme's general button background must not cover user-selected palette colors.
function pm2RestoreColorControls(){
  panel.querySelectorAll('button[style*="background:"]').forEach(btn=>{
    const color=btn.style.backgroundColor;
    if(color && (/^#[0-9a-f]{3,8}$/i.test(color)||/^rgba?\(/i.test(color))) {
      btn.style.setProperty('background-color',color,'important');
    }
  });
}
const pm2Observer=new MutationObserver(()=>{if(!panel.hidden){pm2Decorate();pm2RestoreColorControls()}});
pm2Observer.observe(panel,{childList:true});
let pm2Pending=null,pm2LastAttempt=0;
async function pm2CheckUpdates(){
 if(pm2Pending)return pm2Pending;
 pm2LastAttempt=Date.now();
 pm2Pending=(async()=>{
  try{
   const url=pm2UpdateUrl+'?pm_check='+Date.now()+'-'+Math.random().toString(36).slice(2);
   const ctrl=typeof AbortController!=='undefined'?new AbortController():null;
   const timer=ctrl?setTimeout(()=>ctrl.abort(),15000):null;
   let body;
   try{const res=await fetch(url,{cache:'no-store',credentials:'omit',signal:ctrl?.signal});if(!res.ok)throw Error('HTTP '+res.status);body=await res.text();}finally{if(timer)clearTimeout(timer)}
   const m=body.slice(0,5000).match(/^\s*\/\/\s*@version\s+(\S+)/m);
   if(!m||!/^\d+(?:\.\d+)+(?:-[a-z]+(?:[.\-]?\d+)?)?$/i.test(m[1]))throw Error('invalid version');
   pm2Latest=m[1];pm2CheckState='ok';
  }catch(e){pm2CheckState='failed';console.warn('[Pocket Memo] update check:',e)}
  pm2RefreshStatus();
 })();
 try{await pm2Pending}finally{pm2Pending=null}
}
// Check at startup, when returning to the page, when opening the panel, and periodically while visible.
const pm2CheckOnReturn=()=>{if(!document.hidden&&Date.now()-pm2LastAttempt>=5000)pm2CheckUpdates()};
window.addEventListener('focus',pm2CheckOnReturn);
window.addEventListener('pageshow',pm2CheckOnReturn);
document.addEventListener('visibilitychange',pm2CheckOnReturn);
new MutationObserver(()=>{pm2SyncUpdateSignal();if(!panel.hidden)pm2CheckOnReturn()}).observe(panel,{attributes:true,attributeFilter:['hidden']});
setInterval(()=>{if(!document.hidden)pm2CheckUpdates()},60000);

// The panel owns tabs and the title bar. Archive owns its room data,
// shadow UI and navigation. Only overlays leave the panel while picking.
function pmTabs(active){
 return '<div class="pc-switch">'+[['memo','💌','메모'],['calendar','📅','달력'],['checklist','☑️','체크'],['archive','🔖','북마크']].map(([tab,icon,title])=>
  '<button type="button" data-pc-tab="'+tab+'" aria-pressed="'+(active===tab)+'"'+(active===tab?' class="active"':'')+'><span aria-hidden="true">'+icon+'</span> '+title+'</button>').join('')+'</div>';
}
function mountArchive(node){
 if(!current||current!==room())return;
 panelOpen=true;calendarTab='archive';panel.hidden=false;
 if(node.parentNode===panel)return;
 panel.innerHTML='<div class="pm-book-top"><div class="pm-titlebar"><div class="pm-row space"><b class="pm-brand">Pocket Memo</b><button type="button" data-action="close" aria-label="닫기">닫기 ×</button></div></div>'+pmTabs('archive')+'</div>';
 panel.querySelector('[data-action="close"]').onclick=()=>{panelOpen=false;renderPanel()};
 panel.querySelectorAll('[data-pc-tab]').forEach(b=>b.onclick=()=>{
   if(b.dataset.pcTab==='archive')return;
   calendarTab=b.dataset.pcTab;renderPanel();panel.scrollTop=0;
 });
 panel.appendChild(node);panel.scrollTop=0;
}
function undockArchive(node){
 if(node.parentNode===panel){
   if(calendarTab==='archive'){panel.hidden=true;panelOpen=false;}
   document.documentElement.appendChild(node);
 }
}
archiveModule=((outerPanel)=>{
  const G = '[data-message-group-id]';
  const key = id => 'pocket-archive:turns:v1:' + id;
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const clean = s => String(s || '').replace(/[\s\u200B\uFEFF]+/gu,' ').trim();
  const groupId = g => g.getAttribute('data-message-group-id');
  // Chat rows usually share one container. Check its ancestors once per pass.
  function list() {
    const skip='aside,[role="dialog"],[aria-hidden="true"]';
    const groups=[], allowed=new Map();
    for(const g of document.querySelectorAll(G)) {
      const p=g.parentElement;
      if(!p || !groupId(g) || g.matches(skip)) continue;
      if(!allowed.has(p)) allowed.set(p,!p.closest(skip+','+G));
      if(allowed.get(p)) groups.push(g);
    }
    return groups;
  }
  function scroller(g) {
    for (let n=g.parentElement; n && n!==document.body; n=n.parentElement) {
      if (n.clientHeight>40 && /auto|scroll|overlay/.test(getComputedStyle(n).overflowY) &&
          n.scrollHeight>n.clientHeight+1) return n;
    }
    return document.scrollingElement || document.documentElement;
  }
  function bounds(sc) {
    const v = window.visualViewport;
    const top = v?.offsetTop || 0, bottom = top + (v?.height || innerHeight);
    if (sc===document.scrollingElement) return {top,bottom};
    const r=sc.getBoundingClientRect();
    return {top:Math.max(top,r.top),bottom:Math.min(bottom,r.bottom)};
  }
  function edge(sc,old,offset=0) {
    const reverse = getComputedStyle(sc).flexDirection==='column-reverse';
    const span = Math.max(0,sc.scrollHeight-sc.clientHeight);
    const y = old ? Math.min(span,offset) : span;
    sc.scrollTop = reverse ? y-span : y;
  }
  // Read only the displayed variant. A group ID can describe several rerolls.
  // React metadata is optional; no store mutations, network hooks or API requests.
  function metadata(g,md) {
    const compare = [...g.querySelectorAll('button')].find(b => /답변\s*비교\s*\d+\s*\//.test(b.textContent));
    const index = compare?.textContent.match(/답변\s*비교\s*(\d+)\s*\//)?.[1] || '';
    let mid = md.closest('[data-message-id]')?.dataset.messageId || '';
    let ids, chosen, store, raw, foreign=false;
    try {
      for (const node of [md,compare,g]) {
        if (!node) continue;
        const k = Object.keys(node).find(s => s.startsWith('__reactFiber$'));
        let f=node[k], root=f;
        for(let i=0; root?.return && i<500; i++) root=root.return;
        if (root?.stateNode?.current && root.stateNode.current!==root) f=f?.alternate;
        for(let i=0; f && i<180; i++,f=f.return) {
          const p=f.memoizedProps;
          if (!p) continue;
          if (typeof p.content==='string' && 'isUserMessage' in p) raw ??= p.content;
          if (Array.isArray(p.messageIds)) {
            ids ??= p.messageIds;
            if (p.messageIds.includes(p.selectedMessageId)) chosen=p.selectedMessageId;
          }
          const v=p.value;
          if (typeof v?.chatId==='string' && v.chatId && 'selectedMessageId' in v) {
            if (v.chatId!==room()) foreign=true;
            chosen ??= v.selectedMessageId;
          }
          if (!store && typeof v?.getState==='function' && typeof v.subscribe==='function') {
            const state=v.getState();
            if (typeof state?.messages?.get==='function') store=state;
          }
        }
      }
      if (!ids && store?.messageGroups) {
        for(const part of store.messageGroups) {
          if (Array.isArray(part) && part[0]===groupId(g)) { ids=part; break; }
        }
      }
      if (!mid && ids?.length) {
        const matches=raw==null?[]:ids.filter(id=>store?.messages.get(id)?.content===raw);
        if (matches.length===1) mid=matches[0];
        else if (ids.includes(chosen)) mid=chosen;
        else if (ids.length===1) mid=ids[0];
      }
    } catch { /* isolated script context: verify group and rendered text */ }
    return {mid:typeof mid==='string'?mid:'',index,foreign};
  }
  function readGroup(g) {
    if (!g?.isConnected || g.querySelector('textarea,[contenteditable="true"]')) return null;
    const nodes = [...g.querySelectorAll('.wrtn-markdown,.markdown-body')].filter(n =>
      !n.parentElement.closest('.wrtn-markdown,.markdown-body') && !n.closest('[aria-hidden="true"],[hidden]') &&
      n.getClientRects().length && getComputedStyle(n).visibility!=='hidden');
    if (!nodes.length) return null;
    const text = nodes.map(n=>n.innerText.trim()).filter(Boolean).join('\n\n');
    if (!clean(text)) return null;
    const meta=metadata(g,nodes[0]);
    if (meta.foreign) return null;
    return {gid:groupId(g),mid:meta.mid,index:meta.index,text};
  }
  function compareMark(mark,live) {
    if (!live || live.gid!==mark.gid) return 'unknown';
    if (live.mid && mark.mid && live.mid!==mark.mid) return 'variant';
    if (clean(live.text)!==clean(mark.text)) return 'changed';
    if (live.mid && mark.mid) return 'exact';
    if (live.index!==mark.index) return 'variant';
    return 'text';
  }
  const host=document.createElement('div');
  host.id='pm-archive';
  const ui=host.attachShadow({mode:'open'});
  ui.innerHTML=`<style>
:host{color-scheme:dark;--ink:#f3eefb;--muted:#beb1d1;--line:#50465f;--card:#2c273a;--lav:#ccb4f0;--fill:#393249;font:14px/1.5 system-ui,-apple-system,sans-serif;letter-spacing:-.1px;color:var(--ink);text-align:left;word-break:keep-all;overflow-wrap:anywhere}
*{box-sizing:border-box} [hidden]{display:none!important}
button,input,textarea{font:inherit;color:inherit}
button{min-width:0;min-height:38px;font-size:13px;font-weight:550;padding:6px 10px;cursor:pointer;border:1px solid var(--line);border-radius:10px;background:var(--fill);color:#e7dcf5;touch-action:manipulation}
button:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid var(--lav);outline-offset:2px}
@media(hover:hover){button:not(:disabled):hover{filter:brightness(1.18)}}
button:active{filter:brightness(.94)}
button:disabled{opacity:.48;cursor:default}
button.primary{background:#8c6db5;border-color:#a286c6;color:white;font-weight:650}
.row{display:flex;align-items:center;gap:7px}
.tools button:not(#settings){flex:1;min-height:41px}
#settings{min-width:67px;height:41px;display:flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;padding:6px 8px;letter-spacing:0;font-size:12px}
#settings::after{content:"";width:6px;height:6px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translateY(-2px) rotate(45deg);transition:transform .15s}
#settings[aria-expanded="true"]::after{transform:translateY(2px) rotate(225deg)}
@media(max-width:355px){#settings{min-width:58px;padding:5px 6px;gap:4px}.tools button:not(#settings){padding:6px 4px;font-size:12px;white-space:nowrap}}
#prefs{padding:12px;background:var(--card);border:1px solid var(--line);border-radius:12px;margin:10px 0}
.toggle{display:flex;align-items:center;gap:7px;min-height:32px;font-size:13px;font-weight:600;cursor:pointer}
.toggle input{width:17px;height:17px;margin:0;accent-color:#ad8bd6}
#prefs .row{margin:10px 0 6px} #prefs button{flex:1}
small{font-size:12px;line-height:1.55;color:var(--muted)}
.previewbar{justify-content:space-between;margin:12px 0 14px}
#lines{display:flex;padding:3px;background:#302a3e;border-radius:10px;gap:1px;max-width:76%}
#lines button{flex:1;font-size:12px;min-height:31px;border:0;background:transparent;border-radius:8px;padding:4px clamp(6px,2vw,13px);white-space:nowrap;min-width:38px;color:#cfc2e2}
#lines [aria-pressed="true"],#settings[aria-expanded="true"]{background:#54456b;color:#fff}
.summary{justify-content:space-between;padding-top:12px;margin-bottom:9px;border-top:1px solid #433b52}
.summary strong{font-size:13px;color:#e6dcf7}
#note,#lastMove{display:block;margin:0 0 12px;padding:9px 12px;background:#342d43;border-radius:10px;color:#dfcbfa;font-size:12px}
#note:empty{display:none}
article{margin:0 0 12px;border-radius:15px;background:var(--card);border:1px solid #4b425e;padding:13px}
.meta{justify-content:space-between;flex-wrap:wrap;gap:4px}
.meta small{font-size:11.5px;font-variant-numeric:tabular-nums}
.quote,.memoBtn{font-size:12px;padding:4px 8px;color:#d7bff5;border-color:#59496e;background:#3a304c;min-height:33px}
.preview,.original{font-size:14px;line-height:1.75;margin:12px 0;white-space:pre-wrap;word-break:normal;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text}
#box:not(.allLines) .preview{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:var(--lines);overflow:hidden}
#box:not(.allLines) .preview>span{display:none}
mark{color:#f2e6ff;background:#574372;border-radius:3px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.mine{display:flex;align-items:flex-start;gap:9px;border-radius:9px;padding:9px 10px;background:#231f30;margin-bottom:11px}
.mine span{font-size:13px;white-space:pre-wrap;flex:1;color:#cfc2e3;line-height:1.65;align-self:center;word-break:normal}
.mine span:empty::before{content:"이 장면에 메모 남기기";color:#afa2bf;font-size:12px}
.mine button{flex:none;background:none;border:none;padding:4px;color:#dbc0fe}
.moves{display:grid;grid-template-columns:1fr 1fr;gap:7px}
.moves button{font-size:13px;padding:7px 3px}
.moves button:first-child{background:#514268;border-color:#685481;color:#f6edff}
.extra{border-top:1px solid #443a55;margin-top:10px;padding-top:7px;display:flex;justify-content:space-between}
.extra button{min-height:34px;padding:4px;background:none;border:none;color:#d0bddf;font-size:12px}
.extra .remove{color:#eaa7ba}
.empty{text-align:center;background:var(--card);border:1px dashed #594d6e;padding:24px 12px;border-radius:14px;color:#cec2dd;font-size:13px}
.empty b{display:block;font-size:15px;color:var(--ink);margin-bottom:9px}
.foot{display:block;text-align:center;font-size:11.5px;margin:14px 0 5px}
#open{position:fixed;width:39px;height:39px;padding:0;border-radius:50%;font-size:18px;background:#654889;border:1px solid #ac91d5;box-shadow:0 3px 14px #130a2659;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:grab}
#bar{position:fixed;bottom:calc(14px + env(safe-area-inset-bottom));right:8px;max-width:min(94vw,480px);display:flex;align-items:center;gap:9px;padding:11px 12px;border:1px solid #796598;border-radius:14px;box-shadow:0 8px 25px #17122470;background:#2d273c}
#bar.manual{bottom:auto;top:calc(16px + env(safe-area-inset-top))}
#bar button{flex:none}
/* Keep cancellation visible without covering chat text or the launcher. */
#bar[data-mode="jump"],#bar[data-mode="notice"]{top:calc(60px + env(safe-area-inset-top,0px));bottom:auto;left:50%;right:auto;transform:translateX(-50%);width:max-content;max-width:min(90vw,340px);font:12px/1.4 system-ui,-apple-system,sans-serif;gap:7px;padding:3px 5px 3px 11px;min-height:34px;border:1px solid #74618f;border-radius:999px;background:#292333;box-shadow:0 2px 9px #17122445;color:#ede4f9}
#bar[data-mode="jump"]::before{content:"";flex:none;width:7px;height:7px;border-radius:50%;background:#bca1e2}
#bar[data-mode="jump"] #msg,#bar[data-mode="notice"] #msg{min-width:0;word-break:keep-all;overflow-wrap:anywhere}
#bar[data-mode="jump"] #cancel,#bar[data-mode="notice"] #cancel{min-height:32px;min-width:42px;padding:3px 8px;font:600 12px/1.3 system-ui,-apple-system,sans-serif;border:0;border-radius:999px;background:#40364f;color:#e2d1f8;box-shadow:none}
#bar[data-mode="jump"].manual{top:calc(60px + env(safe-area-inset-top,0px))}
#bar[data-mode="notice"]{border-radius:14px;padding-block:5px}
#shade{position:fixed;inset:0;background:#130e20a6}
#editor{position:fixed;right:50%;transform:translateX(50%);width:min(580px,95vw);top:9vh;height:80vh;top:9dvh;height:80dvh;padding:13px;display:flex;flex-direction:column;gap:10px;background:#272233;border:1px solid #796598;border-radius:17px;box-shadow:0 16px 48px #10091c66;overflow:auto;overscroll-behavior:contain}
#editor .row{flex:none;flex-wrap:wrap}
#editor b{flex:1;min-width:90px;font-size:14px}
#editor button.primary{flex:1}
.options{position:relative;flex:1;min-height:100px;overflow:auto;overscroll-behavior:contain}
.options .passage{margin:0 0 11px;line-height:1.8;white-space:pre-line}
.options .passage button{display:inline;appearance:none;-webkit-appearance:none;color:var(--ink);text-align:left;font:inherit;min-height:0;white-space:pre-wrap;padding:3px 0;border:none;background:transparent;box-decoration-break:clone;-webkit-box-decoration-break:clone;border-radius:3px;overflow-wrap:anywhere;word-break:normal}
.options .passage button[aria-pressed=true]{background:#d9c5ff;color:#392350}
#editor textarea{background:#211c2b;border:1px solid #635774;border-radius:10px;width:100%;padding:11px;font-size:16px;resize:none;user-select:text;-webkit-user-select:text}
.options textarea{height:100%}
.feedback{font-size:13px;line-height:1.45;overflow:auto;max-height:4.35em;color:#e3d4f7;flex:none;white-space:pre-wrap}
#editor.personal{max-height:410px}
.personal textarea{flex:1;min-height:95px}
.snippet{max-height:4.5em;overflow:auto;color:var(--muted);font-size:13px;white-space:pre-wrap;word-break:normal}
@media(min-width:680px){article{padding:17px}.moves{grid-template-columns:1fr 1fr}.meta small{font-size:12.5px}.preview,.original{font-size:15px}}
@media(max-width:355px){article{padding:10px}.meta small{font-size:10.5px}.quote{font-size:11px;padding:4px 6px}button{font-size:12px;padding:6px}.mine span:empty::before{content:"개인 메모"}}
#box .summary{padding-top:9px;gap:5px}
#summaryTools{display:flex;align-items:center;gap:3px}
#summaryTools button,.fold,.lower,.report button{padding:4px 8px;font-size:12px;color:#ddc6ff;min-height:34px;background:transparent;border:0}
#summaryTools button:active,.fold:active,.lower:active,.report button:active{background:#493a60}
#summaryTools button:first-child{color:#c7bada}
.fold{border:1px solid #5d4e72;flex:none;min-width:68px;border-radius:10px;background:#3c324e}
.fold::after,.lower::after{content:"";display:inline-block;width:6px;height:6px;border-right:1.6px solid;border-bottom:1.6px solid;transform:translateY(-2px) rotate(45deg);margin-left:8px}
.fold[aria-expanded=true]::after,.lower::after{transform:translateY(1px) rotate(225deg)}
.lower{width:100%;margin-top:5px;background:#373048}
#marks article{padding:10px 12px 12px;margin-bottom:10px;overflow-anchor:none}
#marks .meta{flex-wrap:nowrap}
#marks .meta small{flex:1;min-width:0}
#marks .meta .pin{flex:none;min-height:34px;padding:4px 7px;font-size:11px;white-space:nowrap;background:transparent;color:#c6b5dd;border-color:#5d4e72}
#marks .meta .pin[aria-pressed=true]{background:#624a80;color:#faedff;border-color:#aa8acb}
#marks article.pinned{border-color:#9075b5}
#guide{margin:10px 0 8px}
#guide>summary{color:#d8c2f5;font-size:13px;cursor:pointer;padding:8px 10px;border:1px solid #514461;border-radius:10px;background:#30293f;list-style:none}
#guide>summary::after{content:"＋";float:right}
#guide[open]>summary::after{content:"−"}
#guide section{margin-top:8px;padding:6px 10px;border-radius:12px;background:#30293f;border:1px solid #514461}
#guide section details{border-bottom:1px solid #514461;padding:9px 0}
#guide section details:last-child{border:0}
#guide section summary{cursor:pointer;color:#e6d9fb;font-size:13px;font-weight:650}
#guide section p{font-size:12px;line-height:1.7;color:#cfc2e2;margin:8px 0 4px}
#arrival{position:fixed;top:calc(12px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(92vw,360px);padding:13px 15px;background:#392a50;border:1px solid #b69ada;border-radius:15px;color:#f7eeff;box-shadow:0 6px 24px #17102470;display:flex;align-items:center;gap:11px;pointer-events:auto}
#arrival .arrival-copy{flex:1;min-width:0}
#arrival b{display:block;font-size:15px}
#arrival small{display:block;margin-top:3px;color:#ded0f1}
#arrival button{min-width:32px;min-height:35px;padding:3px 8px;background:transparent}
@media(max-width:355px){#marks .meta{flex-wrap:wrap}#marks .meta small{flex:1 0 100%}}

#marks .meta small{line-height:1.55;word-break:normal;color:#c5b8d9}
.compact{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;max-height:3.2em;overflow:hidden;line-height:1.6;word-break:normal;font-size:14px;color:var(--ink);margin:8px 0 12px}
#box.allLines .preview,#marks .original{max-height:34vh;max-height:34dvh;overflow:auto;overscroll-behavior:auto;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#7b689c #30293d}
#marks .details{margin-top:10px}
#marks .quote{width:100%}
#marks .mine span{max-height:125px;overflow:auto}
.report:not(:empty){display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#d4c2f5;margin-top:5px}
#editor.sending{max-height:720px;gap:8px}
.sendScroll{min-height:0;overflow:auto;overscroll-behavior:contain;padding:3px;flex:1}
#editor.sending .choices {display:flex;gap:4px;flex-wrap:nowrap;padding:4px;background:#1f1c29;border-radius:12px}
.choices button{flex:1;padding:5px 2px;font-size:13px;white-space:nowrap;border:none;background:transparent;color:#c6bbd8;min-height:36px}
.choices button[aria-pressed=true]{background:#695389;color:white}
#draft{margin-top:10px;display:block;line-height:1.55;min-height:68px}
#editor .cliprow{margin:6px 0 14px;justify-content:space-between;gap:5px;flex-wrap:nowrap}
.cliprow button{flex:none;min-height:35px;padding:6px 8px;color:#ddc7ff;font-size:12px}
#editor label{display:block;font-size:13px;color:#cabede;margin:11px 0 0}
#editor input,#editor select{display:block;border-radius:10px;font:16px/1.4 system-ui;color:var(--ink);padding:9px 10px;width:100%;min-width:0;max-width:100%;min-height:43px;border:1px solid #534768;background:#352f44;margin:5px 0 0}
#editor input::placeholder{color:#c9bbdb}
#dateHint{margin-top:6px;display:block}
#commit{min-height:43px}
#result:empty{display:none}
@media(max-width:365px){#summaryTools button{font-size:11px;padding:4px}.summary strong{font-size:12px}.choices button{font-size:12px}#marks article{padding:9px}.fold{min-width:64px}}
#editor.sending .sendScroll{scrollbar-width:thin;scrollbar-color:#716086 #292434}
#editor.sending label{margin-top:8px}
#editor.sending .cliprow{margin:4px 0 8px}
#editor.sending button{-webkit-tap-highlight-color:transparent}
#editor.sending #draft{height:clamp(68px,10dvh,90px);margin-top:8px}
#arrival{top:auto;bottom:calc(78px + env(safe-area-inset-bottom));width:max-content;max-width:90vw;min-height:36px;padding:7px 16px;border-radius:999px;gap:7px;background:#32283e;border:1px solid #ae93cd;box-shadow:0 4px 14px #1c162d55;font-size:13px;pointer-events:none;white-space:nowrap}
#arrival b{font-size:13px;font-weight:650;display:inline}
#arrival .moon{font-size:19px;color:#e2c6ff;line-height:1}
#arrivalDetail{display:none!important}
#arrival #undoQuick{display:inline-flex;align-items:center;justify-content:center;min-height:32px;padding:3px 9px;border:0;background:#514169;color:#f5eaff;font-size:12px;border-radius:999px;touch-action:manipulation;pointer-events:auto}
#arrival:has(#undoQuick:not([hidden])){padding:3px 5px 3px 12px;gap:7px;white-space:normal}
#searchRow{display:flex;gap:6px;margin:10px 0;align-items:center}
#searchMarks{flex:1;min-width:0;background:#241f31;color:var(--ink);padding:9px 10px;border:1px solid #534768;border-radius:10px;font:16px/1.35 system-ui}
#onlyPinned,#orderMarks{min-height:40px;white-space:nowrap;font-size:12px;padding:6px 8px}
#onlyPinned[aria-pressed=true]{background:#6a5188;color:#fff}
#marks .meta{flex-wrap:nowrap}
#marks .meta small{flex:1 1 auto}
#marks .meta .more{width:34px;min-height:34px;padding:3px;background:transparent;color:#d8c2f5}
#marks .pinTag{font-size:13px;color:#e8d6fc}
#marks .moves{grid-template-columns:1fr 1fr}
#marks .moves .fold{font-size:12px}
#marks .cardmenu{margin-top:9px;border-top:1px solid #514461;padding-top:9px;display:grid;grid-template-columns:1fr 1fr;gap:6px}
#marks .cardmenu button{min-height:36px;font-size:12px}
#marks .cardmenu .remove{color:#eeaec1}
#marks .cardmenu .pin[aria-pressed=true]{background:#5b4779;color:#fff}
#marks .cardmenu .quote{width:auto}
#marks .cardmenu .mine{grid-column:1/-1;margin:0}
#marks .memoHint{font-size:12px;color:#c9b8de;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:0 0 8px}
#copyHint{display:block;margin:7px 0 0}
</style>
  <button id="open" type="button" hidden aria-label="북마크 바로가기" title="북마크 · 끌어서 이동">🔖</button>
  <section id="box" hidden>
    <div class="row tools">
      <button id="pick" class="primary">＋ 대화 저장</button>
      <button id="latest">최신 대화로</button>
      <button id="settings" aria-label="북마크 설정 및 백업" title="북마크 설정 및 백업" aria-expanded="false" aria-controls="prefs">설정</button>
    </div>
    <div id="prefs" hidden>
      <label class="toggle"><input type="checkbox" id="shortcut">채팅 화면에 북마크 아이콘 표시</label>
      <small>아이콘은 끌어서 옮길 수 있어요. 서사컨트롤러로 입력창을 확대해 작성하는 동안에는 북마크 버튼을 잠시 숨기고, 입력창이 줄어들면 다시 표시해요.</small>
      <label class="toggle"><input type="checkbox" id="replyButtons">AI 답변에 빠른 저장 버튼 표시</label>
      <small>AI 답변의 작은 북마크를 누르면 저장되고, 한 번 더 누르면 저장 해제돼요. 개인 메모·대표 문장·상단 고정이 있는 북마크는 확인 후 해제해요. 해제 직후 실행 취소할 수 있어요. 입력창·HUD 등의 화면 요소와 겹치는 버튼은 숨겨요. 스크롤 중 잠시 숨겼다가 멈추면 안전한 위치의 버튼만 표시해요. 기본 OFF예요.</small>
      <div class="row"><button id="export">북마크 백업</button><button id="restore">북마크 복원</button></div>
      <input type="file" id="file" hidden accept=".json,application/json">
      <small>이 방의 북마크와 개인 메모만 백업해요. 복원할 때 기존 항목은 유지해요. 백업 파일에 대화 원문이 포함돼요.</small>
    </div>
    <details id="guide"><summary>ⓘ 북마크 이용 안내</summary><section>
      <details><summary>1. 마음에 드는 장면 저장하기</summary><p>북마크 탭에서 ‘＋ 대화 저장’을 누른 뒤 채팅 화면의 AI 답변 본문을 눌러 주세요. 답변 전체가 저장돼요. 또는 북마크 탭 → 설정 ▾ → AI 답변에 빠른 저장 버튼 표시를 켜고 답변 끝의 북마크를 누르세요. 채워진 북마크를 다시 누르면 저장 해제돼요. 개인 메모·대표 문장·상단 고정이 있으면 삭제 여부를 먼저 확인해요. 해제 알림의 ‘실행 취소’로 복원할 수 있고, 메모·달력·체크리스트로 복사한 기록은 그대로 남아요. 대표 문장은 나중에 지정해도 돼요.</p></details>
      <details><summary>2. 대표 문장과 미리보기</summary><p>북마크 카드의 ••• → ‘대표 문장 지정’을 누르세요. 문단 하나를 누르거나 시작과 끝 문단을 눌러 여러 문단을 선택할 수 있어요. ‘직접 선택’으로 원하는 구절만 지정할 수도 있어요. 이후 변경 또는 해제할 수 있어요. 목록은 기본 접힌 상태이며 펼쳤을 때 3줄·5줄·10줄·전체를 선택해요. 펼친 상태에서 ‘저장본’으로 원문 전체를 열람할 수 있어요. 검색창에 대사·개인 메모를 입력하거나 고정 항목만 모아 볼 수 있어요.</p></details>
      <details><summary>3. 상단 고정과 개인 메모</summary><p>카드의 ••• → 📌 고정을 누르면 자주 보는 북마크가 목록 상단에 모여요. 여러 개 고정할 수 있고 해제도 가능해요. ••• → ‘메모 추가’로 장면에 대한 개인적인 기록을 남겨 보세요.</p></details>
      <details><summary>4. 저장한 장면으로 이동하기</summary><p>‘이 턴으로 가기’는 저장한 답변을 찾아 이동해요. 아주 초반의 장면은 ‘초반부터 찾기’를 이용해 보세요. ‘최신 대화로’를 누르면 최근 대화로 돌아가요. 도착이 확인되면 보라색 강조와 도착 알림이 표시돼요. 긴 채팅방에서는 로딩 시간이 걸리거나 탐색이 중단될 수 있어요. 탐색은 취소할 수 있으며, 안내에 따라 크랙의 위·아래 화살표를 직접 눌러야 할 수도 있어요.</p></details>
      <details><summary>5. 메모·달력·체크리스트로 바로 복사</summary>
      <p>① 원하는 북마크 카드의 ••• → ‘바로 복사’를 눌러요. ② 대표 문장·개인 메모·저장 원문 중 보낼 내용을 골라요. 복사하기 전 내용을 편집할 수 있어요. ③ 보낼 탭과 추가할 곳을 선택하고 마지막 저장 버튼을 눌러요.</p>
      <p><b>💌 메모</b> · 명대사, 받은 선물, 사건 기록 등을 새 메모로 만들거나 기존 메모 끝에 추가해요.</p>
      <p><b>📅 달력</b> · 기념일, 첫 만남, 약속 등을 새 일정으로 저장하거나 기존 일정에 덧붙여요. 대화 첫 줄에 인식 가능한 날짜가 있으면 해당 날짜가 추천돼요. 없으면 달력에서 선택한 날짜(없으면 오늘)를 사용해요. 시간선과 날짜를 직접 확인·수정하고 제목을 입력한 뒤 저장해 주세요. 예: 대화 첫 줄이 2028.04.27이라면 2028년 4월 27일 일정으로 저장할 수 있어요.</p>
      <p><b>☑️ 체크리스트</b> · 약속이나 해야 할 일을 체크 항목으로 추가해요. 새 목록을 만들거나 기존 목록을 선택할 수 있어요.</p>
      <p>복사된 기록은 원본 북마크와 별개예요. 북마크만 저장해도 달력에 일정이 자동 생성되지는 않아요. 복사 완료 후 ‘보기’에서 추가한 기록을 바로 열 수 있어요.</p></details>
      <details><summary>6. 북마크 아이콘과 조아바 등록</summary><p>북마크 탭 → 설정 ▾ → ‘채팅 화면에 북마크 아이콘 표시’를 켜면 🔖 바로가기 아이콘이 나타나요. 끌어서 위치를 옮길 수 있어요. 조아바에서 ＋ → ‘화면에서 버튼 골라 넣기’ → 🔖 아이콘을 골라 등록해 보세요. 북마크만 바로 열 수 있어요. 이 아이콘은 처음에는 OFF 상태예요. 조아바에 포켓메모 또는 북마크를 등록하면 새 배포 버전이 확인될 때 조아바 알림 표시와 연동돼요.</p></details>
      <details><summary>7. 저장 위치와 백업</summary><p>북마크와 개인 메모는 현재 채팅방별로 이 브라우저에 저장해요. 핸드폰과 컴퓨터 사이에서 자동으로 동기화되지 않아요. 설정 ▾ → ‘북마크 백업’으로 파일을 저장하고 다른 기기의 같은 채팅방에서 ‘북마크 복원’을 눌러 주세요. 기존 북마크는 유지하고 중복은 제외해요. 백업에는 대화 원문이 포함되므로 공유에 주의해 주세요. 사이트 데이터를 삭제하면 저장 기록이 사라질 수 있어요.</p></details>
    </section></details>
    <div class="row previewbar"><small>펼쳤을 때</small>
      <div id="lines" role="group" aria-label="미리보기 길이"><button data-count="3">3줄</button><button data-count="5">5줄</button><button data-count="10">10줄</button><button data-count="all">전체</button></div>
    </div>
    <small id="lastMove" hidden></small>
    <p id="note" role="status"></p>
    <div class="row summary"><strong id="count"></strong><div id="summaryTools"><button id="expandAll">모두 펼치기</button><button id="foldAll">모두 접기</button></div></div>
    <div id="searchRow" hidden><input id="searchMarks" type="search" placeholder="대사·메모 검색" aria-label="북마크 검색"><button id="onlyPinned" aria-pressed="false" title="고정 항목만 보기">📌</button><button id="orderMarks" title="정렬 변경">최신순</button></div>
    <div id="marks"></div><div id="noMatch" class="empty" hidden>조건에 맞는 북마크가 없어요.</div>
    <small class="foot">이 브라우저에만 저장해요. 설정에서 백업할 수 있어요.</small>
  </section>
  <div id="shade" hidden></div>
  <div id="editor" hidden role="dialog" aria-modal="true" aria-label="대표 문장 선택"></div>
  <div id="bar" hidden><span id="msg" role="status"></span><button id="cancel">취소</button></div>
  <div id="arrival" hidden role="status" aria-live="polite"><span class="moon" aria-hidden="true">☾</span><b id="toastText">북마크 발견 ✧</b><small id="arrivalDetail"></small><button id="undoQuick" type="button" hidden>실행 취소</button></div>
`;
  document.documentElement.appendChild(host);
  const $=id=>ui.getElementById(id);
  let rid=room(), mode='idle', task=null, timer, clearFlash=()=>{};
  const launchKey='pocket-archive:shortcut:v1';
  const xyKey=()=>launchKey+(innerWidth<=650?':mobile':':desktop');
  const quick=$('open');
  let shortcut=false,drag=null,dragged=false,sceneExpansionActive=false;
  try{shortcut=localStorage.getItem(launchKey)==='1'}catch{}
  function place(x,y) {
    const b=launcherVisibleBounds();
    const pt={x:Math.max(b.left+4,Math.min(b.left+b.width-44,x)),y:Math.max(b.top+4,Math.min(b.top+b.height-44,y))};
    const guard=pmComposerCover().rect;
    const overlaps=()=>pmRectIntersects({left:pt.x,top:pt.y,right:pt.x+39,bottom:pt.y+39},guard);
    if(overlaps())pt.y=Math.max(b.top+4,Math.min(pt.y,guard.top-43));
    // A very tall overlay may leave no usable space. Keep the chosen
    // position in storage; this temporary correction is not persisted.
    const hidden=overlaps()?'hidden':'';
    if(quick.style.visibility!==hidden)quick.style.visibility=hidden;
    const xx=pt.x+'px',yy=pt.y+'px';
    if(quick.style.left!==xx)quick.style.left=xx;
    if(quick.style.top!==yy)quick.style.top=yy;
    return pt;
  }
  function resetPoint(){
    let pos;try{pos=JSON.parse(localStorage.getItem(xyKey()))}catch{}
    place(Number.isFinite(pos?.x)?pos.x:innerWidth-51,Number.isFinite(pos?.y)?pos.y:innerHeight*.36);
  }
  function reflect(){
    const expanded=pmSceneExpanded();
    // Scene Controller grows the composer in-place. Do not compete with it:
    // preserve the shortcut's stored position and suspend only bookmark controls.
    if(expanded!==sceneExpansionActive){sceneExpansionActive=expanded;scheduleReplyScan();}
    const hide=!(shortcut&&rid&&!panelOpen&&mode==='idle'&&!expanded&&launcher.style.display!=='none'&&launcher.style.visibility!=='hidden');
    if(quick.hidden!==hide){quick.hidden=hide;if(!hide)resetPoint();else drag=null;}
    else if(!hide&&!drag)resetPoint();
    // Low-frequency fallback for position-only changes (CSS animation,
    // virtualized rows, keyboard or a third-party HUD without resize events).
    if(replyEnabled&&buttons.size&&!replyMotionTimer&&Date.now()-replySafetyAt>850)scheduleReplySafety();
  }
  // Immediate response to focus/blur-driven expansion; the existing room
  // visibility sync also recovers if the site's composer is replaced.
  new MutationObserver(reflect).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['data-scene-comfort']});
  quick.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const r=quick.getBoundingClientRect();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};dragged=false;
    try{quick.setPointerCapture(e.pointerId)}catch{}
  };
  quick.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.abs(dx)+Math.abs(dy)>5)dragged=true;
    if(dragged)drag.pos=place(drag.left+dx,drag.top+dy);
  };
  quick.onpointerup=quick.onpointercancel=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(drag.pos)try{localStorage.setItem(xyKey(),JSON.stringify(drag.pos))}catch{}
    drag=null;
  };
  quick.onclick=e=>{if(dragged&&e.detail){dragged=false;return;}changeRoom();if(current)panel();};
  const fit=()=>{if(!quick.hidden&&!drag)resetPoint();if(mode==='edit')fitEditor();};
  window.addEventListener('resize',fit,{passive:true});
  window.visualViewport?.addEventListener('resize',fit,{passive:true});
  function fitEditor(){
    const v=window.visualViewport;
    const h=v?.height||innerHeight;
    const ed=$('editor'),height=Math.min(ed.classList.contains('personal')?410:ed.classList.contains('sending')?720:900,Math.max(170,Math.min(innerHeight*.8,h-18)));
    ed.style.top=((v?.offsetTop||0)+Math.max(4,(h-height)/2))+'px';ed.style.height=height+'px';
  }
  $('settings').onclick=()=>{
    $('prefs').hidden=!$('prefs').hidden;
    $('settings').setAttribute('aria-expanded',String(!$('prefs').hidden));
  };
  $('shortcut').onchange=()=>{
    const next=$('shortcut').checked;
    try{localStorage.setItem(launchKey,next?'1':'0');shortcut=next;reflect();}
    catch{$('shortcut').checked=shortcut;$('note').textContent='아이콘 설정을 저장할 수 없어요.';}
  };
  function editMemo(mark,refresh,trigger){
    const top=outerPanel.scrollTop;
    show('edit');
    const ed=$('editor');ed.classList.add('personal');ed.setAttribute('aria-label','북마크 개인 메모');fitEditor();
    const title=document.createElement('b');title.textContent='개인 메모';
    const context=document.createElement('div');context.className='snippet';
    const part=quoteRange(mark);
    context.textContent=(part?mark.text.slice(...part):mark.text).slice(0,240);
    const input=document.createElement('textarea');input.setAttribute('aria-label','개인 메모 내용');
    input.placeholder='이 장면을 기억하고 싶은 이유가 있나요?';
    const old=mark.memo||'';input.value=old;
    const feedback=document.createElement('div');feedback.className='feedback';feedback.setAttribute('role','status');
    const back=()=>{
      sync();if(mode!=='edit'||rid!==mark.room)return;
      show('panel');outerPanel.scrollTop=top;trigger.focus({preventScroll:true});
    };
    const exit=()=>{if(input.value===old||confirm('작성 중인 메모를 저장하지 않고 닫을까요?'))back()};
    const save=action('저장',()=>{
      sync();if(mode!=='edit'||rid!==mark.room)return;
      try{
        const items=load(),live=items.find(x=>x.uid===mark.uid);
        if(!live||live.text!==mark.text||(live.memo||'')!==old){
          feedback.textContent='다른 창에서 변경된 항목이에요. 작성한 내용을 복사한 뒤 다시 열어 주세요.';return;
        }
        const value=input.value;
        if(value.trim())live.memo=value;else delete live.memo;
        persist(items);mark.memo=live.memo;refresh();back();
      }catch{feedback.textContent='저장 공간을 확인해 주세요. 메모를 저장하지 못했어요.';}
    });
    save.className='primary';
    const header=document.createElement('div');header.className='row';header.append(title,action('취소',exit));
    const footer=document.createElement('div');footer.className='row';footer.append(save);
    ed.replaceChildren(header,context,input,feedback,footer);input.focus({preventScroll:true});
  }
  const backupFormat='pocket-archive-backup';
  $('export').onclick=()=>{
    if(!rid||rid!==room())return;
    let url;
    try{
      const items=load();
      if(!items.length){$('note').textContent='백업할 북마크가 없어요.';return;}
      const blob=new Blob([JSON.stringify({format:backupFormat,version:1,roomId:rid,exportedAt:new Date().toISOString(),items})],{type:'application/json'});
      const a=document.createElement('a');url=URL.createObjectURL(blob);
      a.href=url;a.download='pocket-bookmarks-'+Date.now()+'.json';document.body.appendChild(a);
      try{a.click()}finally{a.remove()}
      $('note').textContent='북마크 '+items.length+'개를 파일로 만들었어요. 다운로드 목록을 확인해 주세요.';
    }catch{$('note').textContent='북마크를 백업하지 못했어요.';}
    finally{if(url)setTimeout(()=>URL.revokeObjectURL(url),45000);}
  };
  function checkedItem(m,roomId){
    if(!m||m.room!==roomId||!['uid','gid','text'].every(k=>typeof m[k]==='string'&&m[k].trim())||
      !['mid','index','memo'].every(k=>m[k]===undefined||typeof m[k]==='string')||
      !Number.isSafeInteger(m.at)||m.at<0||m.at>8640000000000000||
      (m.quote!=null&&!quoteRange(m)))throw Error();
    const item={room:roomId,uid:m.uid,gid:m.gid,mid:m.mid||'',index:m.index||'',text:m.text,at:m.at};
    if(m.memo)item.memo=m.memo;
    if(m.quote)item.quote=m.quote.slice();
    if(m.pinned===true)item.pinned=true;
    return item;
  }
  let restoreRoom='';
  $('restore').onclick=()=>{restoreRoom=rid;$('file').value='';$('file').click();};
  $('file').onchange=async e=>{
    const file=e.target.files?.[0],id=restoreRoom;
    const ok=()=>!!id&&rid===id&&room()===id&&mode==='panel';
    if(!file||!ok())return;
    const status=s=>{if(ok())$('note').textContent=s};
    if(file.size>24*1024*1024)return status('24MB 이하의 북마크 백업 파일을 선택해 주세요.');
    let incoming;
    try{
      const value=JSON.parse(await file.text());
      if(!ok())return;
      if(value.format!==backupFormat||value.version!==1||!Array.isArray(value.items))throw Error();
      if(value.roomId!==id)return status('다른 채팅방의 백업이에요. 저장했던 방에서 복원해 주세요.');
      incoming=value.items.map(m=>checkedItem(m,id));
    }catch{return status('북마크 백업 형식이 올바르지 않아요. 기존 기록은 그대로예요.');}
    try{
      const raw=localStorage.getItem(key(id)),items=load(),added=[];
      const ids=new Set(items.map(m=>m.uid)),byGroup=new Map();
      const index=m=>{if(!byGroup.has(m.gid))byGroup.set(m.gid,[]);byGroup.get(m.gid).push(m)};
      items.forEach(index);
      for(const m of incoming){
        if(ids.has(m.uid)||byGroup.get(m.gid)?.some(v=>['exact','text'].includes(compareMark(v,m))))continue;
        added.push(m);ids.add(m.uid);index(m);
      }
      const summary='새 북마크 '+added.length+'개 · 중복 제외 '+(incoming.length-added.length)+'개';
      if(!added.length)return status(summary+' · 기존 기록을 유지했어요.');
      if(!confirm(summary+'\n기존 북마크와 메모는 유지하고 새 항목만 추가할까요?')||!ok())return;
      if(localStorage.getItem(key(id))!==raw)return status('다른 창에서 기록이 바뀌었어요. 다시 시도해 주세요.');
      persist(items.concat(added).sort((a,b)=>b.at-a.at));panel('복원 완료 · '+summary);
    }catch{status('북마크를 복원하지 못했어요. 저장 공간과 브라우저 권한을 확인해 주세요.');}
  };

  let arrivalTimer;
  function hideArrival(){clearTimeout(arrivalTimer);$('arrival').hidden=true;$('undoQuick').hidden=true;$('undoQuick').onclick=null;}
  function showArrival(t,mark){
    if(t.room!==room()||rid!==t.room||mode!=='notice'||document.hidden)return;
    $('arrivalDetail').textContent=[sceneInfo(mark).turn,((performance.now()-t.started)/1000).toFixed(1)+'초'].filter(Boolean).join(' · ');
    $('toastText').textContent='북마크 발견 ✧';
    $('bar').hidden=true;
    $('arrival').hidden=false;
    arrivalTimer=setTimeout(()=>{if(mode==='notice')show('idle');else hideArrival();},2100);
  }
  function show(next,message='') {
    hideArrival();
    clearTimeout(timer);
    mode=next;
    $('bar').classList.remove('manual');
    $('bar').dataset.mode=next;
    if(next==='panel'){
      host.style.cssText='display:block';mountArchive(host);
    }else{
      undockArchive(host);
      host.style.cssText='all:initial;font:14px/1.5 system-ui,-apple-system,sans-serif;color:#f3eefb;color-scheme:dark;overflow-wrap:anywhere;word-break:keep-all;position:fixed;width:0;height:0;left:0;top:0;z-index:2147483646';
    }
    reflect();scheduleReplyScan();
    $('shade').hidden=next!=='edit';
    $('editor').classList.remove('personal','sending');
    if(next==='edit'){$('editor').setAttribute('aria-label','대표 문장 선택');fitEditor();}

    $('box').hidden=next!=='panel';
    // Release potentially long saved texts and their event handlers during navigation.
    if(next!=='panel' && next!=='edit') $('marks').replaceChildren();
    $('editor').hidden=next!=='edit';
    if (next!=='edit') $('editor').replaceChildren();
    $('bar').hidden=!['pick','jump','notice'].includes(next);
    $('msg').textContent=message;
    $('cancel').textContent=next==='notice'?'닫기':'취소';
    if(next==='notice') timer=setTimeout(()=>show('idle'),4200);
  }
  function sync() {
    const id=room();
    if (id===rid) return;
    rid=id; task=null; head=null; clearFlash();
    $('searchMarks').value='';pinnedOnly=false;newestFirst=true;clearReplyButtons();scheduleReplyScan();
    $('lastMove').hidden=true; $('lastMove').textContent='';
    $('marks').replaceChildren(); $('note').textContent='';
    show('idle');
  }
  function load() {
    const items=JSON.parse(localStorage.getItem(key(rid))||'[]');
    if (!Array.isArray(items) || !items.every(m=>m?.room===rid && typeof m.text==='string' && m.gid && m.uid)) throw Error();
    return items;
  }
  function persist(items) {
    replyCache=null;replyMatches=new WeakMap();
    if (items.length) localStorage.setItem(key(rid),JSON.stringify(items));
    else localStorage.removeItem(key(rid));
  }
  function action(label,fn) {
    const b=document.createElement('button');
    b.textContent=label; b.onclick=fn; return b;
  }
  const linesKey='pocket-archive:preview-lines:v1';
  function applyLines(value) {
    const length=['3','5','10','all'].includes(value)?value:'5';
    $('box').style.setProperty('--lines',length==='all'?'unset':length);
    $('box').classList.toggle('allLines',length==='all');
    for(const b of $('lines').children) b.setAttribute('aria-pressed',String(b.dataset.count===length));
  }
  function readLines() {
    try { applyLines(localStorage.getItem(linesKey)); } catch { applyLines('5'); }
  }
  for(const b of $('lines').children) b.onclick=()=>{
    const count=b.dataset.count;
    applyLines(count);
    try { localStorage.setItem(linesKey,count); }
    catch { $('note').textContent='이번 화면에만 길이를 적용했어요. 저장 공간을 확인해 주세요.'; }
  };
  function quoteRange(mark) {
    const part=mark.quote;
    return Array.isArray(part) && part.length===2 && part.every(Number.isInteger) &&
      part[0]>=0 && part[1]>part[0] && part[1]<=mark.text.length ? part : null;
  }
  // Treat the original snapshot as immutable. Store only UTF-16 offsets in it.
  function renderBody(body,mark,full) {
    body.className=full?'original':'preview';
    const range=quoteRange(mark);
    if(!range) {
      body.textContent=full?mark.text:mark.text.replace(/\n[ \t]*\n+/g,'\n');
      return;
    }
    const [a,b]=range;
    const selected=document.createElement('mark');
    selected.textContent=mark.text.slice(a,b);
    const before=document.createElement('span'), after=document.createElement('span');
    before.textContent=mark.text.slice(0,a); after.textContent=mark.text.slice(b);
    body.replaceChildren(before,selected,after);
  }
  // Use line boundaries except inside paired dialogue quotes. Preserve offsets in the snapshot.
  function passageRanges(text) {
    const ranges=[];
    let start=0;
    const emit=end=>{
      const part=text.slice(start,end), value=part.trim();
      if(value) {
        const a=start+part.indexOf(value);
        ranges.push([a,a+value.length]);
      }
      start=end+1;
    };
    for (const m of text.matchAll(/“[^“”]*”|"[^"]*"|「[^「」]*」|『[^『』]*』|\n/gu)) {
      if(m[0]==='\n') emit(m.index);
    }
    emit(text.length);
    return ranges;
  }
  function editQuote(mark,card,trigger) {
    sync(); if(mark.room!==rid) return;
    const box=outerPanel, oldTop=box.scrollTop;
    const original=mark.text;
    let choice=quoteRange(mark), exact=false;
    show('edit');
    const root=$('editor'), header=document.createElement('div'), footer=document.createElement('div');
    const area=document.createElement('div'), hint=document.createElement('small'), feedback=document.createElement('div');
    const title=document.createElement('b'); title.textContent='대표 문장 선택';
    header.className=footer.className='row'; area.className='options';
    feedback.className='feedback'; feedback.setAttribute('role','status');
    function back(updated=false) {
      sync(); if(mode!=='edit'||mark.room!==rid) return;
      show('panel'); box.scrollTop=oldTop;
      if(updated) {
        const delta=card.getBoundingClientRect().top-box.getBoundingClientRect().top;
        if(delta<150 || delta>box.clientHeight-110) box.scrollTop+=delta-160;
      }
      trigger.focus({preventScroll:true});
    }
    function saveQuote(range) {
      sync(); if(mode!=='edit'||mark.room!==rid) return;
      try {
        const items=load(), current=items.find(x=>x.uid===mark.uid);
        if(!current || current.text!==original || JSON.stringify(current.quote)!==JSON.stringify(mark.quote)) {
          panel('다른 창에서 북마크가 바뀌었어요. 다시 확인해 주세요.'); return;
        }
        if(range) current.quote=range.slice();
        else delete current.quote;
        persist(items);
        if(range) mark.quote=range.slice();
        else delete mark.quote;
        card.refresh(); back(true);
      } catch { feedback.textContent='저장하지 못했어요. 저장 공간을 확인해 주세요.'; }
    }
    const reset=action('지정 해제',()=>saveQuote(null)), save=action('저장',()=>{if(choice) saveQuote(choice);});
    save.className='primary'; reset.hidden=!choice;
    function choose(range) {
      choice=range;
      save.disabled=!range;
      feedback.textContent=range?'선택한 부분  ·  '+clean(original.slice(...range)):'목록에 표시할 부분을 골라 주세요.';
    }
    function redraw() {
      area.replaceChildren(); area.scrollTop=0;
      toggle.textContent=exact?'문단 선택':'직접 선택';
      if(exact) {
        hint.textContent='원문에서 원하는 부분을 길게 누르거나 드래그해 선택한 뒤 저장해 주세요.';
        const raw=document.createElement('textarea');
        raw.readOnly=true; raw.value=original; raw.setAttribute('aria-label','저장한 원문');
        area.append(raw);
        if(choice) raw.setSelectionRange(...choice);
        function selection() {
          if (!raw.isConnected || !exact || raw.selectionStart===raw.selectionEnd) return;
          const selected=raw.value.slice(raw.selectionStart,raw.selectionEnd);
          const trimmed=selected.trim();
          if(!trimmed) return;
          const a=raw.selectionStart+selected.indexOf(trimmed);
          choose([a,a+trimmed.length]);
        }
        for(const name of ['select','selectionchange','keyup','mouseup','touchend','blur']) raw.addEventListener(name,selection);
        save.onpointerdown=selection;
      } else {
        save.onpointerdown=null;
        hint.textContent='원하는 문단을 누르세요. 이어서 마지막 문단을 누르면 그 사이까지 선택돼요. 같은 문단을 다시 누르면 선택이 풀려요.';
        const ranges=passageRanges(original), buttons=[];
        let anchor=-1;
        function paint() {
          buttons.forEach((button,i)=>{
            const [a,b]=ranges[i];
            button.setAttribute('aria-pressed',String(!!choice && choice[0]<b && choice[1]>a));
          });
        }
        ranges.forEach(([a,b],i)=>{
          const line=document.createElement('p'); line.className='passage';
          const button=action(original.slice(a,b),()=>{
            if(anchor===i || (anchor<0 && choice && choice[0]===a && choice[1]===b)) {
              anchor=-1; choose(null);
            } else if(anchor<0) {
              anchor=i; choose([a,b]);
            } else {
              choose([ranges[Math.min(i,anchor)][0],ranges[Math.max(i,anchor)][1]]);
              anchor=-1;
            }
            paint();
          });
          buttons.push(button); line.append(button); area.append(line);
        });
        paint();
        const active=buttons.find(b=>b.getAttribute('aria-pressed')==='true');
        if(active) area.scrollTop=Math.max(0,active.offsetTop-24);

      }
    }
    const toggle=action('직접 선택',()=>{exact=!exact;redraw();});
    header.append(title,toggle,action('취소',()=>back()));
    footer.append(reset,save);
    root.replaceChildren(header,hint,area,feedback,footer);
    choose(choice);redraw();
  }
  function sceneInfo(mark){
    const first=mark.text.trimStart().split('\n',1)[0].slice(0,420);
    const turn=first.match(/(?:^|[^0-9])(\d{1,8})\s*턴(?=$|[^가-힣0-9])/u)?.[1];
    const d=first.match(/(?:^|\D)(\d{4})\s*[./년-]\s*(\d{1,2})\s*[./월-]\s*(\d{1,2})(?!\d)/);
    let date='';
    if(d){
      const iso=[d[1],d[2].padStart(2,'0'),d[3].padStart(2,'0')].join('-');
      const dt=new Date(iso+'T00:00:00Z');
      if(Number.isFinite(dt.valueOf())&&dt.toISOString().slice(0,10)===iso&&+d[1]>0)date=iso;
    }
    return {turn:turn?turn+'턴':'',date};
  }
  function sendCopy(mark,button,report){
    sync();if(current!==rid||rid!==mark.room)return;
    const roomId=rid,top=outerPanel.scrollTop;
    const {date,turn}=sceneInfo(mark),part=quoteRange(mark);
    const sources=[];
    if(part)sources.push(['대표 문장',mark.text.slice(...part)]);
    if(mark.memo?.trim())sources.push(['개인 메모',mark.memo]);
    sources.push(['저장 원문',mark.text]);
    const stores=[
      ['메모',PREFIX+'room:'+rid,'notes','새 메모'],
      ['달력',PC_PREFIX+rid,'events','새 일정'],
      ['체크리스트',PM_CHECK_PREFIX+rid,'lists','새 체크리스트']
    ];
    const raw=[],records=[];
    for(const [name,k,field] of stores){
      try{
        const str=localStorage.getItem(k),rec=str===null?null:JSON.parse(str);
        if(str!==null&&(!Array.isArray(rec?.[field])||rec[field].some(v=>!v?.id)||
          (field==='notes'&&(!Array.isArray(rec.folders)||rec.version>1))||
          (field==='events'&&(!rec.timelines?.length||!rec.settings))))throw Error();
        raw.push(str);records.push(rec);
      }catch{raw.push(undefined);records.push(null)}
    }
    const timelines=records[1]?.timelines||cal.timelines;
    show('edit');
    const ed=$('editor');ed.classList.add('sending');ed.setAttribute('aria-label','바로 복사');
    ed.innerHTML=`<div class="row"><b>바로 복사</b><button id="quit">취소</button></div>
      <div class="sendScroll">
        <div class="row choices" id="source" role="group" aria-label="복사할 내용"></div>
        <textarea id="draft" aria-label="복사할 내용 편집" rows="4"></textarea>
        <div class="row cliprow"><small>여기서 고쳐도 원본은 그대로예요.</small><button id="clip">클립보드 복사</button></div>
        <div class="row choices" id="dest" role="group" aria-label="복사할 곳"></div>
        <label id="lineLabel">시간선<select id="timeline"></select></label>
        <label>추가할 곳<select id="target"></select></label>
        <label id="dateLabel">날짜<input type="date" id="date"></label>
        <small id="dateHint"></small>
        <small id="copyHint"></small>
        <label id="nameLabel">제목 (비우면 자동 입력)<input id="title" type="text"></label>
      </div><div class="feedback" id="result" role="status"></div>
      <div class="row"><button class="primary" id="commit">추가</button></div>`;
    fitEditor();
    const valid=()=>roomId===room()&&rid===roomId&&current===roomId&&mode==='edit'&&ed.contains(draft);
    const draft=$('draft'),target=$('target'),line=$('timeline'),name=$('title'),result=$('result'),commit=$('commit');
    const changed=()=>draft.value!==sources[source][1];
    const back=()=>{
      if(!valid()){sync();return;}
      show('panel');outerPanel.scrollTop=top;button.focus({preventScroll:true});
    };
    $('quit').onclick=()=>{if(!changed()||confirm('수정한 복사 내용을 버리고 닫을까요?'))back()};
    const option=(v,t)=>{const o=document.createElement('option');o.value=v;o.textContent=t;return o;};
    for(const t of timelines)line.append(option(t.id,t.name));
    if(timelines.some(t=>t.id===calTimeline))line.value=calTimeline;
    const titles=['','',''];
    let source=0,dest=0;
    draft.value=sources[0][1];
    $('date').value=date||calDate||pcToday();
    $('dateHint').textContent=date?'대화 첫 줄에서 찾은 날짜예요. 확인 후 추가해 주세요.':'달력에서 선택된 날짜예요. 장면 날짜를 확인해 주세요.';
    const pressed=(id,i)=>Array.from($(id).children).forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    function suggest(){
      const first=clean(draft.value).slice(0,34);
      name.placeholder=dest===2?'북마크 모음':(turn?turn+' · ':'')+(first||stores[dest][3]);

    }
    function update(){
      const isNew=!target.value;
      $('copyHint').textContent=['새 메모 또는 기존 메모 끝에 복사해요.','시간선·날짜·추가할 일정을 확인하고 저장해 주세요.','새 목록 또는 기존 목록에 체크 항목으로 추가해요.'][dest];
      $('nameLabel').hidden=!isNew;
      $('dateLabel').hidden=$('dateHint').hidden=dest!==1||!isNew;
      const unavailable=raw[dest]===undefined||(dest!==0&&raw[1]===undefined);
      result.textContent=unavailable?'저장된 정보를 읽을 수 없어 복사를 중단했어요.':'';
      commit.textContent=isNew?['새 메모로 저장','새 일정으로 저장','새 목록에 항목 추가'][dest]:['메모 끝에 추가','일정 내용 끝에 추가','체크 항목 추가'][dest];
      if(isNew&&dest===1&&$('date').value)commit.textContent=$('date').value.replace(/-/g,'.')+' 일정으로 저장';
      commit.disabled=unavailable||!draft.value.trim();
      suggest();
    }
    function targets(){
      pressed('dest',dest);
      $('lineLabel').hidden=dest===0||timelines.length<2;
      const [, ,field,label]=stores[dest];
      target.replaceChildren(option('', '＋ '+label));
      for(const item of records[dest]?.[field]||[]){
        if(dest&&item.timeline!==line.value)continue;
        const locked=item.contentLocked||item.locked;
        const opt=option(item.id,(locked?'🔒 ':'')+(dest===1?item.date+' · ':'')+(item.title||'제목 없음'));
        opt.disabled=!!locked;target.append(opt);
      }
      name.value=titles[dest];update();
    }
    name.oninput=()=>{titles[dest]=name.value};
    $('date').oninput=update;target.onchange=update;line.onchange=targets;draft.oninput=update;
    sources.forEach(([label,value],i)=>$('source').append(action(label,()=>{
      if(i===source)return;
      if(changed()&&!confirm('수정한 복사 내용을 바꿀까요?'))return;
      source=i;draft.value=value;pressed('source',i);update();
    })));
    stores.forEach(([label],i)=>$('dest').append(action(label,()=>{if(i!==dest){dest=i;targets()}})));
    pressed('source',0);targets();
    $('clip').onclick=async()=>{
      if(!valid()||!draft.value.trim())return;
      try{await navigator.clipboard.writeText(draft.value);result.textContent='클립보드에 복사했어요.'}
      catch{if(valid()){draft.focus();draft.select();result.textContent='선택한 내용을 기기에서 복사해 주세요.'}}
    };
    commit.onclick=()=>{
      if(!valid()||commit.disabled)return;
      const text=draft.value,chosen=target.value,[label,k,field]=stores[dest];
      if(!text.trim())return;
      if(!chosen&&dest===1&&!$('date').value){result.textContent='날짜를 선택해 주세요.';return}
      const title=name.value.trim()||name.placeholder;
      let item,next;
      try{
        if(localStorage.getItem(k)!==raw[dest]||(dest&&localStorage.getItem(stores[1][1])!==raw[1])){
          result.textContent='기록이 변경됐어요. 복사 창을 다시 열어 주세요.';return;
        }
        const live=load().find(v=>v.uid===mark.uid);
        if(!live||live.text!==mark.text||live.memo!==mark.memo||JSON.stringify(live.quote)!==JSON.stringify(mark.quote)){
          result.textContent='북마크가 변경됐어요. 목록을 다시 열어 주세요.';return;
        }
        if(dest===0&&saveFailed){result.textContent='저장하지 못한 메모가 있어요. 메모 탭을 확인해 주세요.';return;}
        next=JSON.parse(raw[dest]||'null')||[initial(),{...cal,events:[]},{lists:[],settings:{inMemo:true,separate:false}}][dest];
        if(chosen){
          item=next[field].find(x=>x.id===chosen);
          if(!item||item.locked||item.contentLocked||(dest&&item.timeline!==line.value))throw Error();
        }else{
          if(dest===0)item={...newNote(),title};
          if(dest===1)item={...pcNew(),title,timeline:line.value,date:$('date').value};
          if(dest===2)item={id:uid(),title,emoji:'☑️',timeline:line.value,eventId:'',items:[],formats:checkFmtDefaults()};
          next[field].unshift(item);
        }
        if(dest===2)item.items.push({id:uid(),text,done:false});
        else item.text=item.text?item.text+'\n\n'+text:text;
        if(dest===0)item.updated=Date.now();
        localStorage.setItem(k,JSON.stringify(next));
      }catch{result.textContent='추가하지 못했어요. 저장 공간과 잠금 상태를 확인해 주세요.';return}
      commit.disabled=true;
      if(dest===0)data=next;
      if(dest===1){cal=next;calDate=item.date;calMonth=calDate.slice(0,7);calTimeline=item.timeline;calEdit='';calFilter='';}
      if(dest===2){checklist=next;checklistSelected=item.id;checklistTimeline=item.timeline;checklistFilter='';checkCreating=false;checkEditingItem=-1;checkEditorTab='content';}
      back();
      report(label+'에 추가했어요.',()=>{
        if(!validRoom())return;
        if(dest===2){pcOpenChecklist(item);return;}
        if(dest===0){selected=item.id;filter='';folderFilter='';viewMode='read';calendarTab='memo';}
        else{calEdit=item.id;calEditTab='content';calendarTab='calendar';}
        renderPanel();outerPanel.scrollTop=0;
      });
      function validRoom(){return room()===roomId&&current===roomId&&rid===roomId}
      renderWidgets();checkRenderSeparateWidget();pcRenderWidget();
    };
  }

  for(const id of ['expandAll','foldAll'])$(id).onclick=()=>{
    for(const card of $('marks').children)card.expand?.(id==='expandAll');
  };
  let pinnedOnly=false,newestFirst=true;
  function sortMarks(items){return items.sort((a,b)=>Number(b.pinned===true)-Number(a.pinned===true)||(newestFirst?b.at-a.at:a.at-b.at));}
  function applyFilter(reorder=false){
    const root=$('marks'),all=[...root.querySelectorAll('article')];
    if(reorder)for(const c of all.sort((a,b)=>Number(!!b.mark.pinned)-Number(!!a.mark.pinned)||(newestFirst?b.mark.at-a.mark.at:a.mark.at-b.mark.at)))root.append(c);
    const term=clean($('searchMarks').value).toLocaleLowerCase();
    let shown=0;
    for(const c of all){const m=c.mark;c.hidden=(pinnedOnly&&!m.pinned)||(!!term&&!c.searchText().includes(term));if(!c.hidden)shown++;}
    $('count').textContent=(term||pinnedOnly?'검색 결과 '+shown+' / '+all.length+'개':'이 방의 북마크 '+all.length+'개');
    $('noMatch').hidden=!all.length||!!shown;
    $('onlyPinned').setAttribute('aria-pressed',String(pinnedOnly));
    $('orderMarks').textContent=newestFirst?'최신순':'오래된순';
  }
  $('searchMarks').oninput=()=>applyFilter();
  $('onlyPinned').onclick=()=>{pinnedOnly=!pinnedOnly;applyFilter();};
  $('orderMarks').onclick=()=>{newestFirst=!newestFirst;applyFilter(true);};
  function panel(note='') {
    sync(); if(!rid) return;
    if(current!==rid){changeRoom();return;}
    if(task)cancel();
    show('panel'); readLines();
    $('shortcut').checked=shortcut;$('replyButtons').checked=replyEnabled;
    $('prefs').hidden=true;$('settings').setAttribute('aria-expanded','false');$('guide').open=false;
    $('count').textContent='이 방의 북마크';
    if(!note&&document.getElementById('pocket-archive-turn-test'))note='단독 아카이브도 켜져 있어요. 중복 실행을 피하려면 단독판을 끄고 새로고침해 주세요.';
    $('note').textContent=note;
    const root=$('marks'); root.replaceChildren();
    try {
      const items=load();
      $('summaryTools').hidden=$('searchRow').hidden=!items.length;
      $('count').textContent='이 방의 북마크 '+items.length+'개';
      if (!items.length) root.innerHTML='<div class="empty"><b>다시 읽고 싶은 장면이 있나요?</b>‘대화 저장’을 누른 뒤 채팅에서<br>마음에 드는 대사나 서술을 눌러 주세요.</div>';
      for (const mark of sortMarks(items)) {
        const card=document.createElement('article'), when=document.createElement('small');
        const info=sceneInfo(mark);
        const stamp=new Date(mark.at);
        when.textContent=[info.turn,stamp.toLocaleString('ko-KR')+' 저장'].filter(Boolean).join(' · ');
        const body=document.createElement('p'),row=document.createElement('div'),details=document.createElement('div');
        row.className='moves';details.className='details';
        const mine=document.createElement('div'),memo=document.createElement('span');
        mine.className='mine';
        const memoHint=document.createElement('p');memoHint.className='memoHint';
        const refresh=()=>{memo.textContent=mark.memo||'';edit.textContent=mark.memo?'메모 수정':'메모 추가';memoHint.hidden=!mark.memo?.trim();memoHint.textContent=mark.memo?'✎ '+clean(mark.memo):'';};
        const edit=action('메모 추가',()=>editMemo(mark,refresh,edit));
        edit.className='memoBtn';refresh();mine.append(memo,edit);
        const extra=document.createElement('div');extra.className='extra';
        const meta=document.createElement('div');meta.className='row meta';
        const quote=action('대표 문장 지정',()=>editQuote(mark,card,quote));
        quote.className='quote';
        let expanded=false,full=false;
        function anchor(){
          const bound=outerPanel.querySelector('.pc-switch').getBoundingClientRect().bottom+10;
          const offset=card.getBoundingClientRect().top-bound;
          if(offset<0||card.getBoundingClientRect().bottom>outerPanel.getBoundingClientRect().bottom)outerPanel.scrollTop+=offset;
        }
        const fold=action('펼치기',()=>card.expand(!expanded,true));
        fold.className='fold';
        const pin=action('고정',()=>{
          if(mode!=='panel'||room()!==rid||rid!==mark.room)return;
          try{
            const records=load(),live=records.find(m=>m.uid===mark.uid);
            if(!live){panel('다른 창에서 북마크가 변경됐어요.');return;}
            if(live.pinned===true)delete live.pinned;else live.pinned=true;
            persist(records);mark.pinned=live.pinned;paintPin();
            const sorted=sortMarks(records),cards=new Map(Array.from(root.children,c=>[c.dataset.uid,c]));
            for(const saved of sorted){const node=cards.get(saved.uid);if(node)root.append(node);}
            $('note').textContent=mark.pinned?'상단에 고정했어요.':'고정을 해제했어요.';
            applyFilter();if(!card.hidden){pin.focus({preventScroll:true});anchor();}
          }catch{$('note').textContent='고정 설정을 저장하지 못했어요.';}
        });
        pin.className='pin';card.dataset.uid=mark.uid;card.mark=mark;card.searchText=()=>clean([mark.text,mark.memo,when.textContent].join(' ')).toLocaleLowerCase();
        const pinTag=document.createElement('span');pinTag.className='pinTag';pinTag.textContent='📌';
        function paintPin(){
          pin.textContent=mark.pinned===true?'📌 해제':'📌 고정';
          pin.setAttribute('aria-pressed',String(mark.pinned===true));
          card.classList.toggle('pinned',mark.pinned===true);pinTag.hidden=!mark.pinned;
        }
        paintPin();const menu=document.createElement('div');menu.className='cardmenu';menu.hidden=true;
        const more=action('•••',()=>{menu.hidden=!menu.hidden;more.setAttribute('aria-expanded',String(!menu.hidden));});more.className='more';more.setAttribute('aria-label','북마크 더보기');more.setAttribute('aria-expanded','false');
        meta.append(pinTag,when,more);
        const view=action('저장본',()=>{
          full=!full;renderBody(body,mark,full);body.scrollTop=0;
          view.textContent=full?'미리보기':'저장본';anchor();
        });
        const reportBox=document.createElement('div');reportBox.className='report';reportBox.setAttribute('role','status');
        const copy=action('바로 복사',()=>sendCopy(mark,copy,(message,open)=>{
          reportBox.replaceChildren(document.createTextNode(message),action('보기',open));
          reportBox.scrollIntoView({block:'nearest',behavior:'instant'});
        }));
        card.refresh=()=>{
          full=false;view.textContent='저장본';
          quote.textContent=quoteRange(mark)?'대표 문장 변경':'대표 문장 지정';
          fold.textContent=expanded?'접기':'내용 펼치기';
          fold.setAttribute('aria-expanded',String(expanded));
          details.hidden=!expanded;
          if(expanded)renderBody(body,mark,false);
          else{
            body.className='compact';
            const range=quoteRange(mark);
            if(range){
              const highlight=document.createElement('mark');highlight.textContent=clean(mark.text.slice(...range));
              body.replaceChildren(highlight);
            }else{
              const excerpt=mark.text.trim().replace(/^\[[^\n]{0,480}?\]\s*(?=\S)/u,'').replace(/^INFO\s*(?:\n|$)/i,'');
              body.textContent=clean(excerpt).slice(0,320)||clean(mark.text).slice(0,320);
            }
          }
          body.scrollTop=0;
        };
        card.expand=(next,focus=false)=>{
          if(next===expanded)return;
          expanded=next;card.refresh();if(focus)anchor();
        };
        card.refresh();
        row.append(action('이 턴으로 가기',()=>jump(mark)),fold);
        extra.append(view,action('초반부터 찾기',()=>jump(mark,true)),action('삭제',()=>{
          if(!confirm('이 북마크와 개인 메모를 삭제할까요? 채팅 원문은 그대로 남아요.'))return;
          sync();if(rid!==mark.room)return;
          try{persist(load().filter(m=>m.uid!==mark.uid));panel('북마크를 삭제했어요.');}
          catch{panel('저장 공간을 확인해 주세요. 삭제하지 못했어요.');}
        }));
        extra.lastElementChild.className='remove';
        const lower=action('접기',()=>card.expand(false,true));lower.className='lower';
        const earlyBtn=extra.children[1],removeBtn=extra.children[2];
        menu.append(pin,quote,copy,earlyBtn,mine,removeBtn);
        details.append(view,lower);
        card.append(meta,body,memoHint,row,reportBox,details,menu);root.append(card);
      }
      applyFilter();
    } catch { root.textContent='북마크를 읽을 수 없어요. 브라우저의 사이트 저장 권한을 확인해 주세요.'; }
    outerPanel.scrollTop=0;
  }
  // Quick-save controls belong to each visible AI reply's scroll layer.
  // They occupy no layout space and do not follow viewport coordinates.
  const replyKey='pocket-archive:reply-buttons:test-v1';
  let replyEnabled=false,replyTimer=0,replyFrame=0,replyObserver=null,replyMutation=null,replyResize=null;
  let replySafetyFrame=0,replyMotionTimer=0,replySafetyAt=0,replyGuardResize=null,replyGuardNodes=new Set();
  try{replyEnabled=localStorage.getItem(replyKey)==='1'}catch{}
  const quickAnchor='data-pm-quick-anchor',quickHost='data-pm-quick-host';
  const quickStyle=document.createElement('style');
  quickStyle.textContent='[data-pm-quick-anchor]{position:relative!important}html:has([data-scene-comfort="expanded"]) [data-pm-quick-host]{opacity:0!important;pointer-events:none!important}';
  document.documentElement.append(quickStyle);
  const quickCSS='<style>button{all:initial;position:absolute;right:0;bottom:0;pointer-events:auto;display:grid;place-items:center;width:34px;height:34px;cursor:pointer;touch-action:manipulation;box-sizing:border-box;color:#ae97ce;-webkit-tap-highlight-color:transparent;background:transparent;border:0;box-shadow:none}button:focus-visible{outline:1px solid #ae97ce;border-radius:6px}button:hover{color:#c8b4e9}button i{display:block;width:13px;height:17px;background:currentColor;clip-path:polygon(evenodd,0 0,100% 0,100% 100%,50% 74%,0 100%,0 0,13% 11%,13% 79%,50% 60%,87% 79%,87% 11%,13% 11%)}button[data-saved="true"]{color:#c9a4f4}button[data-saved="true"] i{clip-path:polygon(0 0,100% 0,100% 100%,50% 74%,0 100%)}:host([data-pm-occluded]) button{visibility:hidden!important;pointer-events:none!important}</style>';
  const observed=new Set(),visible=new Set(),buttons=new Map();
  let replyCache=null,replyCacheRoom='',replyMatches=new WeakMap(),replyRoles=new WeakMap(),unsafeAnchors=new WeakSet();
  function removeReply(g){
    const entry=buttons.get(g);if(!entry)return;
    buttons.delete(g);replyResize?.unobserve(g);for(const el of entry.watched)replyResize?.unobserve(el);entry.host.remove();
    if(entry.positioned)g.removeAttribute(quickAnchor);
  }
  function clearReplyButtons(){for(const g of [...buttons.keys()])removeReply(g);}
  function stopReplyTracking(){
    clearTimeout(replyTimer);replyTimer=0;cancelAnimationFrame(replyFrame);replyFrame=0;
    clearTimeout(replyMotionTimer);replyMotionTimer=0;cancelAnimationFrame(replySafetyFrame);replySafetyFrame=0;
    replyGuardResize?.disconnect();replyGuardResize=null;replyGuardNodes.clear();
    replyObserver?.disconnect();replyMutation?.disconnect();replyResize?.disconnect();
    replyObserver=replyMutation=replyResize=null;observed.clear();visible.clear();
    replyMatches=new WeakMap();replyRoles=new WeakMap();unsafeAnchors=new WeakSet();clearReplyButtons();
  }
  function mountReply(g){
    if(unsafeAnchors.has(g))return null;
    // If a virtualized row was cloned, drop only our own orphan markers.
    for(const child of [...g.children])if(child.hasAttribute(quickHost))child.remove();
    if(g.hasAttribute(quickAnchor))g.removeAttribute(quickAnchor);
    // A new containing block must not relocate existing absolute native UI.
    const positioned=getComputedStyle(g).position==='static';
    if(positioned){
      for(const el of g.querySelectorAll('*')){
        if(el.offsetParent && !g.contains(el.offsetParent) && getComputedStyle(el).position==='absolute'){
          unsafeAnchors.add(g);return null;
        }
      }
      g.setAttribute(quickAnchor,'');
      if(getComputedStyle(g).position==='static'){g.removeAttribute(quickAnchor);return null;}
    }
    const h=document.createElement('span');h.setAttribute(quickHost,'');
    h.style.cssText='all:initial!important;position:absolute!important;display:block!important;right:0!important;bottom:0!important;width:0!important;height:0!important;pointer-events:none!important;overflow:visible!important;z-index:auto!important';
    h.setAttribute('data-pm-occluded','');
    const ui=h.attachShadow({mode:'open'});ui.innerHTML=quickCSS;
    const b=document.createElement('button');b.type='button';b.title='답변 북마크';
    const glyph=document.createElement('i');glyph.setAttribute('aria-hidden','true');b.append(glyph);
    b.onclick=e=>{e.preventDefault();e.stopImmediatePropagation();saveReply(g,b);};
    ui.append(b);g.append(h);
    const entry={host:h,b,positioned,watched:new Set()};buttons.set(g,entry);replyResize?.observe(g);
    return entry;
  }
  const replyMarkdown='.wrtn-markdown,.markdown-body';
  const userRole='[data-role="user"],[data-message-role="user"],[data-author-role="user"],[data-is-user-message="true"],.rounded-lg.break-all';
  const aiRole='[data-role="assistant"],[data-message-role="assistant"],[data-author-role="assistant"],[data-is-user-message="false"],[data-role="bot"],[data-message-role="bot"],[data-author-role="bot"]';
  // Do not infer an AI reply from markdown alone: user messages use it too.
  function classifyReply(g){
    const md=g.querySelector(replyMarkdown);
    if(!md)return false;
    if(g.matches(userRole)||md.closest(userRole))return false;
    const belongs=el=>el.closest(G)===g;
    let affirmative=g.matches(aiRole)||!!md.closest(aiRole);
    // React metadata is optional. Read only the closest message component.
    try{
      let reactRole=null;
      for(let el=md;el;el=el.parentElement){
        const key=Object.keys(el).find(k=>k.startsWith('__reactFiber$'));
        let f=key?el[key]:null,root=f;
        for(let j=0;root?.return&&j<500;j++)root=root.return;
        if(root?.stateNode?.current&&root.stateNode.current!==root)f=f?.alternate;
        for(let i=0;f&&i<100;i++,f=f.return){
          const p=f.memoizedProps;
          if(typeof p?.isUserMessage==='boolean'&&(typeof p.content==='string'||typeof p.messageId==='string'||typeof p.message?.content==='string')){
            reactRole=p.isUserMessage;break;
          }
        }
        if(reactRole!==null||el===g)break;
      }
      if(reactRole===true)return false;
      if(reactRole===false)affirmative=true;
    }catch{}
    // Optional visible turn badge and native response controls. Never depend
    // on a third-party badge being present, or interpret authored story text.
    for(const badge of g.querySelectorAll('.memo-turn-badge')){
      if(!belongs(badge)||badge.closest(replyMarkdown))continue;
      const m=clean(badge.textContent).match(/^\d[\d,]*\s*턴(?:\s+(답변))?(?:\s*[·|]|$)/);
      if(m&&!m[1])return false;
      if(m?.[1])affirmative=true;
    }
    if(affirmative)return true;
    for(const b of g.querySelectorAll('button,[role="button"]')){
      if(!belongs(b)||b.closest(replyMarkdown))continue;
      const label=clean([b.getAttribute('aria-label'),b.getAttribute('title'),b.textContent].filter(Boolean).join(' '));
      if(/^(?:답변\s*비교\s*\d+\s*\/|답변\s*(?:재생성|다시 생성)|(?:재생성|리롤)(?:\s|$)|regenerate(?:\s|$))/i.test(label))return true;
    }
    return false;
  }
  function allowedReply(g,fresh=false){
    if(!g?.isConnected||g.closest('[hidden],[aria-hidden="true"],[role="dialog"]')||g.querySelector('textarea,[contenteditable="true"]'))return false;
    if(fresh||!replyRoles.has(g))replyRoles.set(g,classifyReply(g));
    return replyRoles.get(g)===true;
  }
  function quickStatus(message,undo=null){
    if(mode!=='idle')return;
    hideArrival();
    $('toastText').textContent=message;$('arrivalDetail').textContent='';$('arrival').hidden=false;
    const undoBtn=$('undoQuick');undoBtn.hidden=!undo;
    if(undo)undoBtn.onclick=e=>{e.preventDefault();e.stopPropagation();hideArrival();undo();};
    arrivalTimer=setTimeout(hideArrival,undo?6500:1900);
  }
  function paintSaved(b,saved){
    b.dataset.saved=String(saved);
    b.setAttribute('aria-pressed',String(saved));
    b.setAttribute('aria-label',saved?'북마크 저장 해제':'이 답변 북마크 저장');
    b.title=saved?'북마크 저장 해제':'답변 북마크 저장';
  }
  function undoReply(mark){
    if(mode!=='idle'||task||panelOpen||room()!==mark.room||rid!==mark.room)return;
    try{
      const items=load();
      if(items.some(m=>m.uid===mark.uid||['exact','text'].includes(compareMark(m,mark)))){
        quickStatus('이미 저장된 북마크예요');return;
      }
      persist(items.concat(mark).sort((a,b)=>b.at-a.at));
      scheduleReplyDraw();quickStatus('북마크 복원 ✧');
    }catch{quickStatus('북마크를 복원하지 못했어요');}
  }
  function saveReply(g,b){
    if(!replyEnabled||pmSceneExpanded()||mode!=='idle'||panelOpen||task||!rid||rid!==room()||!allowedReply(g,true))return;
    const entry=buttons.get(g);
    // Never save an answer from an invisible or stale control under an overlay.
    if(!entry||entry.b!==b||entry.host.hasAttribute('data-pm-occluded')||replyMotionTimer||!replyButtonSafe(g,entry,pmComposerCover().rect))return;
    const info=readGroup(g);
    if(!info){quickStatus('답변이 끝난 뒤 다시 눌러 주세요');return;}
    try{
      const id=rid,raw=localStorage.getItem(key(id)),items=load();
      const matches=items.filter(m=>['exact','text'].includes(compareMark(m,info)));
      // Do not act on a stale visual state, or delete an ambiguous variant.
      const wasSaved=b.dataset.saved==='true';
      if(wasSaved!==!!matches.length){
        paintSaved(b,!!matches.length);replyCache=null;replyMatches=new WeakMap();scheduleReplyDraw();
        quickStatus(matches.length?'이미 저장된 북마크예요':'이미 저장 해제됐어요');return;
      }
      if(matches.length>1){quickStatus('북마크 목록에서 직접 관리해 주세요');return;}
      if(matches.length){
        const mark=matches[0];
        if((mark.pinned||mark.memo||mark.quote)&&!confirm('개인 메모·대표 문장 또는 고정 설정이 있는 북마크예요. 저장 해제할까요?\n채팅 원문과 다른 탭으로 복사한 기록은 그대로 남아요.'))return;
        // After confirmation, the room, answer and persisted data must still match.
        if(id!==room()||rid!==id||!allowedReply(g,true)||!['exact','text'].includes(compareMark(mark,readGroup(g)))||localStorage.getItem(key(id))!==raw){
          replyCache=null;replyMatches=new WeakMap();scheduleReplyDraw();quickStatus('기록이 바뀌었어요. 다시 눌러 주세요');return;
        }
        persist(items.filter(m=>m.uid!==mark.uid));paintSaved(b,false);scheduleReplyDraw();
        quickStatus('북마크 저장 해제',()=>undoReply(mark));
      }else{
        const at=Date.now();items.unshift({...info,room:rid,at,uid:at+'-'+Math.random().toString(36).slice(2)});
        persist(items);paintSaved(b,true);scheduleReplyDraw();quickStatus('북마크 저장 ✧');
      }
    }catch{scheduleReplyDraw();quickStatus('북마크를 변경하지 못했어요');}
  }
  // Identify the existing reply footer by actual rendered controls, not theme
  // classes or the outer bubble bottom. Never move a native control.
  function replySlot(g,r,scaleX,scaleY){
    const width=34*scaleX,gap=4*scaleX;
    let height=34*scaleY;
    const left=r.left+g.clientLeft*scaleX,top=r.top+g.clientTop*scaleY;
    const right=left+g.clientWidth*scaleX,bottom=top+g.clientHeight*scaleY;
    const md=[...g.querySelectorAll(replyMarkdown)].filter(n=>!n.parentElement.closest(replyMarkdown)&&n.getClientRects().length);
    const content=md.map(n=>n.getBoundingClientRect());
    const bodyEnd=content.length?Math.max(...content.map(a=>a.bottom)):top;
    const controls=[];
    for(const el of g.querySelectorAll('button,a[href],[role="button"]')){
      if(el.closest(G)!==g||el.closest(replyMarkdown)||el.closest('[hidden],[aria-hidden="true"],[role="menu"],[role="dialog"]'))continue;
      // Ignore nested duplicate role wrappers.
      if(el.parentElement.closest('button,a[href],[role="button"]'))continue;
      const a=el.getBoundingClientRect(),cs=getComputedStyle(el);
      if(a.width<8||a.height<8||cs.visibility!=='visible'||cs.display==='none'||cs.position==='fixed')continue;
      const label=clean([el.id,el.getAttribute('aria-label'),el.getAttribute('title'),el.textContent].filter(Boolean).join(' '));
      const known=/(?:답변\s*비교|재생성|다시\s*생성|리롤|더\s*보기|regenerate|reroll|more(?:\s+options)?|ellipsis|메뉴|^\s*[.…·]{2,}\s*$)/i.test(label);
      controls.push({el,a,known,y:(a.top+a.bottom)/2});
    }
    // Prefer a recognisable right-side menu/regenerate control. If labels
    // aren't exposed, accept a compact button clearly in the footer.
    const rightSide=controls.filter(c=>c.a.right>=left+g.clientWidth*scaleX*.55&&c.a.left<right&&c.a.height<=64*scaleY&&c.y>=top&&c.y<=bottom);
    const semantic=rightSide.filter(c=>c.known&&c.a.bottom>=bodyEnd-20*scaleY);
    const geometric=rightSide.filter(c=>c.a.width<=110*scaleX&&c.y>=bodyEnd-4*scaleY&&c.a.bottom>=bodyEnd);
    const row=(semantic.length?semantic:geometric).sort((a,b)=>b.y-a.y||b.a.right-a.a.right)[0];
    // Keep the glyph centered even if the theme uses a short flush footer.
    if(row)height=Math.min(height,2*(row.y-top),2*(bottom-row.y));
    if(height<19*scaleY)return null;
    let y=row?row.y-height/2:bottom-height;
    // Allow an existing native control with a smaller hit area to be centered
    // without escaping the message's own visible bounds.
    if(y<top-1||y+height>bottom+1)return null;
    y=Math.max(top,Math.min(bottom-height,y));
    const near=controls.filter(c=>c.a.top<y+height&&c.a.bottom>y).map(c=>c.a);
    let x=right-width;
    if(row){
      // Find the left edge of the contiguous right-side action cluster.
      let edge=Math.min(row.a.left,...controls.filter(c=>c.known&&c.el.parentElement===row.el.parentElement&&Math.abs(c.y-row.y)<=6*scaleY).map(c=>c.a.left)),changed=true;
      while(changed){changed=false;for(const a of near)if(a.left<edge&&a.right>=edge-24*scaleX){edge=a.left;changed=true;}}
      x=edge-gap-width;
    }
    const overlap=a=>a.left<x+width&&a.right>x&&a.top<y+height&&a.bottom>y;
    // Do not cover any native hit zone or actual rendered message body.
    for(let i=0;i<near.length+1&&near.some(overlap);i++){
      x=Math.min(...near.filter(overlap).map(a=>a.left))-gap-width;
    }
    if(x<left-1||x+width>right+1||near.some(overlap))return null;
    // Fallback for layouts without native controls is only safe below content.
    if(content.some(a=>overlap(a)))return null;
    return {right:(right-x-width)/scaleX,bottom:(bottom-y-height)/scaleY,height:height/scaleY,watch:controls.map(c=>c.el)};
  }
  // A reply may be visible to IntersectionObserver while its footer is
  // behind a fixed composer. Test the actual bookmark hit area instead.
  function replyButtonSafe(g,entry,guard){
    if(!g.isConnected||!entry.host.isConnected)return false;
    const r=entry.b.getBoundingClientRect(),v=launcherVisibleBounds();
    if(r.width<12||r.height<12||r.left<v.left+1||r.top<v.top+1||r.right>v.left+v.width-1||r.bottom>v.top+v.height-1||pmRectIntersects(r,guard))return false;
    // Reject clipping and foreign UI (header, arrows, sidebar, popup, HUD).
    // The native message must own each sampled point behind our button.
    const inset=Math.min(3,r.width/4,r.height/4);
    const xs=[r.left+inset,(r.left+r.right)/2,r.right-inset],ys=[r.top+inset,(r.top+r.bottom)/2,r.bottom-inset];
    for(const [x,y] of [[xs[1],ys[1]],[xs[0],ys[0]],[xs[2],ys[0]],[xs[0],ys[2]],[xs[2],ys[2]]]){
      const stack=document.elementsFromPoint(x,y);
      const first=stack.find(el=>el!==entry.host&&!el.hasAttribute(quickHost));
      if(!first||!g.contains(first)||first.closest('button,a[href],[role="button"]'))return false;
      // An external fixed/sticky layer underneath the message's stacking
      // context is also off limits, regardless of its z-index.
      for(const el of stack){
        if(g.contains(el)||el.contains(g)||el.hasAttribute(quickHost))continue;
        for(let n=el,i=0;n&&!n.contains(g)&&i<12;n=n.parentElement,i++){
          if(/^(fixed|sticky)$/.test(getComputedStyle(n).position))return false;
        }
      }
    }
    return true;
  }
  function setQuickOccluded(entry,hide){
    if(entry.host.hasAttribute('data-pm-occluded')!==hide)entry.host.toggleAttribute('data-pm-occluded',hide);
  }
  function hideQuickControls(){for(const entry of buttons.values())setQuickOccluded(entry,true);}
  function replySafety(){
    replySafetyFrame=0;replySafetyAt=Date.now();
    if(!buttons.size)return;
    if(replyMotionTimer||pmSceneExpanded()||document.hidden||mode!=='idle'||panelOpen||task){hideQuickControls();return;}
    const {rect,nodes}=pmComposerCover();
    if('ResizeObserver' in window){
      if(!replyGuardResize)replyGuardResize=new ResizeObserver(scheduleReplySafety);
      const next=new Set(nodes);
      for(const el of replyGuardNodes)if(!next.has(el))replyGuardResize.unobserve(el);
      for(const el of next)if(!replyGuardNodes.has(el))replyGuardResize.observe(el);
      replyGuardNodes=next;
    }
    // Read all visible rectangles before changing our own styles.
    const results=[...buttons].map(([g,entry])=>({entry,hide:!replyButtonSafe(g,entry,rect),r:entry.b.getBoundingClientRect()}));
    // Virtualization can briefly put two rows on top of one another.
    // Never leave two bookmark hit zones over the same screen pixels.
    const safe=results.filter(x=>!x.hide);
    for(let i=0;i<safe.length;i++)for(let j=i+1;j<safe.length;j++)if(pmRectIntersects(safe[i].r,safe[j].r)){safe[i].hide=true;safe[j].hide=true;}
    for(const {entry,hide} of results)setQuickOccluded(entry,hide);
  }
  function scheduleReplySafety(){if(buttons.size&&!replySafetyFrame)replySafetyFrame=requestAnimationFrame(replySafety);}
  function replyOnMotion(){
    if(!replyEnabled||!replyObserver||mode!=='idle'||panelOpen||task)return;
    // No per-scroll DOM scans or geometry reads. During inertial scrolling,
    // suspend hit areas, then restore only the safe ones after settling.
    hideQuickControls();
    clearTimeout(replyMotionTimer);
    replyMotionTimer=setTimeout(()=>{replyMotionTimer=0;scheduleReplySafety();},130);
  }
  function drawReplyButtons(){
    replyFrame=0;
    if(!replyEnabled||pmSceneExpanded()||!rid||rid!==room()||mode!=='idle'||panelOpen||task||document.hidden){clearReplyButtons();return;}
    if(!replyCache||replyCacheRoom!==rid){let items;try{items=load()}catch{items=[]}replyCache=new Map();replyCacheRoom=rid;for(const m of items){if(!replyCache.has(m.gid))replyCache.set(m.gid,[]);replyCache.get(m.gid).push(m);}}
    const byGroup=replyCache;
    const keep=new Set();
    for(const g of visible){
      if(keep.size>=6)break;
      if(!allowedReply(g))continue;
      let entry=buttons.get(g);
      if(entry&&entry.host.parentElement!==g){removeReply(g);entry=null;}
      const r=g.getBoundingClientRect();
      if(r.width<65||r.height<34||!g.getClientRects().length)continue;
      const scaleX=g.offsetWidth?r.width/g.offsetWidth:1,scaleY=g.offsetHeight?r.height/g.offsetHeight:1;
      if(!scaleX||!scaleY)continue;
      const slot=replySlot(g,r,scaleX,scaleY);if(!slot)continue;
      if(!entry)entry=mountReply(g);
      if(!entry)continue;
      const b=entry.b;
      const matches=byGroup.get(groupId(g));let saved=replyMatches.get(g);if(saved===undefined){const live=matches?.length?readGroup(g):null;saved=!!live&&matches.some(m=>['exact','text'].includes(compareMark(m,live)));replyMatches.set(g,saved);}
      if(b.dataset.saved!==String(saved))paintSaved(b,saved);
      const x=slot.right.toFixed(2)+'px',y=slot.bottom.toFixed(2)+'px';
      if(b.style.right!==x)b.style.right=x;if(b.style.bottom!==y)b.style.bottom=y;
      const h=slot.height.toFixed(2)+'px';if(b.style.height!==h)b.style.height=h;
      // Native control size changes can leave group height unchanged.
      const next=new Set(slot.watch);
      for(const el of entry.watched)if(!next.has(el))replyResize?.unobserve(el);
      for(const el of next)if(!entry.watched.has(el))replyResize?.observe(el);
      entry.watched=next;
      keep.add(g);
    }
    for(const g of [...buttons.keys()])if(!keep.has(g))removeReply(g);
    scheduleReplySafety();
  }
  function scheduleReplyDraw(){if(!replyFrame)replyFrame=requestAnimationFrame(drawReplyButtons);}
  function scanReplies(){
    replyTimer=0;
    if(!replyEnabled||!rid||!('IntersectionObserver' in window)){stopReplyTracking();return;}
    if(pmSceneExpanded()||mode!=='idle'||task||panelOpen||document.hidden){clearReplyButtons();return;}
    if(!replyObserver){
      replyObserver=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);}scheduleReplyDraw();});
      if('ResizeObserver' in window)replyResize=new ResizeObserver(()=>scheduleReplyDraw());
      replyMutation=new MutationObserver(records=>{
        let structural=false,changed=false,overlayChanged=false;
        for(const r of records){
          const target=r.target.nodeType===1?r.target:r.target.parentElement;
          if(target?.closest?.('['+quickHost+']'))continue;
          const nodes=r.type==='childList'?[...r.addedNodes,...r.removedNodes]:[];
          const g=target?.closest?.(G);
          if(!g&&target&&!root.contains(target)&&target!==host&&target.id!=='pocket-memo-root')overlayChanged=true;
          if(nodes.length&&nodes.every(n=>n.nodeType===1&&n.hasAttribute(quickHost))){
            // React can replace the host; our own insert/removal must not
            // restart the observer or invalidate the answer.
            if(g&&buttons.has(g)&&buttons.get(g).host.parentElement!==g)changed=true;
            continue;
          }
          if(g){replyMatches.delete(g);replyRoles.delete(g);unsafeAnchors.delete(g);if(visible.has(g))changed=true;}
          if(nodes.some(n=>n.nodeType===1&&(n.matches?.(G)||n.querySelector?.(G))))structural=true;
          if(r.type==='attributes'&&g&&r.attributeName==='data-message-group-id')structural=true;
          if(r.type==='attributes'&&!g&&target&&[...visible].some(v=>target.contains(v)))changed=true;
          if(!g&&target?.closest?.('head')&&(target.matches?.('style,link[rel="stylesheet"]')||nodes.some(n=>n.nodeType===1&&n.matches?.('style,link[rel="stylesheet"]'))))changed=true;
        }
        if(structural)scheduleReplyScan();else if(changed)scheduleReplyDraw();
        if(overlayChanged)scheduleReplySafety();
      });
      replyMutation.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-message-group-id','data-message-id','hidden','aria-hidden','data-role','data-message-role','data-author-role','data-is-user-message','class','title','aria-label','style']});
    }
    for(const g of observed)if(!g.isConnected){replyObserver.unobserve(g);observed.delete(g);visible.delete(g);removeReply(g);}
    for(const g of list())if(!observed.has(g)){
      if(!buttons.has(g)){
        for(const child of [...g.children])if(child.hasAttribute(quickHost))child.remove();
        g.removeAttribute(quickAnchor);
      }
      observed.add(g);replyObserver.observe(g);
    }
    scheduleReplyDraw();
  }
  function scheduleReplyScan(){
    if(!replyEnabled){stopReplyTracking();return;}
    if(pmSceneExpanded()||mode!=='idle'||panelOpen||task){stopReplyTracking();return;}
    if(!replyTimer)replyTimer=setTimeout(scanReplies,250);
  }
  $('replyButtons').onchange=()=>{
    const next=$('replyButtons').checked;
    try{localStorage.setItem(replyKey,next?'1':'0');replyEnabled=next;scheduleReplyScan();}
    catch{$('replyButtons').checked=replyEnabled;$('note').textContent='빠른 저장 설정을 저장하지 못했어요.';}
  };
  // Scroll, input layout, viewport and animation changes must all recheck
  // visibility. Only our own controls change; the native layout is untouched.
  for(const ev of ['scroll','wheel','touchmove'])window.addEventListener(ev,replyOnMotion,{capture:true,passive:true});
  window.addEventListener('resize',()=>{if(replyEnabled){hideQuickControls();scheduleReplyDraw();}},{passive:true});
  window.visualViewport?.addEventListener('resize',()=>{if(replyEnabled){hideQuickControls();scheduleReplyDraw();}},{passive:true});
  window.visualViewport?.addEventListener('scroll',replyOnMotion,{passive:true});
  for(const ev of ['transitionend','animationend','focusin','focusout'])document.addEventListener(ev,()=>{if(replyEnabled)scheduleReplySafety();},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearReplyButtons();else scheduleReplyScan();});
  window.addEventListener('storage',e=>{if(e.key===key(rid)){replyCache=null;replyMatches=new WeakMap();scheduleReplyDraw();}});
  function capture(e) {
    if (mode!=='pick'||e.composedPath().includes(host)) return;
    sync(); if(mode!=='pick') return;
    const g=e.target.closest?.(G);
    if(!g) {
      $('msg').textContent='메시지를 찾지 못했어요. 대화 본문 안의 글자를 눌러 주세요.';
      return;
    }
    if(e.target.closest('button,a,input,textarea,select,[role="button"],[contenteditable="true"]')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const info=readGroup(g);
    if(!info) { $('msg').textContent='본문을 읽지 못했어요. 답변이 끝난 뒤 글자를 눌러 주세요.'; return; }
    try {
      const items=load();
      if(items.some(m=>['exact','text'].includes(compareMark(m,info)))) return panel('이미 저장한 답변이에요.');
      const at=Date.now();
      items.unshift({...info,room:rid,at,uid:at+'-'+Math.random().toString(36).slice(2)});
      persist(items);
      panel('저장했어요 · '+(info.mid?'메시지 ID와 본문 확인':'그룹과 본문으로 확인'));
    } catch { panel('저장하지 못했어요. 브라우저의 저장 권한과 남은 공간을 확인해 주세요.'); }
  }
  // Keep the arrival marker above opaque message cards. A virtualized
  // oldest-message row can be replaced shortly after a successful landing.
  // Follow only the verified saved reply; never move the conversation here.
  function flash(g,mark) {
    clearFlash();
    const overlay=document.createElement('div');
    overlay.id='pm-archive-highlight';
    overlay.setAttribute('aria-hidden','true');
    overlay.style.cssText='all:initial;display:none;position:fixed;box-sizing:border-box;pointer-events:none;z-index:2147482990;border:3px solid #a884ee;border-radius:10px;background:rgba(161,111,235,.09);box-shadow:inset 0 0 13px #a884ee35,0 0 10px #a884ee66';
    document.documentElement.append(overlay);
    const owner=rid;
    let target=null,watch=null,dirty=false,restore=()=>{},frame=0,finished=false;
    function detach(){
      watch?.disconnect();watch=null;restore();restore=()=>{};target=null;
      overlay.style.display='none';
    }
    function attach(next){
      detach();target=next;dirty=false;
      const old=next.style.getPropertyValue('box-shadow'),priority=next.style.getPropertyPriority('box-shadow');
      next.style.setProperty('box-shadow','inset 0 0 0 3px #9871d6, inset 0 0 0 200vmax #a57ae52b','important');
      const value=next.style.getPropertyValue('box-shadow');
      restore=()=>{if(next.style.getPropertyValue('box-shadow')===value)next.style.setProperty('box-shadow',old,priority);};
      watch=new MutationObserver(()=>{dirty=true;queue();});
      watch.observe(next,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['data-message-group-id','data-message-id','hidden','aria-hidden','data-cpb-fold']});
    }
    const isMatch=next=>{if(!next?.isConnected||next.hasAttribute('data-cpb-fold')||groupId(next)!==mark.gid)return false;const match=compareMark(mark,readGroup(next));return match==='exact'||match==='text';};
    function paint(){
      frame=0;
      if(finished)return;
      if(room()!==owner||rid!==owner||document.hidden){clearFlash();return;}
      if(target&&(!target.isConnected||groupId(target)!==mark.gid||target.hasAttribute('data-cpb-fold')))detach();
      if(target&&dirty){dirty=false;if(!isMatch(target))detach();}
      if(!target){
        const next=find(list(),mark);
        if(!isMatch(next))return;
        attach(next);
      }
      const r=target.getBoundingClientRect(),view=bounds(scroller(target)),vv=window.visualViewport;
      const left=Math.max(vv?.offsetLeft||0,r.left+1),right=Math.min((vv?.offsetLeft||0)+(vv?.width||innerWidth),r.right-1);
      const top=Math.max(view.top+1,r.top+1),bottom=Math.min(view.bottom-1,r.bottom-1);
      if(right-left<12||bottom-top<12){overlay.style.display='none';return;}
      overlay.style.left=left+'px';overlay.style.top=top+'px';
      overlay.style.width=(right-left)+'px';overlay.style.height=(bottom-top)+'px';
      overlay.style.display='block';
    }
    function queue(){if(!finished&&!frame)frame=requestAnimationFrame(paint);}
    attach(g);
    window.addEventListener('scroll',queue,{capture:true,passive:true});
    window.addEventListener('resize',queue,{passive:true});
    window.visualViewport?.addEventListener('resize',queue,{passive:true});
    window.visualViewport?.addEventListener('scroll',queue,{passive:true});
    const follow=setInterval(queue,160),done=setTimeout(()=>clearFlash(),4200);
    clearFlash=()=>{
      finished=true;clearInterval(follow);clearTimeout(done);cancelAnimationFrame(frame);
      window.removeEventListener('scroll',queue,true);window.removeEventListener('resize',queue);
      window.visualViewport?.removeEventListener('resize',queue);window.visualViewport?.removeEventListener('scroll',queue);
      detach();overlay.remove();clearFlash=()=>{};
    };
    paint();
  }
  function valid(t) { return task===t && room()===t.room && !document.hidden; }
  function finish(t,msg) {
    if(task!==t) return;
    task=null; sync();
    if(t.room!==rid) return;
    const elapsed=((performance.now()-t.started)/1000).toFixed(1)+'초';
    // Keep only a content-free summary on screen until the room changes or reloads.
    const report=elapsed+' · '+t.route+(t.arrow?' · '+t.arrow:'')+' · 목록 '+t.count+'개 · '+msg;
    $('lastMove').textContent='최근 탐색 · '+report;
    $('lastMove').hidden=false;
    show('notice',msg);
  }
  function find(groups,mark) {
    const matches=groups.filter(g=>groupId(g)===mark.gid);
    return matches.find(g=>g.getClientRects().length) || matches[0];
  }
  async function land(t,mark,node) {
    let result, steady=0, pos=-1, adjusted=0;
    for(let i=0;i<18 && valid(t);i++) {
      const g=node.isConnected && groupId(node)===mark.gid ? node : find(list(),mark);
      if (!g) return finish(t,'대화가 다시 그려졌어요. 한 번 더 시도해 주세요.');
      if(g.hasAttribute('data-cpb-fold')) return finish(t,'다른 유틸에서 이 턴을 접었어요. 대화를 펼친 뒤 다시 시도해 주세요.');
      const sc=scroller(g), {top,bottom}=bounds(sc);
      const y=top+Math.min(120,Math.max(20,(bottom-top)*0.23));
      const before=g.getBoundingClientRect();
      const outside=before.top>=bottom-8 || before.bottom<=top+8;
      if (before.height && Math.abs(before.top-y)>3 && (adjusted===0 || (outside && adjusted===1 && i>=4))) {
        sc.scrollTop+=before.top-y; adjusted++;
      }
      await sleep(150);
      if(!valid(t)) return;
      if (!g.isConnected || groupId(g)!==mark.gid) {steady=0;continue;}
      const r=g.getBoundingClientRect(), view=bounds(sc);
      const visible=r.bottom>view.top+8 && r.top<view.bottom-8 && r.height>0;
      if(visible) {
        steady=Math.abs(r.top-pos)<4?steady+1:1; pos=r.top;
        if(steady<5) continue;
        result=compareMark(mark,readGroup(g));
        if(result==='exact'||result==='text') {
          flash(g,mark);
          finish(t,result==='exact'?'도착했어요 · 메시지 ID와 본문 일치':'그룹과 본문 일치 · 개별 ID 미확인');
          showArrival(t,mark);return;
        }
      } else steady=0;
    }
    if (!valid(t)) return;
    if(result==='variant'||result==='changed') return finish(t,'같은 턴에 다른 답변이 보여요. 답변 비교나 저장본을 확인해 주세요.');
    finish(t,'턴은 찾았지만 화면에서 본문을 확인하지 못했어요.');
  }
  // Only use the chat's own directional controls. Do not manipulate its cache,
  // answer selector, composer, history requests or "send" controls.
  const navIcons={up:'m12 6.87 8.09 8.08',down:'M20.09 8.3 12 16.4'};
  const navNames={
    up:/^(?:맨 위(?:로)?|첫 (?:메시지|대화)(?:로)?|처음으로|scroll to top)$/i,
    down:/^(?:맨 아래(?:로)?|최신 (?:메시지|대화)(?:로)?|마지막 메시지로|scroll to bottom)$/i
  };
  function matchesNav(button,dir) {
    if (!button?.isConnected || button.disabled || button.form || !button.closest('main') ||
        button.closest('[data-message-group-id],form,aside,[role="dialog"],[role="menu"],[aria-disabled="true"],[hidden],[inert]')) return false;
    const name=clean(button.getAttribute('aria-label')||button.title);
    const icon=button.querySelector('svg path')?.getAttribute('d')?.replace(/\s+/g,' ').trim()||'';
    if (!navNames[dir].test(name) && !icon.startsWith(navIcons[dir])) return false;
    if (/전송|답변|삭제|보내기|send|delete|regenerate/i.test(name+' '+button.textContent)) return false;
    const r=button.getBoundingClientRect(), style=getComputedStyle(button);
    return r.width>0 && r.height>0 && style.visibility==='visible' && style.pointerEvents!=='none';
  }
  function control(dir) {
    const buttons=[...document.querySelectorAll('main button:not([data-message-group-id] button)')].filter(b=>matchesNav(b,dir));
    return buttons.length===1?buttons[0]:null;
  }
  // Oldest to newest, including when the list is a reversed flex column.
  function ordered(groups) {
    if (groups.length<2) return groups;
    const a=groups[0], b=groups[groups.length-1];
    const reversed=getComputedStyle(a.parentElement).flexDirection==='column-reverse';
    return reversed || (a.getClientRects().length && b.getClientRects().length &&
      a.getBoundingClientRect().top>b.getBoundingClientRect().top) ? groups.slice().reverse():groups;
  }
  let head=null;
  function rememberHead(groups) {
    if(!groups.length) return;
    // Some builds keep both segments in the same list. Others replace the
    // recent segment with the beginning. Remember the boundary before ^.
    head={room:rid,join:groupId(groups[0]),tail:groupId(groups[groups.length-1]),since:performance.now()};
  }
  window.addEventListener('click',e=>{
    if(!e.isTrusted || !room() || e.composedPath().includes(host)) return;
    const b=e.target.closest?.('button');
    if(!b) return;
    sync();
    if(matchesNav(b,'up') && !head) rememberHead(ordered(list()));
    else if(matchesNav(b,'down')) head=null;
  },true);
  function seam(groups) {
    if(!head || head.room!==rid) return null;
    const at=groups.findIndex(g=>groupId(g)===head.join);
    if(at===0) return null;
    const count=at<0?groups.length:at;
    return {boundary:at<0?null:groups[at],front:groups[count-1],count};
  }
  // Stay on the last real early message, even if the two ranges are
  // separated by a tall spacer, a loading placeholder or late image layout.
  function moveFront(sc,split,correct=false) {
    const row=split.front;
    if(!row?.isConnected) return;
    const view=bounds(sc), h=view.bottom-view.top;
    if(h<24) return;
    const rect=row.getBoundingClientRect();
    if(!rect.height) return;
    if(correct && rect.bottom>view.top+h*0.25 && rect.bottom<=view.bottom+2) return;
    const next=split.boundary?.getBoundingClientRect();
    const gap=next?.height?next.top-rect.bottom:Infinity;
    // Show the loader when it is adjacent. On a replacement list the
    // scroller naturally clamps to the actual bottom.
    const pad=gap>=0 && gap<h*0.34?Math.min(h*0.24,150)+gap:Math.min(96,h*0.18);
    const delta=rect.bottom-(view.bottom-pad);
    if(Math.abs(delta)>2) sc.scrollTop+=delta;
  }
  function navTask(route) {
    clearFlash();
    const t={room:rid,started:performance.now(),route,count:0,steps:0};
    task=t;return t;
  }
  async function revealButton(t,dir,sc) {
    let btn=control(dir);
    if(btn) return btn;
    if(sc.scrollHeight-sc.clientHeight<160) return null;
    // The native arrows may appear only after leaving the edge.
    const span=sc.scrollHeight-sc.clientHeight;
    const offset=Math.min(span*0.5,Math.max(900,sc.clientHeight*1.6));
    const rev=getComputedStyle(sc).flexDirection==='column-reverse';
    const y=rev ? span+sc.scrollTop : sc.scrollTop;
    if(y<offset || y>span-offset) edge(sc,true,y<offset?offset:span-offset);
    for(let i=0;i<5 && valid(t);i++) {
      await sleep(140);
      if(!valid(t)) return null;
      btn=control(dir);
      if(btn) return btn;
    }
    return null;
  }
  async function startFromTop(t,mark,sc) {
    const b=control('up');
    // Do not pull the page away from a stalled loading edge to expose buttons.
    if(!valid(t)||!b||!matchesNav(b,'up')) {t.arrow='↑ 미감지';return false;}
    t.arrow='↑ 자동';
    const groups=ordered(list());
    if(!groups.length||find(groups,mark)) return false;
    rememberHead(groups);
    t.route='처음 이동'; $('msg').textContent='처음 대화를 여는 중…';
    b.click();
    // Give the native view time to change and finish smooth scrolling.
    for(let i=0;i<24 && valid(t);i++) {
      await sleep(180);
      if(!valid(t)) return false;
      const now=ordered(list());
      if(find(now,mark)) return true;
      if(now.length && seam(now)) {await sleep(320);return true;}
    }
    if(valid(t)) {head=null;t.route='위로 탐색';t.arrow='↑ 전환 미확인';}
    return false;
  }
  async function unFold(t,mark,g) {
    if(!g.matches('[data-cpb-fold],[data-cmu-fold]')) return g;
    const sc=scroller(g);
    $('msg').textContent='접힌 대화가 펼쳐지길 기다리는 중…';
    edge(sc,true);
    for(let i=0;i<10 && valid(t);i++){
      await sleep(180); if(!valid(t)) return null;
      const hit=find(list(),mark);
      if(hit && !hit.matches('[data-cpb-fold],[data-cmu-fold]')) return hit;
    }
    return null;
  }
  // Explicit beginning mode never falls back to a full reverse walk. Arm the
  // first-page boundary before the native click, and allow a real tap if the
  // site's arrow cannot be triggered by this userscript.
  async function early(t,mark,sc) {
    if(head && seam(ordered(list()))) return true;
    head=null;
    t.route='초반 · ↑ 확인';
    $('msg').textContent='크랙의 처음 이동 버튼을 확인하고 있어요.';
    const btn=await revealButton(t,'up',sc);
    if(!valid(t)) return false;
    const initial=ordered(list());
    if(find(initial,mark))return true;
    if(!initial.length) return false;
    const base=groupId(initial[0]);
    let sent=false,manual=false;
    if(btn && matchesNav(btn,'up')) {
      rememberHead(initial);
      t.arrow='↑ 자동';
      btn.click();sent=true;
    } else t.arrow='↑ 미감지';
    const started=performance.now();
    let armed=sent;
    const onTap=event=>{
      if(!valid(t)||!event.isTrusted||event.composedPath().includes(host)) return;
      const target=event.target;
      if(!(target instanceof Element) || target.closest('[data-message-group-id],textarea,input,form,aside,[role="dialog"]'))return;
      if(!target.closest('button,[role=button],svg'))return;
      const before=ordered(list());
      if(before.length) {rememberHead(before); armed=true;manual=true;t.arrow='↑ 직접';}
    };
    window.addEventListener('pointerdown',onTap,true);
    try {
      while(valid(t) && performance.now()-started<16500) {
        const now=ordered(list());
        if(find(now,mark)) return true;
        if(now.length && armed && seam(now) && (manual || groupId(now[0])!==base)) {
          await sleep(400);return valid(t);
        }
        const help=!sent || performance.now()-started>3200;
        t.route=help?'초반 · ↑ 대기':'초반 · 처음 열기';
        $('msg').textContent=help?'크랙의 ↑ 버튼을 직접 한 번 눌러 주세요.':'처음 대화를 기다리는 중…';
        $('bar').classList.toggle('manual',help);
        await sleep(230);
      }
      return false;
    } finally {
      window.removeEventListener('pointerdown',onTap,true);
      if(task===t) $('bar').classList.remove('manual');
    }
  }
  // A second normal jump from a first-page segment needs a fresh recent
  // segment. Never walk the gap page by page or switch right back to ↑.
  async function returnForJump(t,mark,sc,groups) {
    const before=head;
    const anchor=groupId(groups[0]);
    t.route='최신에서 찾기';
    $('msg').textContent='최신 대화로 돌아가는 중…';
    const down=await revealButton(t,'down',sc);
    if(!valid(t)) return false;
    if(find(list(),mark)) {t.arrow='목표 발견';return true;}
    if(!down || !matchesNav(down,'down')) {
      t.arrow='↓ 미감지';
      return false;
    }
    t.arrow='↓ 자동';
    const start=performance.now();
    down.click();
    let previous='',stable=0;
    while(valid(t) && performance.now()-start<8500) {
      await sleep(300);
      if(!valid(t)) return false;
      const rows=ordered(list()), tail=rows[rows.length-1];
      t.count=rows.length;
      if(!tail) {stable=0;continue;}
      const id=groupId(tail);
      // In joined lists the last ID may already be present before the click.
      // Require either a changed first page or actual arrival at the bottom.
      const parent=scroller(tail);
      const gap=getComputedStyle(parent).flexDirection==='column-reverse'
        ? Math.abs(parent.scrollTop)
        : Math.abs(parent.scrollHeight-parent.clientHeight-parent.scrollTop);
      const recent=before.tail===id || rows.some(g=>groupId(g)===before.tail);
      const reset=groupId(rows[0])!==anchor && !rows.some(g=>groupId(g)===anchor);
      const ready=recent && (reset || gap<6);
      stable=ready?(previous===id?stable+1:1):0;
      previous=id;
      if(find(rows,mark) && !ready) {t.arrow='목표 발견';return true;}
      if(stable>=3) {
        // A retained first segment would make edge(sc,true) point at the
        // wrong page. Only proceed if the jump is already possible there.
        if(!reset && seam(rows) && !find(rows,mark)) continue;
        head=null;
        return true;
      }
    }
    return false;
  }
  async function jump(mark,fromStart=false) {
    sync(); if(!rid || mark.room!==rid || task) return;
    const t=navTask('현재 목록');
    show('jump','저장한 턴 찾는 중…');
    const visited=new Set();
    let resumed=false,firstSteps=0,recovery=false,recoverySteps=0;
    const checked=new Set();
    let moved=t.started,tried=false,firstCount=0,emptySince=0,lastPaint=-1;
    try {
      while(valid(t)) {
        const groups=ordered(list()), now=performance.now();
        t.count=groups.length;
        const hit=find(groups,mark);
        if(hit) {
          const target=await unFold(t,mark,hit);
          if(!valid(t)) return;
          if(!target) return finish(t,'다른 확프에서 대화를 접어 두었어요. 펼친 뒤 다시 시도해 주세요.');
          await land(t,mark,target);return;
        }
        if(fromStart && !recovery && (now-t.started>35000 || t.steps>=16))
          return finish(t,'초반 구간에서 찾지 못했어요. 중간이나 최근 턴은 이 턴으로 가기를 이용해 주세요.');
        if(now-t.started>180000 || t.steps>=180) return finish(t,'탐색 한도에 도달했어요. 다시 누르면 이어서 찾아요.');
        if(!groups.length) {
          emptySince ||= now;
          if(now-emptySince>7500) return finish(t,'채팅 목록을 읽지 못했어요. 방이 열린 뒤 다시 눌러 주세요.');
          await sleep(300);continue;
        }
        emptySince=0;
        const sc=scroller(groups[0]);
        if(!fromStart && !tried && !firstCount && head && seam(groups)) {
          tried=true;
          const ready=await returnForJump(t,mark,sc,groups);
          if(!valid(t))return;
          if(!ready) return finish(t,'최신 대화로 돌아가지 못했어요. 크랙의 ↓ 버튼을 누른 뒤 다시 시도해 주세요.');
          moved=performance.now();
          resumed=true;
          continue;
        }
        if(!firstCount) firstCount=groups.length;
        if(fromStart && !tried) {
          tried=true;
          const opened=await early(t,mark,sc);
          if(!valid(t))return;
          if(!opened) {
            head=null;
            return finish(t,'첫 대화가 열렸는지 확인할 수 없어 멈췄어요.');
          }
          moved=performance.now();
          continue;
        }
        const split=seam(groups);
        if(head && !split && now-head.since>6000) head=null;
        if(fromStart && !resumed && !split) return finish(t,'초반 대화의 시작점을 확인하지 못했어요.');
        // Advance once per new page edge, never on count changes at the
        // opposite end or when the same two groups alternate during layout.
        const sig=split?'head:'+groupId(split.front):'older:'+groupId(groups[0]);
        const fresh=!visited.has(sig);
        if(fresh) {
          if(recovery && ++recoverySteps>20)
            return finish(t,'최신 쪽에서 20번 더 불러왔지만 찾지 못했어요. 저장본을 확인해 주세요.');
          if(split && ++firstSteps>16)
            return finish(t,'초반 구간을 다 확인했어요. 최근 턴은 ‘이 턴으로 가기’를 다시 눌러 주세요.');
          visited.add(sig);moved=now;t.steps++;
        }
        const still=now-moved;
        if(!tried && !head && (groups.length-firstCount>=60 || t.steps>=5 || still>3500)) {
          tried=true;
          const opened=await startFromTop(t,mark,sc);
          if(!valid(t))return;
          if(opened || !fresh) continue;
          if(find(list(),mark))continue;
        }
        t.route=split?'처음부터':recovery?'최신에서 재탐색':resumed?'최신에서 찾기':'위로 탐색';
        const elapsed=Math.floor((now-t.started)/1000);
        if(fresh || lastPaint!==elapsed) {
          lastPaint=elapsed;
          const label=still>2500?'대화 불러오는 중…':'북마크 찾는 중…';
          if($('msg').textContent!==label)$('msg').textContent=label;
        }
        if(fresh) {
          if(split) moveFront(scroller(split.front),split); else edge(sc,true);
        } else if(split && !resumed && still>5500) {
          // One change of direction only. Verify the native ↓ actually
          // restored the recent list before loading any more pages.
          const earlyCount=split.count;
          tried=true;
          const ready=await returnForJump(t,mark,sc,groups);
          if(!valid(t)) return;
          if(!ready) {
            const current=ordered(list()), visible=seam(current);
            if(visible && visible.front) moveFront(scroller(visible.front),visible,true);
            return finish(t,'초반 '+earlyCount+'개에서 멈췄어요. 크랙의 ↓ 버튼으로 돌아간 뒤 이 턴으로 가기를 눌러 주세요.');
          }
          resumed=recovery=true;
          t.route='최신에서 재탐색';
          t.arrow='초반 '+earlyCount+'개 → '+(t.arrow||'최신');
          visited.clear();moved=performance.now();lastPaint=-1;
          continue;
        } else if(split && still>1100 && !checked.has(sig)) {
          // At most one correction, only if the last row drifted off screen.
          checked.add(sig);
          moveFront(scroller(split.front),split,true);
        } else if(still>16000) {
          return finish(t,'16초 동안 대화가 더 로딩되지 않았어요.'+(recovery?' 양쪽 탐색을 마쳤어요. 저장본은 그대로예요.':!split?' 초반 턴은 ‘초반부터 찾기’를 이용해 주세요.':''));
        }
        await sleep(fresh?390:still>2500?800:480);
      }
    } catch { finish(t,'탐색 중 화면이 바뀌었어요. 다시 시도해 주세요.'); }
    finally { if(task===t) {task=null;sync();show('idle');} }
  }
  async function latest() {
    sync();if(!rid || task) return;
    const initial=ordered(list());
    if(!initial.length) return panel('채팅 본문이 보일 때 다시 눌러 주세요.');
    const t=navTask('최신 복귀');
    show('jump','최신 대화로 이동 중…');
    try {
      const sc=scroller(initial[initial.length-1]);
      const button=await revealButton(t,'down',sc);
      if(!valid(t)) return;
      const used=!!button && matchesNav(button,'down');
      const knownTail=head?.tail;
      if(used) {button.click();await sleep(550);}
      let lastId='',stable=0,changes=0,lastHeight=0;
      while(valid(t) && performance.now()-t.started<12000) {
        const groups=ordered(list()), end=groups[groups.length-1];
        if(!end) {await sleep(240);continue;}
        t.count=groups.length;
        const parent=scroller(end), id=groupId(end);
        if(lastId && id!==lastId) changes++;
        if(id!==lastId || lastHeight!==parent.scrollHeight) edge(parent,false);
        await sleep(260);
        if(!valid(t))return;
        const height=parent.scrollHeight;
        const dist=getComputedStyle(parent).flexDirection==='column-reverse' ?
          Math.abs(parent.scrollTop):Math.abs(height-parent.clientHeight-parent.scrollTop);
        if(id===lastId && lastHeight===height && dist<5 && end.isConnected && end.getClientRects().length) stable++;
        else stable=0;
        lastId=id;lastHeight=height;
        if(stable>=4) {
          const check=ordered(list());
          if(!check.length || groupId(check[check.length-1])!==id) {stable=0;continue;}
          if(knownTail && !check.some(g=>groupId(g)===knownTail)) {
            if(!changes && performance.now()-t.started>5200) break;
            continue;
          }
          head=null;
          return finish(t,used?'크랙 아래 버튼으로 이동했어요.':'불러온 대화의 끝에 도착했어요. 최신 여부는 확인해 주세요.');
        }
        if(changes>=12)break;
      }
      if(valid(t))finish(t,'최신 대화를 확인하지 못했어요. 크랙의 아래 화살표를 직접 눌러 주세요.');
    } catch { finish(t,'최신 이동이 멈췄어요. 크랙의 아래 화살표를 직접 눌러 주세요.'); }
    finally { if(task===t){task=null;sync();show('idle');} }
  }
  function cancel() {
    if(task && rid===room()) {
      $('lastMove').textContent='최근 탐색 · '+((performance.now()-task.started)/1000).toFixed(1)+'초 · '+task.route+' · 목록 '+task.count+'개 · 취소';
      $('lastMove').hidden=false;
    }
    task=null; show('idle');
  }
  $('cancel').onclick=cancel;
  $('pick').onclick=()=>{sync();
    if(!rid) return;
    if(!list().length) return panel('이 방의 메시지 목록을 찾지 못했어요. 대화가 표시된 뒤 다시 눌러 주세요.');
    show('pick','저장할 답변의 본문을 눌러 주세요.');};
  $('latest').onclick=latest;
  window.addEventListener('click',capture,true);
  window.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||mode==='idle'||e.isComposing)return;
    if(mode==='edit')$('editor').querySelector('.row button')?.click();
    else cancel();
  },true);
  window.addEventListener('popstate',sync);
  window.addEventListener('pagehide',cancel);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){hideArrival();if(task)cancel();}});
  window.addEventListener('storage',e=>{if(e.key===linesKey) readLines(); if(mode==='panel' && e.key===key(rid)) panel();});
  show('idle');
  return {sync,reflect,busy:()=>!!task,open:()=>panel(),leave:()=>{
    if(mode==='panel'||mode==='edit'||mode==='pick'||mode==='notice'||task)cancel();
    reflect();scheduleReplyScan();
  }};
})(panel);

// Watch only dock registration on the two stable launchers, not third-party internals.
const pm2DockObserver=new MutationObserver(pm2SyncUpdateSignal);
pm2DockObserver.observe(launcher,{attributes:true,attributeFilter:['data-joahbar-in']});
const pm2DockShortcut=pm2BookmarkShortcut();
if(pm2DockShortcut)pm2DockObserver.observe(pm2DockShortcut,{attributes:true,attributeFilter:['data-joahbar-in']});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(pm2SignalTarget&&!pm2SignalTimer&&!pm2SignalTarget.hasAttribute('data-pm-update-version'))pm2ClearSignal();pm2SyncUpdateSignal();}});
data=read(current);calLoad();checkLoad();render();pcRenderWidget();checkRenderSeparateWidget();
pm2Decorate();pm2RestoreColorControls();pm2CheckUpdates();setInterval(changeRoom,250);window.addEventListener('popstate',changeRoom);window.addEventListener('hashchange',changeRoom);
})();

