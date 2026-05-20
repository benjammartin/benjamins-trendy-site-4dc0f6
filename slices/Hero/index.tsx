import { FC } from "react";
import { Content, asImageSrc } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";

export type HeroProps = SliceComponentProps<Content.HeroSlice>;

const Hero: FC<HeroProps> = ({ slice }) => {
  const bg = asImageSrc(slice.primary.background_image);
  const fg = asImageSrc(slice.primary.foreground_image);

  return (
    <section
      className="hero-section"
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
    >
      <div className="hero-images-wrapper">
        <div
          className="hero-image-background"
          style={bg ? { backgroundImage: `url(${bg})` } : undefined}
        />
        <div className="page-title">
          <div className="container">
            <PrismicRichText
              field={slice.primary.title}
              components={{
                heading1: ({ children }) => (
                  <h1 className="large-title">{children}</h1>
                ),
              }}
            />
          </div>
        </div>
        <div
          className="hero-image-foreground"
          style={fg ? { backgroundImage: `url(${fg})` } : undefined}
        />
        <div className="animated-overlay-blocks">
          <div className="left-overlay-block" />
          <div className="right-overlay-block" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
