/* ============================================================================
   SITE_CONFIG: everything you need to fill in is here.
   Change a value, save, and every page picks it up.
   (The website address is the one thing that lives in the HTML files instead,
   because link previews are read without running this script.)
   ========================================================================= */
const SITE_CONFIG = {
    version: '2.7.0',

    copyrightName: 'Bhaskara Jyotishyam',
    contactEmail: 'bhaskarajyotishyam@gmail.com',

    // Support page
    coffeeUrl: 'https://buymeacoffee.com/bhaskarajyotishyam',

    // Full addresses of the files, on the download page (release) of this repo.
    // For a new version: change the version above, the tag and the file names here.
    downloads: {
        windows: 'https://github.com/bhaskarajyotishyam-cyber/bhaskara-jyotishyam/releases/download/v2.7.0/BhaskaraJyotishyam-2.7.0-windows.zip',
        macAppleSilicon: 'https://github.com/bhaskarajyotishyam-cyber/bhaskara-jyotishyam/releases/download/v2.7.0/BhaskaraJyotishyam-2.7.0-mac-apple-silicon.dmg',
        macIntel: 'https://github.com/bhaskarajyotishyam-cyber/bhaskara-jyotishyam/releases/download/v2.7.0/BhaskaraJyotishyam-2.7.0-mac-intel.dmg',
        linuxAppImage: 'https://github.com/bhaskarajyotishyam-cyber/bhaskara-jyotishyam/releases/download/v2.7.0/BhaskaraJyotishyam-2.7.0-x86_64.AppImage',
        linuxDeb: 'https://github.com/bhaskarajyotishyam-cyber/bhaskara-jyotishyam/releases/download/v2.7.0/bhaskara-jyotishyam_2.7.0_amd64.deb',
        linuxRpm: 'https://github.com/bhaskarajyotishyam-cyber/bhaskara-jyotishyam/releases/download/v2.7.0/bhaskara-jyotishyam-2.7.0-1.x86_64.rpm',
    },
};

/* ---------------------------------------------------------------- helpers -- */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const isSet = value => Boolean(value) && !value.includes('TODO_');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let toastTimer;
function toast(message, good = false) {
    const box = $('#toast');
    box.innerHTML = good ? '<svg class="icon"><use href="/assets/icons.svg#check"/></svg>' : '';
    box.append(message);
    box.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove('show'), 2400);
}

/* ------------------------------------------------- values from SITE_CONFIG -- */
for (const place of $$('[data-config]')) place.textContent = SITE_CONFIG[place.dataset.config];

for (const link of $$('[data-mail]')) {
    const subject = link.dataset.mail;
    if (isSet(SITE_CONFIG.contactEmail)) {
        link.href = `mailto:${SITE_CONFIG.contactEmail}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
    } else {
        notYet(link, 'The contact address is not set yet.');
    }
}

function notYet(link, message) {
    link.href = '#';
    link.addEventListener('click', event => { event.preventDefault(); toast(message); });
}

function linkDownload(link, key) {
    if (isSet(SITE_CONFIG.downloads[key])) link.href = SITE_CONFIG.downloads[key];
    else notYet(link, 'This download is not up yet. Please check back soon.');
}
for (const link of $$('[data-download]')) linkDownload(link, link.dataset.download);

for (const link of $$('[data-coffee]')) link.href = SITE_CONFIG.coffeeUrl;

/* ------------------------------------------------------------- navigation -- */
const menuButton = $('.menu-button');
function setMenu(open) {
    menuButton.setAttribute('aria-expanded', open);
    $('.nav').classList.toggle('open', open);
}
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
$('.nav-links').addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && $('.nav').classList.contains('open')) { setMenu(false); menuButton.focus(); }
});
document.addEventListener('click', event => { if (!event.target.closest('.nav')) setMenu(false); });

/* ----------------------------------------------------------------- copying -- */
async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
    } catch {
        // Older browsers, or a page without https
        const box = Object.assign(document.createElement('textarea'), { value: text });
        box.style.cssText = 'position:fixed;opacity:0';
        document.body.append(box);
        box.select();
        const done = document.execCommand('copy');
        box.remove();
        if (!done) return toast('Could not copy. Please select the text instead.');
    }
    toast('Copied!', true);
}
for (const button of $$('[data-copy]')) {
    button.addEventListener('click', () => copyText($(button.dataset.copy).textContent.trim()));
}

/* --------------------------------------------- pictures you may drop in later
   A picture that is there covers its placeholder; a missing one leaves it. -- */
function watchPicture(image) {
    const settle = () => image.closest('.shot').classList.toggle('has-picture', image.naturalWidth > 0);
    image.addEventListener('load', settle);
    image.addEventListener('error', settle);
    if (image.complete) settle();
}
$$('.shot img').forEach(watchPicture);

/* ------------------------------------------------------------ scroll reveal -- */
if ('IntersectionObserver' in window && !calm.matches) {
    const watcher = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('seen');
            watcher.unobserve(entry.target);
        }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal').forEach(item => watcher.observe(item));

    // The rings rest while they are off screen
    const sky = $('.sky');
    if (sky) new IntersectionObserver(([entry]) => sky.classList.toggle('resting', !entry.isIntersecting)).observe(sky);
} else {
    $$('.reveal').forEach(item => item.classList.add('seen'));
}

// A soft light along the border of a card follows the pointer
for (const card of $$('.card')) {
    card.addEventListener('pointermove', event => {
        const box = card.getBoundingClientRect();
        card.style.setProperty('--x', `${event.clientX - box.left}px`);
        card.style.setProperty('--y', `${event.clientY - box.top}px`);
    });
}

/* --------------------------------------------------- which computer is this -- */
async function detectSystem() {
    const agent = navigator.userAgent;
    const platform = navigator.userAgentData?.platform || navigator.platform || '';
    const touchMac = /Mac/.test(platform) && navigator.maxTouchPoints > 1;   // an iPad says it is a Mac
    if (/Android|iPhone|iPad|iPod|Mobile/i.test(agent) || touchMac) return { system: 'phone' };
    if (/Win/i.test(platform) || /Windows/.test(agent)) return { system: 'windows' };
    if (/Mac/i.test(platform)) {
        // Only some browsers say which processor a Mac has; the others are asked to choose
        try {
            const { architecture } = await navigator.userAgentData.getHighEntropyValues(['architecture']);
            if (architecture === 'arm') return { system: 'mac', file: 'macAppleSilicon' };
            if (architecture === 'x86') return { system: 'mac', file: 'macIntel' };
        } catch { /* not offered here */ }
        return { system: 'mac' };
    }
    if (/Linux|X11/i.test(platform + agent) && !/CrOS/.test(agent)) return { system: 'linux' };
    return { system: 'other' };
}

const CHART_FOLDERS = {
    windows: '%APPDATA%\\BhaskaraJyotishyam',
    mac: '~/Library/Application Support/BhaskaraJyotishyam',
    linux: '~/.local/share/BhaskaraJyotishyam',
};

async function fitToSystem() {
    const button = $('#downloadMain');
    if (!button) return;
    const { system, file } = await detectSystem();
    const label = $('.label', button);
    const icon = $('use', button);
    const under = $('#downloadNote');
    const show = (text, note, key) => {
        label.textContent = text;
        icon.setAttribute('href', `/assets/icons.svg#${system === 'phone' || system === 'other' ? 'down' : system}`);
        under.textContent = note;
        if (key) linkDownload(button, key);
    };
    if (system === 'windows') show('Download for Windows', 'Windows 10 and 11', 'windows');
    else if (system === 'linux') show('Download for Linux', 'AppImage for 64-bit PCs, with .deb and .rpm below', 'linuxAppImage');
    else if (system === 'mac' && file) show('Download for Mac', file === 'macIntel' ? 'For Macs with an Intel processor' : 'For Macs with Apple Silicon', file);
    else if (system === 'mac') show('Download for Mac', 'Apple Silicon or Intel: choose yours below');
    else if (system === 'phone') show('See the downloads', 'Made for computers: Windows, macOS and Linux');

    for (const card of $$('.platform')) {
        card.classList.toggle('yours', card.dataset.system === system && (!file || card.dataset.file === file));
    }
    const guide = $(`#install details[data-system="${system}"]`);
    if (guide) guide.open = true;
    if (CHART_FOLDERS[system]) $('#chartFolder').innerHTML = CHART_FOLDERS[system].replace(/[\\/]/g, '$&<wbr>');
}
fitToSystem();

