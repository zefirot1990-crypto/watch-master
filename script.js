document.addEventListener('DOMContentLoaded', () => {
    const overlay = document.getElementById('botOverlay');
    const openBtns = [
        document.getElementById('openBot'),
        document.getElementById('heroBtn'),
        document.getElementById('fab'),
        document.getElementById('promoBot')
    ];
    const closeBtn = document.getElementById('botClose');
    const burger = document.getElementById('burger');
    const nav = document.querySelector('.nav');

    function openBot() {
        overlay.classList.add('active');
        window.watchBot.start();
    }

    function closeBot() {
        overlay.classList.remove('active');
    }

    openBtns.forEach(btn => {
        if (btn) btn.addEventListener('click', (e) => {
            e.preventDefault();
            openBot();
        });
    });

    closeBtn.addEventListener('click', closeBot);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeBot();
    });

    // Burger menu
    burger.addEventListener('click', () => {
        nav.classList.toggle('active');
    });

    // Close nav on link click
    nav.querySelectorAll('a:not(.btn-nav)').forEach(link => {
        link.addEventListener('click', () => nav.classList.remove('active'));
    });

    // Header scroll effect
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        header.style.borderBottomColor = window.scrollY > 50
            ? 'rgba(198, 169, 98, 0.2)'
            : 'rgba(198, 169, 98, 0.1)';
    });

    // Scroll reveal animations
    const reveals = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.15 });

    reveals.forEach(el => observer.observe(el));
});
