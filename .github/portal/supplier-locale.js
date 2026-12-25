// Build-time helper for trusted, unminified application source ONLY.
// Board JSON, localStorage data, DOM text and form values never enter this helper.
// Keep identifiers and stored values (such as Dimensions, Supplier and task names)
// independent of the language displayed in the user interface.
'use strict';

const ui={
  'Close':'Zatvori',
  'Cancel':'Odustani',
  'Supplier board access required.':'Potreban je pristup ploči dobavljača.',
  'A newer version exists. Refresh before editing again.':'Postoji novija verzija. Osvježite ploču prije ponovnog uređivanja.',
  'Board exceeds the 1.5 MiB pilot limit.':'Ploča premašuje ograničenje od 1,5 MiB.',
  'Keep jobs technical. Send other details by email.':'Unesite samo tehničke podatke. Ostale detalje pošaljite e-poštom.',
  'Check the board data and field lengths.':'Provjerite podatke na ploči i duljinu teksta u poljima.',
  'The board could not be saved or loaded.':'Ploču nije moguće spremiti ili učitati.',
  'Try again':'Pokušaj ponovno',
  'Portal home':'Početna stranica portala',
  'Changes are in memory only.':'Promjene su samo u memoriji preglednika.',
  'Saved':'Spremljeno',
  'Supplier portal':'Portal za dobavljače',
  'Private import · in memory':'Privatni uvoz · u memoriji',
  'Private preview':'Privatni pregled',
  'Passports':'Putovnice',
  'Sign out':'Odjava',
  'Switch colour theme':'Promijeni temu',
  'Supplier board':'Ploča dobavljača',
  'Import a Trello board or start a new one.':'Uvezite ploču iz Trella ili izradite novu.',
  'Your board hasn’t been set up yet.':'Vaša ploča još nije spremna.',
  'Import Trello':'Uvezi iz Trella',
  'New board':'Nova ploča',
  'Supplier workspace':'Radni prostor dobavljača',
  'Board members':'Članovi ploče',
  'New job':'Novi nalog',
  'Use as template':'Upotrijebi kao predložak',
  'Add list':'Dodaj popis',
  'Search jobs':'Pretraži naloge',
  'Assignee':'Zadužena osoba',
  'Everyone':'Svi',
  'Unassigned':'Bez zaduženja',
  'Due dates':'Rokovi',
  'All dates':'Svi rokovi',
  'Overdue':'Rok prošao',
  'Due today':'Rok danas',
  'Next 7 days':'Sljedećih 7 dana',
  'Completed':'Završeno',
  'No due date':'Bez roka',
  'Reset demo':'Vrati početni primjer',
  'Return to demo':'Natrag na primjer',
  'Refresh board':'Osvježi ploču',
  'Local preview · Imported data clears on reload.':'Lokalni pregled · Uvezeni podaci brišu se pri osvježavanju stranice.',
  'Fictional jobs · Edits stay in this browser.':'Ogledni nalozi · Izmjene ostaju u ovom pregledniku.',
  'Revision ':'Revizija ',
  'Job':'Nalog',
  'Today':'Danas',
  'No matching archived jobs':'Nema odgovarajućih arhiviranih naloga',
  'No jobs found':'Nema pronađenih naloga',
  'Clear filters':'Ukloni filtre',
  'Restore list':'Vrati popis',
  'Edit list ':'Uredi popis ',
  'Add job':'Dodaj nalog',
  'Edit list':'Uredi popis',
  'New list':'Novi popis',
  'List name':'Naziv popisa',
  'Position':'Položaj',
  'Archive this list and hide its jobs':'Arhiviraj popis i sakrij njegove naloge',
  'Save list':'Spremi popis',
  'Enter a list name.':'Unesite naziv popisa.',
  'List saved':'Popis je spremljen',
  'Restore or add a list first.':'Najprije vratite ili dodajte popis.',
  'Ø × face length (mm)':'Ø × radna duljina (mm)',
  'Attachment names':'Nazivi privitaka',
  'Files remain in Trello.':'Datoteke ostaju u Trellu.',
  'Job details':'Podaci o nalogu',
  'Job title':'Naziv naloga',
  'Description':'Opis',
  'Add checklist steps':'Dodaj stavke kontrolnog popisa',
  'One step per line':'Svaka stavka u zasebnom retku',
  'Comments':'Komentari',
  'Add comment':'Dodaj komentar',
  'Add a comment':'Dodajte komentar',
  'Reference':'Oznaka',
  'Start':'Početak',
  'Due':'Rok',
  'Mark due date complete':'Označi rok kao ispunjen',
  'Assigned to':'Zadužene osobe',
  'No people assigned to this board.':'Na ploči još nema članova.',
  'Labels':'Oznake',
  'New label':'Nova oznaka',
  'Label colour':'Boja oznake',
  'Saving restores this job to the selected list.':'Spremanjem se nalog vraća na odabrani popis.',
  'Archive job':'Arhiviraj nalog',
  'Restore job':'Vrati nalog',
  'Create job':'Izradi nalog',
  'Save changes':'Spremi izmjene',
  'Job title is required.':'Unesite naziv naloga.',
  'Start must precede the due date.':'Početak ne može biti nakon roka.',
  'Use 512 characters or fewer per step.':'Svaka stavka može sadržavati najviše 512 znakova.',
  'Job created':'Nalog je izrađen',
  'Moved to archive':'Premješteno u arhivu',
  'Job restored':'Nalog je vraćen',
  'Changes saved':'Izmjene su spremljene',
  'This file exceeds 64 MiB. Export just the supplier board.':'Datoteka je veća od 64 MiB. Izvezite samo ploču dobavljača.',
  'Lists':'Popisi',
  'Jobs':'Nalozi',
  'Archived jobs':'Arhivirani nalozi',
  'People':'Članovi',
  'Checklists':'Kontrolni popisi',
  'Steps':'Stavke',
  'File names':'Nazivi datoteka',
  'Review Trello import':'Pregled uvoza iz Trella',
  'Review lists and job titles':'Pregledaj popise i nazive naloga',
  'This opens the export in this tab only. Nothing is uploaded or shared. Refresh to return to your demo.':'Podaci se otvaraju samo u ovoj kartici. Ništa se ne prenosi ni ne dijeli. Osvježite stranicu za povratak na primjer.',
  'The pilot can import only into an empty board within its size limit. No changes made.':'Uvoz je moguć samo na praznu ploču unutar dopuštene veličine. Nije bilo izmjena.',
  'I reviewed this board, including archived jobs, notes and custom fields. All its contents may be shared with the authorised supplier team.':'Ploča je pregledana, uključujući arhivirane naloge, bilješke i prilagođena polja. Sav sadržaj smije se dijeliti s ovlaštenim članovima tima dobavljača.',
  'Open local preview':'Otvori lokalni pregled',
  'Import board':'Uvezi ploču',
  'Local preview only':'Samo lokalni pregled',
  'Board imported':'Ploča je uvezena',
  'Cannot import board':'Ploču nije moguće uvesti',
  'These names are for job assignments. Adding a name sends no invitation and grants no access.':'Imena služe za dodjelu naloga. Dodavanjem imena ne šalje se pozivnica i ne odobrava pristup.',
  'New name':'Novo ime',
  'Add member':'Dodaj člana',
  'Use a new name.':'Unesite drugo ime.',
  'Name added':'Ime je dodano',
  'List restored':'Popis je vraćen',
  'New supplier board':'Nova ploča dobavljača',
  'Name':'Naziv',
  'Create board':'Izradi ploču',
  'Enter a title.':'Unesite naziv.',
  'Board created':'Ploča je izrađena',
  'Import from Trello':'Uvoz iz Trella',
  'Choose JSON file':'Odaberi JSON datoteku',
  'Return to demo?':'Vratiti se na primjer?',
  'Reset demo?':'Vratiti početni primjer?',
  'This discards the in-memory import and its edits. Your demo is preserved.':'Uvoz u memoriji i njegove izmjene bit će odbačeni. Primjer ostaje spremljen.',
  'This restores the ten original fictional jobs and removes your local edits.':'Vraća se deset izvornih oglednih naloga i uklanjaju se vaše lokalne izmjene.',
  'Continue':'Nastavi',
  'Moved to ':'Premješteno na popis ',
  'Board updated':'Ploča je ažurirana',
  'Refresh to verify access before editing.':'Prije uređivanja osvježite stranicu radi provjere pristupa.',
  'Administrator review':'Administratorski pregled',
  'Only administrators can see this board.':'Ovu ploču vide samo administratori.',
  'Open in Trello':'Otvori u Trellu',
  'Paste board JSON':'Zalijepi JSON ploče',
  'Review JSON':'Pregledaj JSON',
  'Import this copy for administrator review only. This will not invite or give access to anyone.':'Uvezi kopiju samo za administratorski pregled. Nikome se neće poslati pozivnica niti odobriti pristup.',
  'Choose an existing label':'Odaberi postojeću oznaku',
  'Filter by label':'Filtriraj po oznaci',
  'All labels':'Sve oznake'
};

