class TimezoneClock {
    constructor() {
        this.timezones = JSON.parse(localStorage.getItem('selectedTimezones')) || ['UTC'];
        this.is24Hour = JSON.parse(localStorage.getItem('is24Hour')) || true;
        this.allTimezones = this.getAllTimezones();
        
        this.init();
        this.setupEventListeners();
        this.startClocks();
    }

    init() {
        this.renderClocks();
        this.updateToggleButton();
    }

    setupEventListeners() {
        // Add timezone button
        document.getElementById('add-timezone-btn').addEventListener('click', () => {
            this.openModal();
        });

        // Close modal
        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });

        // Modal search
        document.getElementById('modal-search').addEventListener('input', (e) => {
            this.filterTimezones(e.target.value);
        });

        // Search input
        document.getElementById('search-input').addEventListener('input', (e) => {
            this.searchClocks(e.target.value);
        });

        // 24-hour toggle
        document.getElementById('24hour-toggle').addEventListener('click', () => {
            this.toggle24Hour();
        });

        // Preset buttons
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.addTimezone(e.target.dataset.tz);
            });
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('timezone-modal');
            if (e.target === modal) {
                this.closeModal();
            }
        });
    }

    getAllTimezones() {
        return [
            'UTC', 'GMT', 'ECT', 'EET', 'ART', 'EAT', 'MET', 'NET', 'PLT', 'IST',
            'BST', 'VST', 'CTT', 'JST', 'ACT', 'AET', 'SST', 'NST', 'MIT', 'HST',
            'AST', 'PST', 'PNT', 'MST', 'CST', 'EST', 'IET', 'PRT', 'CNT', 'AGT',
            'BET', 'CAT',
            // Full timezone names
            'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
            'America/Anchorage', 'Pacific/Honolulu', 'Europe/London', 'Europe/Paris',
            'Europe/Berlin', 'Europe/Moscow', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Bangkok',
            'Asia/Hong_Kong', 'Asia/Shanghai', 'Asia/Tokyo', 'Australia/Sydney',
            'Australia/Melbourne', 'Pacific/Auckland', 'Africa/Cairo', 'Africa/Johannesburg',
            'America/Mexico_City', 'America/Toronto', 'America/Vancouver', 'America/Sao_Paulo',
            'America/Buenos_Aires', 'Asia/Singapore', 'Asia/Manila', 'Asia/Jakarta'
        ];
    }

    openModal() {
        const modal = document.getElementById('timezone-modal');
        modal.style.display = 'block';
        this.renderTimezoneList(this.allTimezones);
    }

    closeModal() {
        document.getElementById('timezone-modal').style.display = 'none';
    }

    renderTimezoneList(timezones) {
        const list = document.getElementById('timezone-list');
        list.innerHTML = '';
        
        timezones.forEach(tz => {
            if (!this.timezones.includes(tz)) {
                const div = document.createElement('div');
                div.className = 'timezone-option';
                div.textContent = tz;
                div.addEventListener('click', () => {
                    this.addTimezone(tz);
                    this.closeModal();
                });
                list.appendChild(div);
            }
        });
    }

    filterTimezones(searchTerm) {
        const filtered = this.allTimezones.filter(tz => 
            tz.toLowerCase().includes(searchTerm.toLowerCase())
        );
        this.renderTimezoneList(filtered);
    }

    addTimezone(timezone) {
        if (!this.timezones.includes(timezone)) {
            this.timezones.push(timezone);
            localStorage.setItem('selectedTimezones', JSON.stringify(this.timezones));
            this.renderClocks();
        }
    }

    removeTimezone(timezone) {
        this.timezones = this.timezones.filter(tz => tz !== timezone);
        localStorage.setItem('selectedTimezones', JSON.stringify(this.timezones));
        this.renderClocks();
    }

    renderClocks() {
        const container = document.getElementById('clocks-container');
        
        if (this.timezones.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="grid-column: 1/-1;">
                    <h2>No timezones selected</h2>
                    <p>Click "Add Timezone" to get started</p>
                </div>
            `;
            return;
        }

        container.innerHTML = '';
        this.timezones.forEach(tz => {
            const card = document.createElement('div');
            card.className = 'clock-card';
            card.id = `clock-${tz}`;
            card.innerHTML = `
                <div class="timezone-name">${this.formatTimezoneName(tz)}</div>
                <div class="time-display" id="time-${tz}">--:--:--</div>
                <div class="date-display" id="date-${tz}"></div>
                <div class="timezone-info">
                    <div class="utc-offset" id="offset-${tz}"></div>
                </div>
                <button class="remove-btn" onclick="window.clock.removeTimezone('${tz}')">Remove</button>
            `;
            container.appendChild(card);
        });

        this.updateAllClocks();
    }

    formatTimezoneName(tz) {
        return tz.replace(/_/g, ' ').split('/').pop();
    }

    updateAllClocks() {
        this.timezones.forEach(tz => {
            this.updateClock(tz);
        });
    }

    updateClock(timezone) {
        try {
            const now = new Date();
            const formatter = new Intl.DateTimeFormat('en-US', {
                timeZone: timezone,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: !this.is24Hour
            });

            const dateFormatter = new Intl.DateTimeFormat('en-US', {
                timeZone: timezone,
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: '2-digit'
            });

            const timeStr = formatter.format(now);
            const dateStr = dateFormatter.format(now);

            const timeElement = document.getElementById(`time-${timezone}`);
            const dateElement = document.getElementById(`date-${timezone}`);
            const offsetElement = document.getElementById(`offset-${timezone}`);

            if (timeElement) {
                timeElement.textContent = timeStr;
            }
            if (dateElement) {
                dateElement.textContent = dateStr;
            }
            if (offsetElement) {
                const offset = this.getUTCOffset(timezone);
                offsetElement.textContent = `UTC ${offset}`;
            }
        } catch (e) {
            console.error(`Error updating clock for ${timezone}:`, e);
        }
    }

    getUTCOffset(timezone) {
        const now = new Date();
        const utcDate = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
        const tzDate = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
        
        const offset = (tzDate - utcDate) / (1000 * 60 * 60);
        const sign = offset >= 0 ? '+' : '';
        const hours = Math.floor(Math.abs(offset));
        const minutes = Math.round((Math.abs(offset) - hours) * 60);
        
        return `${sign}${hours}:${minutes.toString().padStart(2, '0')}`;
    }

    searchClocks(searchTerm) {
        const cards = document.querySelectorAll('.clock-card');
        cards.forEach(card => {
            const timezoneName = card.querySelector('.timezone-name').textContent.toLowerCase();
            if (timezoneName.includes(searchTerm.toLowerCase())) {
                card.style.display = '';
            } else {
                card.style.display = 'none';
            }
        });
    }

    toggle24Hour() {
        this.is24Hour = !this.is24Hour;
        localStorage.setItem('is24Hour', JSON.stringify(this.is24Hour));
        this.updateToggleButton();
        this.updateAllClocks();
    }

    updateToggleButton() {
        const btn = document.getElementById('24hour-toggle');
        if (this.is24Hour) {
            btn.textContent = '24 Hour Format';
            btn.classList.add('active');
        } else {
            btn.textContent = '12 Hour Format';
            btn.classList.remove('active');
        }
    }

    startClocks() {
        this.updateAllClocks();
        setInterval(() => this.updateAllClocks(), 1000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.clock = new TimezoneClock();
});