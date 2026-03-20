"use strict";

// 🌦️ WEATHER API
const apiKey = "1dc02c2cda3d32eda98eede7405d0e42";
const apiURL = "https://api.openweathermap.org/data/2.5/weather?units=metric";

// 🔑 RAPID API (CITY SUGGESTION)
const RAPID_API_KEY = "5abe4c6b17msh1c78cbf0fe33019p180c1cjsn36dde915c727"; // 👈 apni key daal

// 🔍 ELEMENTS
const searchField = document.getElementById("impTXT");
const searchBtn = document.querySelector(".searchArea button");
const weatherIcon = document.querySelector(".Weather-Icon");
const suggestionBox = document.getElementById("suggestions");

// 🔎 SEARCH FUNCTION
function citySearch() {
    const input = searchField.value.trim();

    if (input === "") {
        alert("Enter city name");
        return;
    }

    checkWeather(`&q=${input},IN`);
}

// 🌦️ WEATHER FETCH
async function checkWeather(query) {
    try {
        const response = await fetch(`${apiURL}&appid=${apiKey}${query}`);

        if (!response.ok) throw new Error("City not found");

        const data = await response.json();

        // BASIC DATA
        document.querySelector(".city").innerHTML = `${data.name}, ${data.sys.country}`;
        document.querySelector(".temperature").innerHTML = Math.round(data.main.temp) + "°C";
        document.querySelector(".humidity").innerHTML = data.main.humidity + "%";
        document.querySelector(".wind").innerHTML = data.wind.speed + " km/h";

        // EXTRA DATA
        document.querySelector(".feels").innerHTML = Math.round(data.main.feels_like) + "°C";
        document.querySelector(".desc").innerHTML = data.weather[0].description;
        document.querySelector(".pressure").innerHTML = data.main.pressure + " hPa";
        document.querySelector(".visibility").innerHTML = (data.visibility / 1000) + " km";

        // 🕒 TIME (12h AM/PM)
        const options = {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        };

        const sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString('en-US', options);
        const sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString('en-US', options);

        document.querySelector(".sunrise").innerHTML = sunrise;
        document.querySelector(".sunset").innerHTML = sunset;

        // 🌤️ ICON
        const weatherMain = data.weather[0].main;

        if (weatherMain === "Clouds") weatherIcon.src = "clouds.png";
        else if (weatherMain === "Mist") weatherIcon.src = "mist.png";
        else if (weatherMain === "Rain") weatherIcon.src = "rain.png";
        else if (weatherMain === "Drizzle") weatherIcon.src = "drizzle.png";
        else if (weatherMain === "Clear") weatherIcon.src = "clear.png";
        else if (weatherMain === "Snow") weatherIcon.src = "snow.png";
        else if (weatherMain === "Haze") weatherIcon.src = "haze.png";
        else weatherIcon.src = "clear.png";

        document.querySelector(".WeatherDisplay").style.display = "block";

    } catch (error) {
        alert("❌ " + error.message);
        document.querySelector(".WeatherDisplay").style.display = "none";
    }
}

// 🔘 BUTTON CLICK
searchBtn.addEventListener("click", citySearch);

// ⌨️ ENTER KEY
searchField.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        e.preventDefault();
        citySearch();
    }
});

// 🔥 AUTO SUGGESTION (ALL INDIA CITIES)
searchField.addEventListener("input", async () => {
    let value = searchField.value.trim();

    if (value.length < 2) {
        suggestionBox.innerHTML = "";
        return;
    }

    const url = `https://wft-geo-db.p.rapidapi.com/v1/geo/cities?namePrefix=${value}&countryIds=IN`;

    const options = {
        method: 'GET',
        headers: {
            'X-RapidAPI-Key': RAPID_API_KEY,
            'X-RapidAPI-Host': 'wft-geo-db.p.rapidapi.com'
        }
    };

    try {
        const res = await fetch(url, options);
        const data = await res.json();

        suggestionBox.innerHTML = "";

        data.data.forEach(city => {
            const li = document.createElement("li");
            li.innerText = city.city;

            li.onclick = () => {
                searchField.value = city.city;
                suggestionBox.innerHTML = "";
                citySearch(); // auto search
            };

            suggestionBox.appendChild(li);
        });

    } catch (err) {
        console.log("Suggestion Error:", err);
    }
});