const messages={
  'Invalid Trello record.':'Neispravan zapis iz Trella.',
  'Expected an array in this Trello export.':'U izvozu iz Trella nedostaje očekivani niz podataka.',
  'Invalid or missing Trello ID.':'Oznaka ID iz Trella nedostaje ili nije ispravna.',
  'Duplicate Trello ID. Check the board export.':'Ponovljeni ID iz Trella. Provjerite izvoz ploče.',
  'Invalid Trello flag.':'Neispravan status iz Trella.',
  'Invalid Trello date. Check the board export.':'Neispravan datum iz Trella. Provjerite izvoz ploče.',
  'Choose a Trello board JSON file under 64 million characters.':'Odaberite JSON datoteku ploče iz Trella s manje od 64 milijuna znakova.',
  'Choose one Trello board JSON file. Unzip a workspace export first.':'Odaberite JSON datoteku jedne ploče. Prvo raspakirajte izvoz radnog prostora.',
  'Choose one Trello board JSON file with lists and cards.':'Odaberite JSON datoteku jedne ploče s popisima i karticama.',
  'Expected text in this Trello export.':'Očekuje se tekst u izvozu iz Trella.',
  'Export contains unsafe text control characters.':'Izvoz sadrži nedopuštene kontrolne znakove.',
  'Expanded board is too large for preview. Split the export first.':'Ploča je prevelika za pregled. Prvo podijelite izvoz.',
  'A board, list, card or checklist is missing a title.':'Nedostaje naziv ploče, popisa, kartice ili kontrolnog popisa.',
  'Member names replaced with placeholders':'Nedostajuća imena članova zamijenjena su privremenim oznakama',
  'Duplicate Trello list ID.':'Ponovljeni ID popisa iz Trella.',
  'Missing label references':'Nedostaju poveznice na oznake',
  'Invalid Trello label color.':'Neispravna boja oznake iz Trella.',
  'Custom field values unavailable':'Nedostupne vrijednosti prilagođenih polja',
  'Custom field names unavailable':'Nedostupni nazivi prilagođenih polja',
  'Linked or unnamed attachments shown as placeholders':'Poveznice i privitci bez naziva prikazani su privremenim oznakama',
  'Duplicate Trello card ID.':'Ponovljeni ID kartice iz Trella.',
  'A card references a missing list. Export the complete board.':'Nedostaje popis na koji upućuje kartica. Izvezite cijelu ploču.',
  'A card belongs to a different board.':'Kartica pripada drugoj ploči.',
  'Missing attachment records':'Nedostaju zapisi o privitcima',
  'A checklist is referenced more than once.':'Višestruko upućivanje na isti kontrolni popis.',
  'A checklist belongs to another card.':'Kontrolni popis pripada drugoj kartici.',
  'Duplicate embedded checklists skipped':'Preskočeni ponovljeni kontrolni popisi',
  'Checklists without a matching card':'Kontrolni popisi bez pripadajuće kartice',
  'Checklists missing item data':'Kontrolni popisi bez podataka o stavkama',
  'Checklist items with separate dates or assignments omitted from the item details':'Zasebni rokovi i zaduženja za stavke kontrolnih popisa nisu preneseni',
  'Invalid checklist item status.':'Neispravan status stavke kontrolnog popisa.',
  'Referenced checklists missing from the export':'Neki povezani kontrolni popisi nedostaju u izvozu',
  'Comments without a matching card':'Komentari bez pripadajuće kartice',
  'Comments without text':'Komentari bez teksta',
  'Missing comments based on card counts':'Nedostaju komentari prema broju navedenom na karticama',
  'No action history in this file. No comments imported.':'U datoteci nema povijesti aktivnosti. Komentari nisu uvezeni.',
  'Only comments in this file are included. Single-board exports may omit older comments.':'Uključeni su samo komentari iz datoteke. U izvozu jedne ploče mogu nedostajati stariji komentari.',
  'Attachment names only. No files or download links were copied.':'Preneseni su samo nazivi privitaka. Datoteke i poveznice za preuzimanje nisu kopirane.',
  'Review all notes and custom fields before sharing. Member names do not grant portal access.':'Prije dijeljenja provjerite sve bilješke i prilagođena polja. Dodavanjem imena ne odobrava se pristup portalu.',
  'Board exceeds portal limits. Review locally and split the export before sharing.':'Ploča premašuje ograničenja portala. Pregledajte je lokalno i podijelite izvoz na manje dijelove prije dijeljenja.'
};

