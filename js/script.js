/* =================================================================
   TransLinquier — JavaScript (vanilla, sans dépendance)
   Modules :
     1. Header au scroll
     2. Menu mobile (burger)
     3. Animations d'apparition au scroll (reveal)
     4. FAQ accordéon
     5. Bouton retour en haut
     6. Validation du formulaire de contact
================================================================= */

(function () {
    'use strict';

    /* -------------------------------------------------------------
       1. HEADER : ajoute une classe au scroll pour le fond translucide
    ------------------------------------------------------------- */
    const header = document.getElementById('header');
    const onScrollHeader = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    onScrollHeader();
    window.addEventListener('scroll', onScrollHeader, { passive: true });


    /* -------------------------------------------------------------
       2. MENU MOBILE (burger)
    ------------------------------------------------------------- */
    const navToggle = document.getElementById('navToggle');
    const navLinks  = document.getElementById('navLinks');

    const closeMenu = () => {
        navLinks.classList.remove('is-open');
        navToggle.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
        const open = navLinks.classList.toggle('is-open');
        navToggle.classList.toggle('is-open', open);
        navToggle.setAttribute('aria-expanded', String(open));
    });

    // Ferme le menu après un clic sur un lien (navigation interne)
    navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMenu);
    });


    /* -------------------------------------------------------------
       3. ANIMATIONS D'APPARITION (IntersectionObserver)
    ------------------------------------------------------------- */
    const revealEls = document.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target); // on n'anime qu'une fois
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

        revealEls.forEach((el) => revealObserver.observe(el));
    } else {
        // Repli : tout afficher si l'API n'est pas supportée
        revealEls.forEach((el) => el.classList.add('is-visible'));
    }


    /* -------------------------------------------------------------
       4. FAQ ACCORDÉON
    ------------------------------------------------------------- */
    const faqItems = document.querySelectorAll('.faq__item');

    faqItems.forEach((item) => {
        const question = item.querySelector('.faq__question');
        const answer   = item.querySelector('.faq__answer');

        question.addEventListener('click', () => {
            const isOpen = item.classList.contains('is-open');

            // Ferme tous les autres (comportement accordéon classique)
            faqItems.forEach((other) => {
                if (other !== item) {
                    other.classList.remove('is-open');
                    other.querySelector('.faq__answer').style.maxHeight = null;
                    other.querySelector('.faq__question').setAttribute('aria-expanded', 'false');
                }
            });

            // Bascule l'élément cliqué
            item.classList.toggle('is-open', !isOpen);
            question.setAttribute('aria-expanded', String(!isOpen));
            answer.style.maxHeight = isOpen ? null : answer.scrollHeight + 'px';
        });
    });


    /* -------------------------------------------------------------
       5. BOUTON RETOUR EN HAUT
    ------------------------------------------------------------- */
    const toTop = document.getElementById('toTop');
    const onScrollToTop = () => {
        toTop.classList.toggle('is-visible', window.scrollY > 600);
    };
    window.addEventListener('scroll', onScrollToTop, { passive: true });
    toTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });


    /* -------------------------------------------------------------
       6. VALIDATION DU FORMULAIRE DE CONTACT
    ------------------------------------------------------------- */
    const form    = document.getElementById('contactForm');
    const success = document.getElementById('formSuccess');

    // Règles de validation par champ
    const validators = {
        name:    (v) => v.trim().length >= 2 || 'Veuillez indiquer votre nom complet.',
        phone:   (v) => /^[+0-9 ().-]{8,}$/.test(v.trim()) || 'Numéro de téléphone invalide.',
        email:   (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Adresse email invalide.',
        type:    (v) => v !== '' || 'Veuillez choisir un type de marchandise.',
        message: (v) => v.trim().length >= 10 || 'Votre message doit faire au moins 10 caractères.'
    };

    // Affiche / efface l'erreur d'un champ donné
    const setError = (field, message) => {
        const row     = field.closest('.form__row');
        const errorEl = form.querySelector(`.form__error[data-for="${field.name}"]`);
        if (message) {
            row.classList.add('has-error');
            if (errorEl) errorEl.textContent = message;
        } else {
            row.classList.remove('has-error');
            if (errorEl) errorEl.textContent = '';
        }
    };

    // Valide un champ unique, renvoie true si valide
    const validateField = (field) => {
        const rule = validators[field.name];
        if (!rule) return true;
        const result = rule(field.value);
        setError(field, result === true ? '' : result);
        return result === true;
    };

    // Validation en direct dès que l'utilisateur corrige un champ en erreur
    form.querySelectorAll('input, select, textarea').forEach((field) => {
        field.addEventListener('input', () => {
            if (field.closest('.form__row').classList.contains('has-error')) {
                validateField(field);
            }
        });
        field.addEventListener('blur', () => validateField(field));
    });

    // Soumission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;
        let firstInvalid = null;

        Object.keys(validators).forEach((name) => {
            const field = form.elements[name];
            if (!validateField(field)) {
                isValid = false;
                if (!firstInvalid) firstInvalid = field;
            }
        });

        if (!isValid) {
            success.hidden = true;
            firstInvalid.focus(); // accessibilité : focus sur le 1er champ invalide
            return;
        }

        /* --- Simulation d'envoi (pas de back-end ici) ---
           Dans un vrai projet : fetch('/api/contact', { method:'POST', body: new FormData(form) }) */
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Envoi en cours…';

        setTimeout(() => {
            form.reset();
            success.hidden = false;
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
            success.scrollIntoView({ behavior: 'smooth', block: 'center' });

            // Masque le message de succès au bout de quelques secondes
            setTimeout(() => { success.hidden = true; }, 6000);
        }, 900);
    });


    /* -------------------------------------------------------------
       7. ANNÉE DYNAMIQUE (optionnel — garde le footer à jour)
    ------------------------------------------------------------- */
    // Si vous souhaitez une année auto, décommentez et ajoutez <span id="year"></span>
    // const yearEl = document.getElementById('year');
    // if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
