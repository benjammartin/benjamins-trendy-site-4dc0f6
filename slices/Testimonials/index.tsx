import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";

export type TestimonialsProps = SliceComponentProps<Content.TestimonialsSlice>;

const Testimonials: FC<TestimonialsProps> = ({ slice }) => (
  <section
    className="section black-bg"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div className="w-layout-blockcontainer container w-container">
      <div className="w-layout-vflex flex-block-3">
        <div id="reviews-section" className="div-block-75">
          <div className="center-aligned-heading">
            <h2 className="uppercase-small-heading bottom-margin-small white-text">{slice.primary.eyebrow}</h2>
            <h2 className="white-text">{slice.primary.heading}</h2>
          </div>
          <div className="slider w-slider">
            <div className="w-slider-mask">
              {slice.primary.quotes.map((q, i) => (
                <div className="w-slide" key={i}>
                  <div className="testimonial-text">
                    <PrismicRichText field={q.text} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default Testimonials;
