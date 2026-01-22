import citiesData from './cities.json';

export const cities = citiesData;

export type City = typeof cities[number];
