import { Built } from "@/components/work/parts";
import { projects } from "@/lib/content";
import { Screen } from "../Screen";

const project = projects.blogs;

const magazine = [
  { src: "magazine", height: 2368, sizes: "38vw", alt: "The magazine's front page: a wide banner, a lead article and a grid of posts", caption: "The front page leads with one story, then sets the rest in pairs." },
  { src: "magazine-post", height: 1490, sizes: "30vw", alt: "An article page with a large photograph and a sidebar", caption: "An article, with room for its photograph." },
  { src: "magazine-category", height: 1092, sizes: "23vw", alt: "The travel category, six posts in three columns", caption: "Seven categories share one page." },
];

const written = [
  { src: "write", height: 854, sizes: "36vw", alt: "The form for a new post: name, title, category, descriptions and two pictures", caption: "Someone fills in the form and adds a picture." },
  { src: "list", height: 856, sizes: "50vw", alt: "The front page with three published posts", caption: "The post is stored, and takes its place on the front page." },
  { src: "article", height: 848, sizes: "36vw", alt: "One published article", caption: "It has an address of its own." },
];

/** Two sites in two hands: one for the eye, one for the database. */
export function BlogsStory() {
  return (
    <>
      <section data-scene="blogs" aria-labelledby="blogs-title" className="blogs-opening">
        <div data-pass="scene">
          <h1 id="blogs-title" data-reveal>Blogging<br />Platforms</h1>
          <div className="blogs-intro" data-reveal>
            <p className="lead">{project.solution}</p>
            <p className="mt-4 text-sm text-ice">Example Projects. {project.category}</p>
          </div>
        </div>
      </section>

      <section data-scene="blogs-magazine" aria-labelledby="blogs-magazine-title" className="blogs-chapter">
        <div className="blogs-lead">
          <h2 id="blogs-magazine-title" className="display" data-reveal>First, a page worth reading.</h2>
          <p className="body" data-reveal>
            A front end modelled on the LetsBlog magazine theme: articles, categories, features, an about page and contact. Its words and photographs are placeholders. The layout was the exercise.
          </p>
        </div>
        <div className="magazine-pages" data-reveal tabIndex={0} role="region" aria-label="Pages of the magazine">
          {magazine.map(({ src, height, sizes, alt, caption }) => (
            <figure key={src}>
              <Screen wide={{ src: `/projects/blogs/${src}.webp`, width: 1100, height }} alt={alt} sizes={`(min-aspect-ratio: 11/10) ${sizes}, 74vw`} />
              <figcaption>{caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section data-scene="blogs-written" aria-labelledby="blogs-written-title" className="blogs-chapter">
        <div className="blogs-lead">
          <h2 id="blogs-written-title" className="display" data-reveal>Then, somewhere to write.</h2>
          <p className="body" data-reveal>
            The second site has fewer pages and more behind them. Anyone can publish: the post goes to a database, the pictures to storage, and both come back as an article.
          </p>
        </div>
        <div className="written-steps">
          {written.map(({ src, height, sizes, alt, caption }) => (
            <figure key={src} data-reveal>
              <Screen wide={{ src: `/projects/blogs/${src}.webp`, width: 1080, height }} alt={alt} sizes={`(min-aspect-ratio: 11/10) ${sizes}, 92vw`} />
              <figcaption>{caption}</figcaption>
            </figure>
          ))}
        </div>
        <Built project={project} />
      </section>
    </>
  );
}
