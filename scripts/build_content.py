"""Turn the raw WordPress export (data/wp) into clean content for the site (content/site-content.json).
Run:  python3 scripts/build_content.py     (needs: pip install beautifulsoup4)
Also writes reports/seo-changes.csv, reports/price-notes.csv and reports/cleanup-notes.md."""
import json, re, os, csv, html
from bs4 import BeautifulSoup, NavigableString
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
def L(p): return json.load(open(os.path.join(R,p),encoding='utf-8'))
COMPANY='ProService.ae'; SUFFIX=' - Pro Services in Dubai'
# Pages moved to a corrected address. The old address gets a 301 page (data/redirects.json) and every link is updated.
RENAMES={'/toursit-visa/':'/tourist-visa/'}
manual=L('content/manual-pages.json'); pages=L('data/wp/pages.json'); posts=L('data/wp/posts.json'); tax=L('data/wp/taxonomies.json')
seo={s['path']:s for s in L('data/seo-live.json')}; redirects={r['from']:r['to'] for r in L('data/redirects.json')}
ACR={'UAE','UK','USA','PRO','VAT','NOC','LLC','DED','ICP','GDRFA','MOHRE','RTA','DM','AED','GCC','ID','E-VISA','FAQ','FAQS','CEO','IT','DLD','EJARI'}
SMALL={'and','or','of','the','for','in','to','a','an','on','with','from','by','at'}
TYPO={'Toursit':'Tourist','Ukrine':'Ukraine','Tanzania S':'Tanzania','Faq’s':'FAQs',"Faq's":'FAQs','Duabi':'Dubai','Vat Services':'VAT Services','Green Visa':'Green Visa'}
JUNK={'pro services','pro service','get quote','whatsapp now','read more','call now!','call now','what are you waiting for?','reach us','view more','learn more','get now','contact us now','service image'}
def fixcase(t):
    letters=[c for c in t if c.isalpha()]
    if len(letters)<4 or sum(c.isupper() for c in letters)/len(letters)<0.7: return t
    out=[]
    for i,w in enumerate(t.split(' ')):
        core=re.sub(r'[^A-Za-z-]','',w)
        if core.upper() in ACR: out.append(w.upper() if core.upper()!='EJARI' else w.capitalize())
        elif i and core.lower() in SMALL: out.append(w.lower())
        else: out.append(w[:1].upper()+w[1:].lower())
    return ' '.join(out)
GLUE_OK=('WhatsApp','ProService','eVisa','iPhone','YouTube','LinkedIn','PayPal','McDonald','MoHRE','eChannel','DubaiNow','TikTok','JavaScript','FedEx','AbuDhabi')
def unglue(t):
    def rep(m):
        w=m.group(0)
        return w if any(k in w for k in GLUE_OK) else m.group(1)+'. '+m.group(2)
    t=re.sub(r'\b([a-z]{3,})([A-Z][a-z]{2,})\b',rep,t)
    t=re.sub(r'([a-z\)])\.([A-Z][a-z])',r'\1. \2',t)
    t=re.sub(r'([a-z]),([A-Za-z])',r'\1, \2',t)
    return t
def brand(t):
    t=re.sub(r'Green Apple Travel\s*(?:&amp;|&|and)\s*Tourism',COMPANY,t,flags=re.I)
    t=re.sub(r'Green Apple Travel',COMPANY,t,flags=re.I)
    t=re.sub(r'\b(Steelthemes|Qetus)\b',COMPANY,t)
    t=re.sub(r'Established in 2013','Established in 2010',t); t=re.sub(r'\b(12|10) (plus )?years\b','15+ years',t); t=t.replace('Businezz','Business').replace('Our Patners','Our Partners').replace('we can not','we cannot')
    t=t.replace('Business Setup Duabi','Business setup in Dubai').replace('Duabi','Dubai')
    t=re.sub(r'\bPro Service\b(?!s)',COMPANY,t); t=re.sub(r'\bProservice\b',COMPANY,t)
    return t
def clean(t):
    t=html.unescape(t).replace('\xa0',' '); t=re.sub(r'\s+',' ',t).strip()
    t=brand(unglue(t)); t=re.sub(r'\s+([,.;:!?])',r'\1',t); t=re.sub(r'!{2,}','!',t)
    return fixcase(t).strip()
