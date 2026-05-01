class CattleManager {
    constructor() {
        this.cattle = JSON.parse(localStorage.getItem('cattle')) || [];
    }

    addCattle(cattleData) {
        const cattle = {
            id: Date.now().toString(),
            registrationDate: new Date().toISOString(),
            ...cattleData
        };
        this.cattle.push(cattle);
        this.saveCattle();
        return cattle;
    }

    getCattle(id) {
        return this.cattle.find(c => c.id === id);
    }

    getAllCattle() {
        return this.cattle;
    }

    updateCattle(id, data) {
        const index = this.cattle.findIndex(c => c.id === id);
        if (index !== -1) {
            this.cattle[index] = { ...this.cattle[index], ...data };
            this.saveCattle();
            return this.cattle[index];
        }
        return null;
    }

    deleteCattle(id) {
        this.cattle = this.cattle.filter(c => c.id !== id);
        this.saveCattle();
    }

    saveCattle() {
        localStorage.setItem('cattle', JSON.stringify(this.cattle));
    }

    getStats() {
        return {
            total: this.cattle.length,
            breeds: this.getBreedStats(),
            health: this.getHealthStats()
        };
    }

    getBreedStats() {
        return this.cattle.reduce((acc, curr) => {
            acc[curr.breed] = (acc[curr.breed] || 0) + 1;
            return acc;
        }, {});
    }

    getHealthStats() {
        return this.cattle.reduce((acc, curr) => {
            acc[curr.healthStatus] = (acc[curr.healthStatus] || 0) + 1;
            return acc;
        }, {});
    }
}

// Initialize cattle manager
const cattleManager = new CattleManager();

document.addEventListener('DOMContentLoaded', () => {
    // Registration form handling (on register.html page)
    const registrationForm = document.getElementById('registration-form');
    if (registrationForm) {
        registrationForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(registrationForm);
            const cattleData = Object.fromEntries(formData.entries());
            // Convert numeric fields
            cattleData.age = parseFloat(cattleData.age);
            cattleData.weight = parseFloat(cattleData.weight);
            cattleManager.addCattle(cattleData);
            // Clear form after submission
            registrationForm.reset();
            // Show success message
            alert('Cattle registered successfully!');
            // Redirect to cattle list
            setTimeout(() => {
                window.location.href = 'cattle.html';
            }, 500);
        });
    }

    // Cattle list display (on cattle.html page)
    const cattleGrid = document.getElementById('cattle-grid');
    if (cattleGrid) {
        displayCattleList();
    }

    // Dashboard stats
    const statsSection = document.querySelector('.stats-grid');
    if (statsSection) {
        const stats = cattleManager.getStats();
        updateDashboardStats(stats);
    }
});

// Function to display cattle list
function displayCattleList() {
    const cattleGrid = document.getElementById('cattle-grid');
    if (!cattleGrid) return;

    const cattle = cattleManager.getAllCattle();
    
    if (cattle.length === 0) {
        cattleGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #666;"><p>No cattle registered yet. <a href="register.html">Register a new cattle</a></p></div>';
        return;
    }

    cattleGrid.innerHTML = cattle.map(c => `
        <div class="cattle-card">
            <div class="cattle-image">
                <img src="https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?q=80&w=300&auto=format&fit=crop" alt="${c.name}">
            </div>
            <div class="cattle-info">
                <div class="cattle-header">
                    <h2>${c.name} <span class="cattle-id">(${c.breed.substring(0, 1)}${c.id.substring(0, 3)})</span></h2>
                    <div class="cattle-actions">
                        <button class="btn btn-primary small" onclick="editCattle('${c.id}')">Health</button>
                        <button class="btn btn-outline small" onclick="viewVaccine('${c.id}')">Vaccine</button>
                        <button class="btn btn-danger small" onclick="deleteCattle('${c.id}')">Delete</button>
                    </div>
                </div>
                <div class="cattle-details">
                    <span>${c.breed} • ${c.age} yrs • ${c.weight} kg</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Function to edit cattle
function editCattle(cattleId) {
    const cattle = cattleManager.getCattle(cattleId);
    if (cattle) {
        // Store the cattle ID in sessionStorage to prefill the form
        sessionStorage.setItem('editCattleId', cattleId);
        sessionStorage.setItem('editCattleData', JSON.stringify(cattle));
        window.location.href = 'register.html';
    }
}

// Function to view vaccine for cattle
function viewVaccine(cattleId) {
    sessionStorage.setItem('selectedCattleId', cattleId);
    window.location.href = 'vaccination.html';
}

// Function to delete cattle
function deleteCattle(cattleId) {
    if (confirm('Are you sure you want to delete this cattle?')) {
        cattleManager.deleteCattle(cattleId);
        displayCattleList();
    }
}