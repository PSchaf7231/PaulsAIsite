import styles from "./style.module.css";
import { artwork } from "./art";

export default function Scene({ slug }: { slug: string }) {
  return (
    <figure className={styles.photo}>
      <img
        fetchPriority="high"
        src={artwork(slug)}
        srcSet={`${artwork(slug, 640)} 640w, ${artwork(slug)} 1440w`}
        sizes="(max-width: 800px) 100vw, 52vw"
        width="1440"
        height="810"
        alt=""
      />
      <figcaption>AI illustration</figcaption>
    </figure>
  );
}
