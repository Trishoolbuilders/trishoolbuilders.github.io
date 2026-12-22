# Writes every inner page from .claude/pages/**.html, for both languages. Header, footer and form come from home.template.html.
# Give file names to write only those pages.
# A page file starts with "key: value" lines, then ---, then its sections. [[English||नेपाली]] picks the language.
import re, glob, os, sys
import build_home as H
SITE = 'https://trishoolbuilders.github.io'
SERVICES = [('construction','Construction','निर्माण','exterior-04'),('design-and-planning','Design and planning','डिजाइन र योजना','construction-structure'),
  ('renovation-and-interiors','Renovation and interiors','नवीकरण र भित्री सजावट','interior-wip-02'),
  ('supervision-and-project-management','Supervision','सुपरिवेक्षण','construction-frame'),('repair-and-maintenance','Repair and maintenance','मर्मतसम्भार','exterior-finished')]
PARENT = {'services': '[[Services||सेवाहरू]]', 'projects': '[[Projects||परियोजनाहरू]]'}
t = H.template
header = t[t.index('<body'):t.index('  <main>')].replace('class="home"', 'class="page"').replace('href="#rooms"', 'href="#content"')
i = t.index('    <section class="contact"'); j = t.index('</section>', i) + len('</section>\n')
contact, footer = t[i:j], t[t.index('  </main>'):]
footer = re.sub(r'  <script type="module".*?</script>\n', '', footer) # each page asks for its own scripts

# the photo slider of the Hakimchowk house, taken from the home page
i = t.index('        <div class="case" id="case">'); case = t[i:t.index('        <div class="work__grid">', i)]
case_shots = '\n'.join(f'      <figure><button type="button">{img}</button><figcaption>{re.search("alt=\"(.*?)\"", img).group(1)}</figcaption></figure>' for img in re.findall(r'<img .*?>', case))

def page(src):
    path = src.replace('\\', '/').split('.claude/pages/')[1].replace('index.html', '').replace('.html', '/')
    top, body = open(src, encoding='utf8').read().split('\n---\n', 1)
    m = dict(line.split(': ', 1) for line in top.strip().split('\n'))
    img, w, h = m['image'].split()
    crumbs = '<a href="/@L/">[[Home||गृहपृष्ठ]]</a>'
    parent = path.split('/')[0]
    if path.count('/') > 1: crumbs += f' / <a href="/@L/{parent}/">{PARENT[parent]}</a>'
    form = contact
    if 'ask' in m: form = re.sub(r'<h2>.*?</h2>', lambda _: f'<h2>{m["ask"]}</h2>', form, count=1)
    if 'service' in m:
        assert f'<option value="[[{m["service"]}||' in form, m['service']
        form = form.replace(f'<option value="[[{m["service"]}||', f'<option selected value="[[{m["service"]}||')
    if '<!--CONTACT-->' in body: body = body.replace('<!--CONTACT-->', form)
    else: body += form
    body = body.replace('<!--CASESHOTS-->', case_shots)
    if '<!--CASE-->' in body:
        own = case if 'hakimchowk' not in path else re.sub(r'<h3>.*?</h3>', '<h3>[[From the dug ground to the finished house||खनेको जग्गादेखि तयार घरसम्म]]</h3>', re.sub(r' *<a href="/@L/projects/step.*?</a>\n', '', case))
        body = body.replace('<!--CASE-->', own)
    others = ''.join(f'<li><a href="/@L/services/{u}/"><img src="/images/web/{p}-s.webp" width="400" height="300" loading="lazy" alt=""><b>[[{e}||{n}]]</b></a></li>' for u, e, n, p in SERVICES if u not in path)
    body = body.replace('<!--NEXT-->', f'<section class="part next"><div class="wrap"><h2>[[Our other services||हाम्रा अन्य सेवा]]</h2><ul>{others}</ul></div></section>')
    scripts = ''
    if '<!--PLANNER-->' in body: body = body.replace('<!--PLANNER-->', H.planner); scripts += '  <script type="module" src="/src/js/planner.js"></script>\n'
    if 'id="case"' in body: scripts += '  <script type="module" src="/src/js/case.js"></script>\n'
    if 'class="shots' in body or 'class="pick"' in body: scripts += '  <script type="module" src="/src/js/pages.js"></script>\n'
    html = f'''<!DOCTYPE html>
<html lang="@L">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{m['title']}</title>
  <meta name="description" content="{m['description']}">
  <link rel="canonical" href="{SITE}/@L/{path}">
  <link rel="alternate" hreflang="en" href="{SITE}/en/{path}">
  <link rel="alternate" hreflang="ne" href="{SITE}/ne/{path}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="{m['title']}">
  <meta property="og:description" content="{m['description']}">
  <meta property="og:url" content="{SITE}/@L/{path}">
  <meta property="og:image" content="{SITE}/images/hero.jpg">
  <link rel="icon" type="image/png" href="/images/web/favicon.png">
  <link rel="preload" href="/src/fonts/anek-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/src/css/home.css">
</head>
{header}  <main id="content">
<section class="top">
  <div class="top__words">
    <nav class="crumbs" aria-label="[[You are here||तपाईं यहाँ हुनुहुन्छ]]">{crumbs} / <span aria-current="page">{m['name']}</span></nav>
    <h1>{m['h1']}</h1>
    <p>{m['intro']}</p>
  </div>
  <img src="/images/web/{img}.webp" width="{w}" height="{h}" alt="{m['alt']}" fetchpriority="high"{f' style="object-position:{m["focus"]}"' if 'focus' in m else ''}>
</section>
{body}{footer}'''.replace('</body>', scripts + '</body>')
    html = html.replace(f'<a href="/@L/{parent}/">', f'<a href="/@L/{parent}/" aria-current="{"page" if path == parent + "/" else "true"}">') if parent != 'contact' else html
    for L in ('en', 'ne'):
        out = H.finish(html, L, path)
        os.makedirs(f'{L}/{path}', exist_ok=True)
        open(f'{L}/{path}index.html', 'w', encoding='utf8', newline='\n').write(out)
    print(path, len(out))

for f in sys.argv[1:] or sorted(glob.glob('.claude/pages/**/*.html', recursive=True)): page(f)
