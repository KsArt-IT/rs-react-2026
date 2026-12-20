import { AUTHOR_GITHUB_URL, COURSE_URL } from '../../constants/links';

export function About() {
  return (
    <section>
      <h2>About</h2>
      <p>
        Character catalog: a single-page app on the Rick &amp; Morty API with a paginated list,
        search and a details panel, where the URL always matches what is on the screen.
      </p>
      <h3>Author</h3>
      <p>
        <a href={AUTHOR_GITHUB_URL} target="_blank" rel="noreferrer">
          KsArT-IT on GitHub
        </a>
      </p>
      <h3>Course</h3>
      <p>
        <a href={COURSE_URL} target="_blank" rel="noreferrer">
          RS School React course
        </a>
      </p>
    </section>
  );
}
