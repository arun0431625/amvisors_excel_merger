document.addEventListener("DOMContentLoaded", () => {
    // 1. Navbar Scroll Effect
    const navbar = document.querySelector(".navbar");
    
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
    });

    // 2. Initial Hero Animations
    const reveals = document.querySelectorAll(".reveal");
    setTimeout(() => {
        reveals.forEach(el => {
            el.classList.add("active");
        });
    }, 100);

    // 3. Scroll Reveal Animations (Intersection Observer)
    const scrollObserverOptions = {
        threshold: 0.15, // Trigger when 15% of the element is visible
        rootMargin: "0px 0px -50px 0px"
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("active");
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, scrollObserverOptions);

    const scrollElements = document.querySelectorAll(".scroll-reveal");
    scrollElements.forEach(el => {
        scrollObserver.observe(el);
    });

    // 4. Mobile Navigation
    const mobileBtn = document.querySelector(".mobile-menu-btn");
    const navLinks = document.querySelector(".nav-links");
    const navCta = document.querySelector(".nav-cta");

    if (mobileBtn && navLinks) {
        const drawer = document.createElement("div");
        drawer.className = "mobile-nav";
        drawer.setAttribute("aria-hidden", "true");

        const backdrop = document.createElement("button");
        backdrop.className = "mobile-nav-backdrop";
        backdrop.setAttribute("type", "button");
        backdrop.setAttribute("aria-label", "Close navigation menu");

        const panel = document.createElement("div");
        panel.className = "mobile-nav-panel";
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-modal", "true");
        panel.setAttribute("aria-label", "Mobile navigation");

        const panelHeader = document.createElement("div");
        panelHeader.className = "mobile-nav-header";

        const brand = document.createElement("a");
        brand.className = "logo";
        brand.href = "index.html";
        brand.innerHTML = 'Amvisors<span>.</span>';

        const closeBtn = document.createElement("button");
        closeBtn.className = "mobile-nav-close";
        closeBtn.setAttribute("type", "button");
        closeBtn.setAttribute("aria-label", "Close navigation menu");
        closeBtn.innerHTML = '<i class="ph ph-x"></i>';

        const mobileLinks = document.createElement("div");
        mobileLinks.className = "mobile-nav-links";
        mobileLinks.innerHTML = navLinks.innerHTML;

        const mobileActions = document.createElement("div");
        mobileActions.className = "mobile-nav-actions";

        if (navCta) {
            const mobileCta = navCta.cloneNode(true);
            mobileCta.classList.add("mobile-nav-cta");
            mobileActions.appendChild(mobileCta);
        }

        panelHeader.appendChild(brand);
        panelHeader.appendChild(closeBtn);
        panel.appendChild(panelHeader);
        panel.appendChild(mobileLinks);
        if (mobileActions.children.length > 0) {
            panel.appendChild(mobileActions);
        }

        drawer.appendChild(backdrop);
        drawer.appendChild(panel);
        document.body.appendChild(drawer);

        const allMobileLinks = drawer.querySelectorAll("a");
        const currentPage = window.location.pathname.split("/").pop() || "index.html";

        allMobileLinks.forEach((link) => {
            const href = link.getAttribute("href");
            if (href === currentPage) {
                link.classList.add("active");
            }
        });

        function setMenuState(isOpen) {
            drawer.classList.toggle("open", isOpen);
            drawer.setAttribute("aria-hidden", String(!isOpen));
            document.body.classList.toggle("menu-open", isOpen);
            mobileBtn.setAttribute("aria-expanded", String(isOpen));
        }

        mobileBtn.setAttribute("type", "button");
        mobileBtn.setAttribute("aria-label", "Open navigation menu");
        mobileBtn.setAttribute("aria-expanded", "false");

        mobileBtn.addEventListener("click", () => {
            const isOpen = !drawer.classList.contains("open");
            setMenuState(isOpen);
        });

        closeBtn.addEventListener("click", () => setMenuState(false));
        backdrop.addEventListener("click", () => setMenuState(false));
        allMobileLinks.forEach((link) => {
            link.addEventListener("click", () => setMenuState(false));
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 768 && drawer.classList.contains("open")) {
                setMenuState(false);
            }
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && drawer.classList.contains("open")) {
                setMenuState(false);
            }
        });
    }

    // 5. Smooth Scrolling for Anchor Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const navHeight = document.querySelector('.navbar').offsetHeight;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - navHeight;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }
        });
    });

    // 6. Blog Calendar Logic
    const calGrid = document.getElementById('calendar-days');
    if (calGrid) {
        let currentDate = new Date();
        let calMode = 'IN'; // 'IN' or 'US'
        const monthYearEl = document.getElementById('cal-month-year');
        
        const inEvents = {
            '10': [{title: 'GSTR-7 & GSTR-8 Filing', type: 'GST'}],
            '15': [{title: 'Advanced Tax Payment Q4', type: 'Income Tax'}, {title: 'PF & ESI Contribution', type: 'Payroll'}],
            '20': [{title: 'GSTR-3B Filing (Monthly)', type: 'GST'}],
            '31': [{title: 'Income Tax Return Deadline', type: 'Income Tax'}]
        };

        const usEvents = {
            '15': [
                {title: 'Individual Tax Return (Form 1040)', type: 'IRS', month: 3}, // April
                {title: 'FBAR Filing (FinCEN 114)', type: 'Treasury', month: 3},
                {title: 'Q1 Estimated Tax Payment', type: 'IRS', month: 3},
                {title: 'S-Corp/Partnership Return', type: 'IRS', month: 2}, // March
                {title: 'Q2 Estimated Tax Payment', type: 'IRS', month: 5}, // June
                {title: 'Q3 Estimated Tax Payment', type: 'IRS', month: 8}  // Sept
            ],
            '31': [
                {title: 'W-2 & 1099-NEC Deadline', type: 'IRS', month: 0} // Jan
            ]
        };

        function renderCalendar(date) {
            calGrid.innerHTML = '';
            const year = date.getFullYear();
            const month = date.getMonth();
            const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
            monthYearEl.textContent = `${monthNames[month]} ${year}`;

            const firstDay = new Date(year, month, 1).getDay();
            const daysInMonth = new Date(year, month + 1, 0).getDate();

            for (let i = 0; i < firstDay; i++) {
                calGrid.innerHTML += `<div></div>`;
            }

            for (let i = 1; i <= daysInMonth; i++) {
                const dayEl = document.createElement('div');
                dayEl.classList.add('cal-day');
                dayEl.textContent = i;
                
                let events = [];
                if (calMode === 'IN') {
                    events = inEvents[i.toString()] || [];
                } else {
                    const allUsEvents = usEvents[i.toString()] || [];
                    events = allUsEvents.filter(ev => ev.month === undefined || ev.month === month);
                }

                if (events.length > 0) {
                    dayEl.classList.add('has-event');
                }

                dayEl.addEventListener('click', () => {
                    document.querySelectorAll('.cal-day').forEach(d => d.classList.remove('active'));
                    dayEl.classList.add('active');
                    showEvents(i, monthNames[month], year, events);
                });

                calGrid.appendChild(dayEl);
            }
        }

        function showEvents(day, monthStr, year, events) {
            const detailsEl = document.getElementById('calendar-details');
            const dateEl = document.getElementById('cal-selected-date');
            const listEl = document.getElementById('cal-events-list');
            
            detailsEl.classList.remove('hidden');
            dateEl.textContent = `${monthStr} ${day}, ${year}`;
            listEl.innerHTML = '';
            
            if (events && events.length > 0) {
                events.forEach(ev => {
                    const li = document.createElement('li');
                    li.classList.add('due-date-item');
                    li.innerHTML = `<strong>${ev.type}</strong>: ${ev.title}`;
                    listEl.appendChild(li);
                });
            } else {
                listEl.innerHTML = `<li class="due-date-item" style="border-color: var(--text-muted)">No major compliance deadlines registered for this day.</li>`;
            }
        }

        renderCalendar(currentDate);

        document.getElementById('cal-prev').addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() - 1);
            renderCalendar(currentDate);
        });
        document.getElementById('cal-next').addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() + 1);
            renderCalendar(currentDate);
        });

        // Mode Switching
        const modeIn = document.getElementById('cal-mode-in');
        const modeUs = document.getElementById('cal-mode-us');

        if(modeIn && modeUs) {
            modeIn.addEventListener('click', () => {
                calMode = 'IN';
                modeIn.classList.add('active');
                modeIn.style.background = 'var(--primary-color)';
                modeIn.style.color = '#fff';
                modeUs.classList.remove('active');
                modeUs.style.background = 'transparent';
                modeUs.style.color = 'var(--text-main)';
                renderCalendar(currentDate);
            });
            modeUs.addEventListener('click', () => {
                calMode = 'US';
                modeUs.classList.add('active');
                modeUs.style.background = 'var(--primary-color)';
                modeUs.style.color = '#fff';
                modeIn.classList.remove('active');
                modeIn.style.background = 'transparent';
                modeIn.style.color = 'var(--text-main)';
                renderCalendar(currentDate);
            });
        }
    }

    // 7. AI Chatbot Widget Logic
    const chatbotToggle = document.getElementById('chatbot-toggle') || document.querySelector('.chatbot-widget');
    if (chatbotToggle) {
        // Build Chat UI
        const chatWindow = document.createElement('div');
        chatWindow.className = 'chat-window';
        chatWindow.innerHTML = `
            <div class="chat-header">
                <h3><i class="ph ph-robot"></i> Amvisors AI</h3>
                <button class="chat-close" id="chat-close"><i class="ph ph-x"></i></button>
            </div>
            <div class="chat-body" id="chat-body">
                <div class="msg msg-bot">Hello! I am the Amvisors AI assistant. How can I help you with Indian or US taxation today?</div>
                <div class="typing-indicator" id="chat-typing"><span></span><span></span><span></span></div>
            </div>
            <div class="chat-input-area">
                <input type="text" id="chat-input" placeholder="Ask about GST, US Taxes..." autocomplete="off" />
                <button class="chat-send" id="chat-send"><i class="ph ph-paper-plane-right"></i></button>
            </div>
        `;
        document.body.appendChild(chatWindow);

        const chatClose = document.getElementById('chat-close');
        const chatBody = document.getElementById('chat-body');
        const chatInput = document.getElementById('chat-input');
        const chatSend = document.getElementById('chat-send');
        const chatTyping = document.getElementById('chat-typing');

        chatbotToggle.removeAttribute('onclick'); 
        chatbotToggle.addEventListener('click', () => {
            chatWindow.classList.add('open');
            chatInput.focus();
        });

        chatClose.addEventListener('click', () => {
            chatWindow.classList.remove('open');
        });

        const GEMINI_API_KEY = "YOUR_API_KEY_HERE"; // Replace with actual API key later

        async function handleSend() {
            const text = chatInput.value.trim();
            if (!text) return;
            
            const userMsg = document.createElement('div');
            userMsg.className = 'msg msg-user';
            userMsg.textContent = text;
            chatBody.insertBefore(userMsg, chatTyping);
            chatInput.value = '';
            chatBody.scrollTop = chatBody.scrollHeight;

            if (GEMINI_API_KEY === "YOUR_API_KEY_HERE") {
                chatTyping.style.display = 'flex';
                setTimeout(() => {
                    chatTyping.style.display = 'none';
                    appendBotMessage("I am currently running in mock mode. Please enter your Gemini API Key in script.js to enable real AI responses.");
                }, 1000);
                return;
            }

            chatTyping.style.display = 'flex';
            chatBody.scrollTop = chatBody.scrollHeight;

            try {
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: "You are a specialized AI assistant for a firm named Amvisors, dealing with Indian and US Taxation. Respond concisely and professionally. User says: " + text }] }]
                    })
                });
                
                const data = await response.json();
                chatTyping.style.display = 'none';
                
                if (data.candidates && data.candidates.length > 0) {
                    const replyText = data.candidates[0].content.parts[0].text;
                    appendBotMessage(replyText);
                } else {
                    appendBotMessage("Sorry, I couldn't generate a response.");
                }
            } catch (error) {
                chatTyping.style.display = 'none';
                appendBotMessage("There was an error connecting to the AI service. " + error.message);
            }
        }

        function appendBotMessage(text) {
            const botMsg = document.createElement('div');
            botMsg.className = 'msg msg-bot';
            botMsg.innerHTML = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
            chatBody.insertBefore(botMsg, chatTyping);
            chatBody.scrollTop = chatBody.scrollHeight;
        }

        chatSend.addEventListener('click', handleSend);
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSend();
        });
    }

    // 8. Software Logo Carousel
    if (typeof Swiper !== 'undefined' && document.querySelector('.logo-swiper')) {
        new Swiper('.logo-swiper', {
            loop: true,
            speed: 700,
            centeredSlides: true,
            slideToClickedSlide: true,
            grabCursor: true,
            watchSlidesProgress: true,
            autoplay: {
                delay: 3000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true
            },
            pagination: {
                el: '.logo-carousel-wrapper .swiper-pagination',
                clickable: true
            },
            breakpoints: {
                0: {
                    slidesPerView: 1.2,
                    spaceBetween: 12
                },
                560: {
                    slidesPerView: 2.4,
                    spaceBetween: 14
                },
                768: {
                    slidesPerView: 3.4,
                    spaceBetween: 18
                },
                1024: {
                    slidesPerView: 5,
                    spaceBetween: 22
                }
            }
        });
    }

    // 9. Hero Slider Logic
    window.initHeroSlider = function() {
        const slides = document.querySelectorAll('.slide');
        if (slides.length > 0) {
            let currentSlide = 0;
            const nextBtn = document.querySelector('.next-btn');
            const prevBtn = document.querySelector('.prev-btn');
            const dots = document.querySelectorAll('.dot');
            let autoPlayInterval;

            function showSlide(index) {
                slides.forEach((slide, i) => {
                    slide.classList.remove('active');
                    if (dots[i]) dots[i].classList.remove('active');
                });
                slides[index].classList.add('active');
                if (dots[index]) dots[index].classList.add('active');
            }

            function nextSlide() {
                currentSlide = (currentSlide + 1) % slides.length;
                showSlide(currentSlide);
            }

            function prevSlide() {
                currentSlide = (currentSlide - 1 + slides.length) % slides.length;
                showSlide(currentSlide);
            }

            function startAutoPlay() {
                if (autoPlayInterval) clearInterval(autoPlayInterval);
                autoPlayInterval = setInterval(nextSlide, 7000);
            }

            function resetAutoPlay() {
                clearInterval(autoPlayInterval);
                startAutoPlay();
            }

            if (nextBtn) nextBtn.onclick = () => { nextSlide(); resetAutoPlay(); };
            if (prevBtn) prevBtn.onclick = () => { prevSlide(); resetAutoPlay(); };
            
            dots.forEach((dot, index) => {
                dot.onclick = () => {
                    currentSlide = index;
                    showSlide(currentSlide);
                    resetAutoPlay();
                };
            });

            startAutoPlay();
        }
    };

    window.initHeroSlider();

});

