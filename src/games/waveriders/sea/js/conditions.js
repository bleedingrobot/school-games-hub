/** Whole skies and seas to start a course from (from Wave Riders' ui/Sandbox.js). */
export const CONDITIONS = {
  clear: {
    windSpeed: 5.0, gustiness: 0.15, swellHs: 1.1, swellPeriod: 11.0, choppiness: 1.1,
    amplitude: 1.0, spread: 0.6, rain: 0, storm: 0, fog: 0, spray: 0, lightningRate: 0,
    turbidity: 2.0, sunElevation: 0.66, sunAzimuth: 1.9, sunIntensity: 26,
    cloudCoverage: 0.12, cloudDensity: 0.35, cloudBottom: 1400, cloudTop: 3000,
    cloudAnvil: 0.0, foamStrength: 0.7, starIntensity: 0,
  },
  trade: {
    windSpeed: 10.5, gustiness: 0.3, swellHs: 2.2, swellPeriod: 10.5, choppiness: 1.25,
    amplitude: 1.0, spread: 0.7, rain: 0, storm: 0.1, fog: 0.05, spray: 0.15, lightningRate: 0,
    turbidity: 3.0, sunElevation: 0.72, sunAzimuth: 2.1, sunIntensity: 24,
    cloudCoverage: 0.38, cloudDensity: 0.55, cloudBottom: 1100, cloudTop: 3800,
    cloudAnvil: 0.15, foamStrength: 0.95, starIntensity: 0,
  },
  golden: {
    windSpeed: 7.5, gustiness: 0.2, swellHs: 2.8, swellPeriod: 13.5, choppiness: 1.15,
    amplitude: 1.0, spread: 0.5, rain: 0, storm: 0.05, fog: 0.12, spray: 0.1, lightningRate: 0,
    turbidity: 4.5, sunElevation: 0.055, sunAzimuth: 1.35, sunIntensity: 20,
    cloudCoverage: 0.34, cloudDensity: 0.6, cloudBottom: 1300, cloudTop: 5200,
    cloudAnvil: 0.3, foamStrength: 0.9, starIntensity: 0.2,
  },
  overcast: {
    windSpeed: 12.0, gustiness: 0.35, swellHs: 3.0, swellPeriod: 10.0, choppiness: 1.3,
    amplitude: 1.0, spread: 0.8, rain: 0.12, storm: 0.3, fog: 0.3, spray: 0.3, lightningRate: 0,
    turbidity: 5.0, sunElevation: 0.42, sunAzimuth: 2.4, sunIntensity: 18,
    cloudCoverage: 0.68, cloudDensity: 0.9, cloudBottom: 700, cloudTop: 3400,
    cloudAnvil: 0.2, foamStrength: 1.0, starIntensity: 0,
  },
  squall: {
    windSpeed: 21.0, gustiness: 0.55, swellHs: 5.0, swellPeriod: 9.5, choppiness: 1.35,
    amplitude: 1.0, spread: 0.85, rain: 0.8, storm: 0.75, fog: 0.5, spray: 0.9,
    lightningRate: 0.35, turbidity: 6.0, sunElevation: 0.3, sunAzimuth: 1.8, sunIntensity: 16,
    cloudCoverage: 0.7, cloudDensity: 1.0, cloudBottom: 800, cloudTop: 5200,
    cloudAnvil: 0.5, foamStrength: 1.4, starIntensity: 0,
  },
  storm: {
    windSpeed: 30.0, gustiness: 0.7, swellHs: 9.0, swellPeriod: 12.0, choppiness: 1.4,
    amplitude: 1.0, spread: 0.9, rain: 1.0, storm: 1.0, fog: 0.6, spray: 1.4,
    lightningRate: 0.8, turbidity: 6.5, sunElevation: 0.2, sunAzimuth: 1.6, sunIntensity: 14,
    cloudCoverage: 0.74, cloudDensity: 1.1, cloudBottom: 620, cloudTop: 5600,
    cloudAnvil: 0.75, foamStrength: 1.8, starIntensity: 0,
  },
  night: {
    windSpeed: 26.0, gustiness: 0.65, swellHs: 7.5, swellPeriod: 11.5, choppiness: 1.35,
    amplitude: 1.0, spread: 0.9, rain: 0.85, storm: 1.0, fog: 0.5, spray: 1.1,
    lightningRate: 1.4, turbidity: 5.5, sunElevation: -0.22, sunAzimuth: 1.5, sunIntensity: 9,
    cloudCoverage: 0.72, cloudDensity: 1.05, cloudBottom: 700, cloudTop: 5000,
    cloudAnvil: 0.6, foamStrength: 1.5, starIntensity: 1.0,
  },
};
