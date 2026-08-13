// Copied main.js logic to public so Astro serves it as a static asset
// Data Mocking replaced with Real API State
let processes = [];
let refreshIntervalTimer = null;

const statusConfig = {
    online: { bg: 'bg-green-500/10', text: 'text-green-400', dot: 'bg-green-500', label: 'Online' },
    stopped: { bg: 'bg-red-500/10', text: 'text-red-400', dot: 'bg-red-500', label: 'Berhenti' },
    errored: { bg: 'bg-orange-500/10', text: 'text-orange-400', dot: 'bg-orange-500', label: 'Error' },
};

const tbody = document.getElementById('process-list');
const logContainer = document.getElementById('log-container');
const serverIpInput = document.getElementById('server-ip');
const serverPortInput = document.getElementById('server-port');
const refreshIntervalInput = document.getElementById('refresh-interval');

async function fetchSystemInfo() {
    try {
        const res = await fetch('/api/system');
        const data = await res.json();
        const pm2El = document.getElementById('pm2-version');
        const nodeEl = document.getElementById('node-version');
        const uptimeEl = document.getElementById('server-uptime');
        if(pm2El) pm2El.innerText = 'v' + data.pm2;
        if(nodeEl) nodeEl.innerText = data.node;
        if(uptimeEl) uptimeEl.innerText = formatDuration(data.serverUptime);
    } catch(e) {}
}