def inline(node):
    """text of a node, keeping only real links to other pages and bold"""
    out=''
    for c in node.children:
        if isinstance(c,NavigableString): out+=html.escape(str(c),quote=False)
        elif c.name=='br': out+='\n'
        elif c.name in('strong','b'): out+='<strong>'+inline(c)+'</strong>'
        elif c.name=='a':
            h=(c.get('href') or '').replace('https://proservice.ae','')
            txt=inline(c)
            if h.startswith('/') and not h.startswith('/wp-') and txt.strip(): out+=f'<a href="{h}">{txt}</a>'
            elif h.startswith('http') and 'whatsapp' not in h and 'wa.link' not in h and 'efficientgroup' not in h and txt.strip(): out+=f'<a href="{h}" rel="noopener nofollow">{txt}</a>'
            else: out+=txt
        elif c.name in('img','script','style','svg','iframe','form','input','button'): pass
        else: out+=inline(c)
    return out
def tidy(s):
    s=re.sub(r'[ \t\r\f\v]+',' ',s).strip(); plain=re.sub(r'<[^>]+>','',s)
    s2=brand(unglue(s)); s2=re.sub(r'\s+([,.;:!?])',r'\1',s2)
    if plain and fixcase(html.unescape(plain))!=html.unescape(plain): s2=html.escape(fixcase(html.unescape(re.sub(r'<[^>]+>','',s2))),quote=False)
    return s2
def split_long(text):
    if len(re.sub(r'<[^>]+>','',text))<520 or '<a ' in text: return [text]
    sents=re.split(r'(?<=[.!?])\s+(?=[A-Z])',text); out=[]; cur=''
    for s in sents:
        if cur and len(cur)+len(s)>380: out.append(cur); cur=s
        else: cur=(cur+' '+s).strip()
    if cur: out.append(cur)
    return out
