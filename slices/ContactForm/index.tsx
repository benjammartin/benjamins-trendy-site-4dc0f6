import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";

export type ContactFormProps = SliceComponentProps<Content.ContactFormSlice>;

const ContactForm: FC<ContactFormProps> = ({ slice }) => (
  <section
    className="footer-section"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div className="w-layout-blockcontainer container w-container">
      <div id="contact-section" className="w-layout-hflex work-with-us-block">
        <div className="form-block-3">
          <h2 className="bottom-margin-20px">{slice.primary.heading}</h2>
          <div className="grey-text bottom-margin-60px">
            <PrismicRichText field={slice.primary.description} />
          </div>
          <div className="w-form">
            <form name="Contact-Form" method="get">
              <div className="form-field-wrapper">
                <label htmlFor="Name" className="form-label-2">Your full name</label>
                <input className="form-field w-input" maxLength={256} name="Name" type="text" id="Name" />
              </div>
              <div className="form-field-wrapper">
                <label htmlFor="Email" className="form-label-2">Your email address</label>
                <input className="form-field w-input" maxLength={256} name="Email" type="email" id="Email" required />
              </div>
              <div className="form-field-wrapper">
                <label htmlFor="Message" className="form-label-2">A little bit about your project</label>
                <textarea id="Message" name="Message" maxLength={5000} className="form-field w-input" />
              </div>
              <input type="submit" className="primary-button w-button" value="Submit" />
            </form>
          </div>
        </div>
        <div className="floating-image-wrapper contact-section">
          <PrismicNextImage field={slice.primary.image} className="floating-image" fallbackAlt="" />
          <div className="image-overlay" />
        </div>
      </div>
    </div>
  </section>
);

export default ContactForm;
