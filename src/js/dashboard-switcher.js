/**
 * Dashboard Switcher Component
 * Handles the visibility of different sections in the dashboards based on sidebar navigation.
 * It identifies sections by their IDs and groups subsequent elements until the next section.
 */

function setupDashboardSwitcher() {
    const mainContainer = document.querySelector('.main-container');
    const sidebarLinks = document.querySelectorAll('.sidebar-list-item a:not([data-action="logout"])');
    
    if (!mainContainer || sidebarLinks.length === 0) return;

    // Get all valid section IDs from the sidebar links
    const sectionIds = Array.from(sidebarLinks).map(link => {
        const href = link.getAttribute('href');
        return href && href.startsWith('#') ? href.replace('#', '') : null;
    }).filter(id => id !== null);

    function updateVisibility() {
        const hash = window.location.hash.replace('#', '');
        const activeId = hash || sectionIds[0];

        if (!activeId) return;

        const children = Array.from(mainContainer.children);
        let currentSectionOwner = sectionIds[0]; // Default to first section for orphan elements

        // First pass: Determine which section each child belongs to
        const childMap = children.map(child => {
            if (child.id && sectionIds.includes(child.id)) {
                currentSectionOwner = child.id;
            }
            return { element: child, owner: currentSectionOwner };
        });

        // Second pass: Apply visibility
        childMap.forEach(item => {
            const { element, owner } = item;
            
            // Always keep the main title and eyebrow visible (optional, usually looks better)
            if (element.classList.contains('main-title')) {
                element.style.display = 'block';
                return;
            }

            if (owner === activeId) {
                // Restore original display style
                if (element.classList.contains('stat-grid') || 
                    element.classList.contains('dashboard-columns') || 
                    element.classList.contains('workspace-grid') ||
                    element.classList.contains('system-summary') ||
                    element.classList.contains('form-grid')) {
                    element.style.display = 'grid';
                } else if (element.classList.contains('booking-summary')) {
                    element.style.display = 'flex';
                } else {
                    element.style.display = 'block';
                }
            } else {
                element.style.display = 'none';
            }
        });

        // Sync sidebar active class (in case script.js missed it)
        sidebarLinks.forEach(link => {
            if (link.getAttribute('href') === `#${activeId}`) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        mainContainer.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Handle clicks to ensure immediate response
    sidebarLinks.forEach(link => {
        link.addEventListener('click', () => {
            setTimeout(updateVisibility, 10); 
        });
    });

    window.addEventListener('hashchange', updateVisibility);
    updateVisibility(); // Run on load
}

window.setupDashboardSwitcher = setupDashboardSwitcher;
