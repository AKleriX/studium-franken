#!/usr/bin/env python3
"""Обновляет файлы гида, которые складываются из других: списки в index.html, папку calendar,
перечень файлов в sw.js, копию фотографии art/photo-data.js и номер версии.

  python tools/build.py            обновить всё, что устарело
  python tools/build.py --check    ничего не менять, только найти ошибки
  python tools/build.py --site https://имя.github.io/папка/
                                   вписать полный адрес для картинки в мессенджерах

Нужен Python 3.9 или новее, больше ничего."""
import argparse, ast, base64, hashlib, html, json, re, sys, textwrap
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PRODID = '-//Gid po uchebe//2027//RU'
NEW_TAB = ' target="_blank" rel="noopener noreferrer"'


class Broken(Exception):
    """A source that cannot be used. The text is shown to the person who started the script."""


def read(name):
    try:
        return (ROOT / name).read_bytes().decode('utf-8-sig').replace('\r\n', '\n')
    except FileNotFoundError:
        raise Broken(f'Нет файла {name}. Папка tools должна лежать рядом с index.html.')
    except UnicodeDecodeError:
        raise Broken(f'{name} сохранён не в UTF-8. Открой его в редакторе и сохрани в этой кодировке.')


def disk(name):
    return (ROOT / name).read_bytes() if (ROOT / name).exists() else None


def names(*masks):
    """Files of the site. A leftover like «guide - Copy.js» does not belong to it."""
    found = (p.relative_to(ROOT).as_posix() for mask in masks for p in ROOT.glob(mask))
    return sorted(n for n in found if re.fullmatch(r'[\w./-]+', n, re.A))


def day(iso):
    try:
        return date(*map(int, re.fullmatch(r'(\d{4})-(\d\d)-(\d\d)', iso).groups()))
    except (AttributeError, TypeError, ValueError):
        raise Broken(f'даты «{iso}» нет в календаре. Нужен вид 2027-07-15.')


# ---------- Reading the scripts ----------
def end(code, i, stop):
    """The next of the signs in stop that stands outside of quotes, brackets and comments."""
    depth, quote = 0, ''
    while i < len(code):
        c = code[i]
        if quote:
            if c == '\\':
                i += 1
            elif c == quote:
                quote = ''
        elif not depth and c in stop:
            return i
        elif c in '\'"`':
            quote = c
        elif c in '([{':
            depth += 1
        elif c in ')]}':
            depth -= 1
        elif code.startswith('//', i):
            i = code.index('\n', i)
        i += 1
    raise ValueError


def entries(code, i=0):
    """The entries of the list, object or call whose bracket opens at code[i]."""
    out, i = [], i + 1
    while True:
        j = end(code, i, ',)]}')
        entry = re.sub(r'^\s*//.*', '', code[i:j], flags=re.M).strip()
        if entry:
            out.append(entry)
        if code[j] != ',':
            return out
        i = j + 1


class Script:
    """The tables of a script: texts, lists, sums of texts and dates of events. Nothing is executed."""

    def __init__(self, name, calls=None):
        self.name, self.code, self.calls = name, read(name), calls or {}

    def const(self, name):
        m = re.search(rf'\bconst {name}\s*=\s*', self.code)
        if not m:
            raise Broken(f'{self.name}: нет записи «const {name}=».')
        try:
            return self.code[m.end():end(self.code, m.end(), ';')]
        except ValueError:
            raise Broken(f'{self.name}: в записи «const {name}=» не закрыта кавычка или скобка.')

    def value(self, code):
        def of(n):
            if isinstance(n, ast.Constant): return n.value
            if isinstance(n, ast.List): return [of(x) for x in n.elts]
            if isinstance(n, ast.BinOp) and isinstance(n.op, ast.Add): return of(n.left) + of(n.right)
            if isinstance(n, ast.Name): return self.value(self.const(n.id))
            if isinstance(n, ast.Attribute): return of(n.value)[n.attr]
            if isinstance(n, ast.Call): return self.calls[n.func.id](*map(of, n.args))
            raise ValueError
        try:
            return of(ast.parse(code, mode='eval').body)
        except Broken:
            raise
        except Exception:
            raise Broken(f'{self.name}: не читается запись «{code[:80]}».')

    def pairs(self, code):
        return {k.strip(' \'"'): self.value(v.strip()) for k, v in (e.split(':', 1) for e in entries(code))}

    def table(self, name):
        return self.pairs(self.const(name))


