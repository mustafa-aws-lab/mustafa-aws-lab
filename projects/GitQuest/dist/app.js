'use strict';
const $=id=>document.getElementById(id),el=(tag,t,cls='')=>{const o=document.createElement(tag);o.textContent=t;o.className=cls;return o};
const ctx=document.querySelector('canvas').getContext('2d');
function scene(){
 let n=473,r=()=>((n=n*16807%2147483647)/2147483647);
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),w,h)};
 const sky=ctx.createLinearGradient(0,0,0,94);
 ['#111a45','#403980','#9b63bb','#fe998d'].forEach((v,i)=>sky.addColorStop(i/3,v));rect(0,0,650,94,sky);
 for(let i=0;i<135;i++){let x=r()*650,y=r()*54;rect(x,y,1,1,'#dfdfff');if(i%13===0){rect(x-1,y,3,1,'#fff');rect(x,y-1,1,3,'#fff')}}
 for(let i=19;i>=0;i--){let w=Math.round(Math.sqrt(361-i*i));for(let j of [-1,1])rect(481-w,38+j*i,w*2+1,1,i>16?'#ffd8b8':'#fff1cb')}
 for(let i=0;i<40;i++)rect(280+r()*370,40+r()*20,r()*45,1,'#ffc2cf66');
 for(let l=0;l<3;l++){
 let y=50,h=50;
 for(let x=0;x<650;x++){if(x%25===0){y=h;h=30+18*l+r()*24}
 let a=Math.floor(y+(h-y)*(x%25)/25+Math.sin(x/4)*2+r()*2);
 rect(x,a,1,94,['#584386','#302f65','#161f46'][l]);if(l===0&&h>y)rect(x,a,1,3,'#b480be')
 }}
 function pine(x,y,h){for(let i=0;i<h;i++){let w=Math.floor((i%6+i*.5)*.33);rect(x-w,y-h+i,w*2+1,1,'#0b1530')}}
 for(let x=260;x<650;x+=5)pine(x,95,7+r()*20);
 for(let x=500;x<650;x++)rect(x,Math.max(65,100-(x-500)*.7)+r()*2,1,40,'#0a132c');
 for(let x of [526,540,609,624,642])pine(x,80,30+r()*36);
 // Byte, the trail guide
 const sprite=['      y      ','      v      ','  wwwwwwwww  ',' wbbbbbbbbbw ','vwkmmmmmmmk w'.replace(' ',''),'vwkmmkmmkmmwv',' vwmmmmmmmwv ','  bwwwwwwwb  ','    vvvvv    ','  wwbbmbbww  ','  bwbbbbbwb  ','    ww ww    ','   bbb bbb   '];
 const palette={w:'#ecf8ff',v:'#8173df',b:'#a5b6ef',k:'#0d163c',m:'#51ffc6',y:'#ffe97d'};
 sprite.forEach((row,y)=>[...row].forEach((c,x)=>{if(palette[c])rect(557+x*2,39+y*2,2,2,palette[c])}));
}
scene();
let data={level:0,done:[],sessions:{},history:[]};
try{data=JSON.parse(localStorage.getItem('gitQuest.v1'))||data}catch{}
let n=data.level,s,at=0,box=false;
const m=()=>lessons[n],cmd=$('cmd'),dialog=document.querySelector('dialog'),body=$('body');
function save(){data.sessions[box?'free':n]=s;data.level=n;try{localStorage.setItem('gitQuest.v1',JSON.stringify(data));$('save').textContent='✓ Progress saved in this browser'}catch{$('save').textContent='Session only · storage unavailable'}}
function note(t,cls=''){const log=$('log');log.append(el('div',t,cls));log.scrollTop=log.scrollHeight}
function popup(t){$('heading').textContent=t;body.replaceChildren();dialog.showModal();dialog.scrollTop=0}
$('close').onclick=()=>dialog.close();
function enter(i,free=false,restart=false){
 dialog.close();box=free;n=i;cmd.value='';s=(!restart&&data.sessions[box?'free':n])||(box?fresh():seed(n));
 $('log').replaceChildren();$('hint').hidden=true;at=data.history.length;
 note('CloudForge  /  '+(box?'Practice shell':worlds[Math.floor(n/3)]),'mint');
 note(box?'Explore freely. No XP or real files are affected.':'Byte › '+(s.step?'Checkpoint restored.':n===0?'Welcome, trainee! Type pwd and press Enter to begin.':'Follow the objectives in order. Use a hint if you get stuck.'));
 note('Type help to open the field guide.','dim');render();
}
function render(){
 save();let l=m(),w=Math.floor(n/3),complete=!box&&s.step===l.steps.length;
 $('xp').textContent='⚡ '+data.done.reduce((v,i)=>v+lessons[i].xp,0).toLocaleString()+' XP';
 $('world').textContent=box?'Practice mode':'World '+String(w+1).padStart(2,'0')+' / 10';
 $('title').textContent=box?'Sandbox':worlds[w];document.querySelector('progress').value=data.done.length;
 document.querySelector('.count').textContent=data.done.length+' / 30 missions';
 $('number').textContent=box?'Free practice':(n%3===2?'Boss • ':'')+'Mission '+String(n+1).padStart(2,'0');
 $('reward').textContent=box?'No XP':(data.done.includes(n)?'✓ ':'+ ')+l.xp+' XP';
 $('name').textContent=box?'Your own lab':l.title;
 $('story').textContent=box?'Experiment with a separate virtual repository. Return to Missions to resume your training.':l.story;
 $('steps').textContent=box?'':s.step+' / '+l.steps.length;
 let goals=$('objectives');goals.replaceChildren();
 (box?['Try git init','Create a file with touch','Stage and commit a snapshot']:l.goals).forEach((g,i)=>{let done=!box&&i<s.step;let row=el('div',g,'goal '+(done?'done':!box&&i===s.step?'current':''));row.prepend(el('i',done?'✓':''));goals.append(row)});
 $('next').hidden=!complete;$('next').textContent=n===29?'View results':'Next mission →';$('clue').hidden=box||complete;
 $('mission').classList.toggle('active',!box);$('practice').classList.toggle('active',box);
 $('path').textContent='~'+(s.dir?'/'+s.dir:'')+' $';$('branch').textContent=s.git?s.branch:'';
 let files=$('files');files.replaceChildren();
 if(!s.dir)for(let k of s.dirs)files.append(el('div','▸ '+k+'/','mint'));
 for(let k of keys(s.files)){
 let row=el('div',''),button=el('button','▧ '+k);button.onclick=()=>{popup(k);body.append(el('pre',s.files[k]||'(empty file)'))};
 let state=!s.git?'':s.index[k]!==s.files[k]?(k in s.index?'M':k===s.files['.gitignore']?'ignored':'U'):s.commits[s.refs[s.branch]].files[k]!==s.index[k]?'staged':'';
 row.append(el('em',state),button);files.append(row)
 }
 if(!files.children.length)files.append(el('div','Empty folder','dim'));
 graph();
}
function graph(){
 let g=$('graph');g.replaceChildren();
 if(s.commits.length===1){g.append(el('div',s.git?'No commits yet.':'No repository yet.','dim'),el('div','Your commits will appear here.','dim'));return}
 const ids=s.commits.map((_,i)=>i).slice(1).reverse(),lanes=[];
 for(let id of ids){
 let col=lanes.indexOf(id);if(col===-1){col=lanes.length;lanes.push(id)}
 const before=lanes.slice(),c=s.commits[id];lanes[col]=0;
 let edges=[];for(let p of c.parents.filter(Boolean)){if(!lanes.includes(p)){if(!lanes[col])lanes[col]=p;else lanes.push(p)}edges.push(lanes.indexOf(p))}
 const x=i=>8+13*i;let lines='';
 function path(a,b,y,z){lines+='<path stroke="'+(a||b?'#b49aff':'#64f6c1')+'" stroke-width="2" d="M'+x(a)+' '+y+' L'+x(b)+' '+z+'"/>'}
 before.forEach((v,k)=>{if(v)path(k,k,0,k===col?18:36)});edges.forEach(k=>path(col,k,18,36));
 const row=el('div','','commit'),tags=keys(s.refs).filter(k=>s.refs[k]===id).join(' ');
 row.innerHTML='<svg width="'+(lanes.length*13+4)+'" height="36">'+lines+'<circle cx="'+x(col)+'" cy="18" r="5" fill="'+(col?'#b49aff':'#64f6c1')+'"/></svg>';
 row.append(el('div','#'+id+' '+c.msg+' '+tags));g.append(row)
 }}
