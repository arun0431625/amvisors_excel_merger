document.addEventListener('DOMContentLoaded', () => {
    const tableBody = document.getElementById('betaTableBody');
    const searchInput = document.getElementById('betaSearchInput');
    const regionBtns = document.querySelectorAll('.region-btn');
    const emptyState = document.getElementById('betaEmptyState');
    
    let currentRegion = 'india';
    
    // betaData is loaded from beta-data.js
    
    function formatNumber(num) {
        if (num === null || num === undefined || isNaN(num)) return '-';
        return Number(num).toFixed(2);
    }
    
    function formatPercent(num) {
        if (num === null || num === undefined || isNaN(num)) return '-';
        return (Number(num) * 100).toFixed(1) + '%';
    }

    function renderTable(region, searchTerm = '') {
        tableBody.innerHTML = '';
        
        if (!betaData || !betaData.regions || !betaData.regions[region]) {
            return;
        }

        const data = betaData.regions[region];
        const lowerTerm = searchTerm.toLowerCase();
        
        let count = 0;
        
        data.forEach(item => {
            if (item.industry && item.industry.toLowerCase().includes(lowerTerm)) {
                count++;
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${item.industry}</td>
                    <td style="text-align: center;">${item.numFirms || '-'}</td>
                    <td style="text-align: right; font-family: monospace; font-size: 15px;">${formatNumber(item.beta)}</td>
                    <td style="text-align: right;">${formatPercent(item.dERatio)}</td>
                    <td style="text-align: right;">${formatPercent(item.effectiveTaxRate)}</td>
                    <td style="text-align: right; font-family: monospace; font-size: 15px;">${formatNumber(item.unleveredBeta)}</td>
                    <td style="text-align: right; font-family: monospace; font-size: 15px; font-weight: 600; color: #d4af37;">${formatNumber(item.unleveredBetaCorrected)}</td>
                `;
                tableBody.appendChild(tr);
            }
        });
        
        if (count === 0) {
            emptyState.style.display = 'block';
            tableBody.parentElement.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            tableBody.parentElement.style.display = 'table';
        }
    }

    // Event Listeners
    searchInput.addEventListener('input', (e) => {
        renderTable(currentRegion, e.target.value);
    });

    regionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            regionBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentRegion = btn.getAttribute('data-region');
            renderTable(currentRegion, searchInput.value);
        });
    });

    // Initial render
    renderTable(currentRegion);
});