PART = re.compile(r'\{(?:[сc] ([^{}| ]+))? ?(?:по ([^{}| ]+))?\|([^{}]*)\}')


def in_time(t):
    """A text without the parts {по 2027-01-15|…} and {с 2027-01-16|…} that do not belong to this day."""
    def part(m):
        first, last = (day(iso) if iso else None for iso in m.groups()[:2])
        return m[3] if (not first or first <= date.today()) and (not last or date.today() <= last) else ''
    return PART.sub(part, t)


def current(x, letters=False):
    """The guide as it reads on this day. Only the letters have braces of another kind."""
    if isinstance(x, dict):
        return {k: current(v, letters or k in ('letters', 'fields')) for k, v in x.items()}
    if isinstance(x, list):
        return [current(v, letters) for v in x]
    if not isinstance(x, str) or '{' not in x:
        return x
    try:
        t = in_time(x)
    except Broken as problem:
        raise Broken(f'guide.js, «{x[:60]}…»: {problem}')
    if not letters and re.search('[{}]', t):
        raise Broken(f'guide.js, «{x[:60]}…»: метка со сроком записана с ошибкой. Нужен вид {{по 2027-01-15|текст}}.')
    return t


def load_guide():
    code = read('guide.js')
    m = re.fullmatch(r'\s*const guide\s*=\s*(\{.*\})\s*;?\s*', code, re.S)
    if not m:
        raise Broken('guide.js должен начинаться с «const guide = {» и заканчиваться на «};».')
    try:
        return json.loads(m[1])
    except json.JSONDecodeError as e:
        line = code.count('\n', 0, m.start(1) + e.pos) + 1
        raise Broken(f'guide.js, строка {line}: запись не читается. '
                     'Проверь запятые, кавычки и скобки здесь и строкой выше.')


class Sources:
    """The data of guide.js, the routes of routes.js and the short lists of site.js."""

    def __init__(self):
        self.guide = current(load_guide())
        self.urls, self.events, self.facts = (self.guide[k] for k in ('urls', 'events', 'facts'))
        self.routes = Script('routes.js', {'eventOf': self.event, 'dateText': self.date_text,
                                           'on': lambda name: self.date_text(self.event(name)['date'])})
        self.site = Script('site.js')
        self.months = self.routes.value(self.routes.const('monthNames'))
        self.groups = self.routes.table('routeGroups')
        self.cities, self.kinds, self.related = map(self.site.table, ('places', 'kindLabel', 'related'))
        texts = {letter['id']: letter for letter in self.guide['letters']}
        drafts = map(self.site.pairs, entries(self.site.const('drafts')))
        self.letters = [{**draft, **texts.get(draft['id'], {})} for draft in drafts]
        self.programs = [self.program(call) for call in entries(self.routes.const('programs'))]

    def program(self, call):
        """A route from its line path(id, name, group, topic, cities, source, when, …)."""
        row = entries(call, call.find('('))
        if len(row) < 7:
            raise Broken(f'routes.js: в записи «{call[:60]}…» не хватает данных.')
        p = dict(zip(('id', 'name', 'group', 'topic', 'cities', 'source'), map(self.routes.value, row)), when=row[6])
        if isinstance(p['cities'], str):
            p['cities'] = [p['cities']]
        return p

    def event(self, name):
        for e in self.events:
            if e['id'] == name:
                return e
        raise Broken(f'guide.js: события «{name}» нет, а routes.js берёт из него дату.')

    def date_text(self, iso):
        d = day(iso)
        return f'{d.day} {self.months[d.month - 1]}'

    def when(self, e):
        return e.get('label') or self.date_text(e['date']) + (', ' + e['time'].lstrip('0') if e.get('time') else '')

    def link(self, key, label):
        href = self.urls[key]
        return f'<a href="{html.escape(href)}"{NEW_TAB if href.startswith("https:") else ""}>{tight(label)}</a>'

    def fact_line(self, p):
        """The same line as factLine in site.js."""
        f = self.facts[p['id']]
        price = f['per'] if f['sum'] == '?' else f'{f["sum"]} {f["per"]}'
        level = {'не нужен': 'сертификат немецкого не нужен',
                 'уточнить': 'уровень немецкого уточни'}.get(f['level'], 'немецкий ' + f['level'])
        when = in_time(self.routes.value(p['when']))
        due = when[0].lower() + when[1:]
        if f['iso']:
            due = 'срок подачи был ' if day(f['iso']) < date.today() else 'подача до '
            due += self.date_text(f['iso'])
        return ' · '.join([' и '.join(self.cities[c] for c in p['cities']), price, level, due])


