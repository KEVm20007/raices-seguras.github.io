// --- UTILIDADES GENERALES ---
function formatMoney(amount) {
    return '$' + new Intl.NumberFormat('es-MX').format(Math.round(amount));
}

function formatPercent(amount) {
    return amount + '%';
}

const policyDetailsMap = {
    '0.20': { name: 'SEMILLA', color: 'gray', bg: 'bg-gray-500', percentage: '20%' },
    '0.40': { name: 'CIMIENTO', color: 'blue', bg: 'bg-blue-500', percentage: '40%' },
    '0.70': { name: 'NÚCLEO', color: 'orange', bg: 'bg-orange-500', percentage: '70%' },
};

const expropiationPolicyDetailsMap = {
    '0.30': { name: 'SEMILLA', bg: 'bg-gray-500', percentage: '30%' },
    '0.60': { name: 'CIMIENTO', bg: 'bg-blue-500', percentage: '60%' },
    '1.00': { name: 'NÚCLEO', bg: 'bg-orange-500', percentage: '100%' },
};

// --- MODO OSCURO ---
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const body = document.body;

// Verificar preferencia del usuario
if (localStorage.getItem('darkMode') === 'enabled' || 
    (!localStorage.getItem('darkMode') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    enableDarkMode();
}

themeToggle.addEventListener('click', () => {
    if (body.classList.contains('dark-mode')) {
        disableDarkMode();
    } else {
        enableDarkMode();
    }
});

function enableDarkMode() {
    body.classList.add('dark-mode');
    themeIcon.classList.remove('fa-moon');
    themeIcon.classList.add('fa-sun');
    localStorage.setItem('darkMode', 'enabled');
}

function disableDarkMode() {
    body.classList.remove('dark-mode');
    themeIcon.classList.remove('fa-sun');
    themeIcon.classList.add('fa-moon');
    localStorage.setItem('darkMode', 'disabled');
}

// --- SCROLL TO TOP ---
const scrollTopBtn = document.getElementById('scrollTop');

window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
        scrollTopBtn.classList.add('visible');
    } else {
        scrollTopBtn.classList.remove('visible');
    }
});

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// --- ANIMACIONES DE ENTRADA ---
const fadeElements = document.querySelectorAll('.fade-in');

const fadeInObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, {
    threshold: 0.1
});

fadeElements.forEach(element => {
    fadeInObserver.observe(element);
});

// --- SECCIÓN 1: GRÁFICA DE CONTEXTO ---
const ctx = document.getElementById('researchChart').getContext('2d');
new Chart(ctx, {
    type: 'bar',
    data: {
        labels: ['Inflación Nacional', 'Aumento Renta (CDMX/Mérida)', 'Aumento Predial (Mérida)'],
        datasets: [{
            label: 'Impacto Anual (%)',
            data: [6, 25, 30],
            backgroundColor: ['#94a3b8', '#ea580c', '#3b82f6'],
            borderRadius: 5
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { 
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        return `${context.parsed.y}%`;
                    }
                }
            }
        },
        scales: {
            y: { 
                beginAtZero: true, 
                grid: { display: true, color: '#e2e8f0' }, 
                title: { display: true, text: 'Incremento Anual (%)' },
                ticks: {
                    callback: function(value) {
                        return value + '%';
                    }
                }
            },
            x: { grid: { display: false } }
        }
    }
});

