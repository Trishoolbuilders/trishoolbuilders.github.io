# Writes en/index.html and ne/index.html from home.template.html. [[English||नेपाली]] picks the language.
# Run build_pages.py to write the whole site: it uses this file too.
import re, subprocess
read = lambda p: open(p, encoding='utf8').read()
planner = read('.claude/parts/planner.html').strip('\n')
template = read('.claude/home.template.html')
old_home = lambda L: subprocess.run(['git', 'show', f'd2f7540:{L}/index.html'], capture_output=True).stdout.decode('utf8') # the first site: its head and WhatsApp icon are kept
wa = re.search(r'class="whatsapp-float".*?(<svg.*?</svg>)', old_home('en'), re.S).group(1).replace('<svg ', '<svg class="wa" aria-hidden="true" ')

def finish(html, L, path=''):
    html = re.sub(r'\[\[(.*?)\|\|(.*?)\]\]', lambda m: m.group(1 if L == 'en' else 2), html, flags=re.S)
    for l in ('en', 'ne'): # the language switch leads to the same page
        html = html.replace(f'<a href="/{l}/" data-lang="{l}"', f'<a href="/{l}/{path}" data-lang="{l}"' + (' class="active" aria-current="true"' if l == L else ''))
    html = html.replace('@L', L).replace('@W', wa)
    html = re.sub('(?<=[\u0900-\u097f])–(?=[\u0900-\u097f])', '\u2060–\u2060', html) # के–के never breaks over two lines
    assert not re.search(r'\[\[|\]\]|\|\||<!--[A-Z]+-->', html), re.search(r'.{60}(\[\[|\]\]|\|\||<!--[A-Z]+-->).{60}', html, re.S)
    return html

for L in ('en', 'ne'):
    head = old_home(L); head = head[:head.index('</head>')]
    head = re.sub(r'  <link rel="preconnect" href="https://fonts.googleapis.*?main.css">\n', '''  <link rel="icon" type="image/png" href="/images/web/favicon.png">
  <link rel="preload" href="/src/fonts/anek-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/src/css/home.css">
  <link rel="modulepreload" href="/src/vendor/three.min.js">
''', head, flags=re.S)
    for tag in ('rel="canonical" href="', 'property="og:url" content="'): # each language is its own page for Google
        head = re.sub(re.escape(tag) + r'https://trishoolbuilders.github.io/\w\w/', lambda m: tag + f'https://trishoolbuilders.github.io/{L}/', head)
    assert 'home.css' in head and 'main.css' not in head
    out = head + '</head>\n' + finish(template.replace('<!--PLANNER-->', planner), L)
    open(f'{L}/index.html', 'w', encoding='utf8', newline='\n').write(out)
    print(L, len(out))