notes=[]; prices=[]
def parse(content,slug):
    c=re.sub(r'<(script|style)[^>]*>.*?</\1>',' ',content,flags=re.S|re.I); c=re.sub(r'<!--.*?-->','',c,flags=re.S); c=re.sub(r'\[[a-z_][^\]]*\]','',c)
    soup=BeautifulSoup(c,'html.parser')
    price=None; times=[]; secs=[]; cur={'heading':None,'blocks':[]}; allprices=set()
    def push():
        nonlocal cur
        if cur['blocks']: secs.append(cur)
        elif cur['heading'] and secs is not None: pending.append(cur['heading'])
        cur={'heading':None,'blocks':[]}
    pending=[]
    def add_list(items,kind='ul'):
        items=[i for i in items if i and re.sub(r'<[^>]+>','',i).strip().lower() not in JUNK]
        if not items: return
        if cur['blocks'] and cur['blocks'][-1]['t']==kind: items=[i for i in items if i not in cur['blocks'][-1]['items']]
        items=list(dict.fromkeys(items))
        if not items: return
        if cur['blocks'] and cur['blocks'][-1]['t']==kind: cur['blocks'][-1]['items']+=items
        else: cur['blocks'].append({'t':kind,'items':items})
    els=[e for e in soup.find_all(['h1','h2','h3','h4','h5','h6','p','ul','ol','table']) if not e.find_parent(['p','ul','ol','table','h1','h2','h3','h4','h5','h6'])]
    for idx,el in enumerate(els):
        nxt=els[idx+1].name if idx+1<len(els) else None
        if el.name[0]=='h' and len(el.name)==2 and len(el.get_text(' ',strip=True))>120: el.name='p'
        if el.name[0]=='h' and len(el.name)==2:
            raw=el.get_text(' ',strip=True); t=clean(raw)
            m=re.match(r'starting from\s*([\d,]+)\s*aed',t,re.I)
            if m: 
                allprices.add(int(m.group(1).replace(',',''))); price=price or int(m.group(1).replace(',','')); continue
            if not t or t.lower() in JUNK: continue
            a=el.find('a')
            if a is not None and (a.get('href') or '') in('','#') and len(t)<110 and nxt!='p':
                add_list([html.escape(t.rstrip('.'),quote=False)]); continue
            if cur['heading'] and t.lower()==cur['heading'].lower() and not cur['blocks']: continue
            if secs and not cur['blocks'] and not cur['heading'] and t.lower()==(secs[-1]['heading'] or '').lower(): continue
            push(); cur['heading']=t
        elif el.name=='p':
            s=inline(el); lines=[tidy(x) for x in s.split('\n')]; lines=[x for x in lines if x]
            keep=[]
            for x in lines:
                pl=html.unescape(re.sub(r'<[^>]+>','',x)).strip()
                if pl.lower() in JUNK: continue
                for m in re.finditer(r'(?:AED|Dhs?\.?)\s*([\d,]{2,})|([\d,]{2,})\s*(?:AED|aed|Aed)',pl):
                    v=(m.group(1) or m.group(2)).replace(',','')
                    if v.isdigit(): allprices.add(int(v))
                m=re.search(r'(\d+\s*(?:-|–|to)\s*\d+|\d+)\s*(working|business)?\s*days',pl,re.I)
                if m and re.search(r'process',pl,re.I) and len(pl)<80:
                    times.append(re.sub(r'^.*?(\d)',r'\1',pl,count=1).rstrip('.')); continue
                if re.match(r'processing time[^:]*:?$',pl,re.I): continue
                keep.append(x)
            if not keep: continue
            dash=[k for k in keep if re.match(r'^(<strong>)?\s*[-–•·*]\s*',k)]
            if len(dash)>=2 or (len(keep)>=3 and max(len(re.sub(r'<[^>]+>','',k)) for k in keep)<200):
                buf=[]
                for k in keep:
                    pl=re.sub(r'<[^>]+>','',k)
                    if pl.endswith(':') and len(pl)<90:
                        add_list(buf); buf=[]; cur['blocks'].append({'t':'p','html':'<strong>'+pl+'</strong>'})
                    else: buf.append(re.sub(r'^(<strong>)?\s*[-–•·*]\s*',r'\1',k).rstrip(';'))
                add_list(buf)
            else:
                for k in keep:
                    k=re.sub(r'^\s*[-–•·]\s*','',k)
                    prev=cur['blocks'][-1] if cur['blocks'] else None
                    if prev and prev['t']=='p' and len(re.sub(r'<[^>]+>','',prev['html']))<40 and re.match(r'[a-z]',re.sub(r'<[^>]+>','',k)) and not prev['html'].endswith(':</strong>'):
                        prev['html']=prev['html']+' '+k; continue
                    for part in split_long(k): cur['blocks'].append({'t':'p','html':part})
        elif el.name in('ul','ol'):
            add_list([tidy(inline(li)).replace('\n',' ') for li in el.find_all('li',recursive=False)],'ol' if el.name=='ol' else 'ul')
        elif el.name=='table':
            rows=[[clean(td.get_text(' ',strip=True)) for td in tr.find_all(['td','th'])] for tr in el.find_all('tr')]
            rows=[r for r in rows if any(r)]
            if rows: cur['blocks'].append({'t':'table','rows':rows})
    push()
    SAMPLE=re.compile(r'conference ticket|tickets for this price|lorem ipsum|coffee-break',re.I)
    kept=[]
    for x in secs:
        if SAMPLE.search(json.dumps(x)) or (x['heading'] or '').lower() in('earlybird','platinum','regular','pro packages') and SAMPLE.search(json.dumps(secs)):
            notes.append(f'{slug}: removed theme sample box "{x["heading"]}"'); continue
        kept.append(x)
    secs=kept
    # drop exact duplicate sections (repeated boxes)
    seen=set(); out=[]
    for s in secs:
        key=json.dumps(s,sort_keys=True)
        if key in seen: notes.append(f'{slug}: removed a repeated box "{s["heading"]}"'); continue
        seen.add(key); out.append(s)
    # numbered steps: a list under a heading that talks about steps / process / how to
    for s in out:
        if s['heading'] and re.search(r'\b(steps?|process|procedure|how to)\b',s['heading'],re.I):
            for b in s['blocks']:
                if b['t']=='ul' and len(b['items'])>=3: b['t']='ol'
    return out,price,times,sorted(allprices)
