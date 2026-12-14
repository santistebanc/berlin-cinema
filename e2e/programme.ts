/**
 * A small fixed cinema programme for the browser tests.
 *
 * Takes: nothing. Gives: NOW, the time the tests run at, and the listings file the app loads, always the same.
 */
export const NOW = new Date('2026-12-14T17:00:00Z');

const CINEMAS = ['Alhambra', 'CineStar - CUBIX am Alexanderplatz', 'Filmtheater am Friedrichshain', 'Hackesche Höfe Kino', 'Zoo-Palast'];
const [ALHAMBRA, CUBIX, FRIEDRICHSHAIN, HACKESCHE, ZOO] = CINEMAS;

type Showing = [date: string, time: string, cinema: string, version: string];

const film = (title: string, fields: object, showings: Showing[]) => ({
  title, slug: title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  originalLanguage: 'en', year: 2026, runtime: 120,
  ...fields,
  variants: [...new Set(showings.map(([, , , version]) => version))],
  cinemas: [...new Set(showings.map(([, , cinema]) => cinema))].map(name => ({
    id: name, name, address: 'Teststraße 1', postalCode: '10115', city: 'Berlin', websiteUrl: 'https://cinema.example/',
  })),
  showings: showings.reduce<Record<string, Record<string, object[]>>>((days, [date, time, cinema, version]) => {
    ((days[date] ??= {})[time] ??= []).push({ cinema, variants: [version] });
    return days;
  }, {}),
});

const movies = [
  film('Dune: Part Three', {
    director: 'Denis Villeneuve', cast: ['Timothée Chalamet', 'Zendaya'], genres: ['Science Fiction'],
    tagline: 'The epic conclusion.', imdbId: 'tt0000001', trailerUrl: 'https://video.example/dune',
    plot: 'Nearly two decades after he seized control of the Imperium, Paul Atreides must face the consequences of his reign. '.repeat(3),
  }, [
    ['2026-12-15', '19:30', ZOO, 'OV'], ['2026-12-15', '20:00', ALHAMBRA, 'OV'], ['2026-12-15', '20:00', CUBIX, 'OV'],
    ['2026-12-15', '20:00', FRIEDRICHSHAIN, 'OmU'], ['2026-12-16', '18:00', HACKESCHE, 'OmU'], ['2026-12-16', '20:30', ZOO, 'OV'],
  ]),
  film('The Remains of the Day', { director: 'James Ivory', cast: ['Anthony Hopkins', 'Emma Thompson'], year: 1993 },
    [['2026-12-15', '18:00', HACKESCHE, 'OmU'], ['2026-12-16', '18:00', HACKESCHE, 'OmU']]),
  film('Il bene comune', { director: 'Rocco Papaleo', originalLanguage: 'it' }, [['2026-12-16', '20:00', ALHAMBRA, 'OmU']]),
  film('Drei Kameradinnen', { director: 'Milena Aboyan', originalLanguage: 'de' }, [['2026-12-16', '19:00', FRIEDRICHSHAIN, 'OmeU']]),
  film("Nina and the Hedgehog's Secret Adventure Beyond the Old Factory", { director: 'Alain Gagnol' }, [['2026-12-15', '16:00', CUBIX, 'OmU']]),
];

export const PROGRAMME = {
  schemaVersion: 2, programmeStatus: 'available', scrapedAt: '2026-12-14T16:00:00.000Z', total: movies.length, movies,
};
