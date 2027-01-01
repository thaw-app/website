// Four seasons, each an attribute on the root element that global.css and a few drawings read.
//
// How long the papel picado stays up: through this day, wherever the visitor is. Pages are built
// ahead of time and hold both looks, so the choice is made in the browser, before the first paint,
// by the script this exports (app/layout.tsx), and global.css hides whichever is out of season.
const lastDay = [2026, 10, 4] as const; // November 4: months count from 0.

// The sheets over each product's headline (MARKS in lib/papel-designs.ts). They are the largest
// thing on those pages, so in season the script asks for them at once.
const sheets = { '/': 'thaw-sheet', '/floe': 'floe-sheet' };

// The tab icons are files, and React owns their links. So in season there is one more of our own,
// last in the head, which is the one a browser uses. It follows the page across moves between them.
const icons = `var o=document.createElement('link');o.rel='icon';var f=function(){var a=document.querySelectorAll('link[rel=icon]'),h='';for(var i=0;i<a.length;i++)if(a[i]!==o)h=a[i].getAttribute('href');if(!h)return;var w='/icons/'+(h.indexOf('/icons/floe')==0?'floe':'thaw')+'-papel-96.png';if(o.getAttribute('href')!==w)o.setAttribute('href',w);if(document.head.lastChild!==o)document.head.append(o)};f();new MutationObserver(f).observe(document.head,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});`;

const papel = `if(Date.now()<new Date(${lastDay[0]},${lastDay[1]},${lastDay[2] + 1}).getTime()){document.documentElement.dataset.papel='';var s=${JSON.stringify(sheets)}[location.pathname];if(s){var l=document.createElement('link');l.rel='preload';l.as='image';l.href='/papel-picado/'+s+'.svg';l.fetchPriority='high';document.head.append(l)}${icons}}`;

// From two days before GTA VI comes out on the 19th to the end of its first week, both themes go to
// sunset colours (global.css), wherever the visitor is. `?season=vice` shows it on any day.
const viceFrom = [2026, 10, 17] as const; // November 17.
const viceTo = [2026, 10, 26] as const; // November 26.
// The browser's own bars take the first theme-color that matches, so ours go ahead of React's.
const viceBars = `[['light','#fdf6fa'],['dark','#0f0c1a']].forEach(function(t){var m=document.createElement('meta');m.name='theme-color';m.media='(prefers-color-scheme: '+t[0]+')';m.content=t[1];document.head.prepend(m)});`;
const vice = `var n=Date.now();if(/[?&]season=vice(&|$)/.test(location.search)||(n>=new Date(${viceFrom.join(',')}).getTime()&&n<new Date(${viceTo[0]},${viceTo[1]},${viceTo[2] + 1}).getTime())){document.documentElement.dataset.vice='';${viceBars}}`;

// Christmas, from the 12th of December to Reyes on the 6th of January: both themes go to a
// Christmas card's red, green and gold (global.css), snow falls over each product's icon and the
// conure wears a Santa hat, wherever the visitor is. `?season=christmas` shows it on any day.
const christmasFrom = [2026, 11, 12] as const; // December 12: months count from 0.
const christmasTo = [2027, 0, 6] as const; // January 6.
// Punkto's pages keep their own bars (app/(punkto)/layout.tsx), thawsucks.app among them and
// its changelog and trust page, which are dark alone. A move
// between pages changes React's theme-color, so the check is made again whenever the head changes,
// in a function of its own so that nothing else on the page can take its names.
const christmasBars = `(function(){var b=[['light','#fcfaf5'],['dark','#0a120e']].map(function(t){var m=document.createElement('meta');m.name='theme-color';m.media='(prefers-color-scheme: '+t[0]+')';m.content=t[1];return m});var g=function(){var on=!/^\\/(punkto|thawsucks|changelog\\/punkto|trust\\/punkto)(\\/|$)/.test(location.pathname)&&!/^(www\\.)?thawsucks\\.app$/.test(location.hostname);b.forEach(function(m){if(on&&!m.parentNode)document.head.prepend(m);if(!on&&m.parentNode)m.remove()})};g();new MutationObserver(g).observe(document.head,{childList:true,subtree:true,attributes:true,attributeFilter:['content']})})();`;
const christmas = `var c=Date.now();if(/[?&]season=(christmas|newyear)(&|$)/.test(location.search)||(c>=new Date(${christmasFrom.join(',')}).getTime()&&c<new Date(${christmasTo[0]},${christmasTo[1]},${christmasTo[2] + 1}).getTime())){document.documentElement.dataset.christmas='';${christmasBars}}`;

// New Year, the 31st of December and the 1st of January, is two days of Christmas: its colours and
// the hat stay, and fireworks go up where the snow fell. `?season=newyear` shows it on any day,
// and `?season=christmas` shows Christmas without it on these two.
const newYearFrom = [2026, 11, 31] as const; // December 31: months count from 0.
const newYearTo = [2027, 0, 1] as const; // January 1.
const newYear = `var y=Date.now();if(/[?&]season=newyear(&|$)/.test(location.search)||(!/[?&]season=christmas(&|$)/.test(location.search)&&y>=new Date(${newYearFrom.join(',')}).getTime()&&y<new Date(${newYearTo[0]},${newYearTo[1]},${newYearTo[2] + 1}).getTime())){document.documentElement.dataset.newYear=''}`;

// Hides a closed papel strip before paint (components/papel-strip.tsx). Blocked storage shows it.
export const papelClosedKey = 'papel-strip-closed';
export const papelClosedClass = 'papel-closed';
const closed = `try{if(localStorage.getItem('${papelClosedKey}')==='true')document.documentElement.classList.add('${papelClosedClass}')}catch(e){}`;

export const seasonScript = papel + vice + christmas + newYear + closed;

export const inSeason = () => document.documentElement.dataset.papel !== undefined;
export const inVice = () => document.documentElement.dataset.vice !== undefined;
export const inChristmas = () => document.documentElement.dataset.christmas !== undefined;
export const inNewYear = () => document.documentElement.dataset.newYear !== undefined;
