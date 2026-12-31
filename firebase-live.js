(function(){
  if(location.hash==='#admin'){location.replace('admin.html');return;}
  function fmt(t){try{return new Date(t).toLocaleString('bn-BD',{day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit'});}catch(e){return '';}}
  fetch('https://firestore.googleapis.com/v1/projects/madina-news-8f783/databases/(default)/documents/news?pageSize=10')
   .then(function(r){return r.json();}).then(function(d){
    if(!d.documents||!d.documents.length)return;
    var docs=d.documents.slice().sort(function(a,b){return new Date(b.createTime)-new Date(a.createTime);});
    var grid=document.getElementById('grid');grid.innerHTML='';
    docs.forEach(function(doc){var f=doc.fields||{};
      var g=function(k){return f[k]&&f[k].stringValue?f[k].stringValue:'';};
      var when=fmt(doc.createTime);
      var el=document.createElement('article');el.className='card';el.dataset.cat=g('category');
      el.innerHTML=((g('image').indexOf('res.cloudinary.com')>-1?g('image').replace('/upload/','/upload/w_400,q_auto,f_auto/'):g('image'))?'<img src="'+(g('image').indexOf('res.cloudinary.com')>-1?g('image').replace('/upload/','/upload/w_400,q_auto,f_auto/'):g('image'))+'" style="width:160px;height:110px;object-fit:cover;border-radius:10px;display:block;margin:8px 0">':'')+'<span class="tag"></span><h3></h3><p></p><small></small>';
      el.querySelector('.tag').textContent=g('category')+(g('upazila')?' • '+g('upazila'):'');
      el.querySelector('h3').textContent=g('title');
      var p=el.querySelector('p');p.textContent=g('body');
      p.style.cssText='display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden';
      el.querySelector('small').textContent='মাদিনা নিউজ ডেস্ক'+(when?' • '+when:'');
      var h=el.querySelector('h3');h.style.cursor='pointer';h.title='পড়তে ক্লিক করুন';
      h.onclick=function(){location.hash='news/'+doc.name.split('/').pop();openNews();};
      var openNews=function(){
        var ov=document.createElement('div');
        ov.style.cssText='position:fixed;inset:0;background:#fff;z-index:999999;overflow:auto;padding:20px;font-family:sans-serif';
        ov.innerHTML='<button style="background:#075e35;color:#fff;border:0;padding:10px 18px;border-radius:999px;font-weight:700;cursor:pointer">← ফিরে যান</button><div style="max-width:800px;margin:20px auto"></div>';
        var box=ov.querySelector('div');
        if((g('image').indexOf('res.cloudinary.com')>-1?g('image').replace('/upload/','/upload/w_400,q_auto,f_auto/'):g('image'))){var im=document.createElement('img');im.src=(g('image').indexOf('res.cloudinary.com')>-1?g('image').replace('/upload/','/upload/w_400,q_auto,f_auto/'):g('image'));im.style.cssText='width:100%;max-height:600px;object-fit:contain;background:#f3f3f3;border-radius:12px';box.appendChild(im);}
        var t=document.createElement('h1');t.textContent=g('title');t.style.cssText='font-size:30px;line-height:1.4';box.appendChild(t);
        var meta=document.createElement('p');meta.textContent='মাদিনা নিউজ ডেস্ক'+(when?' • '+when:'')+(g('category')?' • '+g('category'):'');meta.style.color='#666';box.appendChild(meta);
        var body=document.createElement('p');body.textContent=g('body');body.style.cssText='font-size:19px;line-height:1.9;white-space:pre-wrap';box.appendChild(body);
        var ad=document.createElement('a');ad.href='tel:+8801790962262';ad.style.cssText='display:block;margin:24px 0';ad.innerHTML='<img src="https://res.cloudinary.com/li6p1lag/image/upload/v1798703421/fbzdc3hoh5ygxi35ulck.png" alt="শাহ শিতালং বিজনেস গ্রুপ, নোহা গাড়ি রিজার্ভ, যোগাযোগ +880 1790-962262" style="width:100%;height:auto;display:block;border-radius:10px">';box.appendChild(ad);
        ov.querySelector('button').onclick=function(){ov.remove();document.body.style.overflow='';history.pushState(null,'',location.pathname);};
        document.body.appendChild(ov);document.body.style.overflow='hidden';ov.scrollTop=0;
      };
      grid.appendChild(el);
      if(location.hash==='#news/'+doc.name.split('/').pop())openNews();});
   }).catch(function(){});
})();
