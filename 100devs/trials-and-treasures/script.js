let deck,river,discard,found,goal,monsters,used,pick,over;
const $=i=>document.getElementById(i);

function shuffle(a){
    for(let i=a.length-1;i>0;i--) {
        let j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]
        }

        return a
    }

function draw(){
    if(!deck.length){
        deck=shuffle(discard);discard=[]
    }
return deck.pop()
}

function add(n){
    while(n--){
        let t=draw();if(t)river.push({t,up:false})
    }
}
function deal(){
    discard.push(...river.filter(c=>c.t!='Right Path').map(c=>c.t));river=[];used=[];add(3);say('A new river. Choose a card.')
}

function say(m){
    $('msg').textContent=m;render()
}

function start(){
    goal=+$('goal').value;const m={
        'Right Path':goal,
        'Dead End':6,
        'Monster':8,
        'Treasure':6,
        'Trap':6
    };
    deck=shuffle(Object.entries(m).flatMap(([t,n])=>Array(n).fill(t)));river=[];discard=[];found=0;monsters=0;pick=null;over=false;deal();say('Roll initiative, then choose a card.')
}

const text={
    'Dead End':'Find another way to go.','Treasure':'Your party finds something awesome!','Trap':'Escape the booby trap!'
};
function flip(i){
    const c=river[i];if(c.up||over||pick)return;c.up=true;let m=text[c.t];
if(c.t=='Right Path'){
    found++;over=found>=goal;m=over?'Your party escaped the dungeon!':'One step closer to escaping.'
}
if(c.t=='Monster'){
    monsters++;m=monsters%2?'You hear something nearby…':'Second monster card: encounter!'
}
say(c.t+'. '+m)}
const acts={
    'Forge a Path':()=>{
        deck.push('Right Path','Right Path');shuffle(deck);return 'Added 2 Right Path cards.'
    },
    'Scout Ahead':()=>{
        add(1);return 'Added a card to the river.'
    },
    'It’s Elementary':()=>{
        pick=[draw(),draw(),draw()].filter(Boolean);return 'Choose one card to move to the bottom.'
    },
    'Careful Consideration':()=>{
        add(2);return 'Added 2 cards to the river.'
    },
    'Boost Morale':()=>{
        let i=deck.indexOf('Dead End');
        if(i<0)return 'No Dead End left in the deck.';
        deck.splice(i,1);return 'Removed a Dead End.'
    }
};
function btn(p,label,fn,cls,off){
    const e=document.createElement('button');
    e.textContent=label;e.className=cls;
    e.disabled=off;e.onclick=fn;$(p).append(e)
}
function render(){
    $('river').innerHTML='';$('acts').innerHTML='';
    river.forEach((c,i)=>
        btn('river',c.up?c.t:'?',
            ()=>flip(i),'card'+(c.up?' up '+c.t.toLowerCase().replace(' ','-'):''),
            c.up||over||!!pick
        ));
    if(pick)pick.forEach(
        (t,i)=>btn('acts','Bottom: '+t,()=>{deck.unshift(t);
            pick.splice(i,1);deck.push(...pick.reverse());
            pick=null;say('Moved '+t+' to the bottom.')},'b')
        );
    else if(!over){
        Object.keys(acts).forEach(
            a=>btn('acts',a,()=>{used.push(a);
                say(acts[a]())},'b',used.includes(a))
            );
        if(river.every(c=>c.up))btn('acts','Deal a new river',deal,'b go')
    }
    $('stats').textContent=`Deck: ${deck.length} | 
    Discard: ${discard.length} | 
    Right Path: ${found} of ${goal}`
}
start()
