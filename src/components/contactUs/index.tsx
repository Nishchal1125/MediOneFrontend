"use client";
import { __isMobile, getImage, showErrorPopup } from "@/factory/DIT";
import styles from "./scss/contactUs.module.scss";
import Image from "next/image";
// import { Field, Form, Formik } from "formik";
// import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
// import * as Yup from "yup";
// import { useRouter } from "next/navigation";
// import { Col, Row } from "react-bootstrap";
// import { contactUsApi } from "@/api/setting";
// import FormError from "../onBoard/errorMsg";

export type FormValues = {
  userName: string;
  email: string;
  countryCode: string;
  mobile: string;
  description: string;
};

const ContactUsPage = () => {
  const isMobile = __isMobile();
  // const { push } = useRouter();
  // const { setLoading } = useLoading();

  // const initialValues: FormValues = {
  //   userName: "",
  //   email: "",
  //   countryCode: "",
  //   mobile: "",
  //   description: "",
  // };

  // const validationSchema = Yup.object({
  //   userName: Yup.string().required("name is required"),
  //   email: Yup.string()
  //     .email("Invalid email format")
  //     .matches(
  //       /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  //       "Please enter a valid email address"
  //     )
  //     .required("email is required"),
  //   mobile: Yup.string()
  //     .required("mobile is required")
  //     .matches(/^[0-9]{10}$/, "Please enter a valid 10-digit mobile number"),
  // });

  // const handleSubmit = (values: FormValues) => {
  //   setLoading(true);

  //   const payload = {
  //     full_name: values.userName,
  //     email: values.email,
  //     phone_number: `+91 ${values.mobile}`,
  //     description: values.description,
  //   };

  //   contactUsApi(payload)
  //     .then((res) => {
  //       if (res?.status_code === 1) {
  //         push("/");
  //       }
  //     })
  //     .catch(() => showErrorPopup())
  //     .finally(() => setLoading(false));
  // };

  return (
    <>
      <div className={styles["contactContainer"]}>
        <div className={styles["mainContainer"]}>
          <div className={styles["first"]}>
            <p className={styles["contact"]}>Contact Us</p>

            <div className={styles["box"]}>
              <div className={styles["content"]}>
                <Image
                  src={getImage("contactUs/call.svg")}
                  alt=""
                  width={isMobile ? 16 : 20}
                  height={isMobile ? 16 : 20}
                />
                <span className={styles["call"]}>Customer Support</span>
              </div>
              <a href="tel:+919319729471" className={styles["text"]}>
                +91-9319729471
              </a>
            </div>

            <div className={styles["box"]}>
              <div className={styles["content"]}>
                <Image
                  src={getImage("contactUs/mail.svg")}
                  alt=""
                  width={isMobile ? 16 : 20}
                  height={isMobile ? 16 : 20}
                />
                <span className={styles["call"]}>E-Mail</span>
              </div>
              <a href="mailto:info@deliverit.net.in" className={styles["text"]}>
                info@deliverit.net.in
              </a>
            </div>

            <div className={styles["box"]}>
              <div className={styles["content"]}>
                <Image
                  src={getImage("contactUs/office.svg")}
                  alt=""
                  width={isMobile ? 16 : 20}
                  height={isMobile ? 16 : 20}
                />
                <span className={styles["call"]}>Office</span>
              </div>
              <p className={styles["text"]}>
                D4, A Block, Panchwathi, Azadpur, Delhi, 110033 India
                <p className={styles["text-CIN"]}>CIN: U51909DL2019PTC345520</p>
              </p>
            </div>
          </div>
          {/* <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({}) => (
            <Form noValidate className="w-100">
              <div className={styles["second"]}>
                <Row g={2}>
                  <Col xs={12} md={6} className="mb-3 mb-md-3">
                    <div className={styles["formFieldContainer"]}>
                      <label className={styles["form-label"]}>
                        Full Name<span className={styles["asterisk"]}>*</span>
                      </label>
                      <Field
                        type="text"
                        name="userName"
                        placeholder="eg. Dominos Janakapuri"
                        className={styles["formInput"]}
                      />
                      <FormError name="userName" />
                    </div>
                  </Col>
                  <Col xs={12} md={6} className="mb-3 mb-md-3">
                    <div className={styles["formFieldContainer"]}>
                      <label className={styles["form-label"]}>
                        Email<span className={styles["asterisk"]}>*</span>
                      </label>
                      <Field
                        type="text"
                        name="email"
                        placeholder="eg. Dominos@gmail.com"
                        className={styles["formInput"]}
                      />
                      <FormError name="email" />
                    </div>
                  </Col>
                  <Col xs={12} md={6}>
                    <div className={styles["formFieldContainer"]}>
                      <label className={styles["form-label"]}>
                        Mobile<span className={styles["asterisk"]}>*</span>
                      </label>
                      <Field
                        type="text"
                        name="mobile"
                        placeholder="eg. 9999911111"
                        maxLength={10}
                        className={styles["formInput"]}
                      />
                      <FormError name="mobile" />
                    </div>
                  </Col>
                </Row>
                <div className={styles["formFieldContainer"]}>
                  <label className={styles["form-label"]}>Description</label>
                  <Field
                    as="textarea"
                    name="description"
                    placeholder="Type your text here"
                    rows={4}
                    className={styles["formInput"]}
                  />
                </div>
                <button type="submit" className={styles["submitButton"]}>
                  Submit
                </button>
              </div>
            </Form>
          )}
        </Formik> */}
        </div>
      </div>
    </>
  );
};

export default ContactUsPage;
