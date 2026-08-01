/**
 * Dashboard Switcher Component
 * Handles visibility of sections based on hash links in sidebar navigation.
 */

function updateDashboardView() {
    const mainContainer = document.querySelector('.main-container');
    const sidebarLinks = document.querySelectorAll('.sidebar-list-item a:not([data-action="logout"])');
    
    if (!mainContainer || sidebarLinks.length === 0) return;

    const sectionIds = Array.from(sidebarLinks).map(link => {
        const href = link.getAttribute('href');
        return href && href.startsWith('#') ? href.replace('#', '') : null;
    }).filter(id => id !== null);

    const hash = window.location.hash.replace('#', '');
    const activeId = sectionIds.includes(hash) ? hash : sectionIds[0];

    if (!activeId) return;

    const children = Array.from(mainContainer.children);
    let currentSectionOwner = sectionIds[0];

    const childMap = children.map(child => {
        if (child.id && sectionIds.includes(child.id)) {
            currentSectionOwner = child.id;
        }
        return { element: child, owner: currentSectionOwner };
    });

    childMap.forEach(item => {
        const { element, owner } = item;
        
        if (element.classList.contains('main-title')) {
            element.style.display = 'block';
            return;
        }

        if (owner === activeId) {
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
    updateDashboardView();
}

window.setupDashboardSwitcher = setupDashboardSwitcher;
window.updateDashboardView = updateDashboardView;