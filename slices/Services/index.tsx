import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";

export type ServicesProps = SliceComponentProps<Content.ServicesSlice>;

const PLUS_ICON = (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 11.4286H11.4286V20H8.57143V11.4286H0V8.57143H8.57143V0H11.4286V8.57143H20V11.4286Z" fill="currentColor" />
  </svg>
);

const Services: FC<ServicesProps> = ({ slice }) => (
  <section
    className="section"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div className="w-layout-blockcontainer container w-container">
      <div id="services-section" className="w-layout-grid _2x1-grid">
        <h2>{slice.primary.heading}</h2>
        <div className="services-list">
          <div className="separator-line" />
          {slice.primary.items.map((item, i) => {
            const bullets = [item.bullet_1, item.bullet_2, item.bullet_3, item.bullet_4].filter(Boolean);
            return (
              <div key={i}>
                <div className="w-layout-grid single-service-grid">
                  <div className="number">{item.number}</div>
                  <div className="accordion-item-wrapper">
                    <a href="#" className="accordion-trigger w-inline-block">
                      <div className="w-layout-hflex service-content-wrapper">
                        <h3>{item.name}</h3>
                      </div>
                      <div className="open-close-box">
                        <div className="expand-icon w-embed">{PLUS_ICON}</div>
                      </div>
                    </a>
                    <div className={i === 0 ? "accordion-content first" : "accordion-content"}>
                      <div className="w-layout-grid accordion-grid-wrapper">
                        <div className="div-block-71">
                          <div className="accordion-content-text">
                            <PrismicRichText field={item.description} />
                          </div>
                          <div>
                            {bullets.map((b, j) => (
                              <div className="service-bullet-point" key={j}>
                                <div className="bullet-indicator" />
                                <p>{b}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                        <PrismicNextImage field={item.image} className="animated-grid-image" fallbackAlt="" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="separator-line" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);

export default Services;
