document.addEventListener('DOMContentLoaded', async () => {
    const loginCard = document.getElementById('loginCard');
    const dashboardContent = document.getElementById('dashboardContent');
    const loginForm = document.getElementById('loginForm');
    const logoutBtn = document.getElementById('logoutBtn');
    const appForm = document.getElementById('appForm');
    const adminAppsTableBody = document.getElementById('adminAppsTableBody');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    const saveAppBtn = document.getElementById('saveAppBtn');

    // Check active session
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session) {
        showDashboard();
    }

    // Login Handler
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('adminEmail').value;
        const password = document.getElementById('adminPassword').value;

        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) {
            alert('Login failed: ' + error.message);
            return;
        }

        showDashboard();
    });

    // Logout Handler
    logoutBtn.addEventListener('click', async () => {
        await supabaseClient.auth.signOut();
        loginCard.classList.remove('hidden');
        dashboardContent.classList.add('hidden');
        logoutBtn.classList.add('hidden');
    });

    function showDashboard() {
        loginCard.classList.add('hidden');
        dashboardContent.classList.remove('hidden');
        logoutBtn.classList.remove('hidden');
        loadAdminApps();
    }

    // Load Apps into Admin Table
    async function loadAdminApps() {
        const { data: apps, error } = await supabaseClient
            .from('apps')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error loading apps:', error);
            return;
        }

        if (apps.length === 0) {
            adminAppsTableBody.innerHTML = `<tr><td colspan="4" class="text-center">No apps uploaded yet.</td></tr>`;
            return;
        }

        adminAppsTableBody.innerHTML = apps.map(app => `
            <tr>
                <td><strong>${escapeHtml(app.title)}</strong></td>
                <td>v${escapeHtml(app.version)}</td>
                <td>${app.download_count}</td>
                <td class="actions-cell">
                    <button class="btn btn-secondary" onclick="editApp('${app.id}')" style="padding: 6px 12px; font-size: 0.8rem;">Edit</button>
                    <button class="btn btn-danger" onclick="deleteApp('${app.id}', '${app.title}')" style="padding: 6px 12px; font-size: 0.8rem;">Delete</button>
                </td>
            </tr>
        `).join('');
    }

    // Handle App Form Submission (Create or Update)
    appForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        saveAppBtn.disabled = true;
        saveAppBtn.textContent = 'Processing...';

        const id = document.getElementById('appId').value;
        const title = document.getElementById('appTitle').value;
        const version = document.getElementById('appVersion').value;
        const file_size = document.getElementById('appFileSize').value;
        const short_description = document.getElementById('appShortDesc').value;
        const full_description = document.getElementById('appFullDesc').value;
        let exe_download_url = document.getElementById('appExeUrl').value;
        let youtube_embed_url = document.getElementById('appVideoUrl').value;
        let thumbnail_url = ''; // will retain or update

        // Convert standard YouTube watch URLs to embed format automatically
        if (youtube_embed_url.includes('watch?v=')) {
            const videoId = youtube_embed_url.split('watch?v=')[1].split('&')[0];
            youtube_embed_url = `https://www.youtube.com/embed/${videoId}`;
        } else if (youtube_embed_url.includes('youtu.be/')) {
            const videoId = youtube_embed_url.split('youtu.be/')[1].split('?')[0];
            youtube_embed_url = `https://www.youtube.com/embed/${videoId}`;
        }

        try {
            // Optional Thumbnail file upload to supabaseClient Storage
            const thumbFile = document.getElementById('appThumbnailFile').files[0];
            if (thumbFile) {
                const fileName = `thumb_${Date.now()}_${thumbFile.name}`;
                const { data: thumbData, error: thumbError } = await supabaseClient.storage
                    .from('app-thumbnails')
                    .upload(fileName, thumbFile);
                if (thumbError) throw thumbError;

                const { data: publicUrlData } = supabaseClient.storage
                    .from('app-thumbnails')
                    .getPublicUrl(fileName);
                thumbnail_url = publicUrlData.publicUrl;
            }

            // Optional .exe file upload to supabaseClient Storage
            const exeFile = document.getElementById('appExeFile').files[0];
            if (exeFile) {
                const exeFileName = `app_${Date.now()}_${exeFile.name}`;
                const { data: exeData, error: exeError } = await supabaseClient.storage
                    .from('app-files')
                    .upload(exeFileName, exeFile);
                if (exeError) throw exeError;

                const { data: exePublicUrlData } = supabaseClient.storage
                    .from('app-files')
                    .getPublicUrl(exeFileName);
                exe_download_url = exePublicUrlData.publicUrl;
            }

            const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

            const appData = {
                title,
                slug,
                short_description,
                full_description,
                version,
                file_size,
                exe_download_url,
                youtube_embed_url: youtube_embed_url || null,
                ...(thumbnail_url && { thumbnail_url })
            };

            if (id) {
                // Update existing app
                const { error: updateError } = await supabaseClient
                    .from('apps')
                    .update(appData)
                    .eq('id', id);

                if (updateError) throw updateError;
                alert('Application updated successfully!');
            } else {
                // Insert new app
                if (!thumbnail_url) {
                    thumbnail_url = 'https://via.placeholder.com/300x160?text=' + encodeURIComponent(title);
                    appData.thumbnail_url = thumbnail_url;
                }

                const { error: insertError } = await supabaseClient
                    .from('apps')
                    .insert([appData]);

                if (insertError) throw insertError;
                alert('Application published successfully!');
            }

            appForm.reset();
            document.getElementById('appId').value = '';
            cancelEditBtn.classList.add('hidden');
            saveAppBtn.textContent = 'Publish Application';
            loadAdminApps();

        } catch (err) {
            console.error('Error saving app:', err);
            alert('Error: ' + err.message);
        } finally {
            saveAppBtn.disabled = false;
        }
    });

    // Edit App Global Helper
    window.editApp = async function(id) {
        const { data: app, error } = await supabaseClient
            .from('apps')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            alert('Failed to load app for editing');
            return;
        }

        document.getElementById('appId').value = app.id;
        document.getElementById('appTitle').value = app.title;
        document.getElementById('appVersion').value = app.version;
        document.getElementById('appFileSize').value = app.file_size;
        document.getElementById('appShortDesc').value = app.short_description;
        document.getElementById('appFullDesc').value = app.full_description;
        document.getElementById('appExeUrl').value = app.exe_download_url;
        document.getElementById('appVideoUrl').value = app.youtube_embed_url || '';

        saveAppBtn.textContent = 'Update Application';
        cancelEditBtn.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Cancel Edit Handler
    cancelEditBtn.addEventListener('click', () => {
        appForm.reset();
        document.getElementById('appId').value = '';
        cancelEditBtn.classList.add('hidden');
        saveAppBtn.textContent = 'Publish Application';
    });

    // Delete App Global Helper
    window.deleteApp = async function(id, title) {
        if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

        const { error } = await supabaseClient
            .from('apps')
            .delete()
            .eq('id', id);

        if (error) {
            alert('Failed to delete app: ' + error.message);
            return;
        }

        alert('Application deleted successfully.');
        loadAdminApps();
    };

    function escapeHtml(str) {
        if (!str) return '';
        return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
    }
});