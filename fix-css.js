const fs = require('fs');
const content = fs.readFileSync('style.css', 'utf8');

const sliderCSS = `
/* =========================================
   SOFTWARE EXPERTISE SECTION (SLIDER)
   ========================================= */
.software-expertise {
    background: #fff;
    overflow: hidden;
}

.logo-slider-wrapper {
    width: 100%;
    margin-top: 50px;
    position: relative;
    padding: 20px 0;
}

.logo-track {
    display: flex;
    gap: 100px;
    width: max-content;
    animation: scrollLogos 30s linear infinite;
    align-items: center;
}

.logo-item {
    width: 160px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.logo-item img {
    width: 100%;
    height: auto;
    max-height: 45px;
    object-fit: contain;
    filter: grayscale(100%);
    opacity: 0.5;
    transition: all 0.3s ease;
}

.logo-item:hover img {
    filter: grayscale(0%);
    opacity: 1;
    transform: scale(1.1);
}

@keyframes scrollLogos {
    0% { transform: translateX(0); }
    100% { transform: translateX(calc(-160px * 5 - 100px * 5)); }
}

.slider-dots-container {
    display: flex;
    justify-content: center;
    gap: 12px;
    margin-top: 40px;
}

.slider-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: rgba(11, 19, 43, 0.1);
}

.slider-dot.active {
    background: var(--accent-color);
    width: 24px;
    border-radius: 10px;
}
`;

// Find where .software-expertise starts and replace everything after it
const startIndex = content.indexOf('.software-expertise');
if (startIndex !== -1) {
    const newContent = content.substring(0, startIndex) + sliderCSS;
    fs.writeFileSync('style.css', newContent);
    console.log('CSS Updated Successfully');
} else {
    fs.appendFileSync('style.css', sliderCSS);
    console.log('CSS Appended Successfully');
}
