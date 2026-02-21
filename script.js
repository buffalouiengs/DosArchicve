const CONFIG = {
    EMAILJS_PUBLIC_KEY: '3kpxzWBvP4Rtut0lf',
    EMAILJS_SERVICE_ID: 'service_rohqrnj',
    EMAILJS_TEMPLATE_ID: 'template_qqbdyl7',
    GITHUB_USERNAME: 'buffalouiengs'
};

//NAV
document.addEventListener('DOMContentLoaded', function () {

    //STICKY NAV
    const topbar = document.getElementById('topbar');
    if (topbar) {
        window.addEventListener('scroll', () => {
            topbar.classList.toggle('scrolled', window.pageYOffset > 10);
        });
    }

    //BORGER
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('open');
            hamburger.classList.toggle('open');
        });
        // Close on nav-link click
        navMenu.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('open');
                hamburger.classList.remove('open');
            });
        });
    }

    //SCROLL TRANSITION
    const revealEls = document.querySelectorAll(
        '.project-card, .info-card, .mv-card, .skill-category, .hobby-card, .gallery-item, .testimonial-card, .github-card, .about-grid'
    );
    revealEls.forEach(el => el.classList.add('reveal'));

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));

    //SKILL BAR ANIMATION
    const skillBars = document.querySelectorAll('.skill-bar-fill');
    if (skillBars.length) {
        const barObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const targetWidth = entry.target.getAttribute('data-width') + '%';
                    setTimeout(() => { entry.target.style.width = targetWidth; }, 200);
                    barObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        skillBars.forEach(bar => barObserver.observe(bar));
    }

    //LIGHTBOX
    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
        const lbImage = lightbox.querySelector('.lb-image');
        const lbCaption = lightbox.querySelector('.lb-caption');
        const btnClose = lightbox.querySelector('.lb-close');
        const btnPrev = lightbox.querySelector('.lb-prev');
        const btnNext = lightbox.querySelector('.lb-next');

        let currentIdx = 0;
        let currentItems = [];

        const openLightbox = (items, idx) => {
            currentItems = items;
            currentIdx = idx;
            showItem();
            lightbox.classList.add('active');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            btnClose && btnClose.focus();
        };

        const closeLightbox = () => {
            lightbox.classList.remove('active');
            lightbox.setAttribute('aria-hidden', 'true');
            lbImage.src = '';
            lbCaption.innerHTML = '';
            document.body.style.overflow = '';
        };

        const showItem = () => {
            const item = currentItems[currentIdx];
            lbImage.src = item.src;
            lbImage.alt = item.alt || '';
            lbCaption.innerHTML = item.caption || '';
        };

        const showNext = () => { currentIdx = (currentIdx + 1) % currentItems.length; showItem(); };
        const showPrev = () => { currentIdx = (currentIdx - 1 + currentItems.length) % currentItems.length; showItem(); };

        //GALLERY
        const galleryItems = Array.from(document.querySelectorAll('.gallery-item img'));
        if (galleryItems.length) {
            const galleryData = galleryItems.map(img => ({ src: img.src, alt: img.alt, caption: img.alt }));
            galleryItems.forEach((img, i) => {
                img.style.cursor = 'pointer';
                img.addEventListener('click', () => openLightbox(galleryData, i));
            });
        }

        //PROJECTS FULL
        const projectCardsFull = Array.from(document.querySelectorAll('.project-card-full'));
        if (projectCardsFull.length) {
            const projectData = projectCardsFull.map(card => {
                const img = card.querySelector('img');
                const title = card.querySelector('h3')?.textContent || '';
                const desc = card.querySelector('p')?.textContent || '';
                return {
                    src: img?.src || '',
                    alt: title,
                    caption: `<h3>${title}</h3><p>${desc}</p>`
                };
            });
            projectCardsFull.forEach((card, i) => {
                const wrap = card.querySelector('.project-img-wrap');
                if (wrap) wrap.addEventListener('click', () => openLightbox(projectData, i));
            });
        }

        //PROJECT HOME
        const projectCards = Array.from(document.querySelectorAll('.projects-teaser .project-card'));
        if (projectCards.length) {
            const pcData = projectCards.map(card => {
                const img = card.querySelector('img');
                const title = card.querySelector('h3')?.textContent || '';
                const desc = card.querySelector('p')?.textContent || '';
                return { src: img?.src || '', alt: title, caption: `<h3>${title}</h3><p>${desc}</p>` };
            });
            projectCards.forEach((card, i) => {
                card.addEventListener('click', () => openLightbox(pcData, i));
            });
        }

        btnClose?.addEventListener('click', closeLightbox);
        btnNext?.addEventListener('click', showNext);
        btnPrev?.addEventListener('click', showPrev);
        lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
        document.addEventListener('keydown', e => {
            if (!lightbox.classList.contains('active')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') showNext();
            if (e.key === 'ArrowLeft') showPrev();
        });
    }

    //GITHUB 
    const githubContainer = document.getElementById('github-repos');
    if (githubContainer) {
        fetchGitHubRepos();
    }

    async function fetchGitHubRepos() {
        const container = document.getElementById('github-repos');
        try {
            const res = await fetch(
                `https://api.github.com/users/${CONFIG.GITHUB_USERNAME}/repos?sort=updated&per_page=6&type=public`,
                { headers: { 'Accept': 'application/vnd.github.v3+json' } }
            );

            if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);
            const repos = await res.json();

            if (!repos || repos.length === 0) {
                container.innerHTML = '<p class="github-loading">No public repositories found.</p>';
                return;
            }

            container.innerHTML = repos.map(repo => `
                <div class="github-card reveal">
                    <a href="${repo.html_url}" target="_blank" rel="noopener">
                        <div class="github-card-name">${escapeHtml(repo.name)}</div>
                        <div class="github-card-desc">${escapeHtml(repo.description || 'No description available.')}</div>
                        <div class="github-card-meta">
                            ${repo.language ? `<span class="github-meta-item">● ${escapeHtml(repo.language)}</span>` : ''}
                            <span class="github-meta-item">★ ${repo.stargazers_count}</span>
                            <span class="github-meta-item">⑂ ${repo.forks_count}</span>
                        </div>
                    </a>
                </div>
            `).join('');

            // Re-apply reveal animation to new cards
            container.querySelectorAll('.reveal').forEach(el => {
                const obs = new IntersectionObserver(entries => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) { entry.target.classList.add('visible'); obs.unobserve(entry.target); }
                    });
                }, { threshold: 0.1 });
                obs.observe(el);
            });

        } catch (err) {
            console.warn('GitHub API:', err.message);
            // Graceful fallback — show placeholder cards
            container.innerHTML = `
                <div class="github-card">
                    <div class="github-card-name">portfolio-website</div>
                    <div class="github-card-desc">Personal portfolio website built with HTML, CSS, and JavaScript.</div>
                    <div class="github-card-meta"><span class="github-meta-item">● HTML</span><span class="github-meta-item">★ 0</span></div>
                </div>
                <div class="github-card">
                    <div class="github-card-name">paskil-app</div>
                    <div class="github-card-desc">Community-centered mobile application for local barangay events.</div>
                    <div class="github-card-meta"><span class="github-meta-item">● JavaScript</span><span class="github-meta-item">★ 0</span></div>
                </div>
                <div class="github-card">
                    <div class="github-card-name">figma-prototypes</div>
                    <div class="github-card-desc">Collection of web and mobile application prototypes.</div>
                    <div class="github-card-meta"><span class="github-meta-item">● Figma</span><span class="github-meta-item">★ 0</span></div>
                </div>
                <p style="color:var(--light-grey);font-size:0.8rem;grid-column:1/-1;text-align:center;margin-top:0.5rem;">Live GitHub data unavailable — showing sample. Add your GitHub username in CONFIG to connect.</p>
            `;
        }
    }


    //EMAILJS
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {

        // Initialize EmailJS
        if (typeof emailjs !== 'undefined') {
            emailjs.init(CONFIG.EMAILJS_PUBLIC_KEY);
        }

        contactForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const nameEl = document.getElementById('c-name');
            const emailEl = document.getElementById('c-email');
            const subjectEl = document.getElementById('c-subject');
            const messageEl = document.getElementById('c-message');
            const alert = document.getElementById('contact-alert');
            const submitBtn = document.getElementById('contact-submit');
            const btnText = submitBtn.querySelector('.btn-text');
            const btnSpinner = submitBtn.querySelector('.btn-spinner');

            // Clear previous errors
            clearErrors(['err-name', 'err-email', 'err-subject', 'err-message']);
            [nameEl, emailEl, subjectEl, messageEl].forEach(el => el.classList.remove('error'));
            alert.style.display = 'none';

            // Validate
            let valid = true;
            if (!nameEl.value.trim()) { showError('err-name', 'Name is required.'); nameEl.classList.add('error'); valid = false; }
            if (!emailEl.value.trim()) { showError('err-email', 'Email is required.'); emailEl.classList.add('error'); valid = false; }
            else if (!isValidEmail(emailEl.value.trim())) { showError('err-email', 'Enter a valid email address.'); emailEl.classList.add('error'); valid = false; }
            if (!subjectEl.value.trim()) { showError('err-subject', 'Subject is required.'); subjectEl.classList.add('error'); valid = false; }
            if (!messageEl.value.trim()) { showError('err-message', 'Message is required.'); messageEl.classList.add('error'); valid = false; }
            else if (messageEl.value.trim().length < 10) { showError('err-message', 'Message must be at least 10 characters.'); messageEl.classList.add('error'); valid = false; }

            if (!valid) return;

            // Submit
            btnText.style.display = 'none';
            btnSpinner.style.display = 'inline';
            submitBtn.disabled = true;

            const formData = {
                from_name: nameEl.value.trim(),
                reply_to: emailEl.value.trim(),
                subject: subjectEl.value.trim(),
                message: messageEl.value.trim(),
                to_name: 'Louie Fernandez'
            };

            try {
                // Try EmailJS first
                if (typeof emailjs !== 'undefined' && CONFIG.EMAILJS_SERVICE_ID !== 'YOUR_EMAILJS_SERVICE_ID') {
                    await emailjs.send(CONFIG.EMAILJS_SERVICE_ID, CONFIG.EMAILJS_TEMPLATE_ID, formData);
                } else {
                    // Simulation: store locally and wait 1s to mimic API call
                    await simulateDelay(1000);
                    const sent = JSON.parse(localStorage.getItem('da_contact_messages') || '[]');
                    sent.push({ ...formData, timestamp: new Date().toISOString() });
                    localStorage.setItem('da_contact_messages', JSON.stringify(sent));
                }

                showAlert('contact-alert', 'success', '✓ Message sent! I\'ll get back to you soon.');
                contactForm.reset();

            } catch (err) {
                console.error('Contact form error:', err);
                showAlert('contact-alert', 'error', '✗ Something went wrong. Please try again or email directly.');
            } finally {
                btnText.style.display = 'inline';
                btnSpinner.style.display = 'none';
                submitBtn.disabled = false;
            }
        });
    }

    //TESTIMONIALS

    // Star rating interaction
    const starRating = document.getElementById('star-rating');
    const ratingInput = document.getElementById('t-rating');
    if (starRating) {
        const stars = starRating.querySelectorAll('.star');
        let selectedRating = 5; // Default to 5 stars
        ratingInput.value = selectedRating;
        stars.forEach((s, i) => s.classList.toggle('active', i < selectedRating));

        stars.forEach(star => {
            star.addEventListener('mouseenter', () => {
                const val = parseInt(star.getAttribute('data-val'));
                stars.forEach((s, i) => s.classList.toggle('active', i < val));
            });
            star.addEventListener('mouseleave', () => {
                stars.forEach((s, i) => s.classList.toggle('active', i < selectedRating));
            });
            star.addEventListener('click', () => {
                selectedRating = parseInt(star.getAttribute('data-val'));
                ratingInput.value = selectedRating;
                stars.forEach((s, i) => s.classList.toggle('active', i < selectedRating));
            });
        });
    }

    //TESTIMONIAL FORM SUBMISSION
    const testimonialForm = document.getElementById('testimonial-form');
    if (testimonialForm) {
        testimonialForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const nameEl = document.getElementById('t-name');
            const roleEl = document.getElementById('t-role');
            const messageEl = document.getElementById('t-message');
            const ratingVal = parseInt(document.getElementById('t-rating').value);
            const alert = document.getElementById('testimonial-alert');
            const submitBtn = document.getElementById('testimonial-submit');
            const btnText = submitBtn.querySelector('.btn-text');
            const btnSpinner = submitBtn.querySelector('.btn-spinner');

            clearErrors(['err-tname', 'err-trating', 'err-tmessage']);
            [nameEl, messageEl].forEach(el => el.classList.remove('error'));
            alert.style.display = 'none';

            // Validate
            let valid = true;
            if (!nameEl.value.trim()) { showError('err-tname', 'Name is required.'); nameEl.classList.add('error'); valid = false; }
            if (!ratingVal || ratingVal < 1) { showError('err-trating', 'Please select a rating.'); valid = false; }
            if (!messageEl.value.trim()) { showError('err-tmessage', 'Testimonial message is required.'); messageEl.classList.add('error'); valid = false; }
            else if (messageEl.value.trim().length < 10) { showError('err-tmessage', 'Testimonial must be at least 10 characters.'); messageEl.classList.add('error'); valid = false; }

            if (!valid) return;

            btnText.style.display = 'none';
            btnSpinner.style.display = 'inline';
            submitBtn.disabled = true;

            // Simulate API delay (saves to localStorage as database simulation)
            await simulateDelay(800);

            const testimonial = {
                id: Date.now(),
                name: nameEl.value.trim(),
                role: roleEl.value.trim() || 'Visitor',
                rating: ratingVal,
                message: messageEl.value.trim(),
                timestamp: new Date().toISOString()
            };

            const existing = JSON.parse(localStorage.getItem('da_testimonials') || '[]');
            existing.unshift(testimonial);
            localStorage.setItem('da_testimonials', JSON.stringify(existing));

            showAlert('testimonial-alert', 'success', '✓ Thank you! Your testimonial has been submitted.');
            testimonialForm.reset();
            document.querySelectorAll('.star').forEach(s => s.classList.remove('active'));
            if (ratingInput) ratingInput.value = '0';

            // Reload testimonials display
            loadTestimonialsDisplay();

            btnText.style.display = 'inline';
            btnSpinner.style.display = 'none';
            submitBtn.disabled = false;
        });
    }

    // Load testimonials display (contact page)
    loadTestimonialsDisplay();

    // Load testimonials on homepage teaser
    loadTestimonialsTeaser();


    function loadTestimonialsDisplay() {
        const container = document.getElementById('testimonials-display');
        if (!container) return;
        const testimonials = getTestimonials();
        if (!testimonials.length) {
            container.innerHTML = '<p style="color:var(--mid-grey);font-size:0.9rem;">No testimonials yet. Be the first to submit one!</p>';
            return;
        }
        container.innerHTML = testimonials.map(t => renderTestimonialCard(t)).join('');
    }

    function loadTestimonialsTeaser() {
        const container = document.getElementById('testimonials-list');
        if (!container) return;
        const testimonials = getTestimonials().slice(0, 3);
        if (!testimonials.length) {
            //SAMPLE TESTIMONIALS
            container.innerHTML = `
                <div class="testimonial-card">
                    <div class="testimonial-stars">★★★★★</div>
                    <div class="testimonial-text">"Louie is an incredibly talented developer. His attention to detail and creative approach made our project stand out."</div>
                    <div class="testimonial-author">
                        <div class="testimonial-avatar">JR</div>
                        <div><div class="testimonial-name">James Reyes</div><div class="testimonial-role">Classmate</div></div>
                    </div>
                </div>
                <div class="testimonial-card">
                    <div class="testimonial-stars">★★★★★</div>
                    <div class="testimonial-text">"Working with Louie was a great experience. He brings fresh ideas and a strong work ethic to every project."</div>
                    <div class="testimonial-author">
                        <div class="testimonial-avatar">AM</div>
                        <div><div class="testimonial-name">Ana Morales</div><div class="testimonial-role">Instructor</div></div>
                    </div>
                </div>
                <div class="testimonial-card">
                    <div class="testimonial-stars">★★★★☆</div>
                    <div class="testimonial-text">"Impressive 3D design work — precise, clean, and delivered ahead of schedule. Highly recommend!"</div>
                    <div class="testimonial-author">
                        <div class="testimonial-avatar">CP</div>
                        <div><div class="testimonial-name">Carlo Perez</div><div class="testimonial-role">Client</div></div>
                    </div>
                </div>
            `;
            return;
        }
        container.innerHTML = testimonials.map(t => renderTestimonialCard(t)).join('');
    }

    function getTestimonials() {
        try {
            const stored = JSON.parse(localStorage.getItem('da_testimonials') || '[]');
            if (stored.length > 0) return stored;
            // Default testimonials
            return [
                {
                    name: 'James Reyes',
                    role: 'Classmate',
                    rating: 5,
                    message: 'Louie is an incredibly talented developer. His attention to detail and creative approach made our project stand out.',
                    timestamp: Date.now() - 86400000 * 7 // 7 days ago
                },
                {
                    name: 'Ana Morales',
                    role: 'Instructor',
                    rating: 5,
                    message: 'Working with Louie was a great experience. He brings fresh ideas and a strong work ethic to every project.',
                    timestamp: Date.now() - 86400000 * 5
                },
                {
                    name: 'Carlo Perez',
                    role: 'Client',
                    rating: 4,
                    message: 'Impressive 3D design work — precise, clean, and delivered ahead of schedule. Highly recommend!',
                    timestamp: Date.now() - 86400000 * 3
                }
            ];
        }
        catch { return []; }
    }

    function renderTestimonialCard(t) {
        const stars = '★'.repeat(t.rating) + '☆'.repeat(5 - t.rating);
        const initials = t.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
        return `
            <div class="testimonial-card reveal visible">
                <div class="testimonial-stars">${stars}</div>
                <div class="testimonial-text">"${escapeHtml(t.message)}"</div>
                <div class="testimonial-author">
                    <div class="testimonial-avatar">${initials}</div>
                    <div>
                        <div class="testimonial-name">${escapeHtml(t.name)}</div>
                        <div class="testimonial-role">${escapeHtml(t.role)}</div>
                    </div>
                </div>
            </div>
        `;
    }

    function showError(id, msg) {
        const el = document.getElementById(id);
        if (el) el.textContent = msg;
    }

    function clearErrors(ids) {
        ids.forEach(id => { const el = document.getElementById(id); if (el) el.textContent = ''; });
    }

    function showAlert(id, type, msg) {
        const el = document.getElementById(id);
        if (!el) return;
        el.className = `form-alert ${type}`;
        el.textContent = msg;
        el.style.display = 'block';
        setTimeout(() => { el.style.display = 'none'; }, 7000);
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function escapeHtml(str) {
        return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    function simulateDelay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    //SMOOTH SCROLL
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        });
    });

    //PROJECT BUTTONS
    document.querySelectorAll('.cta-btn-scroll').forEach(btn => {
        btn.addEventListener('click', () => {
            const el = document.querySelector('#projects');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
        });
    });

}); 
