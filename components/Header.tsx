import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicNextImage, PrismicNextLink } from "@prismicio/next";

export const Header: FC<{ settings: Content.SettingsDocument }> = ({ settings }) => (
  <div className="navbar-logo-left">
    <div role="banner" className="navbar-logo-left-container w-nav">
      <div className="container">
        <div className="navbar-wrapper">
          <a href="#" className="navbar-brand w-nav-brand">
            <PrismicNextImage field={settings.data.logo} alt="" />
          </a>
          <nav role="navigation" className="nav-menu-wrapper w-nav-menu">
            <ul role="list" className="nav-menu-two w-list-unstyled">
              {settings.data.nav_links.map((item, i) => (
                <li key={i}>
                  <PrismicNextLink field={item.link} className="nav-link">
                    {item.label}
                  </PrismicNextLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="menu-button w-nav-button">
            <div className="w-icon-nav-menu" />
          </div>
        </div>
      </div>
    </div>
  </div>
);
