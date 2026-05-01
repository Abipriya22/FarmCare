class ReportManager {
    constructor() {
        this.reports = JSON.parse(localStorage.getItem('reports')) || [];
    }

    generateReports() {
        if (!window.cattleManager) return {};

        const cattle = window.cattleManager.getAllCattle();
        const vaccinations = window.vaccinationManager ? window.vaccinationManager.getAllVaccinations() : [];

        return {
            totalCattle: cattle.length,
            breedDistribution: this.calculateBreedDistribution(cattle),
            healthStatus: this.calculateHealthStatus(cattle),
            vaccinationStatus: this.calculateVaccinationStatus(vaccinations),
            monthlyRegistrations: this.calculateMonthlyRegistrations(cattle)
        };
    }

    calculateBreedDistribution(cattle) {
        return cattle.reduce((acc, curr) => {
            acc[curr.breed] = (acc[curr.breed] || 0) + 1;
            return acc;
        }, {});
    }

    calculateHealthStatus(cattle) {
        return cattle.reduce((acc, curr) => {
            acc[curr.healthStatus] = (acc[curr.healthStatus] || 0) + 1;
            return acc;
        }, {});
    }

    calculateVaccinationStatus(vaccinations) {
        const now = new Date();
        return {
            completed: vaccinations.filter(v => new Date(v.scheduledDate) < now).length,
            upcoming: vaccinations.filter(v => new Date(v.scheduledDate) >= now).length
        };
    }

    calculateMonthlyRegistrations(cattle) {
        const months = {};
        cattle.forEach(c => {
            const date = new Date(c.registrationDate);
            const monthYear = `${date.getMonth() + 1}/${date.getFullYear()}`;
            months[monthYear] = (months[monthYear] || 0) + 1;
        });
        return months;
    }
}

// Initialize report manager
const reportManager = new ReportManager();

document.addEventListener('DOMContentLoaded', () => {
    // Reports page
    const chartArea = document.querySelector('.chart-area');
    if (chartArea) {
        const reports = reportManager.generateReports();
        
        // Create breed distribution chart
        const breedChart = new Chart(
            document.getElementById('breed-chart'),
            {
                type: 'pie',
                data: {
                    labels: Object.keys(reports.breedDistribution),
                    datasets: [{
                        data: Object.values(reports.breedDistribution),
                        backgroundColor: [
                            '#0b6b52',
                            '#159a6b',
                            '#1ec688',
                            '#54d4a7',
                            '#86e3c3'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        },
                        title: {
                            display: true,
                            text: 'Breed Distribution'
                        }
                    }
                }
            }
        );

        // Update KPI cards
        document.getElementById('total-cattle').textContent = reports.totalCattle;
        document.getElementById('total-vaccinations').textContent = 
            reports.vaccinationStatus.completed + reports.vaccinationStatus.upcoming;
        document.getElementById('healthy-cattle').textContent = 
            reports.healthStatus['Healthy'] || 0;
    }
});