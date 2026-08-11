document.addEventListener('DOMContentLoaded', () => {
    const observerOptions = {
        threshold: 0.15
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(elem => {
        revealObserver.observe(elem);
    });

    const portalDock = new RickMortyPortalDock();
    portalDock.init();
});

class RickMortyPortalDock {
    constructor() {
        this.dock = document.getElementById('portal-dock');
        this.cards = document.querySelectorAll('.portal-card');
        this.canvases = document.querySelectorAll('.portal-dock-canvas');
        this.teleportOverlay = document.getElementById('teleport-overlay');

        this.portalEngines = [];
        this.audioCtx = null;
    }

    init() {
        if (!this.dock || this.cards.length === 0) return;

        this.canvases.forEach((canvas, idx) => {
            const ctx = canvas.getContext('2d');
            const particles = [];
            const count = 24;
            const width = canvas.width;
            const height = canvas.height;

            const paletteSets = [
                ['#00ff55', '#76ff03', '#ccff00'],
                ['#00e676', '#69f0ae', '#b9f6ca'],
                ['#76ff03', '#aeea00', '#eeff41'],
                ['#adff2f', '#00ff55', '#76ff03']
            ];

            const colors = paletteSets[idx % paletteSets.length];

            for (let i = 0; i < count; i++) {
                particles.push({
                    radius: Math.random() * (width * 0.42),
                    angle: Math.random() * Math.PI * 2,
                    speed: 0.025 + Math.random() * 0.035,
                    size: 1.2 + Math.random() * 2.5,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    pulse: Math.random() * Math.PI
                });
            }

            this.portalEngines.push({ canvas, ctx, particles, width, height });
        });

        this.animateAllCanvases();

        this.cards.forEach(card => {
            card.addEventListener('click', (e) => {
                const target = card.getAttribute('data-target');
                const name = card.getAttribute('data-name');
                this.teleportTo(target, name);
            });
        });

        this.initDvdPickleBounce();
    }

    initDvdPickleBounce() {
        const pickle = document.getElementById('floating-pickle');
        if (!pickle) return;

        const quotes = ["I'm Pickle Riiiiick!", "Solenya is watching!", "Boom! Big reveal!", "I turned myself into a pickle!"];
        const bubble = document.getElementById('pickle-bubble');

        let posX = Math.floor(Math.random() * (window.innerWidth - 120)) + 30;
        let posY = Math.floor(Math.random() * (window.innerHeight - 150)) + 30;
        let speedX = 2.2;
        let speedY = 1.8;

        const updateBounce = () => {
            const width = pickle.offsetWidth || 60;
            const height = pickle.offsetHeight || 98;
            const maxX = window.innerWidth - width;
            const maxY = window.innerHeight - height;

            posX += speedX;
            posY += speedY;

            if (posX <= 0) {
                posX = 0;
                speedX = Math.abs(speedX);
            } else if (posX >= maxX) {
                posX = maxX;
                speedX = -Math.abs(speedX);
            }

            if (posY <= 0) {
                posY = 0;
                speedY = Math.abs(speedY);
            } else if (posY >= maxY) {
                posY = maxY;
                speedY = -Math.abs(speedY);
            }

            pickle.style.left = `${posX}px`;
            pickle.style.top = `${posY}px`;

            requestAnimationFrame(updateBounce);
        };

        requestAnimationFrame(updateBounce);

        pickle.addEventListener('click', () => {
            pickle.classList.remove('pickle-flip');
            void pickle.offsetWidth;
            pickle.classList.add('pickle-flip');

            if (bubble) {
                const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
                bubble.textContent = randomQuote;
            }

            setTimeout(() => {
                pickle.classList.remove('pickle-flip');
            }, 850);
        });
    }

    animateAllCanvases() {
        this.portalEngines.forEach(engine => {
            const { ctx, particles, width, height } = engine;
            if (!ctx) return;

            const cx = width / 2;
            const cy = height / 2;

            ctx.clearRect(0, 0, width, height);

            const grad = ctx.createRadialGradient(cx, cy, 3, cx, cy, width / 2);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.25, '#76ff03');
            grad.addColorStop(0.6, '#00ff55');
            grad.addColorStop(0.9, '#044a0e');
            grad.addColorStop(1, 'transparent');

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx, cy, width / 2, 0, Math.PI * 2);
            ctx.fill();

            particles.forEach(p => {
                p.angle += p.speed;
                p.pulse += 0.06;

                const currentR = p.radius + Math.sin(p.pulse) * 3;
                const x = cx + Math.cos(p.angle) * currentR;
                const y = cy + Math.sin(p.angle) * currentR;

                ctx.fillStyle = p.color;
                ctx.shadowBlur = 6;
                ctx.shadowColor = p.color;

                ctx.beginPath();
                ctx.arc(x, y, p.size, 0, Math.PI * 2);
                ctx.fill();
            });

            ctx.shadowBlur = 0;
        });

        requestAnimationFrame(() => this.animateAllCanvases());
    }

    teleportTo(targetSelector, name) {
        if (this.teleportOverlay) {
            this.teleportOverlay.classList.remove('teleport-active');
            void this.teleportOverlay.offsetWidth;
            this.teleportOverlay.classList.add('teleport-active');
        }

        if (targetSelector) {
            const elem = document.querySelector(targetSelector);
            if (elem) {
                elem.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }
}

