/* =============================================
   NOUGATINE - Traiteur JavaScript
   Page-specific functionality (navigation handled by script.js)
   ============================================= */

document.addEventListener('DOMContentLoaded', function() {

    // Fix: Remove loading class if no loader exists
    const loader = document.getElementById('loader');
    if (!loader) {
        document.body.classList.remove('loading');
    }

    // NOTE: Mobile navigation is handled entirely by script.js
    // Do NOT add duplicate event listeners here

    // Back to top button
    const backToTopBtn = document.getElementById('backToTop');

    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const offset = 80;
                    const position = target.getBoundingClientRect().top + window.pageYOffset - offset;
                    window.scrollTo({ top: position, behavior: 'smooth' });
                }
            }
        });
    });

    // Lazy load images
    const images = document.querySelectorAll('img');

    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.style.opacity = '1';
                    imageObserver.unobserve(img);
                }
            });
        }, { rootMargin: '50px' });

        images.forEach(img => {
            img.style.opacity = '0';
            img.style.transition = 'opacity 0.4s ease';

            if (img.complete) {
                img.style.opacity = '1';
            } else {
                imageObserver.observe(img);
                img.addEventListener('load', () => {
                    img.style.opacity = '1';
                });
            }
        });
    }
});
