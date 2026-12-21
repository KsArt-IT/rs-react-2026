import type { Page } from '@playwright/test';

const API = 'https://rickandmortyapi.com/api';
const PAGE_SIZE = 2;

function profile(id: number, name: string, status: string, species: string) {
  return {
    id,
    name,
    status,
    species,
    gender: 'Male',
    origin: { name: 'Earth (C-137)' },
    location: { name: 'Citadel of Ricks' },
    image: `${API}/character/avatar/${id}.jpeg`,
  };
}

const CHARACTERS = [
  profile(1, 'Rick Sanchez', 'Alive', 'Human'),
  profile(2, 'Morty Smith', 'Alive', 'Human'),
  profile(3, 'Summer Smith', 'Alive', 'Human'),
  profile(4, 'Beth Smith', 'Alive', 'Human'),
];

const PICTURE = '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>';

export async function mockApi(page: Page) {
  await page.route(`${API}/character/avatar/**`, (route) =>
    route.fulfill({ contentType: 'image/svg+xml', body: PICTURE }),
  );

  await page.route(/\/api\/character(\/\d+)?(\?.*)?$/u, (route) => {
    const url = new URL(route.request().url());
    const id = /\/(\d+)$/u.exec(url.pathname)?.[1];

    if (id !== undefined) {
      const found = CHARACTERS.find((character) => character.id === Number(id));
      return found
        ? route.fulfill({ json: found })
        : route.fulfill({ status: 404, json: { error: 'Character not found' } });
    }

    const name = (url.searchParams.get('name') ?? '').toLowerCase();
    const matching = CHARACTERS.filter((character) => character.name.toLowerCase().includes(name));
    const pages = Math.ceil(matching.length / PAGE_SIZE);
    const number = Number(url.searchParams.get('page') ?? 1);

    if (number < 1 || number > pages) {
      return route.fulfill({ status: 404, json: { error: 'There is nothing here' } });
    }
    return route.fulfill({
      json: {
        info: { count: matching.length, pages },
        results: matching.slice((number - 1) * PAGE_SIZE, number * PAGE_SIZE),
      },
    });
  });
}