def safe(t):
    """A text of the guide as HTML: a single & or < does no harm, bold type stays."""
    return re.sub(r'&lt;(/?b)&gt;', r'<\1>', html.escape(html.unescape(t), quote=False))


def tight(t):
    """The same without a break inside «15 июля» or «82 €» and before a dot."""
    return re.sub(r'(\d) (?=[а-я€])', '\\1\xa0', safe(t)).replace(' · ', '\xa0· ')


# ---------- index.html: lists for a page without scripts ----------
def program_list(s):
    for group, title in s.groups.items():
        yield f'<div class="fallback"><h3>{safe(title)}</h3><ul>'
        for p in s.programs:
            if p['group'] == group:
                source = next(('\xa0· ' + s.link(*l) for l in s.facts[p['id']]['src'] if l[0] in s.urls), '')
                yield f'<li><b>{safe(p["name"])}</b><br>{tight(s.fact_line(p))}{source}</li>'
        yield '</ul></div>'


def date_list(s):
    yield '<ul class="fallback">'
    for e in sorted(s.events, key=lambda e: (e['date'], e.get('time', ''))):
        kind, when = e['kind'], f'<b>{tight(s.when(e))}</b>' + (', точный день уточни' if e.get('soft') else '')
        file = f' <a href="calendar/{e["id"]}.ics">В\xa0календарь</a>' if e.get('ics') else ''
        yield f'<li class="{kind}"><i class="kind">{s.kinds[kind]}</i>{when}. {tight(e["name"])}.{file}</li>'
    yield '</ul>'


BLANK = re.compile(r'\{(?:(\w+)|\?\w+\|[^{}]*)\}')


def plain(t):
    """A paragraph of a letter. A sentence like {?b2|…} belongs to some readers only and stays out."""
    return safe(re.sub(' +', ' ', BLANK.sub(lambda m: '_____' if m[1] else '', t)).strip()).replace('\n', '<br>')


def letter_list(s):
    for letter in s.letters:
        send = letter['send']
        to, href = safe(send['who']), s.urls.get(send.get('key'), '')
        if href.startswith('mailto:'):
            to += f', <a href="{html.escape(href)}">{safe(href[7:])}</a>'
        elif href:
            to += '. ' + s.link(send['key'], send['button'])
        notes = [f'Кому: {to}.', safe(send['note'])]
        if 'temp' in send and day(send['temp']['until']) >= date.today():
            notes.append(safe(send['temp']['text']))
        if 'phone' in send:
            notes.append(f'Телефон {s.link("tel_nue", send["phone"])}, {safe(send["hours"])}.')
        if 'post' in send:
            notes.append(f'Почтовый адрес: {safe(send["post"])}.')
        yield f'<details class="fallback"><summary><b>{safe(letter["name"])}</b><br>{safe(letter["brief"])}</summary>'
        yield f'<p>{" ".join(notes)}</p>'
        for lang, box in (('de', '<div lang="de">'), ('ru', '<div><h3>Перевод</h3>')):
            yield f'{box}<p><b>{plain(letter["subject"][lang])}</b></p>'
            yield from (f'<p>{plain(part[lang])}</p>' for part in letter['body'])
            yield '</div>'
        yield '</details>'


def between(name, code, start, stop, new):
    head, a, rest = code.partition(start)
    _, b, tail = rest.partition(stop)
    if not b:
        raise Broken(f'{name}: нет меток «{start.strip()}» и «{stop.strip()}».')
    return head + a + new + b + tail


