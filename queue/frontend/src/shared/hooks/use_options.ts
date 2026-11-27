import { useMemo } from 'react';
import { OPTION_PAGE_SIZE } from '../../config/api_config';
import { movies_service, people_service } from '../../services/data_services';
import type { Movie, Person, PersonKind, SelectOption } from '../../types';
import { use_async } from './use_async';

export function use_people_options(kind?: PersonKind) {
  const state = use_async(
    (signal) => people_service.list({ status: 'active', kind, page_size: OPTION_PAGE_SIZE }, signal),
    [kind],
  );
  const people: Person[] = state.data?.items ?? [];
  const options: SelectOption[] = useMemo(
    () =>
      people.map((person) => ({
        value: String(person.id),
        label: `${person.full_name} (${person.kind === 'actor' ? 'Actor' : 'Director'})`,
      })),
    [people],
  );
  return { people, options, loading: state.status === 'loading' };
}

export function use_movie_options(open_only: boolean) {
  const state = use_async((signal) => movies_service.list({ page_size: OPTION_PAGE_SIZE }, signal), []);
  const all: Movie[] = state.data?.items ?? [];
  const movies = useMemo(
    () => (open_only ? all.filter((movie) => movie.status !== 'wrapped' && movie.status !== 'cancelled') : all),
    [all, open_only],
  );
  const options: SelectOption[] = useMemo(
    () => movies.map((movie) => ({ value: String(movie.id), label: movie.title })),
    [movies],
  );
  return { movies, options, loading: state.status === 'loading' };
}
