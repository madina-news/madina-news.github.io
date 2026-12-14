(function(){
  if(location.hash==='#admin'){location.replace('admin.html');return;}
  var a=document.createElement('a');a.href='admin.html';a.textContent='MADINA NEWS';
  a.style.cssText='position:fixed;right:14px;bottom:14px;z-index:99999;background:#075e35;color:#fff;padding:12px 20px;border-radius:999px;font-family:sans-serif;font-weight:800;font-size:15px;text-decoration:none;box-shadow:0 4px 16px rgba(0,0,0,.35)';
  document.body.appendChild(a);

  var API='https://firestore.googleapis.com/v1/projects/madina-news-8f783/databases/(default)/documents/news';
  var id=new URLSearchParams(location.search).get('news');
  var wrap=document.querySelector('.wrap'),hero=document.querySelector('.hero'),
      grid=document.getElementById('grid'),breaking=document.querySelector('.breaking');

  var css=document.createElement('style');
  css.textContent='.nl{color:inherit;text-decoration:none;display:block}.nl:hover h3,.nl:hover h2{color:#075e35}'
   +'.pic{width:100%;border-radius:12px;display:block;margin:0 0 10px}.card .pic{aspect-ratio:16/9;object-fit:cover}'
   +'.story{background:#fff;border-radius:18px;padding:20px;box-shadow:0 3px 14px #0001;margin-bottom:18px}'
   +'.story h2{font-family:"Baloo Da 2";font-size:1.8rem;line-height:1.35;margin:10px 0}'
   +'.story .body{white-space:pre-wrap;word-break:break-word;font-size:1.1rem;line-height:1.85}'
   +'.share{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}.share a,.share button{border:0;border-radius:999px;padding:10px 16px;font:inherit;font-weight:700;background:#075e35;color:#fff;text-decoration:none;cursor:pointer}';
  document.head.appendChild(css);

  function read(doc){var f=doc.fields||{},g=function(k){return f[k]&&f[k].stringValue?f[k].stringValue:'';};
    var t=f.createdAt&&f.createdAt.timestampValue;
    return{id:doc.name.split('/').pop(),title:g('title'),body:g('body'),category:g('category'),upazila:g('upazila'),image:g('image'),
      date:t?new Date(t).toLocaleDateString('bn-BD',{day:'numeric',month:'long',year:'numeric'}):''};}
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
  function link(n,cls){var l=el('a',cls);l.href='?news='+encodeURIComponent(n.id);return l;}
  function pic(n){var i=el('img','pic');i.alt=n.title;i.onerror=function(){i.remove();};i.src=n.image;return i;}
  function tag(n){return el('span','tag',n.category+(n.upazila?' • '+n.upazila:''));}
  function get(url){return fetch(url).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});}

  if(id){
    var box=el('article','story',"লোড হচ্ছে…");
    wrap.insertBefore(box,wrap.firstChild);
    hero.style.display=grid.style.display=breaking.style.display='none';
    window.filterCat=function(){location.href='./';};
    get(API+'/'+encodeURIComponent(id)).then(function(doc){
      var n=read(doc),url=location.href.split('#')[0];
      document.title=n.title+' | MADINA NEWS';
      box.textContent='';
      box.appendChild(tag(n));
      box.appendChild(el('h2','',n.title));
      box.appendChild(el('p','','মাদিনা নিউজ ডেস্ক'+(n.date?' • '+n.date:'')));
      if(n.image)box.appendChild(pic(n));
      box.appendChild(el('div','body',n.body));
      var s=el('div','share');
      var fb=el('a','','ফেসবুকে শেয়ার');fb.href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url);fb.target='_blank';
      var wa=el('a','','WhatsApp');wa.href='https://wa.me/?text='+encodeURIComponent(n.title+'\n'+url);wa.target='_blank';
      var cp=el('button','','লিংক কপি করুন');cp.onclick=function(){
        navigator.clipboard.writeText(url).then(function(){cp.textContent='কপি হয়েছে ✓';},function(){prompt('লিংক',url);});};
      var back=el('a','','← প্রচ্ছদ');back.href='./';
      [fb,wa,cp,back].forEach(function(x){s.appendChild(x);});
      box.appendChild(s);
    }).catch(function(){box.textContent='খবরটি পাওয়া যায়নি। ';var b=el('a','','প্রচ্ছদে ফিরে যান');b.href='./';box.appendChild(b);});
    return;
  }

  window.filterCat=function(c){
    hero.style.display=(c==='সব')?'':'none';
    document.querySelectorAll('#grid .card').forEach(function(e){
      e.style.display=(c==='সব'||e.dataset.cat===c||e.dataset.upa===c)?'':'none';});
  };

  get(API+'?pageSize=50&orderBy=createdAt%20desc').then(function(d){
    if(!d.documents||!d.documents.length)return;
    var list=d.documents.map(read),top=list[0];
    grid.innerHTML='';
    list.forEach(function(n){
      var card=el('article','card');card.dataset.cat=n.category;card.dataset.upa=n.upazila;
      var l=link(n,'nl');
      if(n.image)l.appendChild(pic(n));
      l.appendChild(tag(n));
      l.appendChild(el('h3','',n.title));
      l.appendChild(el('p','',n.body.length>140?n.body.slice(0,140)+'… বিস্তারিত পড়ুন':n.body));
      l.appendChild(el('small','','মাদিনা নিউজ ডেস্ক'+(n.date?' • '+n.date:'')));
      card.appendChild(l);grid.appendChild(card);
    });
    hero.innerHTML='';
    var h=link(top,'nl');
    h.appendChild(el('span','tag','প্রধান খবর'));
    h.appendChild(el('h2','',top.title));
    if(top.image)h.appendChild(pic(top));
    h.appendChild(el('p','',top.body.slice(0,220)+(top.body.length>220?'…':'')));
    hero.appendChild(h);
    breaking.textContent='';
    var b=link(top,'nl');b.textContent='ব্রেকিং: '+top.title;breaking.appendChild(b);
  }).catch(function(){});
})();