$('clue').onclick=()=>{let h=$('hint');h.hidden=false;h.replaceChildren(el('b','Byte suggests '),el('code',m().steps[s.step]))};
$('next').onclick=()=>n===29?$('stats').click():enter(n+1);
$('reset').onclick=()=>{if(confirm('Restart this '+(box?'sandbox':'mission')+'? Earned XP stays saved.'))enter(n,box,true)};
$('clear').onclick=()=>{$('log').replaceChildren();cmd.focus()};
$('practice').onclick=()=>enter(n,true);$('mission').onclick=()=>enter(n);
$('map').onclick=()=>{popup('World map');lessons.forEach((l,i)=>{if(i%3===0)body.append(el('h3',Math.floor(i/3)+1+' · '+worlds[Math.floor(i/3)],'mint'));
 let b=el('button',(data.done.includes(i)?'✓ ':i===n?'▶ ':'○ ')+(i+1)+'. '+l.title+(i%3===2?'  ·  BOSS':''),'pick');b.disabled=i>0&&!data.done.includes(i-1);b.onclick=()=>enter(i);body.append(b)})};
$('stats').onclick=()=>{popup('Your progress');body.append(el('h3',$('xp').textContent+' · '+data.done.length+' missions'),el('p',data.done.filter(i=>i%3===2).length+' / 10 bosses defeated'),el('h3','Achievements'));worlds.forEach((w,i)=>body.append(el('div',(data.done.includes(i*3+2)?'★ ':'☆ ')+w,data.done.includes(i*3+2)?'mint':'dim')));body.append(el('h3','Command history'),el('pre',data.history.slice(-10).join('\n')||'Try pwd to begin.'))};
const guide=[
 ['pwd, ls, ls -la','Show your location and list files, including hidden ones.'],['mkdir cloud, cd cloud','Create and enter the project folder. One folder level per lab.'],['touch file, cat file','Create an empty file or read its contents. Click a filename to inspect it.'],['echo text > file','Write text, replacing the previous contents.'],['cp old new, mv old new, rm file','Copy, rename or remove a virtual file.'],['git init, git status','Start tracking and inspect files. U means untracked, M means modified.'],['git add file, git add .','Stage one file or all changes for a snapshot.'],['git commit -m "message"','Save staged changes with a description.'],['git diff, git diff --staged','Compare edits or staged changes.'],['git log, git tag v1, git show v1','Read history, label a commit or inspect a tag.'],['git branch feature, git switch feature','Create a branch and move to it.'],['git merge feature','Bring another branch into the current one. Conflicts are simulated per file.'],['git remote -v, git fetch origin, git pull origin main, git push origin main','Inspect, fetch, integrate or share simulated remote work.'],['git restore file, git revert HEAD, git stash','Discard a working edit, reverse the latest commit or put changes aside.'],['lab, gh, pm2','Guided scenarios only. No actual shell, GitHub or AWS connection. Use the exact mission filenames and arguments.'],['help, clear','Open this guide or clear the screen.']];
