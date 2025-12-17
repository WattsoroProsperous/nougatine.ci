/* =============================================
   NOUGATINE - JavaScript
   Enhanced with smooth animations & better UX
   ============================================= */

document.addEventListener('DOMContentLoaded', function() {
    // Feature detection
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // =============================================
    // LOADER - Écran de chargement
    // =============================================
    const loader = document.getElementById('loader');
    const body = document.body;

    // Only add loading class if loader exists
    if (loader) {
        body.classList.add('loading');
    }

    // Images critiques à charger en priorité
    const criticalImages = document.querySelectorAll('.critical-image');
    let loadedCriticalImages = 0;
    const totalCriticalImages = criticalImages.length;

    function checkAllCriticalImagesLoaded() {
        loadedCriticalImages++;
        if (loadedCriticalImages >= totalCriticalImages) {
            hideLoader();
        }
    }

    function hideLoader() {
        // Minimum 1.5 secondes d'affichage du loader
        setTimeout(() => {
            loader.classList.add('hidden');
            body.classList.remove('loading');
            // Lancer le chargement progressif des autres images
            initLazyLoading();
        }, 1500);
    }

    // Charger les images critiques (only if loader exists)
    if (loader) {
        if (totalCriticalImages === 0) {
            hideLoader();
        } else {
            criticalImages.forEach(img => {
                if (img.complete) {
                    checkAllCriticalImagesLoaded();
                } else {
                    img.addEventListener('load', checkAllCriticalImagesLoaded);
                    img.addEventListener('error', checkAllCriticalImagesLoaded);
                }
            });
        }

        // Fallback: cacher le loader après 5 secondes max
        setTimeout(() => {
            if (!loader.classList.contains('hidden')) {
                hideLoader();
            }
        }, 5000);
    } else {
        // No loader, init lazy loading immediately
        initLazyLoading();
    }

    // =============================================
    // LAZY LOADING - Chargement progressif
    // =============================================
    function initLazyLoading() {
        const lazyImages = document.querySelectorAll('.lazy-image');

        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;

                        // Si data-src existe, l'utiliser, sinon garder le src actuel
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                        }

                        img.addEventListener('load', () => {
                            img.classList.add('loaded');
                        });

                        // Si l'image est déjà en cache
                        if (img.complete) {
                            img.classList.add('loaded');
                        }

                        observer.unobserve(img);
                    }
                });
            }, {
                rootMargin: '50px 0px',
                threshold: 0.1
            });

            lazyImages.forEach(img => {
                imageObserver.observe(img);
            });
        } else {
            // Fallback pour les navigateurs sans IntersectionObserver
            lazyImages.forEach(img => {
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                }
                img.classList.add('loaded');
            });
        }
    }

    // =============================================
    // NAVIGATION
    // =============================================
    const header = document.getElementById('header');
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const navDropdowns = document.querySelectorAll('.nav-dropdown');

    // Create mobile menu overlay
    let menuOverlay = document.querySelector('.menu-overlay');
    if (!menuOverlay) {
        menuOverlay = document.createElement('div');
        menuOverlay.className = 'menu-overlay';
        document.body.appendChild(menuOverlay);
    }

    // Toggle mobile menu
    function openMobileMenu() {
        if (navToggle) navToggle.classList.add('active');
        if (navMenu) navMenu.classList.add('active');
        if (menuOverlay) menuOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeMobileMenu() {
        if (navToggle) navToggle.classList.remove('active');
        if (navMenu) navMenu.classList.remove('active');
        if (menuOverlay) menuOverlay.classList.remove('active');
        document.body.style.overflow = '';
        // Close all dropdowns when menu closes
        navDropdowns.forEach(dropdown => {
            dropdown.classList.remove('active');
        });
    }

    // Mobile menu toggle click handler
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            if (navMenu.classList.contains('active')) {
                closeMobileMenu();
            } else {
                openMobileMenu();
            }
        });
    }

    // Close menu when clicking overlay
    menuOverlay.addEventListener('click', closeMobileMenu);

    // Close menu on link click (except dropdown toggle)
    navLinks.forEach(link => {
        if (!link.classList.contains('dropdown-toggle')) {
            link.addEventListener('click', () => {
                closeMobileMenu();
            });
        }
    });

    // Dropdown navigation (mobile)
    navDropdowns.forEach(dropdown => {
        const toggle = dropdown.querySelector('.dropdown-toggle');

        if (toggle) {
            toggle.addEventListener('click', function(e) {
                // Only handle on mobile
                if (window.innerWidth <= 768) {
                    e.preventDefault();
                    e.stopPropagation();

                    // Toggle active class
                    const isActive = dropdown.classList.contains('active');

                    // Close all dropdowns first
                    navDropdowns.forEach(other => {
                        other.classList.remove('active');
                    });

                    // If wasn't active, open this one
                    if (!isActive) {
                        dropdown.classList.add('active');
                    }
                }
            });
        }
    });

    // Close dropdown menu when clicking a dropdown item
    const dropdownLinks = document.querySelectorAll('.dropdown-menu a');
    dropdownLinks.forEach(link => {
        link.addEventListener('click', () => {
            closeMobileMenu();
        });
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.nav-dropdown') && window.innerWidth > 768) {
            navDropdowns.forEach(dropdown => {
                dropdown.classList.remove('active');
            });
        }
    });

    // Close mobile menu on resize to desktop
    window.addEventListener('resize', debounce(function() {
        if (window.innerWidth > 768 && navMenu.classList.contains('active')) {
            closeMobileMenu();
        }
    }, 250));

    // Header scroll effect
    function handleScroll() {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check on load

    // Active navigation link on scroll
    const sections = document.querySelectorAll('section[id]');

    function highlightNavLink() {
        const scrollY = window.pageYOffset;

        sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            const sectionTop = section.offsetTop - 150;
            const sectionId = section.getAttribute('id');
            const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

            if (navLink && scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navLinks.forEach(link => link.classList.remove('active'));
                navLink.classList.add('active');
            }
        });
    }

    window.addEventListener('scroll', highlightNavLink);

    // =============================================
    // MENU TABS
    // =============================================
    const tabBtns = document.querySelectorAll('.tab-btn');
    const menuContents = document.querySelectorAll('.menu-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.dataset.tab;

            // Update active button
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Update active content
            menuContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === targetTab) {
                    content.classList.add('active');
                    // Trigger lazy loading for newly visible images
                    const newImages = content.querySelectorAll('.lazy-image:not(.loaded)');
                    newImages.forEach(img => {
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                        }
                        img.classList.add('loaded');
                    });
                }
            });
        });
    });

    // =============================================
    // BACK TO TOP BUTTON
    // =============================================
    const backToTopBtn = document.getElementById('backToTop');

    function toggleBackToTop() {
        if (window.scrollY > 500) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    }

    window.addEventListener('scroll', toggleBackToTop);

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // =============================================
    // SMOOTH SCROLL
    // =============================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // =============================================
    // CONTACT FORM
    // =============================================
    const contactForm = document.getElementById('contactForm');

    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // Get form data
            const formData = new FormData(this);
            const name = formData.get('name');
            const email = formData.get('email');
            const phone = formData.get('phone');
            const message = formData.get('message');

            // Create WhatsApp message
            const whatsappMessage = `Bonjour Nougatine!%0A%0ANom: ${encodeURIComponent(name)}%0AEmail: ${encodeURIComponent(email)}%0ATéléphone: ${encodeURIComponent(phone || 'Non fourni')}%0A%0AMessage:%0A${encodeURIComponent(message)}`;

            // Open WhatsApp
            window.open(`https://wa.me/2250777777663?text=${whatsappMessage}`, '_blank');

            // Reset form
            this.reset();

            // Show success message
            alert('Merci! Vous allez être redirigé vers WhatsApp pour finaliser votre message.');
        });
    }

    // =============================================
    // SCROLL ANIMATIONS - Intersection Observer API
    // =============================================
    function initScrollAnimations() {
        const animatedElements = document.querySelectorAll('.service-card, .menu-item, .gallery-item, .location-card, .contact-item, .feature, .fidelity-grid > *');

        // Skip animations if user prefers reduced motion
        if (prefersReducedMotion) {
            animatedElements.forEach(el => {
                el.style.opacity = '1';
                el.style.transform = 'none';
            });
            return;
        }

        // Initialize elements with hidden state
        animatedElements.forEach((el, index) => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = `opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${index % 4 * 0.1}s, transform 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${index % 4 * 0.1}s`;
        });

        // Use Intersection Observer for better performance
        if ('IntersectionObserver' in window) {
            const observerOptions = {
                root: null,
                rootMargin: '0px 0px -50px 0px',
                threshold: 0.1
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                        observer.unobserve(entry.target);
                    }
                });
            }, observerOptions);

            animatedElements.forEach(el => observer.observe(el));
        } else {
            // Fallback for older browsers
            animatedElements.forEach(el => {
                el.style.opacity = '1';
                el.style.transform = 'none';
            });
        }
    }

    initScrollAnimations();

    // =============================================
    // GALLERY LIGHTBOX (Enhanced)
    // =============================================
    function initGalleryLightbox() {
        // Use event delegation on the gallery container for better performance
        const galleryGrid = document.querySelector('.gallery-grid');

        if (!galleryGrid) return;

        galleryGrid.addEventListener('click', function(e) {
            // Find the gallery item that was clicked
            const galleryItem = e.target.closest('.gallery-item');
            if (!galleryItem) return;

            // Get the image inside the gallery item
            const img = galleryItem.querySelector('img');
            if (!img) return;

            // Get the actual source (handle lazy loading)
            const imgSrc = img.src || img.dataset.src;
            const imgAlt = img.alt || 'Image Nougatine';

            // Create lightbox with animation
            const lightbox = document.createElement('div');
            lightbox.className = 'lightbox';
            lightbox.innerHTML = `
                <div class="lightbox-content">
                    <img src="${imgSrc}" alt="${imgAlt}">
                    <button class="lightbox-close" aria-label="Fermer">&times;</button>
                </div>
            `;

            // Styles for lightbox
            lightbox.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 10001;
                padding: 20px;
                cursor: pointer;
                transition: background 0.3s ease;
            `;

            const lightboxContent = lightbox.querySelector('.lightbox-content');
            lightboxContent.style.cssText = `
                position: relative;
                max-width: 90%;
                max-height: 90%;
                transform: scale(0.8);
                opacity: 0;
                transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease;
            `;

            const lightboxImg = lightbox.querySelector('img');
            lightboxImg.style.cssText = `
                max-width: 100%;
                max-height: 85vh;
                border-radius: 15px;
                box-shadow: 0 25px 80px rgba(0, 0, 0, 0.6);
                object-fit: contain;
                display: block;
            `;

            const closeBtn = lightbox.querySelector('.lightbox-close');
            closeBtn.style.cssText = `
                position: absolute;
                top: -50px;
                right: -10px;
                background: rgba(255, 255, 255, 0.1);
                border: 2px solid rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                color: white;
                font-size: 1.5rem;
                cursor: pointer;
                padding: 0;
                width: 44px;
                height: 44px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.3s ease;
            `;

            closeBtn.addEventListener('mouseenter', () => {
                closeBtn.style.background = 'rgba(255, 255, 255, 0.2)';
                closeBtn.style.transform = 'scale(1.1)';
            });

            closeBtn.addEventListener('mouseleave', () => {
                closeBtn.style.background = 'rgba(255, 255, 255, 0.1)';
                closeBtn.style.transform = 'scale(1)';
            });

            document.body.appendChild(lightbox);
            document.body.style.overflow = 'hidden';

            // Animate in after a small delay to ensure DOM is ready
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    lightbox.style.background = 'rgba(0, 0, 0, 0.95)';
                    lightboxContent.style.transform = 'scale(1)';
                    lightboxContent.style.opacity = '1';
                });
            });

            // Close lightbox with animation
            function closeLightbox() {
                lightbox.style.background = 'rgba(0, 0, 0, 0)';
                lightboxContent.style.transform = 'scale(0.8)';
                lightboxContent.style.opacity = '0';
                setTimeout(() => {
                    if (lightbox.parentNode) {
                        lightbox.remove();
                    }
                    document.body.style.overflow = '';
                }, 300);
                document.removeEventListener('keydown', escHandler);
            }

            lightbox.addEventListener('click', closeLightbox);
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                closeLightbox();
            });

            // Prevent closing when clicking on image
            lightboxImg.addEventListener('click', (e) => e.stopPropagation());

            // Close on escape key
            function escHandler(e) {
                if (e.key === 'Escape') {
                    closeLightbox();
                }
            }
            document.addEventListener('keydown', escHandler);
        });
    }

    initGalleryLightbox();

    // =============================================
    // PRELOAD CRITICAL IMAGES FOR BETTER UX
    // =============================================
    function preloadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = resolve;
            img.onerror = reject;
            img.src = src;
        });
    }

    // Preload hero and about images
    const criticalImageSrcs = [
        'assets/hero-bg.webp',
        'assets/about us.webp',
        'assets/logo tablette and desktop.webp'
    ];

    Promise.all(criticalImageSrcs.map(preloadImage))
        .then(() => console.log('Critical images preloaded'))
        .catch(() => console.log('Some images failed to preload'));

    // =============================================
    // UPDATE FOOTER YEAR AUTOMATICALLY
    // =============================================
    const yearElement = document.getElementById('currentYear');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    // =============================================
    // SMOOTH HOVER EFFECTS FOR INTERACTIVE ELEMENTS
    // =============================================
    const interactiveCards = document.querySelectorAll('.service-card, .location-card, .menu-item');
    interactiveCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.willChange = 'transform';
        });
        card.addEventListener('mouseleave', function() {
            this.style.willChange = 'auto';
        });
    });
});

// =============================================
// PERFORMANCE: Debounce function
// =============================================
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
