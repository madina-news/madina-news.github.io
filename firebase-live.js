(function(){
  if(location.hash==='#admin'){location.replace('admin.html');return;}
  function fmt(t){try{return new Date(t).toLocaleString('bn-BD',{day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit'});}catch(e){return '';}}
  var API='https://firestore.googleapis.com/v1/projects/madina-news-8f783/databases/(default)/documents/news'; function openNews(doc){var f=doc.fields||{}; var g=function(k){return f[k]&&f[k].stringValue?f[k].stringValue:'';}; var when=fmt(doc.createTime); var ov=document.createElement('div'); ov.style.cssText='position:fixed;inset:0;background:#fff;z-index:999999;overflow:auto;padding:20px;font-family:sans-serif'; ov.innerHTML='<button style="background:#075e35;color:#fff;border:0;padding:10px 18px;border-radius:999px;font-weight:700;cursor:pointer">← ফিরে যান</button><div style="max-width:800px;margin:20px auto"></div>'; var box=ov.querySelector('div'); if((g('image').indexOf('res.cloudinary.com')>-1?g('image').replace('/upload/','/upload/w_400,q_auto,f_auto/'):g('image'))){var im=document.createElement('img');im.src=(g('image').indexOf('res.cloudinary.com')>-1?g('image').replace('/upload/','/upload/w_400,q_auto,f_auto/'):g('image'));im.style.cssText='width:100%;max-height:600px;object-fit:contain;background:#f3f3f3;border-radius:12px';box.appendChild(im);} var t=document.createElement('h1');t.textContent=g('title');t.style.cssText='font-size:30px;line-height:1.4';box.appendChild(t); var meta=document.createElement('p');meta.textContent=(g('author')||'মাদিনা নিউজ ডেস্ক')+(when?' • '+when:'')+(g('category')?' • '+g('category'):'');meta.style.color='#666';box.appendChild(meta); var body=document.createElement('p');body.textContent=g('body');body.style.cssText='font-size:19px;line-height:1.9;white-space:pre-wrap';box.appendChild(body); ov.querySelector('button').onclick=function(){ov.remove();document.body.style.overflow='';history.pushState(null,'',location.pathname);}; document.body.appendChild(ov);document.body.style.overflow='hidden';ov.scrollTop=0;} /* Open a shared article directly by its hash id, without waiting for the list below (and even if it is not among the newest 10). index.html starts this fetch in <head> and stashes it on window.__madinaArticle; reuse it when present, otherwise fetch the single document now. */ var hashMatch=location.hash.match(/^#news\/([^/?#]+)/); if(hashMatch){var articleId; try{articleId=decodeURIComponent(hashMatch[1]);}catch(e){articleId=hashMatch[1];} var preloaded=window.__madinaArticle; var articleReady=(preloaded&&preloaded.id===articleId&&preloaded.promise)?preloaded.promise:fetch(API+'/'+encodeURIComponent(articleId)).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;}); articleReady.then(function(doc){if(doc&&doc.fields)openNews(doc);});} (function fetchAll(tok,acc){return fetch(API+'?pageSize=5000'+(tok?'&pageToken='+encodeURIComponent(tok):'')).then(function(r){return r.json();}).then(function(d){acc=acc.concat(d.documents||[]);return d.nextPageToken?fetchAll(d.nextPageToken,acc):{documents:acc};});})('',[])
   .then(function(d){
    if(!d.documents||!d.documents.length)return;
    var docs=d.documents.slice().sort(function(a,b){return new Date(b.createTime)-new Date(a.createTime);});
    var grid=document.getElementById('grid');grid.innerHTML='';
    docs.forEach(function(doc){var f=doc.fields||{};
      var g=function(k){return f[k]&&f[k].stringValue?f[k].stringValue:'';};
      var when=fmt(doc.createTime);
      var el=document.createElement('article');el.className='card';el.dataset.cat=g('category');el.dataset.upazila=g('upazila');el.dataset.search=g('title')+' '+g('body')+' '+g('category')+' '+g('upazila');
      el.innerHTML=((g('image').indexOf('res.cloudinary.com')>-1?g('image').replace('/upload/','/upload/w_400,q_auto,f_auto/'):g('image'))?'<img src="'+(g('image').indexOf('res.cloudinary.com')>-1?g('image').replace('/upload/','/upload/w_400,q_auto,f_auto/'):g('image'))+'" style="width:160px;height:110px;object-fit:cover;border-radius:10px;display:block;margin:8px 0">':'')+'<span class="tag"></span><h3></h3><p></p><small></small>';
      el.querySelector('.tag').textContent=g('category')+(g('upazila')?' • '+g('upazila'):'');
      el.querySelector('h3').textContent=g('title');
      var p=el.querySelector('p');p.textContent=g('body');
      p.style.cssText='display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden';
      el.querySelector('small').textContent=(g('author')||'মাদিনা নিউজ ডেস্ক')+(when?' • '+when:'');
      var h=el.querySelector('h3');h.style.cursor='pointer';h.title='পড়তে ক্লিক করুন';
      h.onclick=function(){location.hash='news/'+doc.name.split('/').pop();openNews(doc);}; 
      grid.appendChild(el);
       });
    if(window.__mnFilter&&window.filterCat)window.filterCat(window.__mnFilter);
   }).catch(function(){});
})();
