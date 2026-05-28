/**
 * Main App Entry Point
 * Initializes the Civil War Adventure application
 */

// Check if user is already authenticated
document.addEventListener('DOMContentLoaded', () => {
    const playerData = StorageManager.getPlayerData();
    
    if (playerData.name) {
        // User already logged in, show app directly
        document.getElementById('authScreen').classList.add('hidden');
        document.getElementById('appContainer').classList.remove('hidden');
        GameLogic.updateUI();
    } else {
        // Show auth screen
        document.getElementById('authScreen').classList.remove('hidden');
        document.getElementById('appContainer').classList.add('hidden');
    }
});

// Service Worker registration for PWA (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable PWA
        // navigator.serviceWorker.register('/sw.js')
        //     .then(reg => console.log('Service Worker registered'))
        //     .catch(err => console.log('SW registration failed'));
    });
}

// Handle visibility change (pause games when tab hidden)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Pause any running timers if needed
        console.log('Tab hidden - could pause games here');
    }
});

// Prevent accidental navigation during gameplay
window.addEventListener('beforeunload', (e) => {
    const playerData = StorageManager.getPlayerData();
    if (playerData.name && playerData.totalScore > 0) {
        e.preventDefault();
        e.returnValue = '';
    }
});

// Console welcome message
console.log(`
╔════════════════════════════════════════╗
║   🎮 CIVIL WAR ADVENTURE 🎮           ║
║   Educational Gaming Experience        ║
║                                        ║
║   Created with ❤️ for learning         ║
║   about American History               ║
╚════════════════════════════════════════╝
`);

// Global error handler for better debugging
window.addEventListener('error', (e) => {
    console.error('Global error:', e.message);
    // Could send to analytics service here
});

// Performance monitoring (optional)
if (window.performance) {
    window.addEventListener('load', () => {
        setTimeout(() => {
            const perfData = performance.getEntriesByType('navigation')[0];
            console.log('Page load time:', perfData.loadEventEnd - perfData.fetchStart, 'ms');
        }, 1000);
    });
}
