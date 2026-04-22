/**
 * WEATHER APP LOGIC
 * API: OpenWeatherMap
 */

const API_KEY = 'YOUR_API_KEY_HERE'; // INSERT KEY HERE
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// Select Elements
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const geoBtn = document.getElementById('geoBtn');
const weatherResult = document.getElementById('weatherResult');
const loader = document.getElementById('loader');
const errorMsg = document.getElementById('errorMsg');

// 1. Initial Load: Check LocalStorage
window.addEventListener('load', () => {
    const savedCity = localStorage.getItem('lastCity');
    if (savedCity) {
        fetchWeather(savedCity);
    }
});

// 2. Search Event Listeners
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) fetchWeather(city);
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchBtn.click();
});

// 3. Geolocation Logic
geoBtn.addEventListener('click', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(position => {
            const { latitude, longitude } = position.coords;
            fetchWeatherByCoords(latitude, longitude);
        }, () => {
            alert("Could not access location.");
        });
    }
});

// 4. Data Fetching Functions
async function fetchWeather(city) {
    showLoading(true);
    try {
        const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url);
        
        if (!response.ok) throw new Error('City not found');
        
        const data = await response.json();
        updateUI(data);
        localStorage.setItem('lastCity', city);
    } catch (err) {
        showError();
    }
}

async function fetchWeatherByCoords(lat, lon) {
    showLoading(true);
    try {
        const url = `${BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url);
        const data = await response.json();
        updateUI(data);
    } catch (err) {
        showError();
    }
}

// 5. UI Manipulation
function updateUI(data) {
    showLoading(false);
    errorMsg.classList.add('hidden');
    weatherResult.classList.remove('hidden');

    // Basic Info
    document.getElementById('cityName').textContent = `${data.name}, ${data.sys.country}`;
    document.getElementById('temp').textContent = `${Math.round(data.main.temp)}°C`;
    document.getElementById('condition').textContent = data.weather[0].description;
    
    // Stats
    document.getElementById('feelsLike').textContent = `${Math.round(data.main.feels_like)}°C`;
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('windSpeed').textContent = `${(data.wind.speed * 3.6).toFixed(1)} km/h`;
    document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;

    // Icon
    const iconCode = data.weather[0].icon;
    document.getElementById('weatherIcon').src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;

    // Date
    const now = new Date();
    document.getElementById('dateTime').textContent = now.toLocaleDateString('en-US', { 
        weekday: 'long', 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

function showLoading(isLoading) {
    if (isLoading) {
        loader.classList.remove('hidden');
        weatherResult.classList.add('hidden');
        errorMsg.classList.add('hidden');
    } else {
        loader.classList.add('hidden');
    }
}

function showError() {
    showLoading(false);
    errorMsg.classList.remove('hidden');
    weatherResult.classList.add('hidden');
}