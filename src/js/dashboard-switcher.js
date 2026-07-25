/**
 * Dashboard Switcher Component
 * Handles the visibility of different sections in the dashboards based on sidebar navigation.
 */

function updateDashboardView() {
    const mainContainer = document.querySelector('.main-container');
    const sidebarLinks = document.querySelectorAll('.sidebar-list-item a:not([data-action="logout"])');
    
    if (!mainContainer || sidebarLinks.length === 0) return;

    // Get all valid section IDs from the sidebar links
    const sectionIds = Array.from(sidebarLinks).map(link => {
        const href = link.getAttribute('href');
        return href && href.startsWith('#') ? href.replace('#', '') : null;
    }).filter(id => id !== null);

    const hash = window.location.hash.replace('#', '');
    const activeId = sectionIds.includes(hash) ? hash : sectionIds[0];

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
        
        // Always keep the main title and eyebrow visible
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

    mainContainer.scrollTo({ top: 0, behavior: 'smooth' });
}

function setupDashboardSwitcher() {
    // This is called once on load
    updateDashboardView();
}

// Attach functions to window so they can be called from script.js
window.setupDashboardSwitcher = setupDashboardSwitcher;
window.updateDashboardView = updateDashboardView;