COUNTRY_RE=re.compile(r'APPLICATION FOR|Starting from\s*[\d,]+\s*Aed',re.I)
EMPTY_NOTE={
 'ceo-message':'A message from the management of ProService.ae will be published here.',
 'who-we-are':None,'international-visa-services':None,'license-work':None,'multiple-visa':None,'pro-package':None,'trade-license-issuance':None,'jobs':None}
def nice_title(t):
    t=fixcase(html.unescape(t)).strip()
    for a,b in TYPO.items(): t=t.replace(a,b)
    return t
out={'pages':[],'posts':[],'archives':[]}; changes=[]
def seo_for(path,wp_title,kind,h1,summary):
    old=seo.get(path,{'title':wp_title+SUFFIX,'description':''})
    new_t=nice_title(wp_title)+SUFFIX
    if new_t!=old['title']: changes.append((path,'title',old['title'],new_t,'Fixed capital letters / spelling; same words'))
    od=old['description']; nd=od; why=None
    if re.search(r'green apple',od,re.I): why='Named another company (Green Apple Travel & Tourism)'
    elif not od: why='Old page had no description'
    elif od.startswith('['): why='Old description was a broken shortcode'
    elif re.search(r'2013|Duabi',od): why='Wrong fact or spelling in old description'
    elif re.search(r'Pro Services in Dubai Freelance',od): why='Old description repeated the page title'
    elif re.search(r'Contact form not found|Coastal Building',od): why='Old description showed a form error and an old office address'
    if why:
        if path=='/contact/': nd=f'Contact {COMPANY}: Sharjah Islamic Building, Office No. 209, Al Qusais 2, near Al Tawar Center, Dubai. Call or WhatsApp +971 52 908 6662, Monday to Saturday, 9 am to 6 pm.'
        elif kind=='country': nd=f'Apply for your {h1} from Dubai with {COMPANY}. We check your documents, submit the application and offer pick-up and delivery for UAE residents in Dubai, Abu Dhabi, Sharjah and Al Ain.'
        else:
            s=html.unescape(re.sub(r'<[^>]+>','',summary or '')).strip()
            nd=(s[:157].rsplit(' ',1)[0]+'…') if len(s)>160 else s
            if len(nd)<50: nd=f'{h1} with {COMPANY} in Dubai. Contact our team on WhatsApp for the documents required and the steps.'
        changes.append((path,'description',od,nd,why))
    return new_t,nd
for p in pages:
    path=p['path']
    if (path in redirects and path not in RENAMES) or p['slug']=='n-home' and path!='/': continue
    secs,price,times,allp=parse(p['content_html'],p['slug'])
    kind='home' if path=='/' else 'country' if COUNTRY_RE.search(p['content_html'][:400]) else 'page'
    name=nice_title(p['title']).replace('Pro Services','PRO Services').replace('Pro Package','PRO Package').replace('Who We are','Who We Are')
    h1=name
    if kind=='country':
        h1=(name if 'visa' in name.lower() or name=='Umrah' else name+' Visa'); 
        if name=='Umrah': h1='Umrah Visa'
        secs=[s for s in secs if not re.match(r'application for .* visa',s['heading'] or '',re.I) or s['blocks']]
    summary=None
    # first paragraph of the first section becomes the one-line summary
    for s in secs:
        for b in s['blocks']:
            if b['t']=='p' and len(re.sub(r'<[^>]+>','',b['html']))>40:
                summary=b['html']; s['blocks'].remove(b); break
        if summary: break
    if summary and len(re.sub(r'<[^>]+>','',summary))>230 and '<a ' not in summary:
        parts=re.split(r'(?<=[.!?])\s+(?=[A-Z])',summary); head=parts[0]; i=1
        while i<len(parts) and len(head)+len(parts[i])<200: head+=' '+parts[i]; i+=1
        rest=' '.join(parts[i:])
        if rest:
            summary=head
            if secs: secs[0]['blocks'].insert(0,{'t':'p','html':rest})
            else: secs=[{'heading':'Overview','blocks':[{'t':'p','html':rest}]}]
    secs=[s for s in secs if s['blocks']]
    for s in secs:
        if s['heading'] and re.match(r'application for',s['heading'],re.I): s['heading']='About the '+h1
        if not s['heading']: s['heading']='Overview'
    empty = not secs and not summary
    if empty or p['slug'] in('faqs',):
        secs=[]; summary=f'{COMPANY} helps residents and companies in Dubai with {name.lower()}. Send us a message on WhatsApp and our team will tell you the documents and steps for your case.'
        if p['slug']=='faqs': summary='Answers to the questions customers ask us most often.'
        notes.append(f'{p["slug"]}: page has no real content yet (placeholder summary only)')
    if path in manual:
        secs=manual[path]['sections']; summary=manual[path]['summary']; empty=False
        notes[:]=[n for n in notes if not n.startswith(p['slug']+': page has no real content')]
    if price==0: notes.append(f'{p["slug"]}: old page said "Starting from 0 AED" - price hidden'); 
    if len([x for x in allp if x not in(40,100)])>1: prices.append((path,price,'; '.join(str(x) for x in allp)))
    t,d=seo_for(path,p['title'],kind,h1,summary)
    if p['slug']=='multiple-visa': canonical='/multiple-visa-2/'
    elif p['slug']=='brazil-visa': canonical='/brazil/'  # same text as /brazil/ (audit F-07, approved 25 Dec 2026)
    else: canonical=path
    out['pages'].append({'path':path,'slug':p['slug'],'kind':kind,'name':name,'h1':h1,'title':t,'description':d,'canonical':canonical,'summary':summary,
      'price':price if price else None,'time':times[0] if times else None,'sections':secs,'modified':str(p['modified'])[:10],'needsContent':bool(empty)})
