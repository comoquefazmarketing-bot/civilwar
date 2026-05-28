/**
 * Animations Manager
 * Handles all visual effects, particles, and animations
 */

const AnimationManager = {
    /**
     * Initialize particle background
     */
    initParticles() {
        const container = document.getElementById('particlesContainer');
        if (!container) return;

        const particles = ['⭐', '🎖️', '⚔️', '🎯', '📜'];
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.textContent = particles[Math.floor(Math.random() * particles.length)];
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 5 + 's';
            particle.style.fontSize = (Math.random() * 1 + 0.5) + 'rem';
            container.appendChild(particle);
        }
    },

    /**
     * Trigger confetti explosion
     */
    triggerConfetti(options = {}) {
        if (typeof confetti === 'undefined') return;

        const defaults = {
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#ffd700', '#1a365d', '#8b0000'],
            ...options
        };

        confetti(defaults);
    },

    /**
     * Trigger massive confetti celebration
     */
    triggerMassiveConfetti() {
        if (typeof confetti === 'undefined') return;

        const duration = 3000;
        const end = Date.now() + duration;

        const frame = () => {
            confetti({
                particleCount: 5,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: ['#ffd700', '#1a365d', '#8b0000']
            });
            confetti({
                particleCount: 5,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: ['#ffd700', '#1a365d', '#8b0000']
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        };

        frame();
    },

    /**
     * Animate element with stagger effect
     */
    staggerAnimate(selector, animationClass, delay = 100) {
        const elements = document.querySelectorAll(selector);
        elements.forEach((el, index) => {
            setTimeout(() => {
                el.classList.add(animationClass);
            }, index * delay);
        });
    },

    /**
     * Create ripple effect on click
     */
    createRipple(event, element) {
        const ripple = document.createElement('span');
        ripple.className = 'ripple-effect';
        
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = event.clientX - rect.left - size / 2 + 'px';
        ripple.style.top = event.clientY - rect.top - size / 2 + 'px';
        
        element.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    },

    /**
     * Animate score count up
     */
    animateScore(element, start, end, duration = 1000) {
        const range = end - start;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Ease out quart
            const ease = 1 - Math.pow(1 - progress, 4);
            
            const current = Math.round(start + (range * ease));
            element.textContent = current.toLocaleString();

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    },

    /**
     * Shake element (for errors)
     */
    shakeElement(element) {
        element.classList.add('animate-shake');
        setTimeout(() => element.classList.remove('animate-shake'), 500);
    },

    /**
     * Pulse element
     */
    pulseElement(element, duration = 2000) {
        element.classList.add('animate-pulse');
        setTimeout(() => element.classList.remove('animate-pulse'), duration);
    },

    /**
     * Bounce in element
     */
    bounceIn(element) {
        element.classList.add('animate-bounce-in');
        setTimeout(() => element.classList.remove('animate-bounce-in'), 600);
    },

    /**
     * Fade in up element
     */
    fadeInUp(element, duration = 600) {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = `opacity ${duration}ms ease, transform ${duration}ms ease`;
        
        requestAnimationFrame(() => {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        });
    },

    /**
     * Scale in element
     */
    scaleIn(element, duration = 400) {
        element.style.opacity = '0';
        element.style.transform = 'scale(0.8)';
        element.style.transition = `opacity ${duration}ms ease, transform ${duration}ms ease`;
        
        requestAnimationFrame(() => {
            element.style.opacity = '1';
            element.style.transform = 'scale(1)';
        });
    },

    /**
     * Update circular progress
     */
    updateCircularProgress(circle, percentage) {
        const radius = circle.r.baseVal.value;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (percentage / 100) * circumference;
        
        circle.style.strokeDashoffset = offset;
    },

    /**
     * Create floating particles for level up
     */
    createLevelUpParticles(container) {
        if (!container) return;

        const particles = ['✨', '⭐', '🌟', '💫'];
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle-rise';
            particle.textContent = particles[Math.floor(Math.random() * particles.length)];
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.fontSize = (Math.random() * 1 + 0.8) + 'rem';
            container.appendChild(particle);
            
            setTimeout(() => particle.remove(), 2000);
        }
    },

    /**
     * Animate modal open
     */
    openModal(modalOverlay, modalContent) {
        modalOverlay.classList.remove('hidden');
        modalOverlay.classList.add('animate-in');
        
        if (modalContent) {
            modalContent.classList.add('animate-in');
        }
        
        document.body.style.overflow = 'hidden';
    },

    /**
     * Animate modal close
     */
    closeModal(modalOverlay, callback) {
        modalOverlay.classList.add('animate-fade-out');
        
        setTimeout(() => {
            modalOverlay.classList.add('hidden');
            modalOverlay.classList.remove('animate-in', 'animate-fade-out');
            document.body.style.overflow = '';
            
            if (callback) callback();
        }, 300);
    },

    /**
     * Highlight element temporarily
     */
    highlightElement(element, color = '#ffd700', duration = 1000) {
        const originalBoxShadow = element.style.boxShadow;
        element.style.boxShadow = `0 0 20px ${color}, 0 0 40px ${color}`;
        
        setTimeout(() => {
            element.style.boxShadow = originalBoxShadow;
        }, duration);
    },

    /**
     * Create success checkmark animation
     */
    showSuccessCheckmark(container) {
        const svg = `
            <svg class="checkmark" width="100" height="100" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="#48bb78" opacity="0.2"/>
                <path class="checkmark-draw" d="M30 50 L45 65 L70 35" 
                      stroke="#48bb78" 
                      stroke-width="8" 
                      fill="none" 
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-dasharray="100"
                      stroke-dashoffset="100"/>
            </svg>
        `;
        
        container.innerHTML = svg;
    },

    /**
     * Parallax effect on mouse move
     */
    parallaxEffect(event, elements) {
        const mouseX = event.clientX / window.innerWidth - 0.5;
        const mouseY = event.clientY / window.innerHeight - 0.5;
        
        elements.forEach((el, index) => {
            const depth = (index + 1) * 20;
            const moveX = mouseX * depth;
            const moveY = mouseY * depth;
            
            el.style.transform = `translate(${moveX}px, ${moveY}px)`;
        });
    },

    /**
     * Typewriter effect
     */
    typewriterEffect(element, text, speed = 50) {
        element.textContent = '';
        let i = 0;
        
        const type = () => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(type, speed);
            }
        };
        
        type();
    },

    /**
     * Glitch effect (for fun)
     */
    glitchEffect(element, duration = 500) {
        const originalText = element.textContent;
        const chars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
        
        let iterations = 0;
        const interval = setInterval(() => {
            element.textContent = originalText
                .split('')
                .map((char, index) => {
                    if (index < iterations) return originalText[index];
                    return chars[Math.floor(Math.random() * chars.length)];
                })
                .join('');
            
            iterations += 1/3;
            
            if (iterations >= originalText.length) {
                clearInterval(interval);
                element.textContent = originalText;
            }
        }, 30);
        
        setTimeout(() => clearInterval(interval), duration);
    }
};

// Initialize on DOM load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => AnimationManager.initParticles());
} else {
    AnimationManager.initParticles();
}
