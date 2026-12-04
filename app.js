document.addEventListener('DOMContentLoaded', async () => {
    const appGrid = document.getElementById('appGrid');
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortSelect');

    let allApps = [];

    async function fetchApps() {
        try {
            const { data: apps, error } = await supabaseClient
                .from('apps')
                .select(`
                    *,
                    reviews ( rating )
                `)
                .order('created_at', { ascending: false });

            if (error) throw error;

            allApps = apps.map(app => {
                const ratings = app.reviews || [];
                const avgRating = ratings.length
                    ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
                    : '0.0';
                return { ...app, avgRating: parseFloat(avgRating), reviewCount: ratings.length };
            });

            renderApps(allApps);
        } catch (err) {
            console.error('Error fetching apps:', err);
            appGrid.innerHTML = `<p style="color:#ef4444; grid-column:1/-1; text-align:center;">Failed to load applications: ${err.message}</p>`;
        }
    }

    function renderApps(appsList) {
        if (!appsList.length) {
            appGrid.innerHTML = `<p style="color:#94a3b8; grid-column:1/-1; text-align:center;">No applications found.</p>`;
            return;
        }

        appGrid.innerHTML = appsList.map(app => `
            <div class="app-card">
                <img src="${app.thumbnail_url || 'https://placeholder.com'}" alt="${app.title}" class="app-thumb">
                <div class="app-card-body">
                    <div class="app-card-header">
                        <h3>${app.title}</h3>
                        <span class="version-badge">v${app.version}</span>
                    </div>
                    <p class="app-short-desc">${app.short_description || ''}</p>
                    <div class="app-card-footer">
                        <div class="app-stats">
                            <span>⭐ ${app.avgRating || 0}</span>
                            <span>⬇️ ${app.download_count || 0}</span>
                        </div>
                        <a href="app-details.html?slug=${encodeURIComponent(app.slug)}" class="btn-primary">View App</a>
                    </div>
                </div>
            </div>
        `).join('');
    }

    function filterAndSort() {
        const query = (searchInput?.value || '').toLowerCase();
        const sortBy = sortSelect?.value || 'newest';

        let filtered = allApps.filter(app =>
            app.title.toLowerCase().includes(query) ||
            (app.short_description && app.short_description.toLowerCase().includes(query))
        );

        if (sortBy === 'downloads') {
            filtered.sort((a, b) => (b.download_count || 0) - (a.download_count || 0));
        } else if (sortBy === 'rating') {
            filtered.sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));
        } else {
            filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        }

        renderApps(filtered);
    }

    if (searchInput) searchInput.addEventListener('input', filterAndSort);
    if (sortSelect) sortSelect.addEventListener('change', filterAndSort);

    await fetchApps();
});
