import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";

export type AboutProps = SliceComponentProps<Content.AboutSlice>;

const About: FC<AboutProps> = ({ slice }) => (
  <section
    className="section top-padding-0px"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div className="w-layout-blockcontainer container w-container">
      <div id="about-section" className="w-layout-grid _2x1-grid">
        <h2>{slice.primary.heading}</h2>
        <div className="about-blocks-wrapper">
          {slice.primary.columns.map((col, i) => (
            <div className="about-block" key={i}>
              <PrismicRichText field={col.text} />
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default About;
