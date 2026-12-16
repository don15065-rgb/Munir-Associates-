'use strict';
const $ = (sel) => document.querySelector(sel);
const menu = $('.burger'), toggle = $('.toggle');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('#nav').classList.toggle('expanded', open);
  if (!open) toggleAreas(false);
}
function toggleAreas(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Hide practice areas' : 'Show practice areas');
  $('#areas').hidden = !open;
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
toggle.onclick = () => toggleAreas($('#areas').hidden);
for (const event of ['click','focusin']) {
  document.addEventListener(event, e => {
    if (!e.target.closest('.drop')) toggleAreas(false);
    if (!e.target.closest('header')) toggleMenu(false);
  });
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!$('#areas').hidden) { toggleAreas(false); toggle.focus(); }
  else if ($('#nav').classList.contains('expanded')) { toggleMenu(false); menu.focus(); }
});
matchMedia('(max-width: 1050px)').addEventListener('change', () => toggleMenu(false));
const search = $('#search');
if (search) {
  $('.find').hidden = false;
  const rows = [...document.querySelectorAll('[data-topics]')];
  const aliases = ['house land real estate rent heirs will estate','loan debt import export taxes','marriage khula nikah marriage separation talaq children','police scam arrest offence internet cyber crime','company incorporation partnership','lawsuit court litigation','brand intellectual property trade mark','aml compliance','settle negotiate'];
  function filter() {
    const words = search.value.trim().toLowerCase().split(/\s+/);
    let n = 0;
    rows.forEach((row,i) => {
      const text = [row.textContent,row.dataset.topics,aliases[i]].join(' ').toLowerCase();
      row.hidden = !words.every(word => text.includes(word));
      if (!row.hidden) n++;
    });
    $('#matches').textContent = words[0] ? n + (n===1 ? ' matching practice' : ' matching practices') : '';
    $('#empty').hidden = n > 0;
  }
  search.addEventListener('input',filter);
  filter();
}
const form = $('#enquiry');
if (form) {
  const area = $('#area'), status = $('#status'), backup = $('#backup'), draft = $('#backup textarea');
  const initial = new URLSearchParams(location.search).get('area');
  if ([...area.options].some(o => o.value === initial)) area.value = initial;
  form.hidden = false;
  form.oninput = () => {
    backup.hidden = true;
    status.textContent = 'Your chosen app opens a draft for you to review and send.';
  };
  form.onsubmit = event => {
    event.preventDefault();
    const topic = area.value ? area.selectedOptions[0].textContent : '';
    const name = $('#person').value.trim();
    const context = $('#context').value.trim();
    const message = ['Hello Muneer & Partners,', name && 'My name is '+name+'.', 'I would like to request a consultation'+(topic ? ' about '+topic : '')+'.', context, 'Could you let me know your availability and consultation fee?'].filter(Boolean).join('\n');
    const body = encodeURIComponent(message);
    draft.value = message;
    backup.hidden = false;
    const email = event.submitter?.value === 'email';
    status.textContent = 'Review and send the draft in '+(email ? 'your email app' : 'WhatsApp')+'. If it didn’t open, copy the message below.';
    if (email) location.href = 'mailto:thenaumansuhail065@gmail.com?subject='+encodeURIComponent('Consultation request'+(topic ? ' — '+topic : ''))+'&body='+body;
    else window.open('https://wa.me/923003091375?text='+body,'_blank','noopener,noreferrer');
  };
  $('#backup button').onclick = async () => {
    try { await navigator.clipboard.writeText(draft.value); status.textContent = 'Message copied. Paste it into WhatsApp or email to send it.'; }
    catch { draft.select(); status.textContent='Select Copy, then paste the message into WhatsApp or email.'; }
  };
}
