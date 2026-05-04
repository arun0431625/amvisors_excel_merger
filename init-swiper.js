const fs = require('fs');
const js = `
// 10. Logo Swiper Initialization
if (document.querySelector('.logo-swiper')) {
    const swiper = new Swiper('.logo-swiper', {
        slidesPerView: 1,
        spaceBetween: 30,
        centeredSlides: true,
        loop: true,
        autoplay: {
            delay: 3000,
            disableOnInteraction: false,
        },
        pagination: {
            el: '.swiper-pagination',
            clickable: true,
        },
        breakpoints: {
            640: {
                slidesPerView: 2,
            },
            1024: {
                slidesPerView: 3,
            },
        },
    });
}
`;

fs.appendFileSync('script.js', js);
console.log('Swiper JS Initialized');