// Literal fragments within the trusted HTML templates that have mixed text,
// markup or an adjacent dynamic value. Never look up a user-provided string.
const fragments={
  'Slovenia <b>/</b> Demo workshop':'Slovenija <b>/</b> Ogledna radionica',
  'Archived list · ':'Arhivirani popis · ',
  'Open the supplier board in Trello. In the board menu, choose ':'Otvorite ploču dobavljača u Trellu. U izborniku ploče odaberite ',
  '</b>, then <b>':'</b>, a zatim <b>',
  'Choose one board file to review it locally. Include only workshop and delivery details.':'Odaberite datoteku jedne ploče za lokalni pregled. Uključite samo podatke o proizvodnji i isporuci.',
  'This is a one-time copy. Changes won’t sync with Trello. Attachment files and automations stay in Trello.':'Ovo je jednokratna kopija. Izmjene se neće sinkronizirati s Trellom. Datoteke i automatizacije ostaju u Trellu.'
};
const colors=['Plava','Zelena','Žuta','Narančasta','Crvena','Ljubičasta','Ružičasta','Nebesko plava','Svijetlozelena','Crna'];

module.exports = function bilingual(source,kind='supplier') {
  if (typeof source!=='string'|| !['supplier','trello'].includes(kind)) throw Error('Expected a trusted supplier source file.');
  const choose=(en,hr)=>'(__rtCroatian?'+JSON.stringify(hr)+':'+JSON.stringify(en)+')';
  const insert=(en,hr)=>"'+"+choose(en,hr)+"+'";
  const replace=(a,b)=>{source=source.replaceAll(a,()=>b);};
  // Translate the single-quoted copy, never keys, stored values or form names.
  for(const [en,hr] of Object.entries(kind==='supplier'?ui:messages)){
    replace("'"+en+"'",choose(en,hr));
    if(kind==='trello')continue;
    replace('>'+en+'<','>'+insert(en,hr)+'<');
    replace('> '+en+'<','> '+insert(en,hr)+'<');
    for (const attr of ['title','aria-label','placeholder']){
      const start=attr+'="';
      replace(start+en+'"',start+insert(en,hr)+'"');
    }
  }
  if(kind==='supplier'){
    for(const [en,hr] of Object.entries(fragments))replace(en,insert(en,hr));
    // The tab labels double as command names. Localize the display argument only.
    replace('button(n.toLowerCase(),n,', 'button(n.toLowerCase(),(__rtCroatian?["Ploča","Popis","Arhiva"][i]:n),');
    replace('<label>List<select', '<label>'+insert('List','Popis')+'<select');
    replace("input('dim','Dimensions',","input('dim',"+choose('Dimensions','Dimenzije')+',');
    replace('swatches.map(x=>[x,x[0].toUpperCase()+x.slice(1)])',
      'swatches.map((x,i)=>[x,__rtCroatian?'+JSON.stringify(colors)+'[i]:x[0].toUpperCase()+x.slice(1)])');
  }
  // Same preference and fallback as app.js. No visitor data is interpolated
  // into the generated source. Each variant still makes only one request.
  const setup=kind==='supplier'?`
    document.documentElement.lang=__rtCroatian?'hr':'en';
    if (__rtCroatian) {
      document.title='Ploča dobavljača · Roller Technic';
      const placeholder=document.getElementById('workspace');
      if (placeholder?.getAttribute('aria-busy')==='true') placeholder.textContent='Učitavanje ploče…';
    }`:'';
  return `(()=>{
   'use strict';
   let preference;
   try {preference=localStorage.getItem('rt-portal-lang')} catch {}
   const __rtCroatian=(preference||((typeof navigator!=='undefined'&&navigator.language?.startsWith('hr'))?'hr':'en'))==='hr';
   ${setup}
   ${source}
  })();`;
};
