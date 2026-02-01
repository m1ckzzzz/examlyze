// Navigation profile picture handler
(function () {
    // Function to get initials from name
    function getInitials(name) {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    }

    // Function to update navigation based on login status
    function updateNavigation() {
        const user = API.getCurrentUser();
        const authButtons = document.getElementById('auth-buttons');
        const userMenu = document.getElementById('user-menu');
        const navInitials = document.getElementById('nav-initials');

        if (user && API.getToken()) {
            // User is logged in
            if (authButtons) authButtons.classList.add('hidden');
            if (userMenu) userMenu.classList.remove('hidden');

            // Set initials
            if (navInitials) {
                const initials = getInitials(user.fullName);
                navInitials.textContent = initials;
            }
        } else {
            // User is not logged in
            if (authButtons) authButtons.classList.remove('hidden');
            if (userMenu) userMenu.classList.add('hidden');
        }
    }

    // Logout function
    window.logout = function () {
        if (confirm('Are you sure you want to logout?')) {
            API.logout();
        }
    };

    // Update navigation when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', updateNavigation);
    } else {
        updateNavigation();
    }
})();