def page(s, assets, site):
    code = read('index.html')
    for name, rows in (('programs', program_list(s)), ('dates', date_list(s)), ('letters', letter_list(s))):
        code = between('index.html', code, f'<!-- {name} -->', f'<!-- /{name} -->', '\n' + '\n'.join(rows) + '\n')
    code = re.sub(r'((?:href|src)="[\w-]+\.(?:css|js))(?:\?v=\w*)?"', rf'\1?v={assets}"', code)
    code, found = re.subn(r"\.js\?v=\w*'", f".js?v={assets}'", code)
    if not found:
        raise Broken('index.html: в загрузчике скриптов нет строки «.js?v=».')
    if site:
        picture = r'(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*'
        code, found = re.subn(picture, rf'\g<1>{site}art/postcard.jpg', code)
        if found != 2:
            raise Broken('index.html: нет строк «og:image» и «twitter:image».')
        code = re.sub(r'\n.*<meta property="og:url".*', '', code)
        address = f'<meta property="og:url" content="{site}">'
        code = re.sub(r'(\n *)(<meta property="og:type")', rf'\1{address}\1\2', code, count=1)
    return code


# ---------- calendar ----------
ZONE = """BEGIN:VTIMEZONE
TZID:Europe/Berlin
BEGIN:DAYLIGHT
TZOFFSETFROM:+0100
TZOFFSETTO:+0200
TZNAME:CEST
DTSTART:19700329T020000
RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU
END:DAYLIGHT
BEGIN:STANDARD
TZOFFSETFROM:+0200
TZOFFSETTO:+0100
TZNAME:CET
DTSTART:19701025T030000
RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU
END:STANDARD
END:VTIMEZONE""".split('\n')


def fold(line):
    """At most 75 bytes in a line, and no letter is cut in two."""
    out, size = '', 0
    for c in line:
        n = len(c.encode())
        if size + n > 75:
            out, size = out + '\r\n ', 1
        out, size = out + c, size + n
    return out


def ics(s, e, now):
    bare = lambda t: html.unescape(re.sub(r'<[^>]+>', '', t))
    escaped = lambda t: re.sub(r'([\\;,])', r'\\\1', bare(t)).replace('\n', '\\n')
    timed, soft = e.get('time'), e.get('soft')
    links = [(label, s.urls[key]) for key, label in e['links'] if key in s.urls]
    # The page shows the kind beside the date, in a calendar only the name is left.
    name, about = ('Срок · ' if e['kind'] == 'deadline' else '') + e['name'], e['text'] + '\n\n' + '\n'.join(f'{label}: {href}' for label, href in links)
    if soft:
        name += ' (дата ориентировочная)'
        when = s.when(e)
        about = f'Дата ориентировочная: {when[0].lower() + when[1:]}. Точный день уточни.\n\n{about}'
    first, last = f'{day(e["date"]):%Y%m%d}', day(e.get('end') or e['date'])
    if timed:
        clock = [e[k].replace(':', '') for k in ('time', 'to')]
        span = [f'{k};TZID=Europe/Berlin:{first}T{t}00' for k, t in zip(('DTSTART', 'DTEND'), clock)]
    else:
        span = [f'DTSTART;VALUE=DATE:{first}', f'DTEND;VALUE=DATE:{last + timedelta(1):%Y%m%d}', 'TRANSP:TRANSPARENT']
    lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:' + PRODID, 'CALSCALE:GREGORIAN', *(ZONE if timed else []),
             'BEGIN:VEVENT', f'UID:{e["id"]}-2027@gid-po-uchebe', 'DTSTAMP:' + now, *span,
             'SUMMARY:' + escaped(name), 'DESCRIPTION:' + escaped(about.strip())]
    if e.get('place'):
        lines.append('LOCATION:' + escaped(e['place']))
    if links:
        lines.append('URL:' + links[0][1])
    for days in (7,) if soft else (14, 3) if e['kind'] == 'deadline' else (1,):
        # A whole day begins at midnight, so its reminder comes at nine in the morning.
        ahead = f'-P{days}D' if timed else f'-P{days - 1}DT15H'.replace('P0D', 'P')
        lines += ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + escaped(name), 'TRIGGER:' + ahead, 'END:VALARM']
    return ''.join(fold(line) + '\r\n' for line in [*lines, 'END:VEVENT', 'END:VCALENDAR'])


