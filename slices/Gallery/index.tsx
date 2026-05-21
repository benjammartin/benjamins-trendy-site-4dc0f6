import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import { SliceComponentProps } from "@prismicio/react";

export type GalleryProps = SliceComponentProps<Content.GallerySlice>;

const POSITION_CLASSES = [
  "top-left-image",
  "center-image",
  "top-right-image",
  "bottom-left-image",
  "bottom-right-image",
] as const;

const Gallery: FC<GalleryProps> = ({ slice }) => (
  <section
    className="section bottom-padding-200px"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div id="gallery-section" className="w-layout-blockcontainer container w-container">
      <div className="div-block-72">
        <h2 className="uppercase-small-heading bottom-margin-small">{slice.primary.eyebrow}</h2>
        <h2 className="uppercase-large-heading">{slice.primary.heading}</h2>
      </div>
      <div className="images-wrapper">
        <div className="inner-images-wrapper">
          {POSITION_CLASSES.map((cls, i) => {
            const item = slice.primary.images[i];
            if (!item?.image?.url) return null;
            return (
              <a key={cls} href="#" className={`${cls} w-inline-block`}>
                <PrismicNextImage field={item.image} className="gallery-image" fallbackAlt="" />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);

export default Gallery;