/* ------------------------------------------------------------- sample charts
   One moment, 27 December 2026 at 00:20 in Hyderabad, shown in every drawing on
   this page. Each entry: sign (0 = Mesha), body, degree, mark (R or C).        */
const RASI = [
    [5, 'As', "11°54'"], [8, 'Su', "10°46'"], [3, 'Mo', "19°12'"], [4, 'Ma', "14°53'"], [8, 'Me', "07°23'", 'C'],
    [4, 'Ju', "02°28'", 'R'], [6, 'Ve', "24°09'"], [11, 'Sa', "13°55'"], [9, 'Ra', "27°11'", 'R'], [3, 'Ke', "27°11'", 'R'],
];
const NAVAMSHA = [
    [0, 'As', "17°11'"], [3, 'Su', "06°58'"], [8, 'Mo', "22°52'"], [4, 'Ma', "14°01'"], [2, 'Me', "06°27'", 'C'],
    [0, 'Ju', "22°18'", 'R'], [1, 'Ve', "07°21'"], [7, 'Sa', "05°18'"], [5, 'Ra', "04°42'", 'R'], [11, 'Ke', "04°42'", 'R'],
];
const CHALIT = RASI.map(([sign, body, , mark]) => [{ Ra: 10, Ke: 4 }[body] ?? sign, body, '', mark]);
const DASHAMSHA = [
    [4, 'As', "29°05'"], [11, 'Su', "17°45'"], [5, 'Mo', "12°04'"], [8, 'Ma', "28°55'"], [10, 'Me', "13°50'", 'C'],
    [4, 'Ju', "24°47'", 'R'], [2, 'Ve', "01°30'"], [11, 'Sa', "19°14'"], [2, 'Ra', "01°53'", 'R'], [8, 'Ke', "01°53'", 'R'],
];

