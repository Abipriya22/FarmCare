class VaccinationManager {
    constructor() {
        this.vaccinations = JSON.parse(localStorage.getItem('vaccinations')) || [];
    }

    addVaccination(data) {
        const vaccination = {
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
            status: 'scheduled',
            ...data
        };
        this.vaccinations.push(vaccination);
        this.saveVaccinations();
        return vaccination;
    }

    getVaccination(id) {
        return this.vaccinations.find(v => v.id === id);
    }

    getAllVaccinations() {
        return this.vaccinations;
    }

    updateVaccination(id, data) {
        const index = this.vaccinations.findIndex(v => v.id === id);
        if (index !== -1) {
            this.vaccinations[index] = { ...this.vaccinations[index], ...data };
            this.saveVaccinations();
            return this.vaccinations[index];
        }
        return null;
    }

    deleteVaccination(id) {
        this.vaccinations = this.vaccinations.filter(v => v.id !== id);
        this.saveVaccinations();
    }

    saveVaccinations() {
        localStorage.setItem('vaccinations', JSON.stringify(this.vaccinations));
    }

    getUpcoming() {
        const now = new Date();
        return this.vaccinations
            .filter(v => new Date(v.scheduledDate) > now)
            .sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate));
    }

    getPast() {
        const now = new Date();
        return this.vaccinations
            .filter(v => new Date(v.scheduledDate) <= now)
            .sort((a, b) => new Date(b.scheduledDate) - new Date(a.scheduledDate));
    }

    setReminder(vaccinationId) {
        const vaccination = this.getVaccination(vaccinationId);
        if (vaccination) {
            const reminderDate = new Date(vaccination.scheduledDate);
            reminderDate.setDate(reminderDate.getDate() - 1);
            
            // Add to reminders in localStorage
            const reminders = JSON.parse(localStorage.getItem('reminders')) || [];
            reminders.push({
                id: Date.now().toString(),
                vaccinationId,
                reminderDate: reminderDate.toISOString(),
                message: `Vaccination scheduled tomorrow for ${vaccination.cattleName}`
            });
            localStorage.setItem('reminders', JSON.stringify(reminders));
        }
    }
}

// Initialize vaccination manager
const vaccinationManager = new VaccinationManager();

document.addEventListener('DOMContentLoaded', () => {
    // Populate cattle select on setreminder page from registered cattle
    const cattleSelect = document.getElementById('cattleId');
    if (cattleSelect && typeof cattleManager !== 'undefined') {
        const allCattle = cattleManager.getAllCattle();
        if (allCattle.length === 0) {
            const opt = document.createElement('option');
            opt.text = 'No cattle registered';
            opt.value = '';
            cattleSelect.add(opt);
            const submitBtn = document.querySelector('#reminder-form button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;
        } else {
            cattleSelect.innerHTML = allCattle.map(c => `<option value="${c.id}">${c.name} (${c.id.substring(0,4)})</option>`).join('');
        }
    }

    // Vaccination schedule display (only show vaccinations for registered cattle)
    const scheduleGrid = document.querySelector('.schedule-grid');
    if (scheduleGrid) {
        const upcoming = vaccinationManager.getUpcoming();
        const past = vaccinationManager.getPast();

        const allCattle = (typeof cattleManager !== 'undefined') ? cattleManager.getAllCattle() : [];
        const cattleIds = new Set(allCattle.map(c => c.id));

        const upcomingFiltered = upcoming.filter(v => v.cattleId && cattleIds.has(v.cattleId));
        const pastFiltered = past.filter(v => v.cattleId && cattleIds.has(v.cattleId));

        const upcomingList = document.querySelector('.upcoming-list');
        const pastList = document.querySelector('.past-list');

        if (upcomingList) {
            upcomingList.innerHTML = (upcomingFiltered.length ? upcomingFiltered.map(v => `
                <li>
                    ${v.cattleName} - ${v.vaccineName}
                    <br>
                    <small>${new Date(v.scheduledDate).toLocaleDateString()}</small>
                </li>
            `).join('') : '<li>No upcoming vaccinations</li>');
        }

        if (pastList) {
            pastList.innerHTML = (pastFiltered.length ? pastFiltered.map(v => `
                <li>
                    ${v.cattleName} - ${v.vaccineName}
                    <br>
                    <small>${new Date(v.scheduledDate).toLocaleDateString()}</small>
                </li>
            `).join('') : '<li>No past vaccinations</li>');
        }
    }

    // Reminder form handling (now using cattleId)
    const reminderForm = document.getElementById('reminder-form');
    if (reminderForm) {
        reminderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(reminderForm);
            const data = Object.fromEntries(formData.entries());

            // data should contain cattleId, vaccineName, scheduledDate, notes
            const cattleId = data.cattleId;
            let cattleObj = null;
            if (typeof cattleManager !== 'undefined' && cattleId) {
                cattleObj = cattleManager.getCattle(cattleId);
            }

            if (!cattleObj) {
                alert('Selected cattle not found. Please register the cattle first.');
                return;
            }

            const vaccination = vaccinationManager.addVaccination({
                cattleId: cattleId,
                cattleName: cattleObj.name,
                vaccineName: data.vaccineName,
                scheduledDate: data.scheduledDate,
                notes: data.notes || ''
            });
            vaccinationManager.setReminder(vaccination.id);
            window.location.href = 'vaccination.html';
        });
    }
});