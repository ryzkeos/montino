import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/common/button";
import { EmptyState } from "../components/common/empty_state";
import { ErrorState } from "../components/common/error_state";
import { PageHead } from "../components/common/page_head";
import { SelectField, to_options } from "../components/common/select_field";
import { Skeleton } from "../components/common/skeleton";
import { TableWrapper } from "../components/common/table_wrapper";
import { Tag } from "../components/common/tag";
import { TextField } from "../components/common/text_field";
import { Icon } from "../components/common/icon";
import { FilmFormModal } from "../components/tree/forms";
import { FILM_STATUS_OPTIONS } from "../config/constants";
import { film_service } from "../services/film_service";
import { use_async } from "../shared/hooks/use_async";
import { format_date, format_number, format_text_value } from "../shared/utils/formatters";
import { use_auth } from "../state/auth_context";

export const FilmsPage = () => {
  const { can_edit } = use_auth();
  const navigate = useNavigate();
  const films = use_async((signal) => film_service.list(signal), []);
  const [search, set_search] = useState("");
  const [status, set_status] = useState("all");
  const [creating, set_creating] = useState(false);

  const list = films.data?.films ?? [];
  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return list.filter(
      (film) =>
        (status === "all" || film.status === status) &&
        (!term || [film.title, film.genre, film.director_name].some((value) => value.toLowerCase().includes(term)))
    );
  }, [list, search, status]);

  const new_button = can_edit ? <Button variant="primary" icon="plus" short_label="New" onClick={() => set_creating(true)}>New Film</Button> : null;

  return (
    <>
      <PageHead title="Films" subtitle="Story directories for every film." actions={new_button} />
      <section className="card films_card" aria-label="Film List">
        <div className="toolbar">
          <div className="toolbar_item toolbar_item_wide">
            <TextField
              label="Search Films"
              type="search"
              value={search}
              on_change={set_search}
              trailing={<span className="toolbar_search_icon" aria-hidden="true"><Icon name="search" /></span>}
            />
          </div>
          <div className="toolbar_item">
            <SelectField label="Status" value={status} on_change={set_status} options={[{ value: "all", label: "all" }, ...to_options(FILM_STATUS_OPTIONS)]} />
          </div>
        </div>
        {films.status === "loading" ? <Skeleton lines={5} height="2.75rem" /> : null}
        {films.status === "error" ? <ErrorState message={films.error?.message ?? ""} on_retry={films.reload} /> : null}
        {films.status === "success" && list.length === 0 ? (
          <EmptyState
            title="No Films Yet"
            body={can_edit ? "Create your first film to start its story tree." : "No films exist yet. A writer or admin can add one."}
            icon="film"
            action={new_button}
          />
        ) : null}
        {films.status === "success" && list.length > 0 && visible.length === 0 ? (
          <EmptyState title="No Matches" body="Change the search or status filter." icon="search" />
        ) : null}
        {films.status === "success" && visible.length > 0 ? (
          <TableWrapper label="Films" min_width="60rem">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Genre</th>
                <th scope="col">Status</th>
                <th scope="col">Director</th>
                <th scope="col">Acts</th>
                <th scope="col">Scenes</th>
                <th scope="col">Shots</th>
                <th scope="col">Characters</th>
                <th scope="col">Updated</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((film) => (
                <tr key={film.id} data-clickable onClick={() => navigate(`/films/${film.id}`)}>
                  <td title={film.title}><Link to={`/films/${film.id}`} onClick={(event) => event.stopPropagation()}>{film.title}</Link></td>
                  <td title={film.genre}>{format_text_value(film.genre)}</td>
                  <td><Tag value={film.status} /></td>
                  <td title={film.director_name}>{format_text_value(film.director_name)}</td>
                  <td>{format_number(film.act_count)}</td>
                  <td>{format_number(film.scene_count)}</td>
                  <td>{format_number(film.shot_count)}</td>
                  <td>{format_number(film.character_count)}</td>
                  <td>{format_date(film.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
        ) : null}
      </section>
      {creating ? (
        <FilmFormModal on_close={() => set_creating(false)} on_saved={() => { set_creating(false); films.reload(); }} />
      ) : null}
    </>
  );
};