$('guide').onclick=()=>{popup('Field guide');for(let [k,t] of guide){body.append(el('h3',k,'mint'),el('p',t))}};
cmd.onkeydown=e=>{
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();at=Math.max(0,Math.min(data.history.length,at+(e.key==='ArrowUp'?-1:1)));cmd.value=data.history[at]||''}
 if(e.key==='Tab'&&cmd.value){e.preventDefault();let opts=[...new Set([...guide.flatMap(([k])=>k.split(', ')),...lessons.flatMap(l=>l.steps)])].filter(x=>x.startsWith(cmd.value));if(opts.length===1)cmd.value=opts[0];else if(opts.length)note(opts.slice(0,6).join('   '),'dim')}
};
document.querySelector('form').onsubmit=e=>{
 e.preventDefault();const line=cmd.value.trim();if(!line)return;cmd.value='';cmd.focus();
 if(line==='help')return $('guide').click();if(line==='clear')return $('clear').click();
 data.history.push(line);data.history=data.history.slice(-100);at=data.history.length;
 note($('path').textContent+' '+line,'mint');const before=s.step;
 try{let output=box?run(s,line):attempt(s,n,line);note(output);
 if(!box&&before<s.step){$('hint').hidden=true;
 if(s.step===m().steps.length){let first=!data.done.includes(n);if(first)data.done.push(n);note('✓ Mission complete! '+(first?'+'+m().xp+' XP':'Replay complete.'),'mint')}
 else note('✓ Next: '+m().goals[s.step],'mint')}
 else if(!box&&before<m().steps.length)note('Still to do: '+m().goals[before]+'. Check the hint for the exact command.','dim')
 }catch(err){note(err.message,'error')}
 render()
};
enter(n);
