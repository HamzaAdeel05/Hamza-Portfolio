import { asset } from "./asset";

/** GitHub Pages cannot resize images, so each is served as it was prepared. */
export default function pagesImage({ src }: { src: string }) {
  return asset(src);
}
