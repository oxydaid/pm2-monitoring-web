// Data Mocking replaced with Real API State
let processes = [];
let refreshIntervalTimer = null;

// Status Colors Configuration
const statusConfig = {
    online: { bg: 'bg-green-500/10', text: 'text-green-400', dot: 'bg-green-500', label: 'Online' },
    stopped: { bg: 'bg-red-500/10', text: 'text-red-400', dot: 'bg-red-500', label: 'Berhenti' },
    errored: { bg: 'bg-orange-500/10', text: 'text-orange-400', dot: 'bg-orange-500', label: 'Error' },
};

const tbody = document.getElementById('process-list');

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
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${s.bg} ${s.text} border border-${s.text.split('-')[1]}-500/20">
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
                        ${p.status === 'online' ? `<div class="w-12 h-1 bg-gray-800 rounded-full overflow-hidden hidden sm:block"><div class="h-full ${p.cpu > 50 ? 'bg-orange-500' : 'bg-blue-500'}" style="width: ${Math.min(p.cpu, 100)}%"></div></div>` : ''}
                    </div>
                </td>
                <td class="px-6 py-4 text-gray-300">${p.ram} MB</td>
                <td class="px-6 py-4 text-gray-400">${formatUptime(p.uptime)}</td>
                <td class="px-6 py-4 text-center text-gray-400">${p.restarts}</td>
                <td class="px-6 py-4 text-right">
                    <div class="flex items-center justify-end gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        ${p.status === 'online' ? `
                            <button onclick="actionProcess(${p.id}, 'stop')" class="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg tooltip" title="Hentikan">
                                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"></rect></svg>
                            </button>
                        ` : `
                            <button onclick="actionProcess(${p.id}, 'start')" class="p-1.5 text-gray-400 hover:text-green-400 hover:bg-green-400/10 rounded-lg tooltip" title="Mulai">
                                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"></path></svg>
                            </button>
                        `}
                        <button onclick="actionProcess(${p.id}, 'restart')" class="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg tooltip" title="Mulai Ulang">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                        </button>
                        <button onclick="actionProcess(${p.id}, 'delete')" class="p-1.5 text-gray-400 hover:text-gray-200 hover:bg-gray-700 rounded-lg tooltip" title="Hapus">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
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
        // Mock max RAM 4096MB (4GB) for bar computation
        document.getElementById('bar-ram').style.width = Math.min((totalRam / 4096) * 100, 100) + '%';
        document.getElementById('stat-total').innerText = processes.length;
    }

    if (document.getElementById('stat-online')) {
        document.getElementById('stat-online').innerText = onlineCount;
    }
    if (document.getElementById('stat-stopped')) {
        document.getElementById('stat-stopped').innerText = stoppedCount;
    }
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
    if (!toast) return;
    document.getElementById('toast-message').innerText = message;

    toast.classList.remove('translate-y-20', 'opacity-0');

    setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
    }, 3000);
}

// Mobile Sidebar Toggle
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');

    if (sidebar && overlay) {
        sidebar.classList.toggle('-translate-x-full');
        overlay.classList.toggle('hidden');
    }
}

// Initial render
const systemInfoVisible = document.getElementById('pm2-version') || document.getElementById('node-version') || document.getElementById('server-uptime');

if (systemInfoVisible) {
    fetchSystemInfo();
    setInterval(fetchSystemInfo, 1000);
}

if (tbody) {
    fetchProcesses();

    // Auto Refresh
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