// The words of the app itself. s: signs from Mesha; p: As Su Mo Ma Me Ju Ve Sa Ra Ke
const BODIES = ['As', 'Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
const SANSKRIT = 'Mesha Vrishabha Mithuna Karka Simha Kanya Tula Vrishchika Dhanu Makara Kumbha Meena';
const LANGUAGES = {
    en: {
        s: SANSKRIT, p: 'Asc Su Mo Ma Me Ju Ve Sa Ra Ke', chart: 'Birth Chart', rasi: 'Rasi',
        rows: [['Lagna', 'Virgo'], ['Moon sign', 'Cancer'], ['Nakshatra', 'Ashlesha'], ['Vara', 'Shanivara'], ['Dasha', 'Vimshottari']],
        tabs: ['Panchanga', 'Dashas', 'Ashtakavarga', 'Strengths'],
        note: 'Sanskrit sign names in the chart, English ones in the tables beside it.',
    },
    hi: {
        s: 'मेष वृषभ मिथुन कर्क सिंह कन्या तुला वृश्चिक धनु मकर कुंभ मीन', p: 'ल सू चं मं बु गु शु श रा के', chart: 'जन्म कुंडली', rasi: 'राशि',
        rows: [['लग्न', 'कन्या'], ['चंद्र राशि', 'कर्क'], ['नक्षत्र', 'आश्लेषा'], ['वार', 'शनिवार'], ['दशा', 'विंशोत्तरी']],
        tabs: ['पंचांग', 'दशाएँ', 'अष्टकवर्ग', 'बल'],
        note: 'Planets are marked सू, चं, मं, and matching is कुंडली मिलान.',
    },
    te: {
        s: 'మేషం వృషభం మిథునం కర్కాటకం సింహం కన్య తుల వృశ్చికం ధనుస్సు మకరం కుంభం మీనం', p: 'ల ర చం కు బు గు శు శ రా కే', chart: 'జన్మ కుండలి', rasi: 'రాశి',
        rows: [['లగ్నం', 'కన్య'], ['చంద్ర రాశి', 'కర్కాటకం'], ['నక్షత్రం', 'ఆశ్లేష'], ['వారం', 'శనివారం'], ['దశ', 'వింశోత్తరి']],
        tabs: ['పంచాంగం', 'దశలు', 'అష్టకవర్గం', 'బలాలు'],
        note: 'The Sun is రవి and Mars is కుజ, so the chart reads ర and కు.',
    },
    ta: {
        s: 'மேஷம் ரிஷபம் மிதுனம் கடகம் சிம்மம் கன்னி துலாம் விருச்சிகம் தனுசு மகரம் கும்பம் மீனம்', p: 'ல சூ சந் செ பு கு சு சனி ரா கே', chart: 'ஜனன ஜாதகம்', rasi: 'ராசி',
        rows: [['லக்னம்', 'கன்னி'], ['சந்திர ராசி', 'கடகம்'], ['நட்சத்திரம்', 'ஆயில்யம்'], ['வாரம்', 'சனிக்கிழமை'], ['தசை', 'விம்சோத்தரி']],
        tabs: ['பஞ்சாங்கம்', 'தசைகள்', 'அஷ்டகவர்க்கம்', 'பலங்கள்'],
        note: 'Ashlesha appears as ஆயில்யம், and Mars as செவ்வாய்.',
    },
    ml: {
        s: 'മേടം ഇടവം മിഥുനം കർക്കടകം ചിങ്ങം കന്നി തുലാം വൃശ്ചികം ധനു മകരം കുംഭം മീനം', p: 'ല സൂ ച ചൊ ബു വ്യാ ശു ശ രാ കേ', chart: 'ജാതകം', rasi: 'രാശി',
        rows: [['ലഗ്നം', 'കന്നി'], ['ചന്ദ്രരാശി', 'കർക്കടകം'], ['നക്ഷത്രം', 'ആയില്യം'], ['വാരം', 'ശനിയാഴ്ച'], ['ദശ', 'വിംശോത്തരി']],
        tabs: ['പഞ്ചാംഗം', 'ദശകൾ', 'അഷ്ടകവർഗ്ഗം', 'ബലങ്ങൾ'],
        note: 'Taurus is ഇടവം, Leo is ചിങ്ങം and Jupiter is വ്യാഴം.',
    },
    kn: {
        s: 'ಮೇಷ ವೃಷಭ ಮಿಥುನ ಕರ್ಕಾಟಕ ಸಿಂಹ ಕನ್ಯಾ ತುಲಾ ವೃಶ್ಚಿಕ ಧನು ಮಕರ ಕುಂಭ ಮೀನ', p: 'ಲ ರ ಚಂ ಕು ಬು ಗು ಶು ಶ ರಾ ಕೇ', chart: 'ಜನ್ಮ ಕುಂಡಲಿ', rasi: 'ರಾಶಿ',
        rows: [['ಲಗ್ನ', 'ಕನ್ಯಾ'], ['ಚಂದ್ರ ರಾಶಿ', 'ಕರ್ಕಾಟಕ'], ['ನಕ್ಷತ್ರ', 'ಆಶ್ಲೇಷಾ'], ['ವಾರ', 'ಶನಿವಾರ'], ['ದಶಾ', 'ವಿಂಶೋತ್ತರಿ']],
        tabs: ['ಪಂಚಾಂಗ', 'ದಶೆಗಳು', 'ಅಷ್ಟಕವರ್ಗ', 'ಬಲಗಳು'],
        note: 'The Sun is ರವಿ and Mars is ಕುಜ, and transits are ಗೋಚಾರ.',
    },
    ru: {
        s: 'Меша Вришабха Митхуна Карка Симха Канья Тула Вришчика Дхану Макара Кумбха Мина', p: 'Асц Со Лу Ма Ме Юп Ве Са Ра Ке', chart: 'Карта рождения', rasi: 'Раши',
        rows: [['Лагна', 'Дева'], ['Знак Луны', 'Рак'], ['Накшатра', 'Ашлеша'], ['Вара', 'Шанивара'], ['Даша', 'Вимшоттари']],
        tabs: ['Панчанга', 'Даши', 'Аштакаварга', 'Силы'],
        note: 'Planets have their Russian names; Накшатра and Даша keep their own.',
    },
    de: {
        s: SANSKRIT, p: 'Asz So Mo Ma Me Ju Ve Sa Ra Ke', chart: 'Geburtshoroskop', rasi: 'Rasi',
        rows: [['Lagna', 'Jungfrau'], ['Mondzeichen', 'Krebs'], ['Nakshatra', 'Ashlesha'], ['Vara', 'Shanivara'], ['Dasha', 'Vimshottari']],
        tabs: ['Panchanga', 'Dashas', 'Ashtakavarga', 'Stärken'],
        note: 'The Sun is So for Sonne, and the Ascendant is Asz for Aszendent.',
    },
    es: {
        s: SANSKRIT, p: 'Asc So Lu Ma Me Jú Ve Sa Ra Ke', chart: 'Carta natal', rasi: 'Rasi',
        rows: [['Lagna', 'Virgo'], ['Signo lunar', 'Cáncer'], ['Nakshatra', 'Ashlesha'], ['Vara', 'Shanivara'], ['Dasha', 'Vimshottari']],
        tabs: ['Panchanga', 'Dashas', 'Ashtakavarga', 'Fuerzas'],
        note: 'The Moon is Lu for Luna, and transits are Tránsitos.',
    },
    pt: {
        s: SANSKRIT, p: 'Asc So Lu Ma Me Jú Vê Sa Ra Ke', chart: 'Mapa natal', rasi: 'Rasi',
        rows: [['Lagna', 'Virgem'], ['Signo lunar', 'Câncer'], ['Nakshatra', 'Ashlesha'], ['Vara', 'Shanivara'], ['Dasha', 'Vimshottari']],
        tabs: ['Panchanga', 'Dashas', 'Ashtakavarga', 'Forças'],
        note: 'The Moon is Lu for Lua, and Venus is Vê for Vênus.',
    },
};

const wordsOf = code => {
    const language = LANGUAGES[code];
    return { ...language, code, signs: language.s.split(' '), bodies: Object.fromEntries(language.p.split(' ').map((word, i) => [BODIES[i], word])) };
};
const ENGLISH = wordsOf('en');

// Column and row of each sign in the South Indian square
const SQUARE = [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0]];
const lagnaOf = chart => chart.find(([, body]) => body === 'As')[0];
const bodyClass = body => (body === 'As' ? 'c-asc' : 'c-body');
const markText = mark => (mark ? `<tspan class="c-${mark}" dx="1.5">(${mark})</tspan>` : '');

