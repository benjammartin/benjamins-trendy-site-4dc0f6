import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicNextLink } from "@prismicio/next";
import { PrismicRichText } from "@prismicio/react";

type LinkItem = {
  label: Content.SettingsDocumentDataNavLinksItem["label"];
  link: Content.SettingsDocumentDataNavLinksItem["link"];
};

const LinkColumn: FC<{ heading: string; items: readonly LinkItem[] }> = ({ heading, items }) => (
  <div>
    <h3 className="bottom-margin-small">{heading}</h3>
    {items.map((item, i) => (
      <PrismicNextLink key={i} field={item.link} className="footer-link">
        {item.label}
      </PrismicNextLink>
    ))}
  </div>
);

export const Footer: FC<{ settings: Content.SettingsDocument }> = ({ settings }) => (
  <div className="w-layout-blockcontainer container w-container">
    <div className="w-layout-grid footer-grid-top">
      <LinkColumn heading="Quick Links" items={settings.data.footer_quick_links} />
      <LinkColumn heading="Resources" items={settings.data.footer_resources_links} />
      <LinkColumn heading="Contact" items={settings.data.footer_contact_links} />
      <div className="newsletter-form-wrapper">
        <h3 className="bottom-margin-small">{settings.data.newsletter_heading}</h3>
        <div className="form-block">
          <div className="w-form">
            <form name="Newsletter-Form" method="get">
              <div className="form-field-wrapper">
                <label htmlFor="newsletter-email" className="form-label">Your email address</label>
                <input className="form-field w-input" maxLength={256} name="Email" type="email" id="newsletter-email" required />
              </div>
              <input type="submit" className="primary-button w-button" value="Submit" />
            </form>
          </div>
        </div>
      </div>
    </div>
    <div className="footer-grid-bottom">
      <div className="dark-footer-links-wrapper">
        {settings.data.legal_links.map((item, i) => (
          <PrismicNextLink key={i} field={item.link} className="footer-link">
            {item.label}
          </PrismicNextLink>
        ))}
      </div>
      <div className="dark-footer-links-wrapper">
        <PrismicRichText field={settings.data.credit_text} />
      </div>
    </div>
  </div>
);
