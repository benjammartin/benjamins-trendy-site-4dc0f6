import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import { SliceComponentProps } from "@prismicio/react";

export type FeaturedLogosProps = SliceComponentProps<Content.FeaturedLogosSlice>;

const FeaturedLogos: FC<FeaturedLogosProps> = ({ slice }) => (
  <section
    className="section"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div className="w-layout-blockcontainer container w-container">
      <div className="div-block">
        <h2 className="uppercase-small-heading">{slice.primary.heading}</h2>
        <div className="w-layout-grid logos-wrapper">
          {slice.primary.logos.map((logo, i) => (
            <div className="logo-wrapper" key={i}>
              <PrismicNextImage field={logo.image} fallbackAlt="" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default FeaturedLogos;
