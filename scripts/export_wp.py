"""Export WordPress content from the loaded database backup into data/wp/*.json.
Usage: python3 scripts/export_wp.py  (needs the backup loaded in a local MySQL/MariaDB db named 'wp')"""
import json, os, pymysql, phpserialize
P='wpcu_'
OUT=os.path.join(os.path.dirname(__file__),'..','data','wp')
db=pymysql.connect(host='localhost',user='exp',password='exp',database='wp',charset='utf8mb4',unix_socket='/run/mysqld/mysqld.sock',cursorclass=pymysql.cursors.DictCursor)
def q(sql,a=None):
    c=db.cursor(); c.execute(sql,a); return c.fetchall()
def save(name,obj):
    with open(os.path.join(OUT,name),'w',encoding='utf-8') as f: json.dump(obj,f,ensure_ascii=False,indent=1,default=str)
    print(name,len(obj) if hasattr(obj,'__len__') else '')
meta={}
for r in q(f"select post_id,meta_key,meta_value from {P}postmeta"):
    meta.setdefault(r['post_id'],{})[r['meta_key']]=r['meta_value']
aio={r['post_id']:r for r in q(f"select post_id,title,description,canonical_url,robots_noindex from {P}aioseo_posts")}
terms={}
for r in q(f"select tr.object_id,tt.taxonomy,t.name,t.slug from {P}term_relationships tr join {P}term_taxonomy tt using(term_taxonomy_id) join {P}terms t using(term_id)"):
    terms.setdefault(r['object_id'],{}).setdefault(r['taxonomy'],[]).append({'name':r['name'],'slug':r['slug']})
att={r['ID']:r for r in q(f"select ID,guid,post_title,post_mime_type from {P}posts where post_type='attachment'")}
FRONT=int(q(f"select option_value v from {P}options where option_name='page_on_front'")[0]['v'])
def seo(pid):
    m=meta.get(pid,{}); a=aio.get(pid) or {}
    return {'aioseo_title':a.get('title'),'aioseo_description':a.get('description'),'aioseo_canonical':a.get('canonical_url'),
            'yoast_title':m.get('_yoast_wpseo_title'),'yoast_description':m.get('_yoast_wpseo_metadesc'),'yoast_canonical':m.get('_yoast_wpseo_canonical'),
            'rankmath_title':m.get('rank_math_title'),'rankmath_description':m.get('rank_math_description'),
            'focus_keyword':m.get('_yoast_wpseo_focuskw') or m.get('rank_math_focus_keyword')}
def item(r):
    pid=r['ID']; m=meta.get(pid,{}); th=m.get('_thumbnail_id')
    if r['post_type']=='page': path='/' if pid==FRONT else f"/{r['post_name']}/"
    else: path=f"/{r['post_date']:%Y/%m/%d}/{r['post_name']}/"
    img=None
    if th and int(th) in att: img={'file':meta.get(int(th),{}).get('_wp_attached_file'),'alt':meta.get(int(th),{}).get('_wp_attachment_image_alt')}
    return {'id':pid,'path':path,'slug':r['post_name'],'title':r['post_title'],'date':r['post_date'],'modified':r['post_modified'],
            'excerpt':r['post_excerpt'],'template':m.get('_wp_page_template'),'built_with_elementor':'_elementor_data' in m,
            'featured_image':img,'categories':terms.get(pid,{}).get('category',[]),'tags':terms.get(pid,{}).get('post_tag',[]),
            'seo':seo(pid),'content_html':r['post_content']}
rows=q(f"select * from {P}posts where post_status='publish' and post_type in ('page','post') order by post_type,post_name")
pages=[item(r) for r in rows if r['post_type']=='page']; posts=sorted([item(r) for r in rows if r['post_type']=='post'],key=lambda x:str(x['date']),reverse=True)
save('pages.json',pages); save('posts.json',posts)
el={}
for r in rows:
    d=meta.get(r['ID'],{}).get('_elementor_data')
    if d:
        try: el[('/' if r['ID']==FRONT else r['post_name'])]=json.loads(d)
        except Exception as e: print('elementor parse fail',r['post_name'],e)
with open(os.path.join(OUT,'elementor.json'),'w',encoding='utf-8') as f: json.dump(el,f,ensure_ascii=False)
print('elementor.json',len(el))
tax=q(f"select t.term_id,t.name,t.slug,tt.taxonomy,tt.description,tt.count from {P}terms t join {P}term_taxonomy tt using(term_id) where tt.taxonomy in ('category','post_tag') order by tt.taxonomy,t.name")
for t in tax: t['path']=('/category/' if t['taxonomy']=='category' else '/tag/')+t['slug']+'/'
save('taxonomies.json',tax)
menus=[]
for mn in q(f"select t.name,t.slug,tt.term_taxonomy_id tid from {P}terms t join {P}term_taxonomy tt using(term_id) where tt.taxonomy='nav_menu'"):
    its=[]
    for r in q(f"select p.ID,p.post_title,p.menu_order from {P}posts p join {P}term_relationships tr on tr.object_id=p.ID where tr.term_taxonomy_id=%s and p.post_type='nav_menu_item' and p.post_status='publish' order by p.menu_order",(mn['tid'],)):
        m=meta.get(r['ID'],{}); typ=m.get('_menu_item_type'); oid=int(m.get('_menu_item_object_id') or 0); label=r['post_title']; url=m.get('_menu_item_url')
        if typ=='post_type':
            tgt=q(f"select ID,post_title,post_name,post_type,post_date from {P}posts where ID=%s",(oid,))
            if tgt:
                t=tgt[0]; label=label or t['post_title']
                url='/' if t['ID']==FRONT else (f"/{t['post_name']}/" if t['post_type']=='page' else f"/{t['post_date']:%Y/%m/%d}/{t['post_name']}/" if t['post_type']=='post' else f"/{t['post_type']}/{t['post_name']}/")
        its.append({'id':r['ID'],'parent':int(m.get('_menu_item_menu_item_parent') or 0),'order':r['menu_order'],'label':label,'url':url,'type':typ})
    menus.append({'name':mn['name'],'slug':mn['slug'],'items':its})
save('menus.json',menus)
imgs=[]
for a in att.values():
    m=meta.get(a['ID'],{}); w=h=None
    try:
        md=phpserialize.loads(m.get('_wp_attachment_metadata','').encode(),decode_strings=True); w,h=md.get('width'),md.get('height')
    except Exception: pass
    imgs.append({'id':a['ID'],'file':m.get('_wp_attached_file'),'url':a['guid'],'title':a['post_title'],'alt':m.get('_wp_attachment_image_alt'),'mime':a['post_mime_type'],'width':w,'height':h})
save('images.json',imgs)
opts={r['option_name']:r['option_value'] for r in q(f"select option_name,option_value from {P}options where option_name in ('blogname','blogdescription','permalink_structure','page_on_front','show_on_front','posts_per_page')")}
save('site.json',opts)
