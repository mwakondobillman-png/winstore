document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('appDetailsContainer');
    const urlParams = new URLSearchParams(window.location.search);
    const slug = urlParams.get('slug');

    if (!slug) {
        container.innerHTML = `<p class="text-center" style="grid-column: 1/-1; color: var(--danger-color);">No application specified.</p>`;
        return;
    }

    try {
        // Fetch App by slug
        const { data: app, error } = await supabaseClient
            .from('apps')
            .select('*')
            .eq('slug', slug)
            .single();

        if (error || !app) {
            throw new Error('Application not found');
        }

        // Fetch Reviews for this app
        const { data: reviews, error: reviewError } = await supabaseClient
            .from('reviews')
            .select('*')
            .eq('app_id', app.id)
            .order('created_at', { ascending: false });

        if (reviewError) throw reviewError;

        const reviewCount = reviews.length;
        const avgRating = reviewCount > 0 
            ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1)
            : '0.0';

        // Render Layout
        container.innerHTML = `
            <div class="details-main">
                <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 10px;">
                    <h1>${escapeHtml(app.title)}</h1>
                    <span class="app-version" style="font-size: 0.9rem; padding: 4px 12px;">v${escapeHtml(app.version)}</span>
                </div>
                <p style="color: var(--text-muted); font-size: 1.1rem; margin-bottom: 25px;">${escapeHtml(app.short_description)}</p>

                ${app.youtube_embed_url ? `
                <div class="video-container">
                    <iframe src="${escapeHtml(app.youtube_embed_url)}" title="YouTube video player" allowfullscreen></iframe>
                </div>
                <!-- Ad Placement below video player -->
                <div class="ad-slot ad-inline">
                    <span>728 x 90 Ad Space</span>
                </div>
                ` : ''}

                <div class="details-section">
                    <h3>About ${escapeHtml(app.title)}</h3>
                    <div class="app-description-full">${escapeHtml(app.full_description)}</div>
                </div>

                <!-- Reviews Section -->
                <div class="details-section">
                    <h3>User Reviews & Ratings (${reviewCount})</h3>
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
                        <div style="font-size: 2rem; font-weight: 800; color: var(--warning-color);">${avgRating}</div>
                        <div>
                            <div style="color: var(--warning-color); font-size: 1.1rem;">${generateStarIcons(Math.round(avgRating))}</div>
                            <div style="font-size: 0.85rem; color: var(--text-muted);">Based on ${reviewCount} review(s)</div>
                        </div>
                    </div>

                    <!-- Review Submission Form -->
                    <form id="reviewForm" class="review-form" style="background: var(--bg-primary); padding: 20px; border-radius: 8px; border: 1px solid var(--border-color); margin-bottom: 30px;">
                        <h4 style="margin-bottom: 15px;">Leave a Review</h4>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                            <input type="text" id="reviewAuthor" placeholder="Your Name" required>
                            <select id="reviewRating" required>
                                <option value="5">5 Stars - Excellent</option>
                                <option value="4">4 Stars - Good</option>
                                <option value="3">3 Stars - Average</option>
                                <option value="2">2 Stars - Poor</option>
                                <option value="1">1 Star - Terrible</option>
                            </select>
                        </div>
                        <textarea id="reviewComment" rows="3" placeholder="Write your thoughts about this app..." required></textarea>
                        <button type="submit" class="btn">Submit Review</button>
                    </form>

                    <!-- Reviews List -->
                    <div id="reviewsList">
                        ${reviews.length === 0 ? `<p style="color: var(--text-muted);">No reviews yet. Be the first to review!</p>` : 
                            reviews.map(r => `
                                <div class="review-card">
                                    <div class="review-header">
                                        <span class="review-author">${escapeHtml(r.author_name)}</span>
                                        <span class="review-date">${new Date(r.created_at).toLocaleDateString()}</span>
                                    </div>
                                    <div style="color: var(--warning-color); margin-bottom: 8px; font-size: 0.9rem;">${generateStarIcons(r.rating)}</div>
                                    <p style="color: var(--text-muted); font-size: 0.95rem;">${escapeHtml(r.comment)}</p>
                                </div>
                            `).join('')
                        }
                    </div>
                </div>
            </div>

            <!-- Sidebar with Download and Ad -->
            <div>
                <div class="download-box">
                    <h3 style="margin-bottom: 10px;">Get Windows App</h3>
                    <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 15px;">Safe & Secure direct installer</p>
                    
                    <button id="downloadBtn" class="btn download-btn">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                        Download (.EXE)
                    </button>

                    <div class="file-info">
                        <div>
                            <div style="font-weight: 600; color: var(--text-main);">Size</div>
                            <div>${escapeHtml(app.file_size)}</div>
                        </div>
                        <div>
                            <div style="font-weight: 600; color: var(--text-main);">Downloads</div>
                            <div id="downloadCounter">${app.download_count}</div>
                        </div>
                    </div>
                </div>

                <!-- Sidebar Ad Placement (300x250) -->
                <div class="ad-slot ad-sidebar">
                    <div id="adsterra-sidebar-300x250"></div>

                </div>
            </div>
        `;
                // Load 300x250 Adsterra Sidebar Banner
        const sidebarAdContainer = document.getElementById('adsterra-sidebar-300x250');
        if (sidebarAdContainer) {
            window.atOptions = {
                'key': 'aa1e62c01d35147c6eb3e5b9fda8919b',
                'format': 'iframe',
                'height': 250,
                'width': 300,
                'params': {}
            };
            const adScript = document.createElement('script');
            adScript.setAttribute('data-cfasync', 'false');
            adScript.src = 'https://' + 'bauval.org' + '/22/aa1e62c01d35147c6eb3e5b9fda8919b';

            sidebarAdContainer.appendChild(adScript);
        }

        // Download Button Click Handler
        const downloadBtn = document.getElementById('downloadBtn');
        const downloadCounter = document.getElementById('downloadCounter');

        downloadBtn.addEventListener('click', async () => {
            try {
                // Call supabaseClient RPC to safely increment download count
                const { error: rpcError } = await supabaseClient.rpc('increment_download', { app_id: app.id });
                if (rpcError) console.error('Error incrementing download count:', rpcError);

                // Update UI counter immediately
                app.download_count += 1;
                downloadCounter.textContent = app.download_count;

                // Trigger file download
                const link = document.createElement('a');
                link.href = app.exe_download_url;
                link.download = '';
                link.target = '_blank';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            } catch (err) {
                console.error('Download error:', err);
                window.open(app.exe_download_url, '_blank');
            }
        });

        // Review Form Submission Handler
        const reviewForm = document.getElementById('reviewForm');
        reviewForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const author_name = document.getElementById('reviewAuthor').value.trim();
            const rating = parseInt(document.getElementById('reviewRating').value);
            const comment = document.getElementById('reviewComment').value.trim();

            if (!author_name || !comment) return;

            const { data, error: insertError } = await supabaseClient
                .from('reviews')
                .insert([{ app_id: app.id, author_name, rating, comment }])
                .select();

            if (insertError) {
                alert('Failed to submit review: ' + insertError.message);
                return;
            }

            alert('Review submitted successfully!');
            location.reload();
        });

    } catch (err) {
        console.error(err);
        container.innerHTML = `<p class="text-center" style="grid-column: 1/-1; color: var(--danger-color);">Application not found or failed to load.</p>`;
    }

    function generateStarIcons(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            stars += i <= rating ? '★' : '☆';
        }
        return stars;
    }

    function escapeHtml(str) {
        if (!str) return '';
        return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
    }
});
