  // ⚠️ REMPLACEZ CETTE CLÉ PAR VOTRE PROPRE CLÉ API
        // Obtenez-la sur https://openweathermap.org/api
        const API_KEY = '5a13a7bd5f53575efeb0360b1e670d93';
        const API_URL = 'https://api.openweathermap.org/data/2.5/weather';
        const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';

        const searchInput = document.getElementById('searchInput');
        const mainWeather = document.getElementById('mainWeather');
        const errorDiv = document.getElementById('error');
        const loadingDiv = document.getElementById('loading');
        const forecastSection = document.getElementById('forecastSection');

        
        // Permettre la recherche avec Entrée
        searchInput.addEventListener('keypress', (event) => {
            if (event.key === 'Enter') {
                searchWeather();
            }
        });

        function searchWeather() {
            const city = searchInput.value.trim();

            if (!city) {
                showError('Veuillez entrer le nom d\'une ville');
                return;
            }

            if (API_KEY === '37319063de502bfbb853f1df79256fce') {
                showError('⚠️ Veuillez remplacer API_KEY par votre clé API personnelle');
                return;
            }

            showLoading(true);
            hideError();
            mainWeather.classList.remove('active');
            forecastSection.style.display = 'none';

            // Récupérer la météo actuelle
            fetch(`${API_URL}?q=${city}&appid=${API_KEY}&units=metric&lang=fr`)
                .then(response => {
                    if (!response.ok) throw new Error('Ville non trouvée');
                    return response.json();
                })
                .then(data => {
                    displayWeather(data);
                    // Récupérer les prévisions
                    return fetch(`${FORECAST_URL}?q=${city}&appid=${API_KEY}&units=metric&lang=fr`);
                })
                .then(response => response.json())
                .then(data => {
                    displayForecast(data);
                    showLoading(false);
                })
                .catch(error => {
                    showError('Impossible de trouver la ville. Vérifiez l\'orthographe.');
                    console.error('Erreur:', error);
                    showLoading(false);
                });
        }

        function getWeatherIcon(iconCode) {
            const iconMap = {
                '01d': 'fas fa-sun',
                '01n': 'fas fa-moon',
                '02d': 'fas fa-cloud-sun',
                '02n': 'fas fa-cloud-moon',
                '03d': 'fas fa-cloud',
                '03n': 'fas fa-cloud',
                '04d': 'fas fa-cloud',
                '04n': 'fas fa-cloud',
                '09d': 'fas fa-cloud-rain',
                '09n': 'fas fa-cloud-rain',
                '10d': 'fas fa-cloud-sun-rain',
                '10n': 'fas fa-cloud-moon-rain',
                '11d': 'fas fa-bolt',
                '11n': 'fas fa-bolt',
                '13d': 'fas fa-snowflake',
                '13n': 'fas fa-snowflake',
                '50d': 'fas fa-smog',
                '50n': 'fas fa-smog'
            };
            return iconMap[iconCode] || 'fas fa-cloud';
        }

        function displayWeather(data) {
            const city = data.name;
            const country = data.sys.country;
            const temp = Math.round(data.main.temp);
            const feelsLike = Math.round(data.main.feels_like);
            const description = data.weather[0].description;
            const humidity = data.main.humidity;
            const windSpeed = Math.round(data.wind.speed * 3.6);
            const pressure = data.main.pressure;
            const visibility = (data.visibility / 1000).toFixed(1);
            const clouds = data.clouds.all;
            const iconCode = data.weather[0].icon;

            // Remplir les données
            document.getElementById('cityName').textContent = `${city}, ${country}`;
            document.getElementById('dateTime').textContent = new Date().toLocaleDateString('fr-FR', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            document.getElementById('temperature').textContent = `${temp}°C`;
            document.getElementById('description').textContent = description;
            document.getElementById('iconMain').className = getWeatherIcon(iconCode);
            document.getElementById('feelsLike').textContent = `${feelsLike}°C`;
            document.getElementById('humidity').textContent = `${humidity}%`;
            document.getElementById('windSpeed').textContent = `${windSpeed} km/h`;
            document.getElementById('pressure').textContent = `${pressure} hPa`;
            document.getElementById('visibility').textContent = `${visibility} km`;
            document.getElementById('clouds').textContent = `${clouds}%`;

            // Résumé météo
            const summary= `Actuellement ${description} à ${city}. La température ressentie est de ${feelsLike}°C avec ${humidity}% d'humidité.`;
            document.getElementById('weatherSummary').textContent = summary;
            

            mainWeather.classList.add('active');
            
        }
        

        function displayForecast(data) {
            const forecastGrid = document.getElementById('forecastGrid');
            forecastGrid.innerHTML = '';

            // Prendre un forecast toutes les 8h (24h / 3 = 8 prévisions par jour)
            const forecasts = {};

            data.list.forEach(item => {
                const date = new Date(item.dt * 1000);
                const day = date.toLocaleDateString('fr-FR', { weekday: 'short', month: 'short', day: 'numeric' });

                if (!forecasts[day]) {
                    forecasts[day] = {
                        temp_max: item.main.temp_max,
                        temp_min: item.main.temp_min,
                        description: item.weather[0].description,
                        icon: item.weather[0].icon,
                        humidity: item.main.humidity
                    };
                } else {
                    forecasts[day].temp_max = Math.max(forecasts[day].temp_max, item.main.temp_max);
                    forecasts[day].temp_min = Math.min(forecasts[day].temp_min, item.main.temp_min);
                }
            });

            // Afficher les 5 premiers jours
            Object.entries(forecasts).slice(0, 5).forEach(([day, forecast]) => {
                const card = document.createElement('div');
                card.className = 'forecast-card';
                card.innerHTML = `
                    <div class="forecast-day">${day}</div>
                    <div class="forecast-icon">
                        <i class="${getWeatherIcon(forecast.icon)}"></i>
                    </div>
                    <div class="forecast-temp">
                        ${Math.round(forecast.temp_max)}°C
                    </div>
                    <div style="font-size: 12px; color: #ccc; margin-bottom: 8px;">
                        Min: ${Math.round(forecast.temp_min)}°C
                    </div>
                    <div class="forecast-condition">${forecast.description}</div>
                `;
                forecastGrid.appendChild(card);
            });

            forecastSection.style.display = 'block';
        }

        function showError(message) {
            document.getElementById('errorText').textContent = message;
            errorDiv.classList.add('show');
        }

        function hideError() {
            errorDiv.classList.remove('show');
        }

        function showLoading(isLoading) {
            loadingDiv.classList.toggle('show', isLoading);
        }