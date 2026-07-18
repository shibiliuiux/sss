/* ==========================================================================
   Bitnium AI — Main JavaScript Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initParticleCanvas();
    initNavbar();
    initMobileNav();
    initHeroSlider();
    initScrollReveal();
    initCounterAnimation();
    initTestimonialsSlider();
    initContactForm();
    initNewsletterForm();
    initScrollTopButton();
});

/* ==========================================================================
   1. PARTICLE CANVAS BACKGROUND
   ========================================================================== */
function initParticleCanvas() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    let raf;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        createParticles();
    }

    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.size = Math.random() * 1.8 + 0.5;
            this.alpha = Math.random() * 0.5 + 0.2;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(142,202,65, ${this.alpha})`;
            ctx.fill();
        }
    }

    function createParticles() {
        const count = Math.min(Math.floor(canvas.width * canvas.height / 12000), 100);
        particles = Array.from({
            length: count
        }, () => new Particle());
    }

    function drawConnections() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 100) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(142,202,65, ${(1 - dist / 100) * 0.08})`;
                    ctx.lineWidth = 0.6;
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        drawConnections();
        raf = requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    resize();
    animate();
}

/* ==========================================================================
   2. NAVBAR SCROLL BEHAVIOR
   ========================================================================== */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    const handleScroll = () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
        // Show scroll top button
        const scrollTopBtn = document.getElementById('scroll-top-btn');
        if (scrollTopBtn) {
            scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
        }
    };

    window.addEventListener('scroll', handleScroll, {
        passive: true
    });
    handleScroll();
}

/* ==========================================================================
   3. MOBILE NAV DRAWER
   ========================================================================== */
function initMobileNav() {
    const hamburger = document.getElementById('hamburger-btn');
    const drawer = document.getElementById('mobile-drawer');
    if (!hamburger || !drawer) return;

    let open = false;

    function toggle() {
        open = !open;
        hamburger.classList.toggle('open', open);
        hamburger.setAttribute('aria-expanded', String(open));

        if (open) {
            drawer.style.display = 'block';
            drawer.style.maxHeight = '0';
            // Trigger reflow
            drawer.offsetHeight;
            drawer.style.maxHeight = drawer.scrollHeight + 'px';
        } else {
            drawer.style.maxHeight = '0';
            setTimeout(() => {
                if (!open) drawer.style.display = 'none';
            }, 400);
        }
    }

    hamburger.addEventListener('click', toggle);

    // Close on link click
    drawer.querySelectorAll('.mobile-nav-link, .btn').forEach(link => {
        link.addEventListener('click', () => {
            if (open) toggle();
        });
    });

    // Close on resize past tablet breakpoint
    window.addEventListener('resize', () => {
        if (window.innerWidth > 1024 && open) toggle();
    });

    // Init: hide drawer
    drawer.style.display = 'none';
    drawer.style.maxHeight = '0';
    drawer.style.overflow = 'hidden';
    drawer.style.transition = 'max-height 0.4s cubic-bezier(0.16,1,0.3,1)';
}

/* ==========================================================================
   4. HERO SLIDER
   ========================================================================== */
function initHeroSlider() {
    const slider = document.getElementById('hero-slider');
    const slides = slider ? slider.querySelectorAll('.hero-slide') : [];
    const dots = document.querySelectorAll('.hero-dot');
    const prevBtn = document.getElementById('hero-prev');
    const nextBtn = document.getElementById('hero-next');

    if (!slides.length) return;

    let currentSlide = 0;
    let autoTimer;
    const INTERVAL = 6000;

    function showSlide(index) {
        slides[currentSlide].classList.remove('active');
        dots[currentSlide] ? .classList.remove('active');

        currentSlide = (index + slides.length) % slides.length;

        slides[currentSlide].classList.add('active');
        dots[currentSlide] ? .classList.add('active');
    }

    function next() {
        showSlide(currentSlide + 1);
        resetAuto();
    }

    function prev() {
        showSlide(currentSlide - 1);
        resetAuto();
    }

    function startAuto() {
        autoTimer = setInterval(next, INTERVAL);
    }

    function resetAuto() {
        clearInterval(autoTimer);
        startAuto();
    }

    prevBtn ? .addEventListener('click', prev);
    nextBtn ? .addEventListener('click', next);

    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            showSlide(i);
            resetAuto();
        });
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') prev();
        if (e.key === 'ArrowRight') next();
    });

    // Touch swipe
    let touchStartX = 0;
    slider.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].clientX;
    }, {
        passive: true
    });
    slider.addEventListener('touchend', e => {
        const dx = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(dx) > 50) {
            dx > 0 ? next() : prev();
        }
    });

    startAuto();
}

/* ==========================================================================
   5. SCROLL REVEAL (IntersectionObserver)
   ========================================================================== */
function initScrollReveal() {
    const elements = document.querySelectorAll('.reveal, .reveal-right');
    if (!elements.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        rootMargin: '0px 0px -80px 0px',
        threshold: 0.1
    });

    elements.forEach(el => observer.observe(el));
}