def post_html(content):
    c=re.sub(r'<(script|style)[^>]*>.*?</\1>',' ',content,flags=re.S|re.I); c=re.sub(r'<!--.*?-->','',c,flags=re.S)
    soup=BeautifulSoup(c,'html.parser'); parts=[]
    for el in soup.find_all(['h1','h2','h3','h4','p','ul','ol','blockquote']):
        if el.find_parent(['p','ul','ol','blockquote']): continue
        if el.name in('ul','ol'):
            items=[tidy(inline(li)).replace('\n',' ') for li in el.find_all('li')]
            items=[i for i in items if i]
            if items: parts.append(f'<{el.name}>'+''.join(f'<li>{i}</li>' for i in items)+f'</{el.name}>')
        else:
            t=tidy(inline(el)).replace('\n','<br/>')
            if not re.sub(r'<[^>]+>','',t).strip(): continue
            tag={'h1':'h2','h4':'h3'}.get(el.name,el.name)
            if tag=='p':
                for part in split_long(t): parts.append(f'<p>{part}</p>')
            else: parts.append(f'<{tag}>{t}</{tag}>')
    return '\n'.join(parts)
for p in posts:
    path=p['path']; body=post_html(p['content_html']); rewritten=False
    fp=os.path.join(R,'content/posts',p['slug']+'.html')
    if os.path.exists(fp): body=open(fp,encoding='utf-8').read().strip(); rewritten=True
    first=html.unescape(re.sub(r'<[^>]+>','',re.search(r'<p>(.*?)</p>',body,re.S).group(1))) if '<p>' in body else ''
    first=re.sub(r'^Updated \d+ \w+ \d{4}\.\s*','',first)
    t,d=seo_for(path,p['title'],'post',p['title'],first)
    if rewritten:
        nd=(first[:157].rsplit(' ',1)[0]+'…') if len(first)>160 else first
        old=seo.get(path,{}).get('description','')
        changes[:]=[c for c in changes if not (c[0]==path and c[1]=='description')]
        changes.append((path,'description',old,nd,'Article rewritten in our own words with the latest news (Dec 2026)')); d=nd
        p['modified']='2026-12-14'
    out['posts'].append({'path':path,'slug':p['slug'],'name':html.unescape(p['title']),'title':t,'description':d,'date':str(p['date'])[:10],'modified':str(p['modified'])[:10],
      'excerpt':(first[:170].rsplit(' ',1)[0]+'…') if len(first)>175 else first,'html':body,'categories':p['categories'],'tags':p['tags'],
      'image':('/wp-content/uploads/'+p['featured_image']['file']) if p.get('featured_image') and p['featured_image'].get('file') else None})
