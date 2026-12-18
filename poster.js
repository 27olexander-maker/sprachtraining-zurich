/* show the sticky CTA only after the hero poster has scrolled out of view */
(function(){var p=document.querySelector('.poster');if(!p||!('IntersectionObserver' in window)){document.body.classList.add('past');return;}
new IntersectionObserver(function(e){document.body.classList.toggle('past',!e[0].isIntersecting);},{threshold:0}).observe(p);})();
