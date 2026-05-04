const fs = require('fs');
const content = fs.readFileSync('style.css', 'utf8');

const swiperCSS = `
/* =========================================
   SOFTWARE EXPERTISE SECTION (SWIPER)
   ========================================= */
.software-expertise {
    background: #fff;
    padding: 100px 0;
}

.logo-carousel-wrapper {
    width: 100%;
    margin-top: 60px;
    padding: 40px 0;
    position: relative;
}

.logo-swiper {
    padding: 40px 0 !important;
}

.swiper-slide {
    display: flex;
    justify-content: center;
    align-items: center;
    transition: all 0.5s ease;
    opacity: 0.4;
    transform: scale(0.8);
}

.swiper-slide-active {
    opacity: 1;
    transform: scale(1.3); /* Center logo becomes larger */
    z-index: 10;
}

.logo-card {
    background: #fff;
    padding: 30px;
    border-radius: 20px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.05);
    border: 1px solid rgba(11, 19, 43, 0.05);
    width: 180px;
    height: 100px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.logo-card img {
    max-width: 100%;
    max-height: 50px;
    object-fit: contain;
}

.swiper-pagination-bullet {
    background: var(--primary-color) !important;
}

.swiper-pagination-bullet-active {
    background: var(--accent-color) !important;
    width: 20px !important;
    border-radius: 5px !important;
}
`;

// Replace previous slider CSS
const startIndex = content.indexOf('/* =========================================\n   SOFTWARE EXPERTISE SECTION (SLIDER)');
if (startIndex !== -1) {
    const newContent = content.substring(0, startIndex) + swiperCSS;
    fs.writeFileSync('style.css', newContent);
} else {
    fs.appendFileSync('style.css', swiperCSS);
}
console.log('Swiper CSS Applied');
