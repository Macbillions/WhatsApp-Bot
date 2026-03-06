import axios from 'axios';

export default {
    name: 'weather',
    aliases: ['w'],
    description: 'Get weather information for a city',
    category: 'utility',
    
    async execute(sock, msg, messageData, args) {
        if (args.length === 0) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ *Usage:* !weather <city>\n\n*Example:* !weather London'
            }, { quoted: msg });
        }

        const city = args.join(' ');

        try {
            await sock.sendMessage(messageData.from, {
                text: `🔍 Fetching weather for *${city}*...`
            }, { quoted: msg });

            // Using wttr.in free weather API
            const response = await axios.get(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);
            const data = response.data;

            if (!data || !data.current_condition) {
                throw new Error('City not found');
            }

            const current = data.current_condition[0];
            const location = data.nearest_area[0];

            const weatherText = `
🌤️ *Weather Report*

📍 *Location:* ${location.areaName[0].value}, ${location.country[0].value}
🌡️ *Temperature:* ${current.temp_C}°C / ${current.temp_F}°F
🌤️ *Condition:* ${current.weatherDesc[0].value}
💨 *Wind:* ${current.windspeedKmph} km/h
💧 *Humidity:* ${current.humidity}%
👁️ *Visibility:* ${current.visibility} km
☁️ *Cloud Cover:* ${current.cloudcover}%

_Powered by wttr.in_
            `.trim();

            await sock.sendMessage(messageData.from, {
                text: weatherText
            }, { quoted: msg });

        } catch (error) {
            await sock.sendMessage(messageData.from, {
                text: `❌ Error: ${error.message}\n\nPlease check the city name and try again.`
            }, { quoted: msg });
        }
    }
};
