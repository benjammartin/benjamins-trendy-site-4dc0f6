import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";

export type ProjectsProps = SliceComponentProps<Content.ProjectsSlice>;

const Projects: FC<ProjectsProps> = ({ slice }) => (
  <section
    className="section"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div id="projects-section" className="w-layout-blockcontainer container w-container">
      <h2 className="bottom-margin-medium">{slice.primary.heading}</h2>
      <div className="project-thumbnails-wrapper">
        {slice.primary.items.map((item, i) => {
          const labels = (item.labels ?? "").split(",").map((s) => s.trim()).filter(Boolean);
          const rightAligned = item.align === "right";
          return (
            <div className={rightAligned ? "project-thumbnail right-aligned" : "project-thumbnail"} key={i}>
              <div className="floating-image-wrapper">
                <PrismicNextImage field={item.image} className="floating-image" fallbackAlt="" />
                <div className={rightAligned ? "image-overlay reverse-direction" : "image-overlay"} />
              </div>
              <div className={rightAligned ? "project-content-box left-aligned" : "project-content-box"}>
                <div className="project-description">
                  <h3>{item.name}</h3>
                  <div className="w-layout-hflex flex-block-2 bottom-margin-15px">
                    {labels.map((label, j) => (
                      <div key={j} className="project-label">{label}</div>
                    ))}
                  </div>
                  <PrismicRichText field={item.description} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);

export default Projects;
