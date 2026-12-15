(function(){
  if(location.hash==='#admin'){location.replace('admin.html');return;}
  var a=document.createElement('a');a.href='admin.html';a.textContent='MADINA NEWS';
  a.style.cssText='position:fixed;right:14px;bottom:14px;z-index:99999;background:#075e35;color:#fff;padding:12px 20px;border-radius:999px;font-family:sans-serif;font-weight:800;font-size:15px;text-decoration:none;box-shadow:0 4px 16px rgba(0,0,0,.35)';
  document.body.appendChild(a);
  fetch('https://firestore.googleapis.com/v1/projects/madina-news-8f783/databases/(default)/documents/news?pageSize=50')
   .then(function(r){return r.json();}).then(function(d){
    if(!d.documents||!d.documents.length)return;
    var grid=document.getElementById('grid');grid.innerHTML='';
    d.documents.forEach(function(doc){var f=doc.fields||{};
      var g=function(k){return f[k]&&f[k].stringValue?f[k].stringValue:'';};
      var el=document.createElement('article');el.className='card';el.dataset.cat=g('category');
      el.innerHTML=(g('image')?'<img src="'+g('image')+'" style="width:160px;height:110px;object-fit:cover;border-radius:10px;display:block;margin:8px 0">':'')+'<span class="tag"></span><h3></h3><p></p><small>মাদিনা নিউজ ডেস্ক</small>';
      el.querySelector('.tag').textContent=g('category')+(g('upazila')?' • '+g('upazila'):'');
      el.querySelector('h3').textContent=g('title');
      var p=el.querySelector('p');p.textContent=g('body');
      p.style.cssText='display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden';
      var h=el.querySelector('h3');h.style.cursor='pointer';h.title='পড়তে ক্লিক করুন';
      h.onclick=function(){var open=p.style.webkitLineClamp==='unset';p.style.webkitLineClamp=open?'3':'unset';p.style.overflow=open?'hidden':'visible';};
      grid.appendChild(el);});
   }).catch(function(){});
})();