# SEO updates to old posts: keep the original article (and its URL and title), add an
# answer-first summary at the top, extra sections at the end and a written description.
up_file=os.path.join(R,'content/post-updates.json')
if os.path.exists(up_file):
    ups=json.load(open(up_file,encoding='utf-8'))
    for q in out['posts']:
        u=ups.get(q['slug'])
        if not u: continue
        for a,b in u.get('replace',[]):
            assert a in q['html'], ('replace text not found', q['slug'], a[:60])
            q['html']=q['html'].replace(a,b)
            changes.append((q['path'],'body',a,b,'Fee amount removed or outdated figure corrected (Dec 2026)'))
        if u.get('intro'): q['html']=u['intro'].strip()+'\n'+q['html']
        if u.get('outro'): q['html']=q['html']+'\n'+u['outro'].strip()
        if u.get('description'):
            changes[:]=[c for c in changes if not (c[0]==q['path'] and c[1]=='description')]
            changes.append((q['path'],'description',seo.get(q['path'],{}).get('description',''),u['description'],'Written description replaces the automatic one (Dec 2026 SEO update)'))
            q['description']=u['description']
        if u.get('modified'): q['modified']=u['modified']
# New articles written for the site (not in the old WordPress database)
np_file=os.path.join(R,'content/new-posts.json')
# Owner's rhythm since 28 Dec 2026: a post, then one day of pause. Stop if two posts are closer than that.
if os.path.exists(np_file):
    import datetime as _dt
    ds=sorted(n['date'] for n in json.load(open(np_file,encoding='utf-8')) if n['date']>='2026-12-28')
    ds=ds[ds.count('2026-12-28')-1:] if '2026-12-28' in ds else ds
    for a,b in zip(ds,ds[1:]):
        if (_dt.date.fromisoformat(b)-_dt.date.fromisoformat(a)).days<2:
            raise SystemExit(f'Posts on {a} and {b} are too close. The owner wants one post every second day (28 Dec 2026): give the new post the date two days after the last scheduled one ({ds[-1]} is the latest date in content/new-posts.json). The empty days are pause days; do not fill them.')
if os.path.exists(np_file):
    for n in json.load(open(np_file,encoding='utf-8')):
        y,m,dd=n['date'].split('-'); path=f'/{y}/{m}/{dd}/{n["slug"]}/'
        body=open(os.path.join(R,'content/posts',n['slug']+'.html'),encoding='utf-8').read().strip()
        first=html.unescape(re.sub(r'<[^>]+>','',re.search(r'<p>(.*?)</p>',body,re.S).group(1)))
        first=re.sub(r'^Updated \d+ \w+ \d{4}\.\s*','',first)
        out['posts'].append({'path':path,'slug':n['slug'],'name':n['name'],'title':n['title'],'description':n['description'],
          'date':n['date'],'modified':n.get('modified',n['date']),'excerpt':(first[:170].rsplit(' ',1)[0]+'…') if len(first)>175 else first,
          'html':body,'categories':[{'name':'Business','slug':'business'}],'tags':[],'image':None,'isNew':True})
    out['posts'].sort(key=lambda x:x['date'],reverse=True)
for t in tax:
    if not t['count']: continue
    key='categories' if t['taxonomy']=='category' else 'tags'
    ps=[x['path'] for x in out['posts'] if any(c['slug']==t['slug'] for c in x[key])]
    tt,d=seo_for(t['path'],t['name'],'archive',t['name'],f'Articles about {t["name"]} from {COMPANY}: guides and news for residents and businesses in the UAE.')
    out['archives'].append({'path':t['path'],'type':t['taxonomy'],'name':nice_title(t['name']) if t['name']!='proservice' else 'ProService','title':tt,'description':d,'posts':ps})
