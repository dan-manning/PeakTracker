export interface WeatherOption {
  value: string;
  label: string;
  emoji: string;
}

export const weatherOptions: WeatherOption[] = [
  { value: 'sunny', label: 'Sunny', emoji: '☀️' },
  { value: 'cloudy', label: 'Cloudy', emoji: '⛅' },
  { value: 'rainy', label: 'Rainy', emoji: '🌧️' },
  { value: 'snowy', label: 'Snowy', emoji: '❄️' },
  { value: 'foggy', label: 'Foggy', emoji: '🌫️' },
  { value: 'windy', label: 'Windy', emoji: '💨' },
];

export const getWeatherEmoji = (weather: string): string => {
  const option = weatherOptions.find(w => w.value === weather);
  return option?.emoji || '🌤️';
};

export const getWeatherLabel = (weather: string): string => {
  const option = weatherOptions.find(w => w.value === weather);
  return option?.label || weather;
};
