// تحميل المكونات المشتركة وتشغيل التحسينات البصرية
async function loadComponent(url, targetId) {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`${url} not found`);

        const target = document.getElementById(targetId);
        if (target) target.innerHTML = await response.text();
        return true;
    } catch (error) {
        console.log(`تعذر تحميل ${url}:`, error.message);
        return false;
    }
}

function markRevealTargets() {
    const selectors = [
        'main > section',
        '.page-header-unified',
        '.home-section-wrapper',
        '.content-section',
        '.cta-section',
        '.price-section',
        '.products-card',
        '.service-item',
        '.feature-card',
        '.gallery-card',
        '.video-responsive-card',
        '.review-card',
        '.info-card',
        '.why-us-card',
        '.ftth-card',
        '.hours-card',
        '.step-card'
    ];

    const targets = [...new Set(selectors.flatMap((selector) => [
        ...document.querySelectorAll(selector)
    ]))];

    targets.forEach((element, index) => {
        if (element.dataset.revealReady === 'true') return;
        element.classList.add('reveal-on-scroll');
        element.style.setProperty('--reveal-delay', `${Math.min(index % 5, 4) * 70}ms`);
        element.dataset.revealReady = 'true';
    });

    return targets;
}

function initScrollReveal() {
    const targets = markRevealTargets();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || !('IntersectionObserver' in window)) {
        targets.forEach((element) => element.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            currentObserver.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

    targets.forEach((element) => observer.observe(element));
}

async function loadLayout() {
    const headerLoaded = loadComponent('header.html', 'header-placeholder').then(() => {
        const headerPlaceholder = document.getElementById('header-placeholder');
        if (headerPlaceholder?.firstElementChild) {
            headerPlaceholder.firstElementChild.id = 'page-header';
        }

        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        document.querySelectorAll('.main-nav a').forEach((link) => {
            if (link.getAttribute('href') === currentPage) link.classList.add('active');
        });
    });

    const footerLoaded = loadComponent('footer.html', 'footer-container').then(() => {
        const footerContainer = document.getElementById('footer-container');
        if (footerContainer?.firstElementChild) {
            footerContainer.firstElementChild.id = 'page-footer';
        }
    });

    await Promise.all([headerLoaded, footerLoaded]);
    initScrollReveal();
}

document.addEventListener('DOMContentLoaded', loadLayout);
