document.addEventListener('DOMContentLoaded', () => {
    // Navigation Logic
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.app-section');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            navBtns.forEach(b => b.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));

            // Add active class to clicked
            btn.classList.add('active');
            const targetId = btn.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // Set today's date as default
    document.getElementById('date').valueAsDate = new Date();

    // Data Management
    let quranLogs = JSON.parse(localStorage.getItem('quranLogs')) || [];

    const form = document.getElementById('log-form');
    const historyList = document.getElementById('history-list');
    const totalLogsEl = document.getElementById('total-logs');
    const streakEl = document.getElementById('streak');
    
    // Populate Surah Dropdown
    const surahs = [
        "Al-Fatihah", "Al-Baqarah", "Ali 'Imran", "An-Nisa'", "Al-Ma'idah", "Al-An'am", "Al-A'raf", "Al-Anfal", "At-Tawbah", "Yunus", "Hud", "Yusuf", "Ar-Ra'd", "Ibrahim", "Al-Hijr", "An-Nahl", "Al-Isra'", "Al-Kahf", "Maryam", "Ta-Ha", "Al-Anbiya'", "Al-Hajj", "Al-Mu'minun", "An-Nur", "Al-Furqan", "Ash-Shu'ara'", "An-Naml", "Al-Qasas", "Al-'Ankabut", "Ar-Rum", "Luqman", "As-Sajdah", "Al-Ahzab", "Saba'", "Fatir", "Ya-Sin", "As-Saffat", "Sad", "Az-Zumar", "Ghafir", "Fussilat", "Ash-Shura", "Az-Zukhruf", "Ad-Dukhan", "Al-Jathiyah", "Al-Ahqaf", "Muhammad", "Al-Fath", "Al-Hujurat", "Qaf", "Adh-Dhariyat", "At-Tur", "An-Najm", "Al-Qamar", "Ar-Rahman", "Al-Waqi'ah", "Al-Hadid", "Al-Mujadilah", "Al-Hashr", "Al-Mumtahanah", "As-Saff", "Al-Jumu'ah", "Al-Munafiqun", "At-Taghabun", "At-Talaq", "At-Tahrim", "Al-Mulk", "Al-Qalam", "Al-Haqqah", "Al-Ma'arij", "Nuh", "Al-Jinn", "Al-Muzzammil", "Al-Muddaththir", "Al-Qiyamah", "Al-Insan", "Al-Mursalat", "An-Naba'", "An-Nazi'at", "'Abasa", "At-Takwir", "Al-Infitar", "Al-Mutaffifin", "Al-Inshiqaq", "Al-Buruj", "At-Tariq", "Al-A'la", "Al-Ghashiyah", "Al-Fajr", "Al-Balad", "Ash-Shams", "Al-Layl", "Ad-Duha", "Ash-Sharh", "At-Tin", "Al-'Alaq", "Al-Qadr", "Al-Bayyinah", "Az-Zalzalah", "Al-'Adiyat", "Al-Qari'ah", "At-Takathur", "Al-'Asr", "Al-Humazah", "Al-Fil", "Quraysh", "Al-Ma'un", "Al-Kawthar", "Al-Kafirun", "An-Nasr", "Al-Masad", "Al-Ikhlas", "Al-Falaq", "An-Nas"
    ];
    const surahSelect = document.getElementById('surah');
    surahs.forEach((surah, index) => {
        const option = document.createElement('option');
        option.value = surah;
        option.textContent = `${index + 1}. ${surah}`;
        surahSelect.appendChild(option);
    });

    // Initialize UI
    updateUI();

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const surah = document.getElementById('surah').value.trim();
        const startAyah = parseInt(document.getElementById('ayah-start').value);
        const endAyah = parseInt(document.getElementById('ayah-end').value);
        const date = document.getElementById('date').value;
        const notes = document.getElementById('notes').value.trim();

        if (startAyah > endAyah) {
            alert('Start Ayah cannot be greater than End Ayah.');
            return;
        }

        const newLog = {
            id: Date.now().toString(),
            surah,
            startAyah,
            endAyah,
            date,
            notes
        };

        quranLogs.unshift(newLog); // Add to beginning
        
        // Sort by date descending
        quranLogs.sort((a, b) => new Date(b.date) - new Date(a.date));

        saveData();
        updateUI();
        
        // Reset specific fields but keep date
        document.getElementById('surah').value = '';
        document.getElementById('ayah-start').value = '';
        document.getElementById('ayah-end').value = '';
        document.getElementById('notes').value = '';
    });

    function deleteLog(id) {
        if(confirm('Are you sure you want to delete this record?')) {
            quranLogs = quranLogs.filter(log => log.id !== id);
            saveData();
            updateUI();
        }
    }

    // Expose deleteLog to window so inline onclick can use it
    window.deleteLog = deleteLog;

    function saveData() {
        localStorage.setItem('quranLogs', JSON.stringify(quranLogs));
    }

    function updateUI() {
        renderHistory();
        calculateStats();
    }

    function renderHistory() {
        historyList.innerHTML = '';

        if (quranLogs.length === 0) {
            historyList.innerHTML = '<div class="empty-state">No records found. Start your journey today!</div>';
            return;
        }

        quranLogs.forEach(log => {
            const dateObj = new Date(log.date);
            const formattedDate = dateObj.toLocaleDateString('en-US', { 
                weekday: 'short', 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
            });

            const notesHtml = log.notes ? `<div class="history-notes">"${log.notes}"</div>` : '';

            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <button class="delete-btn" onclick="deleteLog('${log.id}')" title="Delete">
                    <i class="fa-solid fa-trash"></i>
                </button>
                <div class="history-header">
                    <span class="surah-name">${log.surah}</span>
                    <span class="ayah-range">Ayah ${log.startAyah} - ${log.endAyah}</span>
                </div>
                <div class="history-date">
                    <i class="fa-regular fa-calendar"></i> ${formattedDate}
                </div>
                ${notesHtml}
            `;
            historyList.appendChild(item);
        });
    }

    function calculateStats() {
        // Total Logs
        totalLogsEl.textContent = quranLogs.length;

        // Calculate Streak
        if (quranLogs.length === 0) {
            streakEl.textContent = '0';
            return;
        }

        let streak = 0;
        
        // Get unique dates sorted descending
        const uniqueDates = [...new Set(quranLogs.map(log => log.date))]
            .sort((a, b) => new Date(b) - new Date(a));

        const todayStr = new Date().toISOString().split('T')[0];
        let currentDateStr = todayStr;
        
        // Check if today is in the logs
        let startIndex = 0;
        if (uniqueDates[0] === todayStr) {
            streak = 1;
            startIndex = 1;
        } else {
            // Check if yesterday is in the logs (maybe they haven't read today yet)
            let yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            let yesterdayStr = yesterday.toISOString().split('T')[0];
            
            if (uniqueDates[0] === yesterdayStr) {
                streak = 1;
                startIndex = 1;
                currentDateStr = yesterdayStr;
            } else {
                streakEl.textContent = '0';
                return;
            }
        }

        // Count consecutive previous days
        let expectedDate = new Date(currentDateStr);
        for (let i = startIndex; i < uniqueDates.length; i++) {
            expectedDate.setDate(expectedDate.getDate() - 1);
            const expectedStr = expectedDate.toISOString().split('T')[0];
            
            if (uniqueDates[i] === expectedStr) {
                streak++;
            } else {
                break;
            }
        }

        streakEl.textContent = streak;
    }
});