/** South Indian chart, drawn in a 400 by 400 square at x, y. */
function southChart(chart, words, title, subtitle, x = 0, y = 0) {
    const lagna = lagnaOf(chart);
    let out = `<g transform="translate(${x} ${y})"><rect class="c-box" width="400" height="400"/><rect class="c-centre" x="100" y="100" width="200" height="200"/>`;
    SQUARE.forEach(([column, row], sign) => {
        const left = column * 100, top = row * 100;
        const inside = chart.filter(([place]) => place === sign);
        out += `<rect class="c-cell" x="${left}" y="${top}" width="100" height="100"/>`;
        if (sign === lagna) out += `<path class="c-mark" d="M${left + 76} ${top + 100}l24-24M${left + 86} ${top + 100}l14-14"/>`;
        out += `<text class="c-sign" x="${left + 6}" y="${top + 16}">${words.signs[sign]}</text>`;
        out += `<text class="c-house" x="${left + 94}" y="${top + 16}">${(sign - lagna + 12) % 12 + 1}</text>`;
        inside.forEach(([, body, degree, mark], i) => {
            out += `<text x="${left + 6}" y="${top + 37 + i * 21}"><tspan class="${bodyClass(body)}">${words.bodies[body]}</tspan>${markText(mark)}<tspan class="c-degree" dx="4">${degree}</tspan></text>`;
        });
    });
    return `${out}<rect class="c-edge" width="400" height="400"/><text class="c-title" x="200" y="198">${title}</text><text class="c-sub" x="200" y="218">${subtitle}</text></g>`;
}

// Middle of each house in the North Indian square, and where its sign number stands
const HOUSES = [[200, 92], [100, 44], [42, 100], [100, 200], [42, 300], [100, 356], [200, 308], [300, 356], [358, 300], [300, 200], [358, 100], [300, 44]];
const NUMBERS = [[200, 184], [100, 88], [88, 104], [184, 204], [88, 304], [100, 320], [200, 224], [300, 320], [312, 304], [216, 204], [312, 104], [300, 88]];

function northChart(chart, words) {
    const lagna = lagnaOf(chart);
    let out = '<rect class="c-box" width="400" height="400"/><path class="c-cell" d="M0 0 400 400M400 0 0 400M200 0 400 200 200 400 0 200z"/><rect class="c-edge" width="400" height="400"/>';
    HOUSES.forEach(([x, y], house) => {
        const sign = (lagna + house) % 12;
        const inside = chart.filter(([place]) => place === sign);
        out += `<text class="c-house c-mid" x="${NUMBERS[house][0]}" y="${NUMBERS[house][1]}">${sign + 1}</text>`;
        inside.forEach(([, body, , mark], i) => {
            out += `<text class="c-mid" x="${x}" y="${y + 5 + (i - (inside.length - 1) / 2) * 20}"><tspan class="${bodyClass(body)}">${words.bodies[body]}</tspan>${markText(mark)}</text>`;
        });
    });
    return out;
}

