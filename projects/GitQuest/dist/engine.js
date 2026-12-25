'use strict';
// An isolated, serializable training repository. No shell or network access.
const worlds=['Terminal Academy','Git Foundations','History Detective','Branch Universe','Merge Wars','GitHub Headquarters','Team Collaboration','Disaster Recovery','DevOps Factory','AWS Cloud Engineer'];
const lessons=[
['First contact','Byte needs a workspace for CloudForge. Find your location, inspect the starting files and create a project folder.','Print your current path|List your files|Create the cloud folder|Enter the cloud folder','pwd;ls;mkdir cloud;cd cloud'],
['Leave a signal','Write a message for the next engineer. The > symbol writes text into a file.','Create note.txt|Write ready into it|Read the message','touch note.txt;echo ready > note.txt;cat note.txt'],
['Rescue the notes','Keep a backup before reorganizing the notes.','Copy note.txt to backup.txt|Rename note.txt to plan.txt|Read the backup','cp note.txt backup.txt;mv note.txt plan.txt;cat backup.txt'],
['Start tracking','Initialize a local Git repository and inspect its untracked files.','Initialize Git|Inspect the repository','git init;git status'],
['First snapshot','Stage the plan and save it. Git commits only the staged version.','Stage plan.txt|Commit with a message|Inspect the history','git add plan.txt;git commit -m "Save plan";git log'],
['Keep it clean','Exclude the backup from future snapshots. This simulator supports exact filenames in .gitignore.','Ignore backup.txt|Stage all visible changes|Commit your ignore rule|Verify status','echo backup.txt > .gitignore;git add .;git commit -m "Ignore backup";git status'],
['Spot the change','Review a proposed release before staging it.','Write beta to plan.txt|Compare working files to the index|Stage plan.txt|Compare the index to HEAD','echo beta > plan.txt;git diff;git add plan.txt;git diff --staged'],
['Release marker','Tag your beta snapshot so the team can find it.','Commit the staged update|View compact history|Tag the latest commit v1','git commit -m "Beta";git log --oneline;git tag v1'],
['Trace the release','Check which snapshot belongs to v1 and inspect its files.','List tags|Inspect v1|Read the plan','git tag;git show v1;cat plan.txt'],
['Parallel work','Keep experiments off the main branch.','Create feature|List branches|Switch to feature','git branch feature;git branch;git switch feature'],
['Build a feature','Prepare the login page on your new branch.','Create login.html|Stage the page|Commit the page','touch login.html;git add login.html;git commit -m "Login"'],
['Switch timelines','Check that the login page lives on feature only.','Return to main|List main files|Switch to feature|List feature files','git switch main;ls;git switch feature;ls'],
['Bring it home','Advance main to the feature commit.','Switch to main|Merge feature|Check the files','git switch main;git merge feature;ls'],
['Two opinions','A teammate edits the release plan on a separate branch.','Create and switch to team|Write blue to plan.txt|Stage the file|Commit the change|Return to main','git switch -c team;echo blue > plan.txt;git add plan.txt;git commit -m "Blue";git switch main'],
['Conflict commander','Both branches changed the same line. Inspect the markers, then replace them with the agreed text.','Write red to plan.txt|Stage it|Commit it|Merge team|Read the conflict|Write purple to plan.txt|Stage the resolution|Commit the merge','echo red > plan.txt;git add plan.txt;git commit -m "Red";git merge team;cat plan.txt;echo purple > plan.txt;git add plan.txt;git commit -m "Resolve"'],
['Link a remote','Connect the simulated CloudForge origin. All addresses in this lab stay local.','Add origin at https://github.com/cloudforge/demo.git|Verify the address','git remote add origin https://github.com/cloudforge/demo.git;git remote -v'],
['Send the release','Push the local main branch to the practice remote.','Check status|Push main to origin','git status;git push origin main'],
['Missing update','The lab command simulates a colleague pushing a new file. Fetch first, then integrate.','Simulate an update|Fetch origin|Pull main|Read news.txt','lab update;git fetch origin;git pull origin main;cat news.txt'],
['Review request','Send a documentation change to a simulated reviewer.','Create docs branch and switch|Create guide.md|Stage guide.md|Commit|Push docs|Open a pull request','git switch -c docs;touch guide.md;git add guide.md;git commit -m "Guide";git push origin docs;gh pr create --fill'],
['Review queue','Inspect the review and let the simulated maintainer approve it.','View the request|Simulate approval|Merge the request','gh pr view;lab approve;gh pr merge --merge'],
['Synchronize','Bring the accepted change back to your local main branch.','Switch to main|Pull main|Check files|Delete merged docs branch','git switch main;git pull origin main;ls;git branch -d docs'],
['Undo an edit','Discard an accidental working copy edit without changing history.','Overwrite plan.txt with oops|Check differences|Restore plan.txt|Verify the plan','echo oops > plan.txt;git diff;git restore plan.txt;cat plan.txt'],
['Emergency stash','Set aside a tracked change for a support call.','Write draft to plan.txt|Stash changes|Inspect status|Recover the stash','echo draft > plan.txt;git stash;git status;git stash pop'],
['Undo a release','A draft was committed too early. Reverse it while preserving the shared history.','Stage the draft|Commit it|Revert HEAD|Verify history','git add plan.txt;git commit -m "Premature";git revert HEAD;git log --oneline'],
['Workflow inspection','Use lab commands to inspect a simulated GitHub Actions workflow.','Show the workflow|Run the checks|Read failure logs','lab workflow;lab run;lab logs'],
['Repair the build','The workflow expects a build script. This toy project uses build.sh as its entry point.','Write echo built into build.sh|Stage build.sh|Commit the fix|Run checks','echo "echo built" > build.sh;git add build.sh;git commit -m "Build";lab run'],
['Release gate','Publish the tested revision to the simulated origin.','Check the logs|Push main|Tag the release v2','lab logs;git push origin main;git tag v2'],
['Cloud preflight','Inspect the simulated Stockholm instance before deploying. No credentials or AWS resources are used.','Inspect EC2|Check database connectivity|Check process status','lab ec2;lab rds;pm2 status'],
['Ship to Stockholm','Deploy the tested tag to the virtual server.','Deploy v2|Restart homefolio|Check health','lab deploy v2;pm2 restart homefolio;lab health'],
['Restore service','A simulated release breaks production. Inspect the logs and restore the previous working version.','Simulate an outage|Check health|Inspect process logs|Roll back to v2|Restart homefolio|Verify recovery','lab outage;lab health;pm2 logs homefolio;lab rollback v2;pm2 restart homefolio;lab health']
].map(([title,story,goals,commands],i)=>({title,story,goals:goals.split('|'),steps:commands.split(';'),xp:i%3===2?500:100+50*Math.floor(i/3)}));
function fresh(){return {dir:'',dirs:[],files:{'welcome.txt':'Welcome to CloudForge. Type help for commands.'},index:{},branch:'main',refs:{main:0},tags:{},commits:[{files:{},msg:'Start',parents:[]}],remote:{},step:0}}
const valid=x=>!!x&&/^[a-zA-Z0-9_.-]+$/.test(x)&&!(x in Object.prototype)&&x!=='.'&&x!=='..';
const keys=Object.keys, copy=o=>({...o}),same=(a,b)=>[...keys(a),...keys(b)].every(k=>a[k]===b[k]);
function run(s,line){
 const words=(line.match(/"[^"]*"|'[^']*'|[^\s]+/g)||[]).map(w=>w.replace(/^(['"])(.*)\1$/,'$2'));
 let [c,a,b,d,e]=words,F=s.files,I=s.index,R=s.refs,B=s.branch,H=R[B],C=s.commits,T=C[H].files;
 const fail=m=>{throw Error(m)},need=(x,m)=>x||fail(m||'Check the arguments. Use help for examples.');
 const file=x=>need(valid(x)&&x in F,'File missing. Try ls.'),name=x=>need(valid(x),'Use a simple name without spaces or paths.');
 const snapshot=(files,msg,parents=[H])=>C.push({files:copy(files),msg,parents})-1;
 const clean=()=>need(same(T,I)&&keys(I).every(k=>I[k]===F[k])&&!s.merge,'Commit or restore your changes first.');
 const checkout=id=>{const n=C[id].files;need(keys(n).every(k=>k in I||!(k in F)||F[k]===n[k]),'Untracked file would be overwritten.');for(let k in I)delete F[k];Object.assign(F,n);s.index=copy(n)};
 const ancestors=id=>{let set=new Set([id]);for(let i of set)for(let j of C[i].parents)set.add(j);return set};
 const changes=(x,y)=>[...new Set([...keys(x),...keys(y)])].filter(k=>x[k]!==y[k]);
 const visible=()=>keys(F).filter(k=>F['.gitignore']!==k||k in I);
 const check=(x,y)=>changes(x,y).map(k=>k+'\n- '+(x[k]??'')+'\n+ '+(y[k]??'')).join('\n');
 let out='';
 if(c==='pwd')return '/home/trainee'+(s.dir?'/'+s.dir:'');
 if(c==='ls')return [...(s.git&&a?.includes('a')?['.git/']:[]),...(!s.dir?s.dirs.map(k=>k+'/'):[]),...keys(F).filter(k=>a?.includes('a')||!k.startsWith('.'))].join('  ')||'(empty)';
 if(c==='mkdir'){name(a);need(!s.dir&&!s.dirs.includes(a)&&!(a in F),'Choose a new folder in your home directory.');s.dirs.push(a);return 'Created '+a+'/'}
 if(c==='cd'){need(!s.dir&&s.dirs.includes(a)&&!s.git,'Enter a folder created in your home directory. This lab uses one project per session.');s.dir=a;s.files={};return 'Entered '+a}
 if(c==='touch'){name(a);F[a]??='';return 'Created '+a}
 if(c==='cat'){file(a);return F[a]||'(empty file)'}
 if(c==='echo'){if(!words.includes('>'))return words.slice(1).join(' ');let k=words.at(-1);name(k);need(words.at(-2)==='>');F[k]=words.slice(1,-2).join(' ');return 'Wrote '+k}
 if(['mv','cp','rm'].includes(c)){file(a);if(c!=='rm'){name(b);F[b]=F[a]}if(c!=='cp')delete F[a];return 'Workspace updated'}
 if(c==='git'&&a==='init'){s.git=true;return 'Initialized Git repository on main.'}
 need(['git','lab','gh','pm2'].includes(c),'Unknown command. Type help or use a hint.');
 need(s.git,'No repository here. Run git init first.');
 if(c==='git')switch(a){
 case 'status':return ['On branch '+B,s.merge?'Merge in progress':'',...changes(T,I).map(k=>'Staged: '+k),...keys(I).filter(k=>F[k]!==I[k]).map(k=>'Unstaged: '+k),...visible().filter(k=>!(k in I)).map(k=>'Untracked: '+k)].filter(Boolean).join('\n')+(same(T,I)&&same(I,Object.fromEntries(visible().map(k=>[k,F[k]])))?'\nWorking tree clean':'');
 case 'add':{need(b==='.'||valid(b)&&(b in F||b in I),'Choose a file or use git add .');for(let k of b==='.'?[...visible(),...keys(I)]:[b]){if(k in F)I[k]=F[k];else delete I[k]}return 'Staged '+b}
 case 'commit':need(b==='-m'&&d?.trim(),'Supply a message with -m "message".');need(!same(I,T)||s.merge,'Nothing staged. Use git add first.');need(!keys(I).some(k=>I[k].includes('<<<<<<<')),'Resolve the conflict and stage the file first.');R[B]=snapshot(I,d,s.merge?[H,s.merge]:[H]);s.merge=0;return '['+B+' #'+R[B]+'] '+d;
 case 'diff':return (b==='--staged'?check(T,I):check(I,Object.fromEntries(keys(I).filter(k=>k in F).map(k=>[k,F[k]]))))||'No differences.';
 case 'log':return [...ancestors(H)].filter(Boolean).sort((x,y)=>y-x).map(i=>'#'+i+' '+C[i].msg+(b==='--oneline'?'':'  ·  trainee')).join('\n')||'No commits yet.';
 case 'tag':if(!b)return keys(s.tags).join(' ')||'No tags';name(b);need(H&&!s.tags[b]);s.tags[b]=H;return 'Tagged #'+H;
 case 'show':{let id=b&&b!=='HEAD'?s.tags[b]:H;need(id,'Unknown tag');return '#'+id+' '+C[id].msg+'\n'+check(C[C[id].parents[0]].files,C[id].files)}
 case 'branch':case 'switch':{
 if(a==='branch'&&!b)return keys(R).map(k=>(k===B?'* ':'  ')+k).join('\n');
 clean();need(H,'Make a commit first.');let k=['-d','-c'].includes(b)?d:b;name(k);
 if(b==='-d'&&a==='branch'){need(k!==B&&R[k]&&ancestors(H).has(R[k]),'Switch away and merge first.');delete R[k];return 'Deleted '+k}
 if(a==='branch'||b==='-c'){need(!R[k],'Branch exists.');R[k]=H;if(a==='branch')return 'Created '+k}
 need(R[k],'Unknown branch.');checkout(R[k]);s.branch=k;return 'Switched to '+k}
 case 'merge':{clean();name(b);let id=R[b];need(id,'Unknown branch');let left=ancestors(H),right=ancestors(id);
 if(left.has(id))return 'Already up to date.';
 if(right.has(H)){checkout(id);R[B]=id;return 'Fast-forward to #'+id}
 let base=C[[...left].filter(i=>right.has(i)).sort((x,y)=>y-x)[0]].files,other=C[id].files;
 for(let k of changes(base,other)){if(T[k]===other[k])continue;if(base[k]!==T[k]){F[k]='<<<<<<< HEAD\n'+(T[k]||'')+'\n=======\n'+(other[k]||'')+'\n>>>>>>> '+b;s.merge=id;out+='Conflict in '+k+'. Inspect with cat, rewrite, stage and commit.\n'}else if(k in other)F[k]=I[k]=other[k];else{delete F[k];delete I[k]}}
 if(out)return out;R[B]=snapshot(I,'Merge '+b,[H,id]);return 'Merged '+b}
 case 'restore':need(valid(b)&&b in I);F[b]=I[b];return 'Restored '+b;
 case 'revert':clean();need(b==='HEAD'&&H&&C[H].parents.length===1);checkout(C[H].parents[0]);R[B]=snapshot(s.index,'Revert '+C[H].msg);return 'Reverted in a new commit.';
 case 'stash':if(b==='pop'){clean();need(s.stash&&s.stash.id===H,'No matching stash');Object.assign(F,s.stash.files);s.index=s.stash.index;s.stash=null;return 'Restored stash'}
 need(!s.stash&&!s.merge);s.stash={id:H,index:copy(I),files:copy(F)};checkout(H);return 'Saved working changes.';
 case 'remote':if(b==='-v')return s.url||'No remote';need(b==='add'&&d==='origin'&&e&&!s.url);s.url=e;return 'Connected simulated origin';
 case 'push':need(s.url&&b==='origin'&&valid(d)&&R[d],'Check the remote and branch.');need(!s.remote[d]||ancestors(R[d]).has(s.remote[d]),'Push rejected. Pull remote changes first.');s.remote[d]=R[d];return 'Pushed '+d+' to simulated origin.';
 case 'fetch':need(s.url);s.fetched=copy(s.remote);return JSON.stringify(s.fetched);
 case 'pull':clean();need(b==='origin'&&d===B&&s.remote[B]&&ancestors(s.remote[B]).has(H),'This lab supports fast-forward pulls on the current branch.');checkout(s.remote[B]);R[B]=s.remote[B];return 'Updated '+B;
 }
 if(c==='gh'&&a==='pr'){if(b==='create'){need(B!=='main'&&s.remote[B]===H);s.pr={branch:B,id:H};return 'Opened PR #1'}need(s.pr);if(b==='view')return JSON.stringify(s.pr);if(b==='merge'){need(s.pr.ok&&!s.pr.merged,'Approval required.');s.remote.main=snapshot(C[s.pr.id].files,'Merge PR #1',[s.remote.main,s.pr.id]);s.pr.merged=true;return 'Merged on origin.'}}
 if(c==='lab')switch(a){
 case 'update':need(s.remote.main);s.remote.main=snapshot({...C[s.remote.main].files,'news.txt':'Team update'},'Team update',[s.remote.main]);return 'Teammate pushed news.txt';
 case 'approve':need(s.pr);s.pr.ok=true;return 'Maintainer approved.';
 case 'workflow':return 'on: push\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: sh build.sh';
 case 'run':s.passed=T['build.sh']==='echo built'?H:0;return s.passed?'Build passed':'Build failed. Check lab logs.';
 case 'logs':return s.passed?'built · exit 0':'sh: cannot open build.sh · exit 2';
 case 'ec2':return 'Training EC2 · eu-north-1 · Ubuntu running';
 case 'rds':return 'Training PostgreSQL · connection successful';
 case 'deploy':case 'rollback':need(s.tags[b]&&s.passed===s.tags[b]&&s.remote.main===s.passed,'Use a tested and pushed tag.');s.release=b;s.up=false;return b+' ready. Restart the app.';
 case 'outage':s.release='broken';s.up=false;return 'Bad release installed';
 case 'health':return s.up?'200 OK · '+s.release:'503 Service unavailable';
 }
 if(c==='pm2'){if(a==='restart'&&b==='homefolio'){s.up=!!s.release&&s.release!=='broken';return s.up?'Online':'Startup failed'}if(a==='logs')return s.release==='broken'?'Missing production configuration. Last stable tag: v2':'No errors';if(a==='status')return s.up?'homefolio · online':'homefolio · offline'}
 fail('Unsupported command. See the field guide.');
}
function seed(n){
 const s=fresh();
 for(const lesson of lessons.slice(0,n))for(const line of lesson.steps)run(s,line);
 return s;
}
function attempt(s,n,line){
 const expected=lessons[n]?.steps[s.step],trial=JSON.parse(JSON.stringify(s)),output=run(trial,line);
 if(!expected)return 'Mission complete. Select Next or experiment in Sandbox.';
 const normalize=x=>x.trim().replace(/["']/g,'').replace(/\s+/g,' ');
 const match=normalize(line)===normalize(expected)||expected.startsWith('git commit')&&line.startsWith('git commit -m ')||expected==='ls'&&/^ls -[al]+$/.test(line);
 if(match){Object.assign(s,trial);s.step++}
 else if(JSON.stringify(s)!==JSON.stringify(trial))return 'Change skipped. Follow the current objective or try this in Sandbox.';
 return output;
}
