/* sticky CTA: hidden on the hero poster, in the live-training block (own button) and at the form */
(function(){
  var b=document.body, watch=[".poster","#s03","#reg"].map(function(q){return document.querySelector(q);}).filter(Boolean);
  if(!watch.length||!("IntersectionObserver" in window)){b.classList.add("past");return;}
  var vis={};
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){vis[watch.indexOf(e.target)]=e.isIntersecting;});
    var any=false;for(var k in vis){if(vis[k])any=true;}
    b.classList.toggle("past",!any);
  },{threshold:0});
  watch.forEach(function(el){io.observe(el);});
})();