def calendar(s):
    """The files of the events with "ics", and None for the files of former events."""
    now, stamp, files = f'{datetime.now(timezone.utc):%Y%m%dT%H%M%SZ}', re.compile(r'DTSTAMP:\w+'), {}
    for e in s.events:
        if e.get('ics'):
            name = f'calendar/{e["id"]}.ics'
            old = (disk(name) or b'').decode('utf-8', 'replace')
            new, known = ics(s, e, now), stamp.search(old)
            # The time stamp moves only if something else in the file has changed.
            files[name] = old if known and stamp.sub(known[0], new) == old else new
    for name in names('calendar/*.ics'):
        if name not in files and PRODID.encode() in disk(name):
            files[name] = None
    return files


# ---------- Copies and versions ----------
def photo_data():
    data = lambda name: 'data:image/webp;base64,' + base64.b64encode((ROOT / name).read_bytes()).decode()
    cities = {'nue': 'nuremberg', 'erl': 'erlangen', 'bam': 'bamberg'}
    return ('// The three cover photos and their maps as text. Only loaded when index.html is opened from the disk. '
            'Made by tools/build.py.\nconst PHOTO_DATA={\n'
            + ''.join(f"{c}:['{data(f'art/{name}.webp')}','{data(f'art/mask-{c}.webp')}'],\n" for c, name in cities.items())
            + '};\n')


def digest(files, new):
    """Eight signs that change with the files. new: texts that are not on the disk yet."""
    h = hashlib.sha256()
    for name in files:
        # Line ends do not count, so Windows and Linux come to the same number.
        h.update(name.encode() + (new[name].encode() if name in new else disk(name).replace(b'\r\n', b'\n')))
    return h.hexdigest()[:8]


def build(s, site):
    """All derived files: name and text, None if the file has to go."""
    out = {**calendar(s), 'art/photo-data.js': photo_data()}
    # One number for all scripts and styles. The page and site.js have to agree, so both are written here.
    code, number = [n for n in names('*.js', '*.css') if n != 'sw.js'], re.compile(r"^const version='\w*';", re.M)
    if not number.search(s.site.code):
        raise Broken('site.js: нет строки «const version=».')
    assets = digest(code, {'site.js': number.sub('', s.site.code)})
    out['site.js'] = number.sub(f"const version='{assets}';", s.site.code)
    out['index.html'] = page(s, assets, site)
    # The page itself uses all of these. The large icons, the link picture and the night pictures for browsers
    # without WebGL would only fill the reader's device.
    art = [n for n in names('*.webmanifest', 'art/*.webp', 'art/*.svg', 'art/icon-1*.png', 'fonts/*.woff2')
           if not n.startswith('art/night-')]
    dates = {n for n in (*names('calendar/*.ics'), *out) if n.endswith('.ics') and out.get(n, '') is not None}
    files = ['index.html', *code, *art, *sorted(dates)]
    listing = ' '.join(f"'{'./' if n == 'index.html' else n}'," for n in files)
    out['sw.js'] = between('sw.js', read('sw.js'), '// <files>\n', '// </files>',
                           f"const version='{digest(files, out)}',assets='{assets}',files=[\n"
                           + textwrap.fill(listing, 120, break_on_hyphens=False) + '\n];\n')
    return out


# ---------- Checks ----------
def event_faults(s, e):
    missing = [k for k in ('date', 'kind', 'name', 'text', 'links', 'routes') if k not in e]
    if missing:
        yield f'не хватает записи {", ".join(missing)}.'
        return
    if not re.fullmatch(r'[a-z0-9-]+', e['id']):
        yield 'в id годятся только латинские буквы, цифры и дефис.'
    if [x['id'] for x in s.events].count(e['id']) > 1:
        yield 'такой id записан дважды, у каждого события нужен свой.'
    if e['date'] or e.get('ics') or not e.get('label'):
        try:
            if day(e.get('end') or e['date']) < day(e['date']):
                yield f'конец {e["end"]} раньше начала {e["date"]}.'
        except Broken as problem:
            yield str(problem)
    if 'time' in e or 'to' in e:
        clock = [bool(re.fullmatch(r'([01]\d|2[0-3]):[0-5]\d', str(e.get(k)))) for k in ('time', 'to')]
        if not all(clock) or e['time'] >= e['to']:
            yield 'нужны и начало (time), и конец (to) в виде 09:00.'
    if e['kind'] not in s.kinds:
        yield f'вида «{e["kind"]}» нет. Есть {", ".join(s.kinds)}.'
    if e['routes'] != 'all':
        yield from (f'маршрута «{r}» нет в routes.js.' for r in e['routes'] if r not in [p['id'] for p in s.programs])


