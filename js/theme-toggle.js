(() => {
    const storageKey = 'bhuvan-theme';

    const getPreferredTheme = () => {
        try {
            const saved = localStorage.getItem(storageKey);
            if (saved === 'dark' || saved === 'light') return saved;
        } catch (_) {}

        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    };

    const applyTheme = (theme) => {
        document.documentElement.dataset.theme = theme;
        document.documentElement.style.colorScheme = theme;

        const toggle = document.querySelector('.theme-toggle');
        if (toggle) {
            toggle.setAttribute('aria-pressed', String(theme === 'dark'));
            toggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
            toggle.title = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;
        }
    };

    applyTheme(getPreferredTheme());

    const setupToggle = () => {
        if (document.querySelector('.theme-toggle')) return;

        const nav = document.querySelector('header nav');
        if (!nav) return;

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'theme-toggle';
        button.innerHTML = `
            <svg class="theme-toggle__sun" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="4"></circle>
                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M19.07 4.93l-1.42 1.42M6.35 17.65l-1.42 1.42"></path>
            </svg>
            <svg class="theme-toggle__moon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 15.2A8.5 8.5 0 0 1 8.8 4a8.5 8.5 0 1 0 11.2 11.2Z"></path>
            </svg>`;

        button.addEventListener('click', (event) => {
            const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';

            const changeTheme = () => {
                applyTheme(nextTheme);
                try { localStorage.setItem(storageKey, nextTheme); } catch (_) {}
            };

            if (document.startViewTransition) {
                const rect = button.getBoundingClientRect();
                const x = event.clientX || rect.left + rect.width / 2;
                const y = event.clientY || rect.top + rect.height / 2;
                const endRadius = Math.hypot(
                    Math.max(x, window.innerWidth - x),
                    Math.max(y, window.innerHeight - y)
                );

                document.documentElement.classList.add('theme-transitioning');
                const transition = document.startViewTransition(changeTheme);
                transition.ready.then(() => {
                    document.documentElement.animate(
                        {
                            clipPath: [
                                `circle(0px at ${x}px ${y}px)`,
                                `circle(${endRadius}px at ${x}px ${y}px)`
                            ]
                        },
                        {
                            duration: 660,
                            easing: 'cubic-bezier(.22,.61,.36,1)',
                            pseudoElement: '::view-transition-new(root)'
                        }
                    );
                });
                transition.finished.finally(() => {
                    document.documentElement.classList.remove('theme-transitioning');
                });
            } else {
                changeTheme();
            }
        });

        nav.appendChild(button);
        applyTheme(getPreferredTheme());
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupToggle);
    } else {
        setupToggle();
    }
})();