/* ==========================================================================
   6. COUNTER ANIMATION (Stats Section)
   ========================================================================== */
function initCounterAnimation() {
    const counters = document.querySelectorAll('.stat-number');
    if (!counters.length) return;

    let triggered = false;

    function animateCounter(el) {
        const target = parseFloat(el.dataset.target);
        const decimal = el.dataset.decimal || '';
        const duration = 2000;
        const start = performance.now();

        function step(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 4); // ease-out-quart
            const value = target * eased;

            el.textContent = decimal ?
                Math.floor(value) + decimal :
                Math.floor(value);

            if (progress < 1) requestAnimationFrame(step);
        }

        requestAnimationFrame(step);
    }

    const statsSection = document.getElementById('stats');
    if (!statsSection) return;

    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !triggered) {
            triggered = true;
            counters.forEach(c => animateCounter(c));
            observer.disconnect();
        }
    }, {
        threshold: 0.4
    });

    observer.observe(statsSection);
}

/* ==========================================================================
   7. TESTIMONIALS SLIDER
   ========================================================================== */
function initTestimonialsSlider() {
    const track = document.getElementById('testimonials-track');
    const prevBtn = document.getElementById('testi-prev');
    const nextBtn = document.getElementById('testi-next');
    const dotsWrap = document.getElementById('testi-dots');

    if (!track) return;

    const cards = track.querySelectorAll('.testimonial-card');
    let current = 0;
    let autoTimer;

    // Build dots
    cards.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'testi-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Testimonial ${i + 1}`);
        dot.id = `testi-dot-${i}`;
        dot.addEventListener('click', () => {
            goTo(i);
            resetAuto();
        });
        dotsWrap ? .appendChild(dot);
    });

    function getPerPage() {
        if (window.innerWidth < 768) return 1;
        if (window.innerWidth < 1024) return 2;
        return 3;
    }

    function goTo(index) {
        const perPage = getPerPage();
        const maxIndex = cards.length - perPage;
        current = Math.max(0, Math.min(index, maxIndex));

        const cardWidth = cards[0].offsetWidth;
        const gap = 24;
        track.style.transform = `translateX(-${current * (cardWidth + gap)}px)`;

        // Update dots
        dotsWrap ? .querySelectorAll('.testi-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === current);
        });
    }

    function next() {
        goTo(current + 1);
        resetAuto();
    }

    function prev() {
        goTo(current - 1);
        resetAuto();
    }

    function startAuto() {
        autoTimer = setInterval(() => {
            const perPage = getPerPage();
            if (current >= cards.length - perPage) {
                goTo(0);
            } else {
                next();
            }
        }, 5000);
    }

    function resetAuto() {
        clearInterval(autoTimer);
        startAuto();
    }

    prevBtn ? .addEventListener('click', prev);
    nextBtn ? .addEventListener('click', next);

    // Touch support
    let startX = 0;
    track.addEventListener('touchstart', e => {
        startX = e.changedTouches[0].clientX;
    }, {
        passive: true
    });
    track.addEventListener('touchend', e => {
        const dx = startX - e.changedTouches[0].clientX;
        if (Math.abs(dx) > 50) dx > 0 ? next() : prev();
    });

    window.addEventListener('resize', () => {
        goTo(0);
    });

    startAuto();
}

/* ==========================================================================
   8. CONTACT FORM HANDLER
   ========================================================================== */
function initContactForm() {
    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('form-feedback');
    const submitBtn = document.getElementById('form-submit-btn');

    if (!form || !feedback) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('f-name') ? .value.trim();

        // Loading state
        const span = submitBtn.querySelector('span');
        const originalText = span.textContent;
        submitBtn.disabled = true;
        span.textContent = 'Sending...';

        // Simulate async send
        setTimeout(() => {
            form.reset();
            submitBtn.disabled = false;
            span.textContent = originalText;

            feedback.className = 'form-feedback success';
            feedback.textContent = `✓ Message received, ${name}! Our team will respond within 24 hours.`;
            feedback.style.display = 'block';

            setTimeout(() => {
                feedback.style.display = 'none';
            }, 6000);
        }, 1800);
    });
}

/* ==========================================================================
   9. NEWSLETTER FORM
   ========================================================================== */
function initNewsletterForm() {
    const form = document.getElementById('newsletter-form');
    const feedback = document.getElementById('newsletter-feedback');

    if (!form || !feedback) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('newsletter-email') ? .value;
        form.reset();

        feedback.textContent = `✓ Subscribed! Updates will be sent to ${email}`;
        feedback.style.display = 'block';

        setTimeout(() => {
            feedback.style.display = 'none';
        }, 4000);
    });
}

/* ==========================================================================
   10. SCROLL TO TOP
   ========================================================================== */
function initScrollTopButton() {
    const btn = document.getElementById('scroll-top-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}