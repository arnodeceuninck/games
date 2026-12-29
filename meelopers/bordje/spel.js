{
let weg=false;awake();
screen_(`<textarea id="a" maxlength="60" aria-label="Jouw antwoord" placeholder="Schrijf hier" spellcheck="false" autocomplete="off"></textarea><button class="big" id="v">Verberg mijn antwoord</button><button class="link" id="w">Wis voor de volgende vraag</button>`,{
 '#v':()=>set(!weg),'#w':()=>{$('#a').value='';store('bordje','');set(false);$('#a').focus()}});
const set=v=>{weg=v;const a=$('#a');a.classList.toggle('weg',v);a.readOnly=v;a.placeholder=v?'':'Schrijf hier';if(v)a.blur();$('#v').textContent=v?'Toon mijn antwoord':'Verberg mijn antwoord'};
$('#a').value=String(load('bordje','')).slice(0,60);$('#a').addEventListener('input',()=>store('bordje',$('#a').value));
}
