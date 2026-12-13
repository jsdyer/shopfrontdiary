import {$, link, node, options, table} from './ui.mjs?v=shop';
import {translate, atNumber, yearsAt, publisher} from './licences.mjs';

const base = '/licencestreets/';
async function get(file) {
  const response = await fetch(base + file, {referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)});
  if (!response.ok) throw new Error('Licence Streets unavailable');
  return response;
}
const json = async file => (await get(file)).json();

export function setupLicences(data, initial) {
  const records = data.rows.filter(row => row.city === 'Vancouver');
  const addresses = [...new Set(records.map(row => row.address))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
  const picker = $('historic-door'), street = $('modern-street'), house = $('modern-number');
  const notice = $('compare-note'), status = $('modern-status'), year = $('modern-year');
  const issued = $('issued'), form = $('modern-lookup'), share = $('door-link');
  options('historic-door', addresses, initial?.city === 'Vancouver' ? initial.address : '231 Abbott');
  let index, config, checked, pack, bucket, ticket=0, found=[], address, selected;
  const url = () => './?' + new URLSearchParams({city:'Vancouver',address:picker.value}) + '#licences';

  function drawRows(groups) {
    const list = groups.flatMap(([y,rows]) => year.value==='All years' || String(y)===year.value ? rows : []);
    if (list.length) {
      table('modern-rows',['Licence year','Recorded business','Unit','Category','Status','City licence'],list.map(r =>
        [String(r[0]),r[3],r[2] || '—',r[4],r[6],link(r[5]+' ↗',publisher(r, config.files))]));
    } else {
      $('modern-rows').replaceChildren(node('p','No recorded licences match this selection. A missing year cannot tell us whether the shop was vacant.'));
    }
  }
  function draw() {
    const groups = yearsAt(found,Object.keys(index.totals),issued.checked);
    const withRows = groups.filter(([,list]) => list.length);
    const count = withRows.reduce((s,[,list]) => s + list.length,0);
    status.textContent = selected.house+' '+selected.street+' · '+count+' licence rows in '+withRows.length+
      ' of '+groups.length+' years. City files checked '+checked.checked_at.slice(0,10)+'.';
    options('modern-year',['All years',...groups.map(([y])=>String(y))],year.value);
    const strip = $('year-strip');
    strip.replaceChildren();
    function select() {
      for (const b of strip.children) b.setAttribute('aria-pressed',String(b.value===year.value));
      drawRows(groups);
    }
    year.onchange = select;
    for (const [y,list] of groups) {
      const b = node('button');
      b.type = 'button';
      b.value = String(y);
      b.setAttribute('aria-label',y+' · '+list.length+' licence rows');
      b.append(node('strong',y),node('span',list.length || '—'));
      if(list.length) b.className = 'published';
      b.onclick = () => {year.value = year.value===b.value ? 'All years' : b.value; select();};
      strip.append(b);
    }
    select();
    $('modern-result').hidden=false;
  }

  async function lookup() {
    const id=++ticket;
    const name = street.value.trim().toUpperCase();
    const number = house.value.trim().toUpperCase();
    const entry = index.streets.find(([s])=>s===name);
    $('modern-result').hidden = true;
    if (!entry || !number) {
      status.textContent = 'Choose a published Vancouver street and enter a house number.';
      return;
    }
    const same = address?.street===name && address.house===number;
    notice.textContent = same ? 'Same printed number and street, with modern spelling. Units are shown separately.' :
      'Your comparison address differs from the directory or has no reviewed match. Check the street and number against a map or another source.';
    const target = base+'#'+new URLSearchParams({street:name,q:'#'+number});
    $('full-street').href = target;
    status.textContent='Loading Vancouver licence records…';
    try {
      if (!/^[a-z0-9_-]+$/i.test(entry[1])) throw new Error('Unexpected bucket');
      if (entry[1]!==bucket) {
        const response=await get('data/'+entry[1]+'.bin');
        const body=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
        if (ticket!==id) return;
        if (!Array.isArray(body[name])) throw new Error('Missing street');
        bucket=entry[1]; pack=body;
      }
      if (ticket!==id) return;
      found=atNumber(pack[name],number);
      selected = {house:number, street:name};
      year.value = 'All years';
      issued.checked=false;
      draw();
    } catch {
      if (ticket!==id) return;
      status.replaceChildren('Street data could not load. Try again or ',link('open this number in Licence Streets',target),'.');
    }
  }

  function choose() {
    ++ticket;
    const rows=records.filter(r=>r.address===picker.value).sort((a,b)=>a.edition.localeCompare(b.edition));
    table('earlier-shops',['Edition','Name','Trade','Directory'],rows.map(r=>[r.edition,r.name,r.trade,link(r.page+' ↗',r.source)]));
    share.href=url();
    address=translate(picker.value);
    house.value=address?.house || '';
    street.value=address?.street || '';
    notice.textContent='';
    $('modern-result').hidden=true;
    if (!index) return;
    if (address) lookup();
    else status.textContent='The printed address does not have a reviewed modern equivalent. Enter a comparison address or try another shop.';
  }

  async function show() {
    const active=location.hash==='#licences';
    document.body.classList.toggle('modern',active);
    $('licences').hidden=!active;
    if (!active) return;
    $('licences').scrollIntoView();
    choose();
    if (index) return;
    status.textContent='Opening the city street index…';
    $('retry-licences').hidden=true;
    try {
      const [doc,c,s] = await Promise.all(['data/index.json','config.json','data/status.json'].map(json));
      if(!doc.streets?.length || !c.files?.length || !s.checked_at) throw new Error('Missing index');
      const list=$('city-streets');
      list.replaceChildren(...doc.streets.map(([name])=>new Option(name,name)));
      index=doc; config=c; checked=s;
      form.hidden=false;
      choose();
    } catch {
      status.textContent='The modern files are unavailable. You can still explore the original directories.';
      $('retry-licences').hidden=false;
    }
  }
  picker.onchange=choose;
  form.onsubmit=e=>{e.preventDefault(); lookup();};
  $('retry-licences').onclick=show;
  $('reset-number').onclick=choose;
  issued.onchange=draw;
  $('to-licences').onclick=()=>{picker.value=$('address').value.split(' · ')[1];};
  window.addEventListener('hashchange',show);
  show();
}