// --- SECCIÓN 2: LÓGICA DEL SIMULADOR DE RENTA ---
function calculateRenta() {
    const policyRadios = document.querySelectorAll('input[name="policyLevel"]');
    const sliderActual = document.getElementById('sliderRentaActual');
    const sliderNueva = document.getElementById('sliderRentaNueva');
    const sliderTolerancia = document.getElementById('sliderTolerancia');
    const labelActual = document.getElementById('labelRentaActual');
    const labelNueva = document.getElementById('labelRentaNueva');
    const labelTolerancia = document.getElementById('labelTolerancia');
    const resAumento = document.getElementById('resAumentoTotal');
    const resInjustificado = document.getElementById('resInjustificado');
    const resCobertura = document.getElementById('resCobertura');
    const resUsuario = document.getElementById('resUsuario');
    const coverageResultBox = document.getElementById('coverageResultBox');
    const resCoverageLabel = document.getElementById('resCoverageLabel');
    
    const selectedRadio = document.querySelector('input[name="policyLevel"]:checked');
    const coverageFactor = parseFloat(selectedRadio.value);
    const policyInfo = policyDetailsMap[selectedRadio.value];
    
    let actual = parseInt(sliderActual.value);
    let nueva = parseInt(sliderNueva.value);
    let toleranciaPorcentaje = parseInt(sliderTolerancia.value);
    
    // Constraint: New rent cannot be less than actual rent
    if(nueva < actual) { 
        nueva = actual; 
        sliderNueva.value = actual; 
    }
    
    labelActual.textContent = formatMoney(actual);
    labelNueva.textContent = formatMoney(nueva);
    labelTolerancia.textContent = formatPercent(toleranciaPorcentaje);
    
    const aumentoBruto = nueva - actual;
    const tolerancia = actual * (toleranciaPorcentaje / 100);
   
    let incrementoInjustificado = aumentoBruto - tolerancia;
    if (incrementoInjustificado < 0) incrementoInjustificado = 0;
    
    const cobertura = incrementoInjustificado * coverageFactor;
    const pagoUsuario = aumentoBruto - cobertura;
    
    // Update UI styling and content
    coverageResultBox.className = 'p-4 text-white rounded-lg shadow-lg border-2 border-white transition duration-500 pulse';
    coverageResultBox.classList.add(policyInfo.bg);
    
    resCoverageLabel.textContent = `COBERTURA ${policyInfo.name.toUpperCase()} (${policyInfo.percentage})`;
   
    resAumento.textContent = formatMoney(aumentoBruto);
    resInjustificado.textContent = formatMoney(incrementoInjustificado);
    resCobertura.textContent = formatMoney(cobertura);
    resUsuario.textContent = formatMoney(pagoUsuario);
}

// Attach listeners for Renta
document.getElementById('sliderRentaActual').addEventListener('input', calculateRenta);
document.getElementById('sliderRentaNueva').addEventListener('input', calculateRenta);
document.getElementById('sliderTolerancia').addEventListener('input', calculateRenta);
document.querySelectorAll('input[name="policyLevel"]').forEach(radio => { 
    radio.addEventListener('change', calculateRenta); 
});

// --- SECCIÓN 3: LÓGICA DEL SIMULADOR DE EXPROPIACIÓN ---
function calculateExpropiacion() {
    const exproPolicyRadios = document.querySelectorAll('input[name="exproPolicyLevel"]');
    const sliderCompensacionOficial = document.getElementById('sliderCompensacionOficial');
    const sliderValorJusto = document.getElementById('sliderValorJusto');
    const labelCompensacionOficial = document.getElementById('labelCompensacionOficial');
    const labelValorJusto = document.getElementById('labelValorJusto');
    const resDiferenciaInsuficiente = document.getElementById('resDiferenciaInsuficiente');
    const resIndemnizacion = document.getElementById('resIndemnizacion');
    const resTotalCliente = document.getElementById('resTotalCliente');
    const resExproCoberturaBox = document.getElementById('resExproCoberturaBox');
    const resExproCoverageLabel = document.getElementById('resExproCoverageLabel');
    
    const selectedRadio = document.querySelector('input[name="exproPolicyLevel"]:checked');
    const coverageFactor = parseFloat(selectedRadio.value);
    const policyInfo = expropiationPolicyDetailsMap[selectedRadio.value];
    
    let officialComp = parseInt(sliderCompensacionOficial.value);
    let fairValue = parseInt(sliderValorJusto.value);
    
    // Constraint: Fair value must be >= Official Comp
    if (fairValue < officialComp) {
        fairValue = officialComp;
        sliderValorJusto.value = officialComp;
    }
   
    labelCompensacionOficial.textContent = formatMoney(officialComp);
    labelValorJusto.textContent = formatMoney(fairValue);
   
    const differenceInsuff = fairValue - officialComp;
    const indemnization = differenceInsuff * coverageFactor;
    const totalReceived = officialComp + indemnization;
    
    // Update UI styling and content
    resExproCoberturaBox.className = 'p-4 text-white rounded-lg shadow-lg border-2 border-white transition duration-500 pulse';
    resExproCoberturaBox.classList.add(policyInfo.bg);
   
    resExproCoverageLabel.textContent = `INDEMNIZACIÓN ${policyInfo.name.toUpperCase()} (${policyInfo.percentage})`;
   
    resDiferenciaInsuficiente.textContent = formatMoney(differenceInsuff);
    resIndemnizacion.textContent = formatMoney(indemnization);
    resTotalCliente.textContent = formatMoney(totalReceived);
}

// Attach listeners for Expropiacion
document.getElementById('sliderCompensacionOficial').addEventListener('input', calculateExpropiacion);
document.getElementById('sliderValorJusto').addEventListener('input', calculateExpropiacion);
document.querySelectorAll('input[name="exproPolicyLevel"]').forEach(radio => { 
    radio.addEventListener('change', calculateExpropiacion); 
});

// Inicializar todas las simulaciones al cargar la página
window.onload = function() {
    calculateRenta();
    calculateExpropiacion();
}