function formatDuration(totalSeconds) {
    if (!totalSeconds || totalSeconds < 0) return '0s';
    const seconds = Math.floor(totalSeconds);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ${seconds % 60}s`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ${minutes % 60}m`;
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h ${minutes % 60}m`;
}

async function fetchProcesses() {
    try {
        const res = await fetch('/api/processes');
        processes = await res.json();
        renderTable();
    } catch(e) {
        console.error("Failed fetching processes");
    }
}

async function fetchLogs() {
    if (!logContainer) return;

    logContainer.textContent = 'Memuat log...';

    try {
        const res = await fetch('/api/logs');
        const data = await res.json();
        logContainer.textContent = data.logs || 'Tidak ada log atau PM2 belum berjalan.';
    } catch (e) {
        logContainer.textContent = 'Gagal memuat log dari server.';
    }
}

async function fetchSettings() {
    if (!serverIpInput && !serverPortInput && !refreshIntervalInput) return;

    try {
        const res = await fetch('/api/settings');
        const data = await res.json();

        if (serverIpInput && typeof data.serverIp === 'string') serverIpInput.value = data.serverIp;
        if (serverPortInput && data.serverPort != null) serverPortInput.value = data.serverPort;
        if (refreshIntervalInput && data.interval != null) refreshIntervalInput.value = String(data.interval);
    } catch (e) {
        // Keep defaults if settings cannot be loaded.
    }
}

function formatUptime(timestamp) {
    if (!timestamp || timestamp === 0) return '0s';
    const diff = Date.now() - timestamp;
    const s = Math.floor(diff / 1000);
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ${s % 60}s`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ${m % 60}m ${s % 60}s`;
    const d = Math.floor(h / 24);
    return `${d}d ${h % 24}h ${m % 60}m`;
}

function renderTable() {
    if (!tbody) return;
    tbody.innerHTML = '';
    processes.forEach((p) => {
        const s = statusConfig[p.status] || statusConfig['errored'];

        const pingHtml = p.status === 'online' ? `<span class="absolute inline-flex h-full w-full rounded-full ${s.dot} opacity-20 status-ping"></span>` : '';

        const row = `
            <tr class="hover:bg-gray-800/30 transition-colors group">
                <td class="px-6 py-4">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-md bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-400 text-xs font-bold uppercase">
                            ${p.name.substring(0, 2)}
                        </div>
                        <div>
                            <div class="font-medium text-gray-200">${p.name}</div>
                            <div class="text-xs text-gray-500">${p.mode} mode</div>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4 text-gray-400 font-mono">${p.id}</td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${s.bg} ${s.text} border border-gray-700/20">
                        <span class="relative flex h-2 w-2">
                          ${pingHtml}
                          <span class="relative inline-flex rounded-full h-2 w-2 ${s.dot}"></span>
                        </span>
                        ${s.label || p.status}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center gap-2">
                        <span class="${p.cpu > 50 ? 'text-orange-400' : 'text-gray-300'}">${p.cpu}%</span>
                    </div>
                </td>
                <td class="px-6 py-4 text-gray-300">${p.ram} MB</td>
                <td class="px-6 py-4 text-gray-400">${formatUptime(p.uptime)}</td>
                <td class="px-6 py-4 text-center text-gray-400">${p.restarts}</td>
                <td class="px-6 py-4 text-right">
                    <div class="flex items-center justify-end gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        ${p.status === 'online' ? `
                            <button onclick="actionProcess(${p.id}, 'stop')" class="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg tooltip" title="Hentikan">Stop</button>
                        ` : `
                            <button onclick="actionProcess(${p.id}, 'start')" class="p-1.5 text-gray-400 hover:text-green-400 hover:bg-green-400/10 rounded-lg tooltip" title="Mulai">Start</button>
                        `}
                        <button onclick="actionProcess(${p.id}, 'restart')" class="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg tooltip" title="Mulai Ulang">Restart</button>
                        <button onclick="actionProcess(${p.id}, 'delete')" class="p-1.5 text-gray-400 hover:text-gray-200 hover:bg-gray-700 rounded-lg tooltip" title="Hapus">Delete</button>
                    </div>
                </td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', row);
    });

    updateGlobalStats();
}

function updateGlobalStats() {
    let totalCpu = 0;
    let totalRam = 0;
    let onlineCount = 0;
    let stoppedCount = 0;

    processes.forEach(p => {
        if(p.status === 'online') {
            totalCpu += p.cpu;
            totalRam += p.ram;
            onlineCount++;
        } else {
            stoppedCount++;
        }
    });

    if (document.getElementById('stat-cpu')) {
        document.getElementById('stat-cpu').innerText = totalCpu.toFixed(1) + '%';
        document.getElementById('bar-cpu').style.width = Math.min(totalCpu, 100) + '%';

        document.getElementById('stat-ram').innerText = (totalRam).toFixed(2) + ' MB';
        document.getElementById('bar-ram').style.width = Math.min((totalRam / 4096) * 100, 100) + '%';
        document.getElementById('stat-total').innerText = processes.length;
    }

    if (document.getElementById('stat-online')) document.getElementById('stat-online').innerText = onlineCount;
    if (document.getElementById('stat-stopped')) document.getElementById('stat-stopped').innerText = stoppedCount;
}

async function actionProcess(id, action) {
    try {
        const res = await fetch('/api/processes/action', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, action })
        });
        if (res.ok) {
            showToast(`Aksi ${action} pada proses ${id} berhasil.`);
            fetchProcesses();
        } else {
            const err = await res.json();
            showToast(`Error: ${err.error}`);
        }
    } catch(e) {
        showToast(`Gagal menghubungi server.`);
    }
}

function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) {
        alert(message);
        return;
    }
    document.getElementById('toast-message').innerText = message;
    toast.classList.remove('translate-y-20', 'opacity-0');
    setTimeout(() => { toast.classList.add('translate-y-20', 'opacity-0'); }, 3000);
}

async function saveSettings() {
    if (!serverIpInput && !serverPortInput && !refreshIntervalInput) return;

    const payload = {
        serverIp: serverIpInput ? serverIpInput.value.trim() : '',
        serverPort: serverPortInput ? Number(serverPortInput.value) || '' : '',
        interval: refreshIntervalInput ? Number(refreshIntervalInput.value) || 2 : 2,
    };

    try {
        const res = await fetch('/api/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        const data = await res.json();

        if (!res.ok) {
            showToast(`Gagal menyimpan pengaturan: ${data.error || 'Unknown error'}`);
            return;
        }

        showToast('Pengaturan berhasil disimpan.');

        if (refreshIntervalTimer) {
            clearInterval(refreshIntervalTimer);
            refreshIntervalTimer = setInterval(fetchProcesses, payload.interval * 1000);
        }
    } catch (e) {
        showToast('Gagal menghubungi server.');
    }
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (sidebar && overlay) { sidebar.classList.toggle('-translate-x-full'); overlay.classList.toggle('hidden'); }
}

const systemInfoVisible = document.getElementById('pm2-version') || document.getElementById('node-version') || document.getElementById('server-uptime');
if (systemInfoVisible) {
    fetchSystemInfo();
    setInterval(fetchSystemInfo, 1000);
}

if (tbody) {
    fetchProcesses();
    async function startAutoRefresh() {
        try {
            const res = await fetch('/api/settings');
            const data = await res.json();
            const interval = data.interval ? parseInt(data.interval) * 1000 : 2000;
            refreshIntervalTimer = setInterval(fetchProcesses, interval);
        } catch(e) {
            refreshIntervalTimer = setInterval(fetchProcesses, 2000);
        }
    }
    startAutoRefresh();
}

if (serverIpInput || serverPortInput || refreshIntervalInput) {
    fetchSettings();
}

if (logContainer) {
    fetchLogs();
}

// Expose handlers to window for inline onclick
window.toggleSidebar = toggleSidebar;
window.actionProcess = actionProcess;
window.fetchLogs = fetchLogs;
window.saveSettings = saveSettings;

// Attach event listeners for all buttons to ensure they work even if onclick timing fails
document.addEventListener('DOMContentLoaded', () => {
    // Attach sidebar toggle to all hamburger buttons
    document.querySelectorAll('[data-toggle-sidebar]').forEach(btn => {
        btn.addEventListener('click', toggleSidebar);
    });

    // Attach overlay click handler
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay) {
        overlay.removeEventListener('click', toggleSidebar);
        overlay.addEventListener('click', toggleSidebar);
    }

    // Attach fetch logs button
    const fetchLogsBtn = document.querySelector('[data-fetch-logs]');
    if (fetchLogsBtn) {
        fetchLogsBtn.addEventListener('click', fetchLogs);
    }

    // Attach save settings button
    const saveSettingsBtn = document.querySelector('[data-save-settings]');
    if (saveSettingsBtn) {
        saveSettingsBtn.addEventListener('click', saveSettings);
    }
});

export { }
