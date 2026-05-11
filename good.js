const distanceInput = document.getElementById('distance');
const fuelConsInput = document.getElementById('fuelConsumption');
const fuelPriceInput = document.getElementById('fuelPrice');
const rentalHourlyInput = document.getElementById('rentalHourly');
const passengersInput = document.getElementById('passengers');
const additionalInput = document.getElementById('additionalCost');

const totalCostSpan = document.getElementById('totalCostVal');
const costPerPaxSpan = document.getElementById('costPerPax');
const fuelCostSpan = document.getElementById('fuelCostVal');
const timeEstimateSpan = document.getElementById('timeEstimate');

let costChart = null;

function validateInputs() {
    let isValid = true;
    
    if (!distanceInput.value || distanceInput.value <= 0) {
        document.getElementById('distError').innerText = 'Distance must be positive number';
        isValid = false;
    } else {
        document.getElementById('distError').innerText = '';
    }
    
    if (!fuelConsInput.value || fuelConsInput.value <= 0) {
        document.getElementById('fuelConsError').innerText = 'Fuel consumption must be positive';
        isValid = false;
    } else {
        document.getElementById('fuelConsError').innerText = '';
    }
    
    if (!fuelPriceInput.value || fuelPriceInput.value <= 0) {
        document.getElementById('fuelPriceError').innerText = 'Fuel price must be positive';
        isValid = false;
    } else {
        document.getElementById('fuelPriceError').innerText = '';
    }
    
    if (!rentalHourlyInput.value || rentalHourlyInput.value <= 0) {
        document.getElementById('rentalError').innerText = 'Rental cost must be positive';
        isValid = false;
    } else {
        document.getElementById('rentalError').innerText = '';
    }
    
    if (!passengersInput.value || passengersInput.value <= 0) {
        document.getElementById('passError').innerText = 'At least 1 passenger';
        isValid = false;
    } else {
        document.getElementById('passError').innerText = '';
    }
    
    return isValid;
}

function initializeChart(fuelCost, rentalCost, additionalCost) {
    const ctx = document.getElementById('costChart').getContext('2d');
    if (costChart) {
        costChart.destroy();
    }
    costChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Fuel Cost', 'Rental Cost', 'Additional Costs'],
            datasets: [{
                data: [fuelCost, rentalCost, additionalCost],
                backgroundColor: ['#3b82f6', '#10b981', '#f59e0b'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

async function performCalculation() {
    console.log("=== BUTONA BASILDI ===");
    
    if (!validateInputs()) {
        console.log("Validasiya keçilmədi");
        return;
    }

    const data = {
        distance: parseFloat(distanceInput.value),
        fuelConsumption: parseFloat(fuelConsInput.value),
        fuelPrice: parseFloat(fuelPriceInput.value),
        rentalHourly: parseFloat(rentalHourlyInput.value),
        passengers: parseInt(passengersInput.value),
        additionalCost: parseFloat(additionalInput.value) || 0
    };

    console.log("Göndərilən data:", data);

    try {
        console.log("Fetch başlayır...");
        const res = await fetch("http://localhost:8080/calculate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        console.log("Cavab statusu:", res.status);

        const result = await res.json();
        console.log("Nəticə:", result);

        totalCostSpan.innerText = `$${result.totalCost.toFixed(2)}`;
        costPerPaxSpan.innerText = `$${result.costPerPassenger.toFixed(2)}`;
        fuelCostSpan.innerText = `$${result.fuelCost.toFixed(2)}`;
        timeEstimateSpan.innerText = `${result.flightHours.toFixed(2)} h`;

        if (costChart) {
            costChart.data.datasets[0].data = [
                result.fuelCost,
                result.rentalCost,
                data.additionalCost
            ];
            costChart.update();
        } else {
            initializeChart(result.fuelCost, result.rentalCost, data.additionalCost);
        }

    } catch (err) {
        console.error("XƏTA BAŞ VERDİ:", err);
        alert("Xəta: " + err.message);
    }
}

// Event listener
document.getElementById('econForm').addEventListener('submit', function(e) {
    e.preventDefault();
    console.log("Form submit edildi");
    performCalculation();
});

// Dark mode
const toggleBtn = document.getElementById('darkmodeToggle');
if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark');
    });
}

// Page navigation
const navBtns = document.querySelectorAll('.nav-btn');
const pages = {
    home: document.getElementById('homePage'),
    calculator: document.getElementById('calculatorPage'),
    about: document.getElementById('aboutPage')
};

navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const page = btn.dataset.page;
        navBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        Object.values(pages).forEach(p => p.style.display = 'none');
        if (pages[page]) pages[page].style.display = 'block';
    });
});

document.getElementById('goToCalcBtn')?.addEventListener('click', () => {
    document.querySelector('.nav-btn[data-page="calculator"]').click();
});

console.log("JavaScript yükləndi!");