def letter_faults(s, letter):
    if 'body' not in letter:
        yield 'текста нет в разделе letters.'
        return
    # The forms hold a subject and paragraphs that take the place of the printed ones.
    other = [part for form in letter.get('forms', {}).values() for part in form.values()]
    for t in [t for part in [letter['subject'], *letter['body'], *other] for t in part.values()]:
        blanks = [m[1] for m in BLANK.finditer(t) if m[1]]
        yield from (f'пропуска «{b}» нет в разделе fields.' for b in blanks if b not in s.guide['fields'])
        if re.search('[{}]', BLANK.sub('', t)):
            yield f'пропуск записан с ошибкой: «{t[:60]}…».'


def date_faults(s):
    """Dates that belong to no event."""
    used = [(f'условия маршрута «{i}»', f['iso']) for i, f in s.facts.items() if f['iso']]
    used += [(f'письмо «{letter["id"]}»', letter['send']['temp']['until'])
             for letter in s.guide['letters'] if 'temp' in letter['send']]
    for where, iso in [*used, ('запись checked', s.guide['checked'])]:
        try:
            day(iso)
        except Broken as problem:
            yield f'guide.js, {where}: {problem}'


def link_faults(s):
    """Links that lead nowhere."""
    g, used = s.guide, []
    for e in s.events:
        used += [(f'guide.js, событие «{e["id"]}»', key) for key, _ in e.get('links', [])]
    for name, f in s.facts.items():
        used += [(f'guide.js, условия маршрута «{name}»', key) for key, _ in f['src']]
    for name, chapter in g['chapters'].items():
        used += [(f'guide.js, глава {name}', key) for item in chapter['items'] for key, _ in item['links']]
    for letter in g['letters']:
        send = letter['send']
        keys = ([send['key']] if 'key' in send else []) + [key for key, _ in send['links']]
        used += [(f'guide.js, письмо «{letter["id"]}»', key) for key in keys]
    used += [(f'guide.js, снимок «{name}»', back['key']) for name, back in g['backs'].items()]
    used += [(f'routes.js, маршрут «{p["id"]}»', p['source']) for p in s.programs]
    for name in names('*.js'):
        code = read(name)
        lists = [row for m in re.finditer(r'\breferences\((?=\[)', code) for row in entries(code, m.end())]
        used += [(name, key) for key in re.findall(r"\blinkTo\('(\w+)'", code)]
        used += [(name, key) for key in re.findall(r"^\['(\w+)'", '\n'.join(lists), re.M)]
    yield from (f'guide.js, раздел urls: адрес «{href}» у ссылки «{key}» записан с ошибкой.' for key, href in s.urls.items()
                if not re.match(r'(https?://|mailto:|tel:\+)[^\s"<>]+$', href))
    # Numbers stand for pages of the guide, in the steps of a route the names of pages are allowed too.
    known = {*s.urls, *s.related}
    yield from (f'{where}: ссылки «{key}» нет в разделе urls.' for where, key in used if str(key) not in known)
    known |= {*re.findall(r"\{id:'(\w+)'", s.site.code), *(e.split(':')[0] for e in entries(s.site.const('panels')))}
    steps = s.routes.code.partition('const firstSteps=')[2]
    for m in re.finditer(r"\[(?=[\w?.:']+,)", steps):
        pair = entries(steps, m.start())
        if len(pair) == 2:
            for key in sorted({*re.findall(r"'(\w+)'", pair[0])} - known):
                yield f'routes.js, шаги: ссылки «{key}» нет ни в urls, ни среди страниц гида.'


def faults(s):
    """Mistakes in the texts and dates. With them the other files would come out wrong."""
    for e in s.events:
        yield from (f'guide.js, событие «{e["id"]}»: {t}' for t in event_faults(s, e))
    for letter in s.letters:
        yield from (f'guide.js, письмо «{letter["id"]}»: {t}' for t in letter_faults(s, letter))
    yield from (f'guide.js: маршрута «{p["id"]}» нет в разделе facts.' for p in s.programs if p['id'] not in s.facts)
    yield from date_faults(s)
    yield from link_faults(s)