# content/page-updates.json: written descriptions and extra sections for service pages (Dec 2026 audit fixes).
# Same URL, same title; only the description and added sections change. Every change is logged.
PU=os.path.join(R,'content/page-updates.json')
if os.path.exists(PU):
    pu=json.load(open(PU,encoding='utf-8'))
    for q in out['pages']:
        u=pu.get(q['path'])
        if not u: continue
        if u.get('description'):
            old_d=seo.get(q['path'],{}).get('description',q['description'])
            changes[:]=[c for c in changes if not (c[0]==q['path'] and c[1]=='description')]
            changes.append((q['path'],'description',old_d,u['description'],'Written description replaces leftover theme text (audit F-04, Dec 2026)'))
            q['description']=u['description']
        if u.get('sections'):
            if u.get('replace'):  # old text was wrong or named another company; keep it in the change log
                old=' '.join(b.get('html','') for x in q['sections'] for b in x['blocks'])
                changes.append((q['path'],'body',old,'Replaced by the new sections','Old text named another company, used outdated rules or gave fee amounts (23 Dec 2026)'))
                q['sections']=[]
            q['sections']=q['sections']+u['sections']
            q['needsContent']=False
            changes.append((q['path'],'body','',f"{len(u['sections'])} sections added",'Page expanded with eligibility, documents, steps and FAQs (audit F-05, Dec 2026)'))
        if u.get('summary'):
            changes.append((q['path'],'summary',q.get('summary') or '',u['summary'],'Intro line rewritten to match the page (23 Dec 2026)')); q['summary']=u['summary']
        if u.get('modified'): q['modified']=u['modified']
# Titles changed with the owner's approval (25 Dec 2026)
NEW_TITLES={'/pro-services/':('PRO Services in Dubai for Companies | ProService.ae','Old title repeated the same words (approved 25 Dec 2026)'),
            '/':('PRO Services in Dubai, Visas and Business Setup | ProService.ae','Homepage title said "Pro Services in Dubai" twice (approved 31 Dec 2026)')}
for p in out['pages']:
    if p['path'] in NEW_TITLES:
        nt,why=NEW_TITLES[p['path']]; changes.append((p['path'],'title',p['title'],nt,why)); p['title']=nt
# Tag and category pages: their own titles, so they do not copy the service page titles (audit F-08).
for a in out['archives']:
    nt=f"{a['name']} Articles{SUFFIX}"
    if a['title']!=nt:
        changes.append((a['path'],'title',a['title'],nt,'Archive title no longer copies the service page title (audit F-08, Dec 2026)')); a['title']=nt
# WordPress left non-breaking spaces in page text; they stop lines wrapping on phones
def _sp(x):
    if isinstance(x,str): return x.replace('\u00a0',' ').replace('&nbsp;',' ')
    if isinstance(x,list): return [_sp(y) for y in x]
    if isinstance(x,dict): return {k:_sp(v) for k,v in x.items()}
    return x
for _p in out['pages']: _p['sections']=_sp(_p['sections'])
# Corrected addresses (RENAMES): move the page and point every internal link at the new address.
for a,b in RENAMES.items():
    for q in out['pages']:
        if q['path']==a:
            q['path']=b; q['slug']=b.strip('/'); changes.append((a,'address',a,b,'Misspelled address corrected; old address 301s to the new one (approved 31 Dec 2026)'))
for a,b in RENAMES.items():
    out=json.loads(json.dumps(out,ensure_ascii=False).replace(a,b))
json.dump(out,open(os.path.join(R,'content/site-content.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
w=csv.writer(open(os.path.join(R,'reports/seo-changes.csv'),'w',newline='',encoding='utf-8')); w.writerow(['path','field','old_value','new_value','why']); w.writerows(changes)
w=csv.writer(open(os.path.join(R,'reports/price-notes.csv'),'w',newline='',encoding='utf-8')); w.writerow(['path','price_shown_on_new_page','all_amounts_found_on_old_page']); w.writerows(prices)
open(os.path.join(R,'reports/cleanup-notes.md'),'w',encoding='utf-8').write('# Clean-up notes\n\n'+'\n'.join('- '+n for n in notes)+'\n')
print(len(out['pages']),'pages',len(out['posts']),'posts',len(out['archives']),'archives',len(changes),'seo changes',len(prices),'price notes',len(notes),'notes')
from collections import Counter; print(Counter(c[1]+': '+c[4] for c in changes))