function wheelChart(chart, words) {
    const toNumber = text => { const [d, m] = text.split(/[°']/).map(Number); return d + m / 60; };
    const lagna = lagnaOf(chart);
    // The Lagna's sign begins at the left and the signs run anticlockwise
    const at = (longitude, radius) => {
        const angle = (180 + longitude - lagna * 30) * Math.PI / 180;
        return [200 + radius * Math.cos(angle), 200 - radius * Math.sin(angle)].map(v => v.toFixed(1));
    };
    let out = '<circle class="c-box" cx="200" cy="200" r="198"/><circle class="c-cell" cx="200" cy="200" r="166"/><circle class="c-centre c-cell" cx="200" cy="200" r="78"/>';
    for (let sign = 0; sign < 12; sign++) {
        const [a, b] = at(sign * 30, 78), [c, d] = at(sign * 30, 198), [x, y] = at(sign * 30 + 15, 182);
        const turn = ((sign - lagna + 12) % 12) * -30 - 15;
        const upright = Math.abs(((turn + 270) % 360 + 360) % 360 - 180) < 90 ? turn + 90 : turn - 90;
        out += `<path class="c-cell" d="M${a} ${b} ${c} ${d}"/><text class="c-sign c-mid" transform="translate(${x} ${y}) rotate(${upright})" y="4">${words.signs[sign]}</text>`;
    }
    for (let degree = 0; degree < 360; degree += 5) {
        const [a, b] = at(degree, 166), [c, d] = at(degree, degree % 30 ? 162 : 158);
        out += `<path class="c-tick" d="M${a} ${b} ${c} ${d}"/>`;
    }
    const placed = [];
    for (const [sign, body, degree, mark] of [...chart].sort((p, q) => p[0] * 30 + toNumber(p[2]) - q[0] * 30 - toNumber(q[2]))) {
        const longitude = sign * 30 + toNumber(degree);
        // Nearest to the rim first; a label moves inwards while it would touch another
        const half = mark ? 24 : 13;
        const spots = [138, 122, 106, 96].map(radius => at(longitude, radius).map(Number));
        const [x, y] = spots.find(([left, top]) => placed.every(other => Math.abs(other.left - left) > other.half + half || Math.abs(other.top - top) > 17)) || spots[0];
        placed.push({ left: x, top: y, half });
        const [a, b] = at(longitude, 166), [c, d] = at(longitude, 157);
        out += `<path class="${body === 'As' ? 'c-mark' : 'c-pin'}" d="M${a} ${b} ${c} ${d}"/><text class="c-mid" x="${x}" y="${y + 5}"><tspan class="${bodyClass(body)}">${words.bodies[body]}</tspan>${markText(mark)}</text>`;
    }
    return `${out}<circle class="c-edge" cx="200" cy="200" r="198"/><text class="c-title" x="200" y="198">Rasi</text><text class="c-sub" x="200" y="218">D-1</text>`;
}

const chartSvg = (inner, label) => `<svg class="chart" viewBox="-1 -1 402 402" role="img" aria-label="${label}">${inner}</svg>`;

/** Fade the old drawing out and the new one in. */
async function swap(box, draw) {
    if (calm.matches || !box.animate) return draw();
    const turn = box.turn = (box.turn || 0) + 1;
    await box.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(4px)' }], { duration: 130, easing: 'ease-in', fill: 'forwards' }).finished;
    if (box.turn !== turn) return;   // another click came in the meantime
    draw();
    box.getAnimations().forEach(animation => animation.cancel());
    box.animate([{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.7,.2,1)' });
}

/** A row of choices: click, or the arrow keys. */
function choices(row, choose) {
    const buttons = $$('[role="tab"]', row);
    const pick = button => {
        for (const other of buttons) {
            other.setAttribute('aria-selected', other === button);
            other.tabIndex = other === button ? 0 : -1;
        }
        choose(button.dataset.value);
    };
    row.addEventListener('click', event => { const button = event.target.closest('[role="tab"]'); if (button) pick(button); });
    row.addEventListener('keydown', event => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const next = buttons[(buttons.indexOf(document.activeElement) + step + buttons.length) % buttons.length];
        next.focus();
        pick(next);
    });
}

/* ------------------------------------------------------- charting-engine card -- */
const styleBox = $('#styleChart');
if (styleBox) {
    const drawings = {
        south: () => chartSvg(southChart(RASI, ENGLISH, 'Rasi', 'D-1'), 'Sample chart in the South Indian style'),
        north: () => chartSvg(northChart(RASI, ENGLISH), 'Sample chart in the North Indian style'),
        wheel: () => chartSvg(wheelChart(RASI, ENGLISH), 'Sample chart as a circle'),
    };
    styleBox.innerHTML = drawings.south();
    choices($('#styleChoices'), style => swap(styleBox, () => { styleBox.innerHTML = drawings[style](); }));
    $('#paperChart').innerHTML = chartSvg(southChart(RASI, ENGLISH, 'Rasi', 'D-1'), 'Sample chart as it prints');
}

/* -------------------------------------------------------- everything in one app
   The same moment again, as each kind of astrology reads it.                   */
const KP_CUSPS = [   // sign, degree, star lord, sub lord, sub-sub lord
    ['Virgo', "12°00'", 'Moon', 'Rahu', 'Rahu'],
    ['Libra', "11°42'", 'Rahu', 'Saturn', 'Moon'],
    ['Scorpio', "11°48'", 'Saturn', 'Moon', 'Ketu'],
    ['Sagittarius', "11°44'", 'Ketu', 'Mercury', 'Ketu'],
    ['Capricorn', "11°55'", 'Moon', 'Rahu', 'Rahu'],
    ['Aquarius', "12°25'", 'Rahu', 'Saturn', 'Jupiter'],
    ['Pisces', "12°00'", 'Saturn', 'Moon', 'Venus'],
    ['Aries', "11°42'", 'Ketu', 'Mercury', 'Mercury'],
    ['Taurus', "11°48'", 'Moon', 'Mars', 'Sun'],
    ['Gemini', "11°44'", 'Rahu', 'Saturn', 'Moon'],
    ['Cancer', "11°55'", 'Saturn', 'Moon', 'Venus'],
    ['Leo', "12°25'", 'Ketu', 'Mercury', 'Mars'],
];
const SHASHTIAMSHA = [   // body, part of the sign, ruler, harsh
    ['Lagna', 24, 'Sudha', 0], ['Sun', 22, 'Brahma', 0], ['Moon', 39, 'Brahma', 0], ['Mars', 30, 'Gulika', 1], ['Mercury', 15, 'Kaala', 1],
    ['Jupiter', 5, 'Yaksha', 0], ['Venus', 49, 'Chandramukhi', 0], ['Saturn', 28, 'Davagni', 1], ['Rahu', 55, 'Kinnara', 0], ['Ketu', 55, 'Kinnara', 0],
];
const SKY_OF_2027 = [   // as the app lists them for Hyderabad
    ['25 January', '00:55', 'Jupiter enters Cancer'], ['6 February', '21:29', 'Annular eclipse of the Sun'], ['7 April', '05:21', 'Lunar new year'],
    ['14 April', '15:19', 'Solar new year'], ['3 June', '04:04', 'Saturn enters Aries'], ['22 June', '18:27', 'Ardra Pravesha'], ['2 August', '15:36', 'Total eclipse of the Sun'],
];
const TROPICAL = { Su: 275.01, Mo: 133.44, Me: 271.61, Ve: 228.38, Ma: 159.13, Ju: 146.72, Sa: 8.16, Ur: 62.47, Ne: 1.67, Pl: 304.2, No: 321.43 };
const BACKWARD = ['Ju', 'Ur', 'No'];
const CUSPS = [186.14, 215.85, 245.96, 275.88, 306.06, 336.57, 6.14, 35.85, 65.96, 95.88, 126.06, 156.57];
const EASY = 'Su-Ma Su-Ju Mo-Sa Me-Ju Sa-Pl Ur-Ne Ur-Pl Ne-Pl', HARD = 'Su-Sa Su-Ne Mo-Ve Mo-Pl Mo-No Me-Sa Me-Ne Ve-No Ma-Ur Ju-Ur Ju-No';
const SHORT_SIGNS = 'Ari Tau Gem Can Leo Vir Lib Sco Sag Cap Aqu Pis'.split(' ');

function westernWheel() {
    const at = (longitude, radius) => {
        const angle = (180 + longitude - CUSPS[0]) * Math.PI / 180;
        return [200 + radius * Math.cos(angle), 200 - radius * Math.sin(angle)];
    };
    const line = (style, a, b) => `<path class="${style}" d="M${[...a, ...b].map(v => v.toFixed(1)).join(' ')}"/>`;
    let out = '<circle class="c-box" cx="200" cy="200" r="198"/><circle class="c-cell" cx="200" cy="200" r="172"/><circle class="c-centre c-cell" cx="200" cy="200" r="112"/>';
    SHORT_SIGNS.forEach((name, sign) => {
        const [x, y] = at(sign * 30 + 15, 185);
        out += `${line('c-cell', at(sign * 30, 172), at(sign * 30, 198))}<text class="c-small" x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}">${name}</text>`;
    });
    for (let degree = 0; degree < 360; degree += 5) out += line('c-tick', at(degree, 172), at(degree, degree % 10 ? 169 : 167));
    CUSPS.forEach((cusp, house) => {
        out += line(house % 3 ? 'c-cell' : 'w-angle', at(cusp, 112), at(cusp, 172));
        const width = (CUSPS[(house + 1) % 12] - cusp + 360) % 360, [x, y] = at(cusp + width / 2, 121);
        out += `<text class="c-small" x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}">${house + 1}</text>`;
    });
    for (const [style, pairs] of [['w-easy', EASY], ['w-hard', HARD]]) for (const pair of pairs.split(' ')) out += line(style, ...pair.split('-').map(body => at(TROPICAL[body], 112)));
    // Labels keep their distance; the pointer still shows the true degree
    const order = Object.entries(TROPICAL).sort((a, b) => a[1] - b[1]).map(([body, longitude]) => ({ body, longitude, shown: longitude }));
    for (let turn = 0; turn < 40; turn++) order.forEach((item, i) => {
        const next = order[(i + 1) % order.length], gap = (next.shown - item.shown + 540) % 360 - 180;
        if (gap < 10.5) { item.shown -= (10.5 - gap) / 2; next.shown += (10.5 - gap) / 2; }
    });
    for (const { body, longitude, shown } of order) {
        const [x, y] = at(shown, 146);
        out += `${line('c-pin', at(longitude, 172), at(shown, 159))}${line('c-pin', at(longitude, 112), at(longitude, 116))}<circle class="w-disc" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12"/><text class="c-little" x="${x.toFixed(1)}" y="${(y + 4.5).toFixed(1)}">${body}${BACKWARD.includes(body) ? '<tspan class="c-R" style="font-size: 9px">R</tspan>' : ''}</text>`;
    }
    const [ax, ay] = at(CUSPS[0], 96), [mx, my] = at(CUSPS[9], 98);
    return `${out}<circle class="c-edge" cx="200" cy="200" r="198"/><text class="c-little" x="${ax.toFixed(1)}" y="${(ay + 4).toFixed(1)}"><tspan class="c-asc">Asc</tspan></text><text class="c-little" x="${mx.toFixed(1)}" y="${(my + 4).toFixed(1)}"><tspan class="c-asc">MC</tspan></text>`;
}

function sudarshana() {
    const signOf = body => RASI.find(([, other]) => other === body)[0];
    const at = (house, radius) => { const angle = (90 + house * 30) * Math.PI / 180; return [200 + radius * Math.cos(angle), 200 - radius * Math.sin(angle)].map(v => v.toFixed(1)); };
    let out = '<circle class="c-box" cx="200" cy="200" r="198"/>';
    [[198, 177], [156, 136], [115, 92]].forEach(([edge, middle], ring) => {
        const first = signOf(['Su', 'Mo', 'As'][ring]);
        out += `<circle class="c-cell" cx="200" cy="200" r="${edge}"/>`;
        for (let house = 0; house < 12; house++) {
            const sign = (first + house) % 12, [x, y] = at(house, middle).map(Number);
            const inside = RASI.filter(([place]) => place === sign).map(([, body]) => `<tspan class="${body === 'As' ? 'c-asc' : ''}">${ENGLISH.bodies[body]}</tspan>`).join(' ');
            out += `<text class="c-small" x="${x}" y="${y + (inside ? -3 : 4)}">${SHORT_SIGNS[sign]}</text>${inside ? `<text class="c-little" x="${x}" y="${y + 11}">${inside}</text>` : ''}`;
        }
    });
    for (let house = 0; house < 12; house++) out += `<path class="c-cell" d="M${at(house + .5, 54)} ${at(house + .5, 198)}"/>`;
    return `${out}<circle class="c-centre c-cell" cx="200" cy="200" r="54"/><circle class="c-edge" cx="200" cy="200" r="198"/>${['Lagna', 'Moon', 'Sun'].map((name, i) => `<text class="c-small" x="200" y="${187 + i * 16}">${name}</text>`).join('')}`;
}

const sheet = (head, rows, note) => `<table class="sheet"><caption>${note}</caption><thead><tr>${head.map(name => `<th scope="col">${name}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.join('')}</tr>`).join('')}</tbody></table>`;
const cell = (value, style = '') => `<td${style ? ` class="${style}"` : ''}>${value}</td>`;

const fieldChoices = $('#fieldChoices');
if (fieldChoices) {
    const views = {
        vedic: () => chartSvg(southChart(NAVAMSHA, ENGLISH, 'Navamsha', 'D-9'), 'Sample Navamsha chart'),
        kp: () => sheet(['Cusp', 'Degree', 'Star', 'Sub', 'Sub-sub'], KP_CUSPS.map(([sign, degree, ...lords], i) => [cell(i + 1, i ? '' : 'gold'), cell(`${sign} ${degree}`), ...lords.map((lord, n) => cell(lord, n === 1 ? 'strong' : ''))]), 'Placidus cusps with their lords'),
        western: () => chartSvg(westernWheel(), 'Sample Western chart with houses and aspects'),
        chakras: () => chartSvg(sudarshana(), 'Sample Sudarshana Chakra: houses from the Lagna, the Moon and the Sun'),
        amsas: () => sheet(['Body', 'Part', 'Ruler', 'Nature'], SHASHTIAMSHA.map(([body, part, ruler, harsh], i) => [cell(body, i ? '' : 'gold'), cell(part), cell(ruler, 'strong'), cell(harsh ? 'Harsh' : 'Gentle', harsh ? 'harsh' : 'gentle')]), 'Rulers in the Shashtiamsha, D-60'),
        mundane: () => sheet(['2027', 'IST', 'What is coming'], SKY_OF_2027.map(([day, time, what]) => [cell(day), cell(time), cell(what, 'strong')]), 'Times for Hyderabad. The app casts the chart of each moment.'),
    };
    for (const box of $$('[data-view]')) box.innerHTML = views[box.dataset.view]();
    choices(fieldChoices, key => swap($('#fieldStage'), () => $$('.field').forEach(field => field.classList.toggle('on', field.id === `field-${key}`))));
}

/* --------------------------------------------------------- language showcase -- */
const languageBox = $('#languageCard');
if (languageBox) {
    const picture = $('#languagePicture');
    const draw = code => {
        const words = wordsOf(code);
        languageBox.lang = code;
        languageBox.innerHTML = `
            <div class="native-chart">${chartSvg(southChart(RASI, words, words.rasi, 'D-1'), `The sample chart in ${$(`[data-value="${code}"]`).dataset.english}`)}</div>
            <div class="native-side">
                <h3>${words.chart}</h3>
                <dl>${words.rows.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>
                <p class="native-tabs">${words.tabs.map((tab, i) => `<span${i ? '' : ' class="on"'}>${tab}</span>`).join('')}</p>
                <p class="native-note" lang="en">${words.note}</p>
            </div>`;
    };
    draw('en');
    choices($('#languageChoices'), code => {
        swap(languageBox, () => draw(code));
        picture.closest('.shot').classList.remove('has-picture');
        picture.alt = `Bhaskara Jyotishyam in ${$(`[data-value="${code}"]`).dataset.english}`;
        picture.src = `/assets/screenshots/lang-${code}.png`;
    });
}

/* -------------------------------------------- drawn stand-in for hero-dark.png -- */
const heroBox = $('#heroPlaceholder');
if (heroBox && !heroBox.closest('.shot').classList.contains('has-picture')) {
    const text = (x, y, words, style = 't2', more = '') => `<text class="${style}" x="${x}" y="${y}" ${more}>${words}</text>`;
    const group = (x, y, items, on) => {
        let left = x, inner = '';
        items.forEach((item, i) => {
            const width = item.length * 7.1 + 24;
            if (i === on) inner += `<rect class="on" x="${left}" y="${y}" width="${width}" height="28"/>`;
            inner += text(left + width / 2, y + 19, item, i === on ? 't1 mid' : 't3 mid');
            left += width;
        });
        return `${inner}<rect class="edge" x="${x}" y="${y}" width="${left - x}" height="28" rx="4"/>`;
    };
    const table = [
        ['Lagna', '11° 54\' 35.74"', 'Hasta 1', 'Virgo', 'Moon', '1'], ['Sun', '10° 46\' 32.02"', 'Mula 4', 'Sagittarius', 'Ketu', '4'],
        ['Moon', '19° 12\' 28.97"', 'Ashlesha 1', 'Cancer', 'Mercury', '11'], ['Mars', '14° 53\' 32.43"', 'Purva Phalguni 1', 'Leo', 'Venus', '12'],
        ['Mercury', '07° 23\' 00.53"', 'Mula 3', 'Sagittarius', 'Ketu', '4'], ['Jupiter', '02° 28\' 43.20"', 'Magha 1', 'Leo', 'Ketu', '12'],
        ['Venus', '24° 09\' 03.40"', 'Vishakha 2', 'Libra', 'Jupiter', '2'], ['Saturn', '13° 55\' 24.35"', 'Uttara Bhadrapada 4', 'Pisces', 'Saturn', '7'],
        ['Rahu', '27° 11\' 23.18"', 'Dhanishta 2', 'Capricorn', 'Mars', '5'], ['Ketu', '27° 11\' 23.18"', 'Ashlesha 4', 'Cancer', 'Mercury', '11'],
    ];
    const columns = [796, 912, 1058, 1244, 1370, 1546];
    const day = [['Tithi', 'Krishna Chaturthi', 'until 17:14, Moon 218.43° ahead of the Sun', 20], ['Vara', 'Shanivara', 'Saturday, ruled by Saturn', 0],
        ['Nakshatra', 'Ashlesha', 'until 18:04, pada 1, ruled by Mercury', 19], ['Yoga', 'Vaidhriti', 'until 00:22, 27 of 27', 100], ['Karana', 'Bava', 'until 06:36, movable (chara), 37 of 60', 40]];
    const small = (chart, title, varga, x, y) => `<g transform="translate(${x} ${y}) scale(.905)">${southChart(chart, ENGLISH, title, varga)}</g>`;

    heroBox.innerHTML = `<svg viewBox="0 0 1600 870" preserveAspectRatio="xMinYMin slice" role="img" aria-label="The main window of Bhaskara Jyotishyam: four charts, a table of planetary positions and the Panchanga">
        <rect class="page" width="1600" height="870"/>
        <image href="/assets/emblem-small.webp" x="14" y="10" width="34" height="34"/>${text(54, 32, 'Bhaskara Jyotishyam', 'mark')}
        <path class="rule" d="M0 54h1600M262 12v30"/>${text(280, 24, 'Untitled chart', 't1')}${text(280, 41, '27/12/2026, 00:20:32 (UTC+05:30), Hyderabad, Telangana, India', 't2 s')}
        <rect class="button" x="676" y="12" width="150" height="29" rx="4"/>${text(751, 31, 'Edit Birth Details', 't1 mid')}<rect class="button" x="838" y="12" width="66" height="29" rx="4"/>${text(871, 31, 'New', 't1 mid')}
        ${group(1000, 12, ['−1h', '−1m', 'Now', '+1m', '+1h'])}${text(1290, 31, 'Saved Charts', 't2')}${text(1400, 31, 'Save', 't2')}${text(1460, 31, 'Print / PDF', 't2')}
        ${group(14, 63, ['Birth Chart', 'Chakras', 'Transits', 'Mundane', 'KP', 'Kundali Matching'], 0)}${group(548, 63, ['South Indian', 'North Indian', 'Wheel'], 0)}
        <rect class="button" x="1296" y="63" width="196" height="28" rx="4"/>${text(1308, 82, 'Lahiri (Chitra Paksha)', 't1 r')}${text(1500, 82, '24° 14\' 02.50"', 't2')}
        ${small(RASI, 'Rasi', 'D-1', 14, 104)}${small(NAVAMSHA, 'Navamsha', 'D-9', 392, 104)}${small(CHALIT, 'Bhava Chalit', 'D-1', 14, 484)}${small(DASHAMSHA, 'Dashamsha', 'D-10', 392, 484)}
        <rect class="c-asc-edge" x="14" y="104" width="362" height="362"/>
        <rect class="panel" x="776" y="104" width="810" height="362" rx="4"/>${text(796, 131, 'Planetary Positions', 't1 b')}<path class="rule" d="M776 146h810"/>
        ${['Body', 'Longitude', 'Nakshatra', 'Sign', 'Nak. lord', 'House'].map((name, i) => text(columns[i], 166, name, 't3 s', i === 5 ? 'text-anchor="middle"' : '')).join('')}
        ${table.map((row, r) => `<path class="rule" d="M776 ${176 + r * 28.6}h810"/>${row.map((cell, i) => text(columns[i], 195 + r * 28.6, cell, i ? 't1 r' : r ? 't1' : 't-asc', i === 5 ? 'text-anchor="middle"' : '')).join('')}`).join('')}
        <rect class="panel" x="776" y="484" width="810" height="362" rx="4"/><path class="rule" d="M776 522h810"/>
        ${['Panchanga', 'Dashas', 'Ashtakavarga', 'Vedic Yogas', 'Strengths', 'Amsas'].reduce((row, tab) => ({ x: row.x + tab.length * 7.4 + 30, svg: row.svg + text(row.x, 508, tab, row.svg ? 't3' : 't1') }), { x: 796, svg: '' }).svg}<path class="accent" d="M786 522h88"/>
        ${text(796, 552, 'Sunrise', 't3 s')}${text(796, 582, '06:47:57', 'big')}${text(934, 552, 'Sunset', 't3 s')}${text(934, 582, '17:46:05', 'big')}
        ${day.map(([name, value, more, done], r) => { const y = 632 + r * 46; return `<path class="rule" d="M796 ${y - 29}h770"/>${text(796, y, name, 't3')}${text(900, y, value, 't1 b')}${text(1070, y, more, 't2 r')}${done ? `<path class="track" d="M1462 ${y - 5}h100"/><path class="track full" d="M1462 ${y - 5}h${done}"/>` : ''}`; }).join('')}
    </svg>`;
}