// 9. Consultation Form Logic (Professional AJAX Integration)
const consultForm = document.getElementById('consultation-form');
const formStatus = document.getElementById('form-status');
const formSubmit = document.getElementById('form-submit');

if (consultForm) {
    consultForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Show loading state
        formSubmit.disabled = true;
        formSubmit.textContent = 'Sending Request...';
        formStatus.style.display = 'block';
        formStatus.style.color = 'var(--text-muted)';
        formStatus.textContent = 'Processing your request...';

        const formData = new FormData(consultForm);
        const object = Object.fromEntries(formData);
        const json = JSON.stringify(object);

        try {
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: json
            });
            
            const result = await response.json();
            
            if (response.status === 200) {
                formStatus.style.color = '#27ae60';
                formStatus.textContent = 'Success! We have received your request and will contact you within 24 hours.';
                consultForm.reset();
            } else {
                console.log(result);
                formStatus.style.color = '#e74c3c';
                formStatus.textContent = result.message || 'Something went wrong. Please try again or email us directly.';
            }
        } catch (error) {
            console.log(error);
            formStatus.style.color = '#e74c3c';
            formStatus.textContent = 'Network error. Please check your connection and try again.';
        } finally {
            formSubmit.disabled = false;
            formSubmit.textContent = 'Request Consultation';
            setTimeout(() => {
                formStatus.style.display = 'none';
            }, 8000);
        }
    });
}


// 11. Magnetic Buttons (Premium UI Micro-interaction)
const magneticButtons = document.querySelectorAll('.btn-primary');
magneticButtons.forEach(btn => {
    btn.addEventListener('mousemove', function(e) {
        const position = btn.getBoundingClientRect();
        const x = e.clientX - position.left - position.width / 2;
        const y = e.clientY - position.top - position.height / 2;
        
        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    });
    
    btn.addEventListener('mouseout', function() {
        btn.style.transform = 'translate(0px, 0px)';
    });
});
