export type WeatherCondition = 'clear' | 'cloudy' | 'mist' | 'rain' | 'snow' | 'storm';

export interface LiveWeatherState {
  condition: WeatherCondition;
  tempC: number | null;
  label: string;
  updatedAt: string;
}

export function mapWmoWeatherCode(code: number): WeatherCondition {
  if (code === 0 || code === 1) return 'clear';
  if (code === 2 || code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'mist';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95 && code <= 99) return 'storm';
  return 'clear';
}

export function describeWeather(condition: WeatherCondition, tempC: number | null = null): string {
  const base: Record<WeatherCondition, string> = {
    clear: 'Clear sky',
    cloudy: 'Soft clouds',
    mist: 'Gentle mist',
    rain: 'Soft rain',
    snow: 'Snowfall',
    storm: 'Night storm',
  };
  const label = base[condition];
  return typeof tempC === 'number' && Number.isFinite(tempC)
    ? `${label} · ${Math.round(tempC)}°C`
    : label;
}

export async function fetchLocalWeather(lat: number, lon: number): Promise<LiveWeatherState> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat.toFixed(3))}` +
    `&longitude=${encodeURIComponent(lon.toFixed(3))}&current=temperature_2m,weather_code`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Could not reach weather service');
  }
  const payload = (await res.json()) as {
    current?: { temperature_2m?: number; weather_code?: number };
  };
  const rawCode = typeof payload.current?.weather_code === 'number' ? payload.current.weather_code : 0;
  const rawTemp =
    typeof payload.current?.temperature_2m === 'number' ? payload.current.temperature_2m : null;
  const condition = mapWmoWeatherCode(rawCode);
  return {
    condition,
    tempC: rawTemp,
    label: describeWeather(condition, rawTemp),
    updatedAt: new Date().toISOString(),
  };
}
