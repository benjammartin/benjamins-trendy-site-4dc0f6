import { FC } from "react";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";

export type StatsProps = SliceComponentProps<Content.StatsSlice>;

const Stats: FC<StatsProps> = ({ slice }) => (
  <section
    className="section"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div className="w-layout-blockcontainer container w-container">
      <h2 className="uppercase-small-heading">{slice.primary.heading}</h2>
      <div className="w-layout-hflex stats-block">
        {slice.primary.items.map((item, i) => (
          <div className="stat-wrapper" key={i}>
            <div className="stat">{item.value}</div>
            <div className="grey-text">{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default Stats;