def named_files():
    """Files that the page, the styles, the scripts and the manifest name: where and which."""
    code = read('index.html')
    loader = code.rpartition('})([')[2].partition(']')[0]
    yield 'index.html', re.findall(r'(?:href|src)="([\w./-]+\.\w+)["?]', code)
    yield 'index.html', re.findall(r'content="(?:https?:[^"]*/)?(art/[\w.-]+)"', code)
    yield 'index.html', [n + '.js' for n in re.findall(r"'(\w+)'", loader)]
    for name in names('*.css'):
        yield name, re.findall(r'url\([\'"]?([\w./-]+\.\w+)', read(name))
    for name in names('*.js', '*.webmanifest'):
        code = read(name)
        yield name, re.findall(r'["\'`]((?:art|fonts|calendar)/[\w-]+\.\w+)', code)
        yield name, [f'art/{n}.webp' for n in re.findall(r"\bimg:'(\w+)'", code)]
        yield name, [n + '.js' for n in re.findall(r"(?:\bneed\(|\bfile:)'([\w/-]+)'", code)]
        # The parts that need() fetches together with a style sheet of their own
        styled = ' '.join(re.findall(r"\[([\w',]+)\]\.includes\(name\)", code))
        yield name, [n + '.css' for n in re.findall(r'\w+', styled)]


def run():
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument('--check', action='store_true', help='ничего не менять, только найти ошибки')
    ask.add_argument('--site', metavar='АДРЕС', help='полный адрес сайта для картинки в мессенджерах')
    args = ask.parse_args()
    site = args.site and re.sub(r'/*(index\.html)?$', '/', args.site.strip(), count=1)
    if site and not re.fullmatch(r'https?://[^\s"<>?#]+', site):
        raise Broken('Адрес сайта нужен целиком, например https://имя.github.io/папка/.')
    s = Sources()
    wrong, changed = [*faults(s)], {}
    if wrong and not args.check:
        raise Broken('Ничего не изменено. Исправь ошибки и запусти скрипт ещё раз.\n' + '\n'.join(wrong))
    if not wrong:
        new = {name: None if text is None else text.encode() for name, text in build(s, site).items()}
        changed = {name: data for name, data in new.items() if data != disk(name)}
    last = {e['id']: e.get('end') or e.get('date') for e in s.events}
    past = {name: iso for name, iso in last.items() if iso and iso < date.today().isoformat()}
    if args.check:
        gone = {n: where for where, found in named_files() for n in found if not (ROOT / n).exists()}
        wrong += [f'{where}: файла {n} нет.' for n, where in gone.items()]
        wrong += [f'guide.js, событие «{name}»: дата {iso} уже прошла.' for name, iso in past.items()]
        if changed:
            wrong.append(f'Устарели файлы: {", ".join(changed)}. Запусти python tools/build.py.')
        print('\n'.join(wrong) or 'Ошибок нет.')
        return bool(wrong)
    print('Обновлены файлы. Загрузи их на сайт вместе с теми, что исправлены вручную:' if changed
          else 'Менять нечего, всё уже обновлено.')
    for name, data in sorted(changed.items()):
        path = ROOT / name
        print(f'  {name}' + (' (удалён, убери его и с сайта)' if data is None else '' if path.exists() else ' (новый)'))
        if data is None:
            path.unlink()
        else:
            path.parent.mkdir(exist_ok=True)
            path.write_bytes(data)
    if past:
        print('Прошедшие даты в guide.js: ' + ', '.join(f'{name} ({iso})' for name, iso in past.items()) + '.')
    if 'property="og:image" content="art/' in read('index.html'):
        print('Картинка ссылки ещё без полного адреса. Впиши его один раз: '
              'python tools/build.py --site https://имя.github.io/папка/')
    return 0


if __name__ == '__main__':
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(errors='replace')
    try:
        sys.exit(run())
    except Broken as e:
        sys.exit(str(e))
    except KeyError as e:
        sys.exit(f'В guide.js, routes.js или site.js не хватает записи {e}.')
    except (AttributeError, IndexError, TypeError, ValueError) as e:
        sys.exit('Одна из записей в guide.js, routes.js или site.js не такая, как соседние. '
                 f'Проверь последнюю правку. ({type(e).__name__}: {e})')
    except OSError as e:
        sys.exit(f'Файл {e.filename} не читается или не записывается: {e.strerror}.')
