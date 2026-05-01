class DietManager {
    constructor() {
        this.diets = JSON.parse(localStorage.getItem('diets')) || [];
        this.defaultDiets = {
            'Holstein-Friesian': {
                grass: '10-12 kg/day',
                concentrate: '5-6 kg/day',
                supplements: 'Calcium, Vitamin D'
            },
            'Jersey': {
                grass: '8-10 kg/day',
                concentrate: '4-5 kg/day',
                supplements: 'Vitamin A, E'
            },
            'Brown Swiss': {
                grass: '9-11 kg/day',
                concentrate: '4-5 kg/day',
                supplements: 'Mineral mix'
            }
        };
    }

    addDiet(data) {
        const diet = {
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
            ...data
        };
        this.diets.push(diet);
        this.saveDiets();
        return diet;
    }

    getDiet(id) {
        return this.diets.find(d => d.id === id);
    }

    getDietByBreed(breed) {
        return this.defaultDiets[breed] || {
            grass: '8-10 kg/day',
            concentrate: '4-5 kg/day',
            supplements: 'Basic mineral mix'
        };
    }

    getAllDiets() {
        return this.diets;
    }

    updateDiet(id, data) {
        const index = this.diets.findIndex(d => d.id === id);
        if (index !== -1) {
            this.diets[index] = { ...this.diets[index], ...data };
            this.saveDiets();
            return this.diets[index];
        }
        return null;
    }

    deleteDiet(id) {
        this.diets = this.diets.filter(d => d.id !== id);
        this.saveDiets();
    }

    saveDiets() {
        localStorage.setItem('diets', JSON.stringify(this.diets));
    }
}

// Initialize diet manager
const dietManager = new DietManager();

document.addEventListener('DOMContentLoaded', () => {
    // Diet page display
    const dietGrid = document.querySelector('.diet-grid');
    if (dietGrid && window.cattleManager) {
        const cattle = window.cattleManager.getAllCattle();
        dietGrid.innerHTML = cattle.map(c => {
            const diet = dietManager.getDietByBreed(c.breed);
            return `
                <div class="diet-card">
                    <div class="diet-info">
                        <div class="diet-name">${c.name} (${c.breed})</div>
                        <div class="diet-weight">Weight: ${c.weight || 'N/A'}</div>
                    </div>
                    <div class="diet-right">
                        <p>Grass: ${diet.grass}</p>
                        <p>Concentrate: ${diet.concentrate}</p>
                        <p>Supplements: ${diet.supplements}</p>
                    </div>
                </div>
            `;
        }).join('') || '<p class="empty-state">No cattle registered yet</p>';
    }
});