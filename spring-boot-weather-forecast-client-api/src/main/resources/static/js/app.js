document.addEventListener('DOMContentLoaded', () => {
    const queryForm = document.getElementById('query-form');
    const authMethodSelect = document.getElementById('auth-method');
    const apiKeyGroup = document.getElementById('api-key-group');
    const apiKeyInput = document.getElementById('api-key');
    const cityIdInput = document.getElementById('city-id');
    const cardsContainer = document.getElementById('cards-container');
    const exportCsvBtn = document.getElementById('export-csv-btn');
    const toast = document.getElementById('toast');

    // Query history store
    let queryHistory = [];

    // Toggle API key visibility based on auth method
    authMethodSelect.addEventListener('change', () => {
        const method = authMethodSelect.value;
        if (method === 'path' || method === 'header') {
            apiKeyGroup.style.display = 'flex';
            apiKeyInput.setAttribute('required', 'true');
        } else {
            apiKeyGroup.style.display = 'none';
            apiKeyInput.removeAttribute('required');
        }
    });

    // Handle Form Submission
    queryForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const cityId = cityIdInput.value.trim();
        const authMethod = authMethodSelect.value;
        const apiKey = apiKeyInput.value.trim();
        
        let url = '';
        let options = {
            headers: {}
        };

        // Determine endpoint and options based on auth method
        if (authMethod === 'body') {
            url = 'forecast/by-city-id';
            options = {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ cityId: parseInt(cityId) })
            };
        } else if (authMethod === 'path') {
            url = `forecast/get/${cityId}/${apiKey}`;
            options = {
                method: 'GET'
            };
        } else if (authMethod === 'header') {
            url = `forecast/get/${cityId}`;
            options = {
                method: 'GET',
                headers: {
                    'ACCESS-TOKEN': apiKey
                }
            };
        }

        showLoading(true);

        try {
            const response = await fetch(url, options);
            if (!response.ok) {
                throw new Error(`Server returned HTTP ${response.status}: ${await response.text() || response.statusText}`);
            }

            const data = await response.json();
            
            // Add to history
            const historyItem = {
                id: Date.now(),
                cityId: cityId,
                maxFeelsLike: data.maxFeelsLike,
                maxHumidity: data.maxHumidity,
                authMethod: authMethod.toUpperCase(),
                timestamp: new Date().toLocaleString()
            };
            
            queryHistory.unshift(historyItem);
            renderCards();
            showToast('Forecast successfully retrieved!', 'success');
        } catch (error) {
            console.error('Error fetching weather:', error);
            showToast(error.message || 'Failed to fetch weather forecast', 'error');
        } finally {
            showLoading(false);
        }
    });

    // Render Cards in Container
    function renderCards() {
        if (queryHistory.length === 0) {
            cardsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-cloud-sun empty-icon"></i>
                    <p>No query history yet. Enter a City ID to fetch the 48-hour aggregated weather forecast.</p>
                </div>
            `;
            exportCsvBtn.setAttribute('disabled', 'true');
            return;
        }

        exportCsvBtn.removeAttribute('disabled');
        cardsContainer.innerHTML = '';

        queryHistory.forEach(item => {
            const card = document.createElement('div');
            card.className = 'weather-card';
            card.innerHTML = `
                <div class="card-header">
                    <div>
                        <span class="city-name">Forecast Report</span>
                        <div class="card-footer" style="padding-top: 0.25rem; border-top: none;">Method: ${item.authMethod}</div>
                    </div>
                    <span class="city-id-badge">ID: ${item.cityId}</span>
                </div>

                <div class="card-metrics">
                    <div class="metric-item">
                        <div class="metric-icon temp">
                            <i class="fa-solid fa-temperature-half"></i>
                        </div>
                        <div class="metric-details">
                            <span class="metric-label">Max Feels Like (48h)</span>
                            <span class="metric-value">${item.maxFeelsLike.toFixed(2)} K</span>
                        </div>
                    </div>

                    <div class="metric-item">
                        <div class="metric-icon humidity">
                            <i class="fa-solid fa-droplet"></i>
                        </div>
                        <div class="metric-details">
                            <span class="metric-label">Max Humidity (48h)</span>
                            <span class="metric-value">${item.maxHumidity}%</span>
                        </div>
                    </div>
                </div>

                <div class="card-footer">
                    <span>${item.timestamp}</span>
                    <div class="card-actions">
                        <button class="btn-icon copy-btn" title="Copy to Clipboard" data-id="${item.id}">
                            <i class="fa-regular fa-clipboard"></i>
                        </button>
                        <button class="btn-icon delete-btn" title="Delete Card" data-id="${item.id}">
                            <i class="fa-regular fa-trash-can"></i>
                        </button>
                    </div>
                </div>
            `;

            // Attach Copy Event Listener
            card.querySelector('.copy-btn').addEventListener('click', () => {
                copyCardToClipboard(item);
            });

            // Attach Delete Event Listener
            card.querySelector('.delete-btn').addEventListener('click', () => {
                deleteCard(item.id);
            });

            cardsContainer.appendChild(card);
        });
    }

    // Copy Card to Clipboard
    function copyCardToClipboard(item) {
        const textToCopy = JSON.stringify({
            cityId: item.cityId,
            maxFeelsLikeKelvin: item.maxFeelsLike,
            maxHumidityPercent: item.maxHumidity,
            authMethod: item.authMethod,
            queriedAt: item.timestamp
        }, null, 2);

        navigator.clipboard.writeText(textToCopy)
            .then(() => {
                showToast('Card JSON copied to clipboard!', 'success');
            })
            .catch(err => {
                console.error('Could not copy text: ', err);
                showToast('Failed to copy card to clipboard.', 'error');
            });
    }

    // Delete Card from History
    function deleteCard(id) {
        queryHistory = queryHistory.filter(item => item.id !== id);
        renderCards();
        showToast('Card deleted from dashboard.', 'info');
    }

    // Export query history to CSV
    exportCsvBtn.addEventListener('click', () => {
        if (queryHistory.length === 0) return;

        let csvContent = 'data:text/csv;charset=utf-8,';
        csvContent += 'ID,CityID,MaxFeelsLike(K),MaxHumidity(%),AuthMethod,Timestamp\n';

        queryHistory.forEach(item => {
            const row = [
                item.id,
                item.cityId,
                item.maxFeelsLike.toFixed(2),
                item.maxHumidity,
                item.authMethod,
                `"${item.timestamp}"`
            ].join(',');
            csvContent += row + '\n';
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `weather_forecast_export_${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showToast(`Exported ${queryHistory.length} card(s) to CSV!`, 'success');
    });

    // Helper functions: Loading spinner trigger
    function showLoading(isLoading) {
        const submitBtn = document.getElementById('submit-btn');
        if (isLoading) {
            submitBtn.setAttribute('disabled', 'true');
            submitBtn.innerHTML = `<span>Loading...</span><i class="fa-solid fa-spinner fa-spin"></i>`;
        } else {
            submitBtn.removeAttribute('disabled');
            submitBtn.innerHTML = `<span>Get Forecast</span><i class="fa-solid fa-magnifying-glass"></i>`;
        }
    }

    // Helper functions: Toast messaging
    function showToast(message, type) {
        toast.className = `toast ${type}`;
        
        let iconClass = 'fa-circle-info';
        if (type === 'success') iconClass = 'fa-circle-check';
        if (type === 'error') iconClass = 'fa-circle-exclamation';

        toast.innerHTML = `<i class="fa-solid ${iconClass}"></i><span>${message}</span>`;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
});
