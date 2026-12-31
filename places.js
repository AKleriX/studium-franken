'use strict';
// Twenty places in Nuremberg, Erlangen, Bamberg and Ansbach. Each drawing lives in a 100 x 112 box and stands on y = 104.
const K = '#19151b', C = '#fffcf8', S = '#f7e0c9', S2 = '#e6bd9f', R = '#e0406f', R2 = '#b02a55', P = '#ff79ad', G = '#ffcf5a', G2 = '#e39a1f', W = '#7dbdf0', W2 = '#4f94cf', T = '#3f9c86', T2 = '#2b7566';
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const win = (x, y, w = 4, h = 6, c = K) => `<path d="M${x} ${y + h}v${-(h - w / 2)}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z" fill="${c}" stroke="none"/>`;
const PLACES = [
  { id: 'burg', city: 'Nürnberg', name: 'Kaiserburg', art: `
    <path d="M2 104C8 92 16 88 25 87l44-3c12 0 22 7 29 20Z" fill="${K}"/>
    <path d="M10 104c6-8 12-11 19-11l-7 11Zm36 0 6-13 13-2 9 15Zm38 0-8-13c6 1 11 6 14 13Z" fill="#5b4650" stroke="none"/>
    <path d="M33 62h30v26H33z" fill="${S}"/><path d="M52 62h11v26H52z" fill="${S2}" stroke="none"/><path d="M33 62h30v26H33z" fill="none"/>
    <path d="M30 62l6-13h24l5 13Z" fill="${R}"/>
    ${win(38, 68)}${win(45, 68)}${win(38, 78, 4, 5)}${win(45, 78, 4, 5)}
    <path d="M18 48h15v41H18z" fill="${S}"/><path d="M27 48h6v41h-6z" fill="${S2}" stroke="none"/><path d="M18 48h15v41H18z" fill="none"/>
    <path d="M15.5 48 25.5 25 35.5 48Z" fill="${R}"/><path d="M25.5 25 35.5 48h-7Z" fill="${R2}" stroke="none"/>
    ${win(21, 55, 3.4, 6)}${win(21, 68, 3.4, 6)}
    <path d="M63 40h20v48H63z" fill="${S}"/><path d="M75 40h8v48h-8z" fill="${S2}" stroke="none"/><path d="M63 40h20v48H63z" fill="none"/>
    <path d="M60 31h26v10l-3 3H63l-3-3Z" fill="${C}"/><path d="M66 31v12m7-12v12m7-12v12" fill="none"/>
    <path d="M58 31 73 5 88 31Z" fill="${R}"/><path d="M73 5 88 31H78Z" fill="${R2}" stroke="none"/><path d="M58 31 73 5 88 31Z" fill="none"/>
    <path d="M73 5V-3" fill="none"/><path d="M73-3l9 2.5-9 3Z" fill="${P}"/>
    ${win(67, 50, 3.6, 7)}${win(67, 66, 3.6, 7)}` },
  { id: 'brunnen', city: 'Nürnberg', name: 'Schöner Brunnen', art: `
    <path d="M12 104l5-13h66l5 13Z" fill="${S2}"/>
    <path d="M22 91V73h56v18" fill="${C}"/>
    <path d="M31 73V52h38v21Z" fill="${G}"/><path d="M58 52h11v21H58z" fill="${G2}" stroke="none"/><path d="M31 73V52h38v21Z" fill="none"/>
    ${rep(3, i => `<path d="M${35 + i * 11.3} 73V62q3.7-7 7.4 0v11z" fill="${R2}"/>`)}
    <path d="M37 52V33h26v19Z" fill="${G}"/><path d="M55 33h8v19h-8z" fill="${G2}" stroke="none"/><path d="M37 52V33h26v19Z" fill="none"/>
    ${rep(2, i => `<path d="M${41 + i * 10.5} 52v-9q3.8-7 7.5 0v9z" fill="${R2}"/>`)}
    <path d="M42 33V20h16v13Z" fill="${G}"/><path d="M46 33v-7q4-6 8 0v7z" fill="${R2}"/>
    <path d="M43 20 50-4l7 24Z" fill="${G}"/><path d="M50-4l7 24h-5Z" fill="${G2}" stroke="none"/><path d="M43 20 50-4l7 24Z" fill="none"/>
    <circle cx="50" cy="-5" r="2.6" fill="${P}"/>
    ${[[31, 52], [69, 52], [37, 33], [63, 33]].map(([x, y]) => `<path d="M${x - 2.6} ${y}l2.6-12 2.6 12Z" fill="${C}"/>`).join('')}
    <path d="M17 91V77m7.3 14V77m7.3 14V77m7.3 14V77m7.3 14V77m7.3 14V77m7.3 14V77m7.3 14V77m7.3 14V77M14 78h72" fill="none" stroke-width="2.1"/>
    <circle cx="71.5" cy="85" r="4.6" fill="none" stroke="${K}" stroke-width="4.6"/><circle cx="71.5" cy="85" r="4.6" fill="none" stroke="${G}" stroke-width="2.2"/>` },
  { id: 'steg', city: 'Nürnberg', name: 'Henkersteg', art: `
    <path d="M0 90h100v14H0z" fill="${W}"/><path d="M8 97h15m9 3h18m14-4h20m-60 5h9" fill="none" stroke="${C}"/>
    <path d="M60 30h22v52H60z" fill="${S2}"/><path d="M74 30h8v52h-8z" fill="#cf9c80" stroke="none"/><path d="M60 30h22v52H60z" fill="none"/>
    <path d="M56 31 71 14 86 31Z" fill="${R}"/><path d="M71 14 86 31H76Z" fill="${R2}" stroke="none"/><path d="M56 31 71 14 86 31Z" fill="none"/>
    ${win(64, 38, 3.5, 6)}${win(70, 38, 3.5, 6)}${win(66, 53, 3.5, 6)}<path d="M63 47h5m5 14h5m-14 7h6" fill="none" stroke-width="1.3"/>
    <path d="M12 84V54L31 21l19 33v30Z" fill="${C}"/><path d="M8 57 31 17l23 40" fill="none" stroke="${R}" stroke-width="4"/>
    <path d="M12 58h38M19 44h24M31 21v63M22 58v26m18-26v26M12 71h38M22 58 12 71m28-13 10 13" fill="none" stroke="${R2}" stroke-width="2"/>
    ${win(25, 47, 3.8, 6)}${win(33.5, 47, 3.8, 6)}${win(24.5, 62, 4, 6)}${win(33.5, 62, 4, 6)}
    <path d="M-2 82 102 70v12L-2 94Z" fill="${G2}"/><path d="${rep(13, i => `M${2 + i * 8} ${81.5 - i * .92}v12`)}" fill="none" stroke-width="1.2"/>
    <path d="M-3 73 103 58l-3 9L-1 81Z" fill="${G}"/><path d="M-3 73 103 58" fill="none"/><path d="M8 80v2m22-5v2m22-5v2m22-5v3m20-6v3" fill="none" stroke-width="3"/>` },
  { id: 'orangerie', city: 'Erlangen', name: 'Orangerie', art: `
    <path d="M0 92h100v12H0z" fill="${T}"/>
    <path d="M4 92V58q46-15 92 0v34Z" fill="${G}"/><path d="M1 59q49-16 98 0L92 45q-42-12-84 0Z" fill="${R}"/>
    ${[9, 20, 72, 83].map((x, i) => `<path d="M${x} 90V71q4-7 8 0v19z" fill="${C}"/><path d="M${x + 4} 90V68" fill="none" stroke-width="1.2"/>`).join('')}
    <path d="M33 92V49h34v43Z" fill="${C}"/><path d="M57 49h10v43H57z" fill="${S}" stroke="none"/><path d="M33 92V49h34v43Z" fill="none"/>
    <path d="M30 49q20-20 40 0Z" fill="${G}"/><circle cx="50" cy="43" r="3" fill="${R}"/>
    <path d="M43 92V67q7-11 14 0v25z" fill="${K}"/><path d="M37 52v40m26-40v40" fill="none"/>
    ${[33, 67, 50].map((x, i) => `<path d="M${x} ${i === 2 ? 38 : 49}v-6m-2.3 0q2.3-7 4.6 0Z" fill="${C}"/>`).join('')}
    ${[14, 86].map(x => `<path d="M${x - 5} 96h10l-1.6 9h-6.8Z" fill="${R2}"/><circle cx="${x}" cy="90" r="7.5" fill="${T2}"/>`).join('')}
    <path d="M38 104q12-8 24 0Z" fill="${S}"/>` },
  { id: 'zug', city: 'Franken', name: 'Regionalzug', art: `
    <path d="M0 70q18-20 38-9 14-19 34-9 14 5 28-3v55H0Z" fill="${T}"/><path d="M0 80q30-14 58-4 22 6 42-5v33H0Z" fill="${T2}"/>
    <path d="M62 52V38h9v14m-10-14 5.5-13L72 38Z" fill="${C}"/>
    <path d="M-4 92V60q0-6 6-6h62q12 0 20 12l9 14q3 5 3 12Z" fill="${R}"/>
    <path d="M-4 86h100v6H-4z" fill="${R2}" stroke="none"/><path d="M-4 74h90" stroke="${C}" stroke-width="2.6" fill="none"/>
    ${rep(5, i => `<rect x="${1 + i * 12}" y="59" width="9" height="9" rx="1.6" fill="${C}"/><rect x="${1 + i * 12}" y="78" width="9" height="7" rx="1.6" fill="${C}"/>`)}
    <path d="M66 59h3q6 0 11 8l4 7H66Z" fill="${W}"/><circle cx="88" cy="83" r="2.4" fill="${G}"/>
    <path d="M-4 92V60q0-6 6-6h62q12 0 20 12l9 14q3 5 3 12Z" fill="none"/>
    ${rep(4, i => `<circle cx="${9 + i * 24}" cy="95" r="4.6" fill="${K}"/><circle cx="${9 + i * 24}" cy="95" r="1.3" fill="${C}" stroke="none"/>`)}
    <path d="M-4 101h108" fill="none" stroke-width="2.6"/><path d="${rep(9, i => `M${2 + i * 12} 101v4`)}" fill="none"/>` },
  { id: 'venedig', city: 'Bamberg', name: 'Klein-Venedig', art: `
    <path d="M0 86h100v18H0z" fill="${W}"/><path d="M4 100h13m62-9h16M30 101h12" fill="none" stroke="${C}"/>
    <path d="M3 87V53l11-15 11 15v34Z" fill="${C}"/><path d="M0 55 14 35l14 20" fill="none" stroke="${R}" stroke-width="4.2"/>
    <path d="M3 57h22M3 71h22M14 40v47" fill="none" stroke="${R2}" stroke-width="1.9"/>${win(7, 60, 4, 7)}${win(17, 60, 4, 7)}${win(7, 75, 4, 7)}${win(17, 75, 4, 7)}
    <path d="M27 87V45h23v42Z" fill="${G}"/><path d="M24 46l6-17h17l6 17Z" fill="${R}"/><path d="M35 38v-5q3.5-4 7 0v5Z" fill="${C}"/>
    ${win(31, 50, 4.5, 8)}${win(41, 50, 4.5, 8)}<path d="M27 65h23v9H27z" fill="${S2}"/><path d="M31 65v9m5-9v9m5-9v9m5-9v9" fill="none" stroke-width="1.3"/><path d="M28 64q3-4 5.5 0 3-4 5.5 0 3-4 5.5 0 3-4 5.5 0" fill="${P}"/>${win(35, 77, 6, 9)}
    <path d="M52 87V50l10-17 10 17v37Z" fill="${P}"/><path d="M49.5 52 62 30l12.5 22" fill="none" stroke="${R2}" stroke-width="4.2"/>
    ${win(56, 54, 4, 7)}${win(64, 54, 4, 7)}<path d="M52 67h20" fill="none"/>${win(56, 72, 4, 7)}${win(64, 72, 4, 7)}
    <path d="M74 87V56h23v31Z" fill="${C}"/><path d="M71 57l6-15h17l6 15Z" fill="${R}"/><path d="M74 71h23M85.5 57v30M74 71l11.5-14L97 71" fill="none" stroke="${R2}" stroke-width="1.9"/>${win(78, 75, 4, 7)}${win(89, 75, 4, 7)}
    <path d="M40 93h40q-3 9-10 9H50q-7 0-10-9Z" fill="${K}"/><path d="M47 93l4-5h14l4 5" fill="${R}"/>` },
  { id: 'rathaus', city: 'Bamberg', name: 'Altes Rathaus', art: `
    <path d="M0 90h100v14H0z" fill="${W}"/><path d="M4 100h12m64-3h15" fill="none" stroke="${C}"/>
    <path d="M-2 95V74h104v21H90a13 13 0 0 0-26 0H36a13 13 0 0 0-26 0Z" fill="${S2}"/>
    <path d="M30 76V44h42v32Z" fill="${S}"/><path d="M61 44h11v32H61z" fill="${S2}" stroke="none"/><path d="M30 76V44h42v32Z" fill="none"/>
    <path d="M26 45q5-3 8-13h34q3 10 8 13Z" fill="#4b4351"/><path d="M42 33V20h17v13Z" fill="${R}"/><path d="M45 32v-7q2.5-4 5 0v7m2 0v-7q2.5-4 5 0v7" fill="${K}" stroke="none"/>
    <path d="M39 20q3-3 5-4-4-7 6.5-13Q61 9 57 16q2 1 5 4Z" fill="#4b4351"/><path d="M50.5 3V-7" fill="none"/><circle cx="50.5" cy="-7" r="1.9" fill="${G}"/>
    ${win(35, 50, 4.5, 9)}${win(64, 50, 4.5, 9)}<path d="M45 76V59q6-9 12 0v17Z" fill="${K}"/><path d="M43 57q8-9 16 0" fill="none" stroke="${G}" stroke-width="2.6"/>
    <path d="M5 98V66l14-19 14 19v32Z" fill="${G}"/><path d="M1.5 68 19 43l17.5 25" fill="none" stroke="${R}" stroke-width="4.6"/>
    <path d="M5 70h28M5 84h28M19 50v48M5 84l14-14 14 14M12 60h14" fill="none" stroke="${C}" stroke-width="2.2"/>${win(9.5, 74, 4, 7)}${win(24.5, 74, 4, 7)}${win(9.5, 88, 4, 7)}${win(24.5, 88, 4, 7)}<path d="M5 98V66l14-19 14 19v32Z" fill="none"/>` },
  { id: 'dom', city: 'Bamberg', name: 'Bamberger Dom', art: `
    <path d="M0 104q50-15 100 0Z" fill="${T2}"/>
    ${[[33, 26], [57, 26]].map(([x, y]) => `<path d="M${x} 92V${y + 9}h10V92Z" fill="${S2}"/><path d="M${x - 1.5} ${y + 9} ${x + 5} ${y - 16}l6.5 25Z" fill="${T}"/>${win(x + 3, y + 15, 4, 8)}`).join('')}
    <path d="M26 97V61h48v36Z" fill="${S}"/><path d="M24 62 50 41l26 21Z" fill="${R}"/><path d="M50 41 76 62H60Z" fill="${R2}" stroke="none"/><path d="M24 62 50 41l26 21Z" fill="none"/>
    ${[[9, 0], [75, 0]].map(([x]) => `<path d="M${x} 99V42h16v57Z" fill="${S}"/><path d="M${x + 10} 42h6v57h-6z" fill="${S2}" stroke="none"/><path d="M${x} 99V42h16v57Z" fill="none"/><path d="M${x - 2} 42 ${x + 8} 8l10 34Z" fill="${T}"/><path d="M${x + 8} 8l10 34h-7Z" fill="${T2}" stroke="none"/><path d="M${x - 2} 42 ${x + 8} 8l10 34ZM${x} 58h16M${x} 74h16M${x + 8} 8V1" fill="none"/>${win(x + 2.5, 46, 4.2, 9)}${win(x + 9, 46, 4.2, 9)}${win(x + 2.5, 62, 4.2, 9)}${win(x + 9, 62, 4.2, 9)}`).join('')}
    <path d="M36 99V79q14-15 28 0v20Z" fill="${C}"/><path d="M36 79q14-15 28 0" fill="none"/>${rep(3, i => win(39.5 + i * 8, 80, 5, 11))}` },
  { id: 'huge', city: 'Erlangen', name: 'Hugenottenkirche', art: `
    <path d="M6 104V78h88v26Z" fill="${S}"/><path d="M82 78h12v26H82z" fill="${S2}" stroke="none"/><path d="M6 104V78h88v26Z" fill="none"/>
    <path d="M1 79 24 61h52l23 18Z" fill="${R}"/><path d="M69 61h7l23 18H85Z" fill="${R2}" stroke="none"/><path d="M1 79 24 61h52l23 18Z" fill="none"/>
    ${[12, 25, 70, 83].map(x => `<circle cx="${x + 2.5}" cy="84.5" r="2.3" fill="${K}" stroke="none"/>${win(x, 89, 5, 11.5)}`).join('')}
    <path d="M37 104V58h26v46Z" fill="${S}"/><path d="M55 58h8v46h-8z" fill="${S2}" stroke="none"/><path d="M37 104V58h26v46Z" fill="none"/>
    <path d="M38.5 56V35h23v21Z" fill="${S}"/><path d="M54 35h7.5v21H54z" fill="${S2}" stroke="none"/><path d="M38.5 56V35h23v21Z" fill="none"/>
    <path d="M42 32V19h16v13Z" fill="${S}"/><path d="M53 19h5v13h-5z" fill="${S2}" stroke="none"/><path d="M42 32V19h16v13Z" fill="none"/>
    <path d="M34.5 55h31v4h-31zM35.5 32h29v4.5h-29z" fill="${C}"/><path d="M41 32v4m6-4v4m6-4v4m6-4v4" fill="none" stroke-width="1.2"/>
    <path d="M39 19.5q5-2 5.5-8.5h11q.5 6.5 5.5 8.5Z" fill="${T}"/><path d="M52.5 11h3q.5 6.5 5.5 8.5h-7.5z" fill="${T2}" stroke="none"/><path d="M39 19.5q5-2 5.5-8.5h11q.5 6.5 5.5 8.5Z" fill="none"/>
    <path d="M44.5 11V6q0-7 5.5-7t5.5 7v5Z" fill="${T}"/><path d="M52-1q3.5 1 3.5 7v5h-3z" fill="${T2}" stroke="none"/><path d="M44.5 11V6q0-7 5.5-7t5.5 7v5Z" fill="none"/>
    <path d="M50-1V-10" fill="none"/><circle cx="50" cy="-6" r="2" fill="${G}"/>
    ${win(47.5, 22.5, 5, 7)}<circle cx="50" cy="42" r="3" fill="${C}" stroke-width="1.3"/>${win(47.5, 47, 5, 6.2)}${win(47, 63.5, 6, 11)}
    <path d="M37 78.5h26" fill="none"/><circle cx="50" cy="84" r="2.5" fill="${K}" stroke="none"/><path d="M44.5 104V94q5.5-8 11 0v10Z" fill="${R2}"/>` },
  { id: 'garten', city: 'Erlangen', name: 'Botanischer Garten', art: `
    <path d="M-2 104V89q52-5 104 0v15Z" fill="${T}"/>
    <path d="M6 92V56.5l36-4.5v40Z" fill="${W2}"/><path d="M15 56v35m9-36v36m9-37v37M7 74h34" fill="none" stroke="${C}" stroke-width="2"/><path d="M6 92V56.5l36-4.5v40Z" fill="none"/>
    <path d="M1 57 17 35 59 27 42 52Z" fill="${W}"/><path d="M11.3 55.7 27.5 33M21.5 54.5 38 31M31.8 53.2 48.5 29M9 46 50.5 39.5" fill="none" stroke="${C}" stroke-width="2"/><path d="M1 57 17 35 59 27 42 52Z" fill="none"/>
    <path d="M42 92V52L59 27 76 52v40Z" fill="${W}"/><path d="M68 40.2 76 52v40h-8Z" fill="${W2}" stroke="none"/><path d="M43 52h32M50.5 40.4V72M59 29v36M68 40.9V74" fill="none" stroke="${C}" stroke-width="2"/><path d="M42 92V52L59 27 76 52v40Z" fill="none"/>
    <path d="M48 95V74h22v21Z" fill="${C}"/><path d="M53 95V80h12v15Z" fill="${K}" stroke="none"/><path d="M48 95V74h22v21Z" fill="none"/>
    <path d="M45.5 73.5 59 63.5l13.5 10V77h-27Z" fill="${C}"/>
    <path d="M84.5 100q-2.5-22 1.5-45h4q-3 23 1 45Z" fill="${G2}"/><path d="M84 78h4.5M84.5 67h4.2" fill="none" stroke-width="1.3"/>
    <path d="M88 55q-6-4-9 5-1-13 6-12-3-4-7-2 5-9 10 2 5-11 13-5-5 0-8 6 11-2 10 11-6-9-15-5Z" fill="${T}"/>
    <path d="M10.5 101V93.5H6q-3.5 0-3.5-3.5V82q0-2.8 2.8-2.8T8.1 82v6h2.4V72q0-3.5 3.5-3.5t3.5 3.5v19.5h2.4V85q0-2.8 2.8-2.8t2.8 2.8v8.5q0 3.5-3.5 3.5h-4.5v4Z" fill="${T}"/><path d="M14 74v5m0 6v5" fill="none" stroke="${T2}" stroke-width="1.5"/>
    <path d="M34 102q-1-6.5-5.7-7.5 4.7-1 6.7 2.5 0-7.5 3-10.5 3 3 3 10.5 1.4-3.5 4-2.5-3 1-3.5 7.5Z" fill="${T2}"/><circle cx="14" cy="67.5" r="2.6" fill="${P}"/>` },
  { id: 'schloss', city: 'Erlangen', name: 'Erlanger Schloss', art: `
    <path d="M20 46V17M80 46V17" fill="none"/><path d="M20 17l10 3-10 4ZM80 17l10 3-10 4Z" fill="${P}"/>
    <path d="M-1 104V56h102v48Z" fill="${S}"/><path d="M90.5 56h10.5v48h-10.5z" fill="${S2}" stroke="none"/><path d="M-1 104V56h102v48Z" fill="none"/>
    <path d="M-4 56 9 44h82l13 12Z" fill="${W}"/><path d="M83 44h8l13 12H92Z" fill="${W2}" stroke="none"/><path d="M-4 56 9 44h82l13 12Z" fill="none"/>
    <path d="M-1 72.5h102M-1 88.5h102" fill="none" stroke-width="1.2"/>
    ${[60.5, 76.5, 92].map(y => `<path d="${rep(3, i => `M${3.5 + i * 9} ${y}h4.2v8h-4.2zM${74.3 + i * 9} ${y}h4.2v8h-4.2z`)}" fill="${K}" stroke="none"/>`).join('')}
    <path d="M33 104V47h34v57Z" fill="${G}"/><path d="M57 47h10v57h-10z" fill="${G2}" stroke="none"/><path d="M33 104V47h34v57Z" fill="none"/>
    <path d="M31 48v-7h38v7Z" fill="${C}"/><path d="M41 48 50 37l9 11Z" fill="${G}"/>
    ${[33.5, 41.5, 58.5, 66.5].map(x => `<path d="M${x - 2} 41l-.8-6q0-2.2 2.8-2.2t2.8 2.2l-.8 6z" fill="${K}" stroke="none"/><circle cx="${x}" cy="30.8" r="1.7" fill="${K}" stroke="none"/>`).join('')}
    <path d="${[54, 71].map(y => [37, 45, 51, 59].map(x => `M${x} ${y}h4v10h-4z`).join('')).join('')}" fill="${K}" stroke="none"/>
    <path d="M44.5 104V92q5.5-8 11 0v12Z" fill="${R2}"/>
    <path d="M28.5 104V92h9v12Z" fill="${C}"/><path d="M29.5 92l1-9q.5-3.5 2.5-3.5t2.5 3.5l1 9Z" fill="${T}"/><circle cx="33" cy="77" r="2.2" fill="${T}"/><path d="M27.5 92h11" fill="none"/>` },
  { id: 'gasse', city: 'Nürnberg', name: 'Weißgerbergasse', art: `
    <path d="M55.5 104V41L73.5 6 91.5 41v63Z" fill="${S}"/><path d="M84 26.4 91.5 41v39H84z" fill="${S2}" stroke="none"/>
    <path d="M55.5 80h36v24h-36z" fill="${R}"/>
    <path d="M57 41h33M56.3 60h34.2M73.5 12v67.3M65 25h17" fill="none" stroke="${R}" stroke-width="2.6"/>
    <path d="M55.5 104V41L73.5 6 91.5 41v63ZM55.5 80h36" fill="none"/>
    <path d="M50.5 46 73.5-2 96.5 46l-5 1L73.5 9 55.5 47Z" fill="${R2}"/>
    <path d="M7.5 104V54L31.5 10 55.5 54v50Z" fill="${C}"/><path d="M7.5 80h48v24h-48z" fill="${P}"/>
    <path d="M9 54h45M31.5 15v64.3M20 34h23M9 79.3l9.5-25.3m35.5 25.3-9.5-25.3" fill="none" stroke="${G2}" stroke-width="2.8"/>
    <path d="M7.5 104V54L31.5 10 55.5 54v50ZM7.5 80h48" fill="none"/>
    <path d="M1.5 57 31.5 1l30 56-6 1L31.5 13 7.5 58Z" fill="${R}"/>
    ${[21.5, 36.5].map(x => win(x, 63, 5, 9)).join('')}${[23, 35].map(x => win(x, 42, 5, 8)).join('')}${[12.5, 45.5].map(x => win(x, 86, 5, 9)).join('')}
    <path d="M25.5 104V91q6-8 12 0v13Z" fill="${R2}"/>
    ${[66, 47].map(y => [65, 77].map(x => win(x, y, 5, 8) + `<path d="M${x} ${y + 9}h5" fill="none" stroke="${T}" stroke-width="2.6"/>`).join('')).join('')}${win(66.5, 29, 4.5, 7)}${win(76, 29, 4.5, 7)}
    <path d="M60.5 104V88q5-5 10 0v16Z" fill="${K}"/><path d="M75.5 98V87h11v11Z" fill="${G}"/><path d="M81 87v11" fill="none" stroke-width="1.3"/>` },
  { id: 'frauen', city: 'Nürnberg', name: 'Frauenkirche', art: `
    ${[[14, 58], [23, 49], [32, 40], [39, 31], [61, 31], [68, 40], [77, 49], [86, 58]].map(([x, y], i) => i === 3 || i === 4 ? `<path d="M${x - 2} ${y}l2-12 2 12Z" fill="${G}"/>` : `<path d="M${x - 2.8} ${y}l2.8-15 2.8 15Z" fill="${G}"/>`).join('')}
    <path d="M10 104V57h9v-9h9v-9h9v-9h26v9h9v9h9v9h9v47Z" fill="${S}"/><path d="M75 48h6v9h9v47H75Z" fill="${S2}" stroke="none"/>
    <path d="M10 104V57h9v-9h9v-9h9v-9h26v9h9v9h9v9h9v47Z" fill="none"/>
    <path d="M43 46V6h14v40Z" fill="${S}"/><path d="M52 6h5v40h-5z" fill="${S2}" stroke="none"/><path d="M43 46V6h14v40ZM43 21h14" fill="none"/>
    <path d="M42 6q3-5 8-6 5 1 8 6Z" fill="${T}"/><path d="M50 0V-6" fill="none"/><circle cx="50" cy="-6" r="2.3" fill="${G}"/>
    ${win(48, 9.5, 4, 8)}
    ${win(17, 66, 7, 24)}${win(76, 66, 7, 24)}
    <path d="M34 80V57L50 33l16 24v23Z" fill="${P}"/><path d="M59 47l7 10v23h-7z" fill="${R}" stroke="none"/><path d="M34 80V57L50 33l16 24v23Z" fill="none"/>
    <path d="M31 60 50 32l19 28" fill="none" stroke="${R2}" stroke-width="4.2"/>
    <circle cx="50" cy="49" r="8" fill="${G}"/><circle cx="50" cy="49" r="4.8" fill="${C}" stroke="none"/><path d="M50 49v-4m0 4 3 2" fill="none" stroke-width="1.5"/>
    ${rep(3, i => win(37.5 + i * 9.5, 62, 6, 14))}
    <path d="M30 104V80h40v24Z" fill="${C}"/><path d="M28 79h44v5H28z" fill="${G}"/>
    <path d="M63 84h7v20h-7z" fill="${S}" stroke="none"/><path d="M30 104V84h40v20Z" fill="none"/><path d="M39 104V96q2-6 11-9.5 9 3.5 11 9.5v8Z" fill="${K}"/><path d="M50 102V92" fill="none" stroke="${G}" stroke-width="2"/>` },
  { id: 'lorenz', city: 'Nürnberg', name: 'Lorenzkirche', art: `
    <path d="M34 104V60h32v44Z" fill="${S}"/><path d="M59 60h7v44h-7z" fill="${S2}" stroke="none"/><path d="M34 104V60h32v44Z" fill="none"/>
    <path d="M34 60 50 35l16 25Z" fill="${C}"/><path d="M50 35v-7" fill="none"/>
    ${win(47.5, 44, 5, 13, R2)}${win(41, 51, 4, 6, R2)}${win(55, 51, 4, 6, R2)}
    <circle cx="50" cy="73.5" r="11.5" fill="${R}"/><path d="M50 64v19M40.5 73.5h19M43.3 66.8l13.4 13.4m0-13.4-13.4 13.4" fill="none" stroke="${C}" stroke-width="1.5"/><circle cx="50" cy="73.5" r="3.2" fill="${G}"/>
    <path d="M41 104V97q1-6 9-9.5 8 3.5 9 9.5v7Z" fill="${R2}"/><path d="M50 104V88" fill="none"/>
    ${[[12, G, G2], [66, T, T2]].map(([x, a, b]) => `<path d="M${x + 3} 28 ${x + 11}-4l8 32Z" fill="${a}"/><path d="M${x + 11}-4l8 32h-4.5Z" fill="${b}" stroke="none"/><path d="M${x + 3} 28 ${x + 11}-4l8 32Z" fill="none"/>
    <path d="M${x} 104V34h2.5v-9l2.7-5 2.5 5 3.3-6 3.3 6 2.5-5 2.7 5v9h2.5v70Z" fill="${S}"/><path d="M${x + 15} 104V25l1.8-5 2.7 5v9h2.5v70Z" fill="${S2}" stroke="none"/>
    <path d="M${x} 104V34h2.5v-9l2.7-5 2.5 5 3.3-6 3.3 6 2.5-5 2.7 5v9h2.5v70ZM${x} 50h22M${x} 67h22M${x} 85h22" fill="none"/>${win(x + 9.2, 25, 3.6, 6)}
    <circle cx="${x + 11}" cy="-5" r="2.3" fill="${G}"/><path d="M${x - 1.5} 31.5h25v4h-25z" fill="${C}"/>
    ${win(x + 5, 38, 4.5, 9)}${win(x + 12, 38, 4.5, 9)}${win(x + 8.5, 54, 5, 9)}${win(x + 8.5, 72, 5, 9)}${win(x + 8.5, 90, 5, 9)}`).join('')}` },
  { id: 'turm', city: 'Nürnberg', name: 'Frauentorturm', art: `
    <path d="M56 104V68h43v36Z" fill="${S}"/><path d="M91 68h8v36h-8z" fill="${S2}" stroke="none"/><path d="M56 104V68h43v36Z" fill="none"/><path d="M56 60h43v10H56z" fill="${K}"/><path d="M75 61v8m9-8v8m9-8v8" fill="none" stroke="${G2}" stroke-width="2"/><path d="M52 61l6-11h39l4 11Z" fill="${R}"/>
    <path d="M75 104V90q9-14 18 0v14Z" fill="${K}"/><path d="M75 104V90q3.5-6 8-7v21Z" fill="${C}"/><path d="M75 94l8-7v7l-8 7Z" fill="${R}" stroke="none"/><path d="M75 104V90q3.5-6 8-7v21Z" fill="none"/>
    <path d="M3 104 9 28h56l6 76Z" fill="${S}"/><path d="M50 28h15l6 76H54Z" fill="${S2}" stroke="none"/><path d="M3 104 9 28h56l6 76Z" fill="none"/>
    <path d="M6 41q31 9 62 0v5q-31 9-62 0Z" fill="${C}"/><path d="M52 44.4Q60 43.3 68 41v5q-8 2.3-16 3.4Z" fill="${S}" stroke="none"/><path d="M6 41q31 9 62 0v5q-31 9-62 0Z" fill="none"/><path d="M4 90q33 9 66 0" fill="none"/>
    <path d="M8 34V25h58v9q-29 8-58 0Z" fill="${K}"/><path d="M15 29v6m9-5v7m9-6v7m9-7v7m9-8v7m9-8v6" fill="none" stroke="${G2}" stroke-width="2.2"/>
    <path d="M1 28 27 16h20l26 12q-36 9-72 0Z" fill="${R}"/><path d="M47 16l26 12q-10 3-20 4L42 16Z" fill="${R2}" stroke="none"/><path d="M1 28 27 16h20l26 12q-36 9-72 0Z" fill="none"/>
    <path d="M30 18v-7h14v7q-7 2-14 0Z" fill="${T}"/><path d="M39 11h5v7q-2 .8-5 1Z" fill="${T2}" stroke="none"/><path d="M30 18v-7h14v7q-7 2-14 0Z" fill="none"/><path d="M26 11 37-1l11 12Z" fill="${R}"/><path d="M37-1 48 11h-7Z" fill="${R2}" stroke="none"/><path d="M26 11 37-1l11 12ZM37-1v-8" fill="none"/><path d="M37-9l9 2.5-9 3Z" fill="${G}"/>
    ${win(23, 53, 6.5, 10)}${win(22, 70, 6.5, 10)}
    <path d="M18 104V93q7-10 14 0v11Z" fill="${K}"/>
    <path d="M39 60h7m-4 5h7m-8 16h7m-4 5h7M10 66h6m-5 16h6" fill="none" stroke-width="1.3"/>` },
  { id: 'oper', city: 'Nürnberg', name: 'Opernhaus', art: `
    <path d="M14 56Q15 12 42 6h16Q85 12 86 56Z" fill="${R}"/><path d="M58 6Q85 12 86 56H72Q73 20 58 6Z" fill="${R2}" stroke="none"/><path d="M14 56Q15 12 42 6h16Q85 12 86 56Z" fill="none"/>
    <path d="M43 6v-6h14v6Z" fill="${C}"/><path d="M47.5 0v5m5-5v5" fill="none"/><path d="M40 0q4-5 10-6 6 1 10 6Z" fill="${T}"/><path d="M50-6v-3" fill="none"/>
    <path d="M2 104V68h96v36Z" fill="${S}"/><path d="M89 68h9v36h-9z" fill="${S2}" stroke="none"/><path d="M2 104V68h96v36Z" fill="none"/>
    <path d="M0 69l4-15h92l4 15Z" fill="${T}"/>${[6, 86].map(x => `<path d="M${x} 68v-7l4-4.5 4 4.5v7Z" fill="${C}"/>${win(x + 2.5, 61.5, 3, 5)}`).join('')}
    <path d="M18 104V58h5q8-2 9-13h4q1-13 9-17h10q8 4 9 17h4q1 11 9 13h5v46Z" fill="${G}"/><path d="M64 45h4q1 11 9 13h5v46H72V60Q65 56 64 45Z" fill="${G2}" stroke="none"/>
    <path d="M18 104V58h5q8-2 9-13h4q1-13 9-17h10q8 4 9 17h4q1 11 9 13h5v46Z" fill="none"/>
    ${[23, 77].map(x => `<circle cx="${x}" cy="55" r="2.3" fill="${C}"/>`).join('')}<path d="M46 29q0-6 4-9 4 3 4 9ZM52 22l4-5" fill="${C}"/><circle cx="50" cy="18" r="2.3" fill="${C}"/><circle cx="50" cy="38" r="4.2" fill="${C}"/>
    <path d="M32 68a18 18 0 0 1 36 0Z" fill="${W}"/><path d="M41 68a9 9 0 0 1 18 0Z" fill="${W2}" stroke="none"/><path d="M32 68a18 18 0 0 1 36 0Z" fill="none"/>
    ${rep(5, i => win(24 + i * 11.75, 71, 5, 10))}
    <path d="M29 104V86h42v18Z" fill="${C}"/><path d="M26 84h48v4H26z" fill="${C}"/>${rep(3, i => win(33 + i * 13, 92, 8, 12))}
    ${[7.5, 87.5].map(x => win(x, 74, 5, 9) + win(x, 90, 5, 9)).join('')}` },
  { id: 'herrieder', city: 'Ansbach', name: 'Herrieder Tor', art: `
    <path d="M1 104V83h29v21Z" fill="${S}"/><path d="M70 104V83h29v21Z" fill="${S}"/><path d="M89 83h10v21H89z" fill="${S2}" stroke="none"/><path d="M70 104V83h29v21Z" fill="none"/>
    <path d="M-1 83q3-3 4-10l7-5h26v15Z" fill="${R}"/><path d="M101 83q-3-3-4-10l-7-5H64v15Z" fill="${R}"/><path d="M101 83q-3-3-4-10l-7-5-1 15Z" fill="${R2}" stroke="none"/><path d="M101 83q-3-3-4-10l-7-5H64v15Z" fill="none"/>
    ${[6, 15, 77, 86].map(x => win(x, 88, 5, 9)).join('')}
    <path d="M35 80V32h30v48Z" fill="${C}"/><path d="M57 32h8v48h-8z" fill="${S2}" stroke="none"/><path d="M43 32h14v48H43z" fill="${G}"/><path d="M35 80V32h30v48Z" fill="none"/>
    <path d="M35 61h30M35 43h30" fill="none"/>
    ${win(47.3, 47.5, 5.4, 9)}<circle cx="39" cy="37.5" r="1.7" fill="${K}" stroke="none"/><circle cx="61" cy="37.5" r="1.7" fill="${K}" stroke="none"/>
    <path d="M33 33Q34 21 44 19.5h12Q66 21 67 33Z" fill="${W}"/><path d="M56 19.5Q66 21 67 33H58.5Q60 25 56 19.5Z" fill="${W2}" stroke="none"/><path d="M33 33Q34 21 44 19.5h12Q66 21 67 33Z" fill="none"/>
    <path d="M44 20V8h12v12Z" fill="${C}"/><path d="M52 8h4v12h-4z" fill="${S2}" stroke="none"/><path d="M44 20V8h12v12Z" fill="none"/>
    <path d="M42 8.5Q43 2 50 1Q57 2 58 8.5Z" fill="${W}"/><path d="M50 1Q57 2 58 8.5H53.5Q54 4 50 1Z" fill="${W2}" stroke="none"/><path d="M42 8.5Q43 2 50 1Q57 2 58 8.5ZM50 1V-9" fill="none"/><circle cx="50" cy="-1.5" r="1.5" fill="${K}" stroke="none"/><path d="M50-9l9 2.5-9 3Z" fill="${P}"/>
    ${win(48, 11, 4, 7)}
    <path d="M43 34V24.5q7-5 14 0V34Z" fill="${G}"/><circle cx="50" cy="28" r="4.6" fill="${C}"/><path d="M50 25v3l2 1.5" fill="none" stroke-width="1.3"/>
    <path d="M28 104V79h44v25Z" fill="${G}"/><path d="M62 79h10v25H62z" fill="${G2}" stroke="none"/><path d="M28 104V79h44v25Z" fill="none"/>
    <path d="M25 80 50 68l25 12Z" fill="${C}"/><circle cx="50" cy="75.5" r="2.2" fill="${R}"/>
    <path d="M40 104V94.5a10 10 0 0 1 20 0v9.5Z" fill="${K}"/>` },
  { id: 'gumb', city: 'Ansbach', name: 'St. Gumbertus', art: `
    ${[27, 73].map(x => `<path d="M${x - 8} 96V55h16v41Z" fill="${S}"/><path d="M${x + 3} 55h5v41h-5z" fill="${S2}" stroke="none"/>
    <path d="M${x - 5.5} 50 ${x} 22l5.5 28Z" fill="${S}"/><path d="M${x} 22l5.5 28h-4Z" fill="${S2}" stroke="none"/><path d="M${x - 8} 96V55h16v41ZM${x - 5.5} 50 ${x} 22l5.5 28ZM${x - 3} 38h6M${x} 22v-8" fill="none"/>
    <path d="M${x - 9.5} 50h19v6h-19Z" fill="${C}"/>${win(x - 5.5, 61, 4, 11)}${win(x + 1, 61, 4, 11)}`).join('')}
    <path d="M10 104V86l6-6h68l6 6v18Z" fill="${R}"/><path d="M78 80h6l6 6v2h-8Z" fill="${R2}" stroke="none"/><path d="M10 88h80v16H10z" fill="${S}"/><path d="M82 88h8v16h-8z" fill="${S2}" stroke="none"/><path d="M10 104V86l6-6h68l6 6v18ZM10 88h80" fill="none"/>${win(20, 93, 5, 7)}${win(75, 93, 5, 7)}
    <path d="M35 104V47h30v57Z" fill="${S}"/><path d="M57 47h8v57h-8z" fill="${S2}" stroke="none"/><path d="M35 104V47h30v57ZM35 66.5h30" fill="none"/>
    <path d="M38 47V31h24v16Z" fill="${S}"/><path d="M57 31h5v16h-5z" fill="${S2}" stroke="none"/><path d="M38 47V31h24v16Z" fill="none"/>
    <path d="M42 28 50-4l8 32Z" fill="${S}"/><path d="M50-4l8 32h-5.5Z" fill="${S2}" stroke="none"/><path d="M42 28 50-4l8 32ZM44.5 18h11M47.3 7h5.4M50-4v-5" fill="none"/><path d="M50 19.3l1.9 3.2-1.9 3.2-1.9-3.2ZM50 9l1.7 3.5-1.7 3.5-1.7-3.5ZM27 40.5l1.7 3.5-1.7 3.5-1.7-3.5ZM73 40.5l1.7 3.5-1.7 3.5-1.7-3.5Z" fill="${K}" stroke="none"/><path d="M50-9l-8 2.3 8 2.7ZM27 14l-6 2 6 2ZM73 14l-6 2 6 2Z" fill="${P}"/>
    <path d="M36 27h28v5H36ZM33 46h34v5H33Z" fill="${C}"/>
    <circle cx="50" cy="39" r="6.2" fill="${C}"/><circle cx="50" cy="39" r="4.2" fill="${W2}" stroke="none"/><path d="M50 36v3l2.4 1.6" fill="none" stroke="${G}" stroke-width="1.4"/>
    ${win(40, 53.5, 7, 10.5)}${win(53, 53.5, 7, 10.5)}${win(40, 69, 7, 10.5)}${win(53, 69, 7, 10.5)}
    <path d="M40 104V93.5a10 10 0 0 1 20 0V104Z" fill="${C}"/><path d="M45 104V94a5 5 0 0 1 10 0v10Z" fill="${K}"/>` },
  { id: 'hof', city: 'Ansbach', name: 'Orangerie', art: `
    <path d="M0 84h100v20H0z" fill="${T}"/>
    <path d="M3 85V61h94v24Z" fill="${G}"/><path d="M89.5 61H97v24h-7.5z" fill="${G2}" stroke="none"/><path d="M3 85V61h94v24Z" fill="none"/>
    <path d="M0 61 5 51l6-5h78l6 5 5 10Z" fill="${R}"/><path d="M88 46h1l6 5 5 10h-9.5Z" fill="${R2}" stroke="none"/><path d="M0 61 5 51l6-5h78l6 5 5 10ZM5 51h90" fill="none"/>
    ${[11, 21, 79, 89].map(x => `<path d="M${x - 2} 60v-4l2-2.5 2 2.5v4Z" fill="${C}"/>`).join('')}
    ${[7.25, 13.75, 20.25, 26.75, 73.25, 79.75, 86.25, 92.75].map(x => win(x - 2, 66, 4, 16)).join('')}
    <path d="M31 85V59h38v26Z" fill="${G}"/><path d="M28 59 32 48l5-5h26l5 5L72 59Z" fill="${R}"/><path d="M62 43h1l5 5 4 11h-9Z" fill="${R2}" stroke="none"/><path d="M28 59 32 48l5-5h26l5 5L72 59ZM32 48h36" fill="none"/><path d="M45 43l5-5 5 5Z" fill="${T}"/>
    ${rep(4, i => `<path d="M${31.75 + i * 10.83} 63h4v21h-4z" fill="${C}" stroke="none"/>`)}${rep(3, i => win(36.87 + i * 10.83, 66.5, 4.6, 17.5))}<path d="M31 85V59h38v26Z" fill="none"/><path d="M28 59h44v4.5H28Z" fill="${C}"/>
    <path d="M0 84h100v4H0Z" fill="${S}"/><ellipse cx="50" cy="98" rx="14" ry="4.5" fill="${W}"/><path d="M50 98v-6m-5 5q0-6 5-5 5-1 5 5" fill="none" stroke="${C}" stroke-width="1.8"/>
    ${[8, 92].map(x => `<path d="M${x - 4} 97h8v7h-8Z" fill="${C}"/><circle cx="${x}" cy="91" r="6" fill="${T2}"/>`).join('')}
    ${[24, 76].map(x => `<ellipse cx="${x}" cy="96" rx="7" ry="3.6" fill="${P}"/>`).join('')}` },
  { id: 'residenz', city: 'Ansbach', name: 'Residenz', art: `
    <path d="M6 51 12 42h76l6 9Z" fill="${R}"/><path d="M83 42h5l6 9h-9Z" fill="${R2}" stroke="none"/><path d="M6 51 12 42h76l6 9Z" fill="none"/>
    ${[11, 21, 45, 55, 79, 89].map(x => `<path d="M${x - 2.2} 49l-.9-6q0-2 1.9-2.4a2.4 2.4 0 1 1 2.4 0q1.9.4 1.9 2.4l-.9 6Z" fill="${C}"/>`).join('')}
    <path d="M3 98V52h94v46Z" fill="${G}"/><path d="${rep(9, i => `M${4 + i * 11.1} 54h3.2v31h-3.2z`)}" fill="${C}" stroke="none"/><path d="M92.8 52h4.2v46h-4.2z" fill="${G2}" stroke="none"/>
    <path d="M3 84h94v14H3Z" fill="${S}"/><path d="M92.8 84h4.2v14h-4.2z" fill="${S2}" stroke="none"/><path d="M3 98V52h94v46ZM3 84h94" fill="none"/>
    <path d="M3 48h94v8H3Z" fill="${C}"/><path d="${rep(11, i => `M${10 + i * 8} 50.5v2.5`)}" fill="none"/><path d="M0 55h100v4H0Z" fill="${C}"/>
    ${rep(8, i => win(8.7 + i * 11.1, 62.5, 5, 9))}<path d="${rep(8, i => `M${8.7 + i * 11.1} 75h5v5.5h-5z`)}" fill="${K}" stroke="none"/>
    <path d="${[0, 1, 2, 5, 6, 7].map(i => `M${8.7 + i * 11.1} 88h5v5h-5z`).join('')}" fill="${K}" stroke="none"/>
    <path d="M40.5 98V93a9.5 9.5 0 0 1 19 0v5Z" fill="${C}"/><path d="M45 98V93.5a5 5 0 0 1 10 0V98Z" fill="${K}"/>
    <path d="M0 97h100v7H0Z" fill="${S2}"/><path d="M34 104h32l-5-7H39Z" fill="${S}"/>` },
];
// The eight stamps of a route lead from Nuremberg to its city. The first two steps are shared, so are their stamps.
const PLACE_SETS = {
  bam: ['burg', 'brunnen', 'steg', 'orangerie', 'zug', 'venedig', 'rathaus', 'dom'],
  erl: ['burg', 'brunnen', 'steg', 'zug', 'huge', 'garten', 'orangerie', 'schloss'],
  nue: ['burg', 'brunnen', 'steg', 'gasse', 'frauen', 'lorenz', 'turm', 'oper'],
  ans: ['burg', 'brunnen', 'steg', 'zug', 'herrieder', 'gumb', 'hof', 'residenz'],
};
const placeById = id => PLACES.find(p => p.id === id);
const placeFor = (city, i) => placeById((PLACE_SETS[city] || PLACE_SETS.nue)[i]);
const LINE = `stroke="${K}" stroke-linejoin="round" stroke-linecap="round"`;
const placeSvg = (p, extra = '') => `<svg viewBox="-6 -14 112 122" ${extra} aria-hidden="true" fill="none" stroke-width="1.7" ${LINE}>${p.art}</svg>`;
const INKS = ['#ff9cc3', '#b9b5f6', '#a9d7fb', '#ffd98a', '#ffc3a3', '#c9bdf9', '#ffb1cf', '#bfe6da'];
const EDGE = 'M2 2' + ['h2a2 2 0 0 0 4 0h2', 'v2a2 2 0 0 0 0 4v2', 'h-2a2 2 0 0 0-4 0h-2', 'v-2a2 2 0 0 0 0-4v-2'].map((s, i) => s.repeat(i % 2 ? 11 : 9)).join('') + 'z';
// One stamp, 76 x 92. i: number of the step, 0 to 7. done: coloured or only an outline.
// date: '30.12' becomes a postmark. label: print the name of the place on the stamp.
function stampSvg(p, i, { done = true, date = '', label = false, attrs = '' } = {}) {
  const band = label && done, art = `viewBox="-6 -14 112 118" preserveAspectRatio="xMidYMax meet" fill="none" ${LINE}`;
  return `<svg viewBox="0 0 76 92" class="stamp-print" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" ${attrs}>
  <path d="${EDGE}" fill="${done ? '#fffef9' : '#ffffff94'}" stroke="${done ? '#331f2826' : '#ab8498'}" stroke-width=".8"/>
  <rect x="7" y="7" width="62" height="78" rx="1" fill="${done ? INKS[i] : '#f7e4ee'}"/>
  ${done ? `<circle cx="20" cy="22" r="7.5" fill="#fffcf8"/><svg x="7" y="9" width="62" height="${band ? 64 : 76}" ${art} stroke-width="2">${p.art}</svg>${band ? `<rect x="7" y="72.5" width="62" height="12.5" fill="#fffcf8"/><text x="38" y="80.8" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="${p.name.length > 13 ? 5.9 : 6.6}" fill="${K}">${p.name}</text>` : ''}`
      : `<svg x="11" y="11" width="54" height="54" ${art} stroke-width="1.9" class="ghost">${p.art}</svg><text x="38" y="81" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="14" fill="#5c3f4d">${i + 1}</text>`}
  ${done && date ? `<g transform="rotate(-13 21 22)" fill="none" stroke="#5b2342" stroke-width="1.3" opacity=".84"><circle cx="21" cy="22" r="14.5"/><path d="M37 15q4-3 8 0t8 0 8 0M37.5 21q4-3 8 0t8 0 8 0M37 27q4-3 8 0t8 0 8 0"/><text x="21" y="24.8" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="8.2" fill="#5b2342" stroke="none">${date}</text></g>` : ''}</svg>`;
}
// The row of buildings above the footer. The regional train comes in from the left and stops in the middle.
function skyline() {
  const row = [['residenz', -30, 170], ['herrieder', 128, 128], ['gumb', 236, 150], ['oper', 372, 160], ['turm', 510, 140], ['frauen', 616, 156], ['burg', 742, 190], ['brunnen', 905, 104], ['lorenz', 978, 176], ['steg', 1126, 150], ['huge', 1262, 146], ['orangerie', 1384, 150], ['rathaus', 1512, 160], ['dom', 1650, 190]];
  const car = (x, front) => `<g transform="translate(${x} 0)"><path d="${front ? 'M2 29V7q0-5 5-5h70q17 0 25 17v10Z' : 'M2 29V7q0-5 5-5h88q5 0 5 5v22Z'}" fill="${R}"/><path d="M2 21h${front ? 100 : 98}v8H2Z" fill="${C}"/><path d="M8 7h13v9H8Zm17 0h13v9H25Zm17 0h13v9H42Zm17 0h13v9H59Z" fill="#fff6d8"/>${front ? '<path d="M80 7q10 1 15 10H80Z" fill="#bfe0fa"/>' : '<path d="M77 7h13v9H77Z" fill="#fff6d8"/>'}<circle cx="19" cy="31" r="4.6" fill="${K}"/><circle cx="34" cy="31" r="4.6" fill="${K}"/><circle cx="68" cy="31" r="4.6" fill="${K}"/><circle cx="83" cy="31" r="4.6" fill="${K}"/></g>`;
  const tree = (x, y, r, c) => `<path d="M${x} ${y}v-${r * 1.4}" stroke-width="3"/><circle cx="${x}" cy="${y - r * 1.9}" r="${r}" fill="${c}"/>`;
  return `<svg viewBox="0 0 1800 250" preserveAspectRatio="xMidYMax slice" fill="none" stroke-width="1.9" ${LINE}>
    <path d="M-20 250V168Q170 96 380 150T760 128 1140 146 1500 122 1820 160V250Z" fill="#ffbdd6" stroke="none"/><path d="M-20 250V190Q240 150 520 182T1080 170 1820 186V250Z" fill="#ffadcc" stroke="none"/>
    ${row.map(([id, x, w]) => `<svg x="${x}" y="${214 - w * 1.05}" width="${w}" height="${w * 1.05}" viewBox="-6 -14 112 118" preserveAspectRatio="xMidYMax meet" overflow="visible">${placeById(id).art}</svg>`).join('')}
    ${tree(232, 216, 13, T)}${tree(500, 216, 15, T2)}${tree(738, 216, 11, T)}${tree(1258, 216, 14, T2)}${tree(1380, 216, 12, T)}${tree(1640, 216, 14, T)}
    <path d="M-20 212H1820V252H-20Z" fill="${C}" stroke="none"/><path d="M-20 212H1820M-20 240H1820"/><path d="M0 245H1800" stroke-width="6" stroke-dasharray="7 15" stroke-linecap="butt" opacity=".5"/>
    <g class="train"><g transform="translate(700 204)">${car(0)}${car(102)}${car(204)}${car(306, true)}</g></g></svg>`;
}
