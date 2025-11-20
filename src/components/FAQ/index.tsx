"use client";

import { useState } from "react";
import styles from "./scss/faq.module.scss";
import Image from "next/image";
import { getImage } from "@/factory/DIT";

const FaqPage = () => {
  const [status, setStatus] = useState<number | "">("");
  const [Qst, setQst] = useState<number>(-1);

  const FAQs = [
    {
      title: " About DeliverIt",
      about: [
        {
          qst: "What is DeliverIt by Urban Harvest?",
          ans: "DeliverIt by Urban Harvest is a fast, reliable food supply platform tailored for restaurants. Specializing in fresh, high-quality ingredients like fruits and vegetables, we deliver directly to your kitchen within an hour. Our commitment to transparency and quality ensures every product is sourced from trusted farmers and meets strict food safety standards, so you can create exceptional dishes with confidence.",
        },
        {
          qst: "Why Choose DeliverIt by Urban Harvest?",
          ans: `1. Top Quality & Freshness: We source directly from reliable producers, ensuring fresh, clean, and safe ingredients. <br/> 2. 2-Hour Delivery: Avoid last-minute shortages with our on-demand delivery, keeping your kitchen running smoothly. <br/> 3. Easy Ordering: Our user-friendly platform makes it simple to get what you need, when you need it. <br/> 4. Consistent & Reliable: Enhance your kitchen’s efficiency and uphold a reputation for quality with DeliverIt.`,
        },
      ],
    },
    {
      title: " Account Related Issues",
      about: [
        {
          qst: "How do I change my delivery time slot?",
          ans: "You can select your preferred delivery time slot for each order on both our app and website. Simply choose your desired slot at checkout, and we’ll ensure your order is delivered accordingly.",
        },
        {
          qst: "Can I change my registered login number?",
          ans: "Yes, you can easily update your login number in the app’s profile settings. This allows you to change your login number and password as needed.",
        },
        {
          qst: "Can I have separate login numbers for each of my outlets?",
          ans: "Absolutely! Please contact us at info@deliverit.net.in or call our helpline at +91-9319729471, and we’ll assist in setting up individual logins for each outlet",
        },
      ],
    },
    {
      title: "Order Related Issues",
      about: [
        {
          qst: "How can I track my order status?",
          ans: "To track your order, please contact us at info@deliverit.net.in or call our helpline at +91-9319729471, and our support team will assist you.",
        },
        {
          qst: "Can I reschedule my order?",
          ans: "Currently, we don’t offer the option to reschedule orders. Your order will be delivered on the date displayed on the cart, checkout page, and in the orders section.",
        },
        {
          qst: "How do I cancel my order?",
          ans: "To cancel your order, please reach out to us at info@deliverit.net.in or call our helpline at +91-9319729471, and we’ll guide you through the process.",
        },
        {
          qst: "What is the minimum order value?",
          ans: "The minimum order value varies by city and depends on your order frequency. Typically, it ranges from Rs 499 to Rs 999",
        },
      ],
    },
    {
      title: "Post Delivery Issues",
      about: [
        {
          qst: "How can I view my previous orders and invoices?",
          ans: "All past orders and invoices can be accessed under the My Orders section.",
        },
        {
          qst: "What if an item is missing from my invoice?",
          ans: "If an item isn’t listed on the invoice, it may be out of stock or did not meet our quality standards. The amount will be automatically refunded within 5–7 business days",
        },
        {
          qst: "What should I do if I receive a damaged or incorrect item?",
          ans: "Please return any damaged or incorrect items to the delivery agent at the time of delivery, noting it on the delivery challan. Refunds are processed within 5–7 business days.",
        },
        {
          qst: "What if the product quality is poor?",
          ans: "For quality issues, please return the item upon delivery. If noticed later, report it within 24 hours (perishables) or 48 hours (non-perishables) by contacting info@deliverit.net.in or calling +91-9319729471.",
        },
        {
          qst: "How can I get a refund for a missing item?",
          ans: "If an item is missing but invoiced, note it on the Proof of Delivery (P.O.D.). Refunds for missing items will be processed within 24–48 hours.",
        },
        { qst: "Can I exchange an item?", ans: "We do not offer exchanges." },
        {
          qst: "Can I return an item after delivery?",
          ans: "Returns are only accepted at the time of delivery. Quality issues must be noted on the delivery challan.",
        },
      ],
    },
    {
      title: "Payment and Refund Related Issues",
      about: [
        {
          qst: "How long does it take for a refund to appear in my account?",
          ans: "Refunds are typically processed within 5–7 business days to the original payment method. If you’ve enabled “Refund to Wallet” in the DeliverIt wallet section, refunds are processed instantly.",
        },
        {
          qst: "Will I be notified when a refund is credited?",
          ans: "Yes, you’ll receive a notification in the DeliverIt app as soon as your refund is processed.",
        },
      ],
    },
  ];

  return (
    <div className={styles["faqPageContainer"]}>
      <div className={styles["faqAccordionList"]}>
        {FAQs?.map((item, i) => {
          return (
            <>
              <div
                className={`${styles["accrodianPading"]} ${
                  status === i
                    ? styles["afterClickAccordian"]
                    : styles["defaultAccordian"]
                }`}
                key={i}
              >
                <div
                  className={`${
                    status === i
                      ? styles["faqAccordianAfterClick"]
                      : styles["faqAccordian"]
                  }  `}
                  onClick={() => {
                    setStatus(i === status ? "" : i);
                  }}
                  role="button"
                >
                  <p className={styles["faqTittle"]}>{item?.title}</p>
                  {status === i ? (
                    <Image
                      src={getImage("/faq/closeAccordian.svg")}
                      alt=""
                      width={20}
                      height={20}
                      className="object-fit-contain"
                    />
                  ) : (
                    <span>
                      <Image
                        alt="accrodianPlus"
                        width={14}
                        height={14}
                        src={getImage("/faq/accordian.svg")}
                      />
                    </span>
                  )}
                </div>
                {status === i && (
                  <div className="accordion" id="accordionExample">
                    {item?.about?.map((qst, ind) => (
                      <div
                        className={`accordion-item bg-white rounded-3  border-0 mb-3`}
                        key={ind}
                      >
                        <h2 className="accordion-header">
                          <button
                            className={`accordion-button d-flex g-5 bg-transparent border-0 shadow-none  ${
                              styles["accordion-button"]
                            } ${Qst === ind ? "" : "collapsed"}`}
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target={`#collapse${ind + 1}`}
                            aria-expanded="true"
                            aria-controls={`collapse${ind + 1}`}
                            onClick={() => {
                              setQst(ind);
                            }}
                          >
                            {qst?.qst}
                          </button>
                        </h2>
                        <div
                          id={`collapse${ind + 1}`}
                          className={`accordion-collapse collapse ${
                            Qst === ind ? "show" : ""
                          }`}
                          data-bs-parent="#accordionExample"
                        >
                          <div className={styles["accordion-body"]}>
                            <div
                              className={styles["accordian-bodyText"]}
                              dangerouslySetInnerHTML={{ __html: qst?.ans }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          );
        })}
      </div>
    </div>
  );
};

export default FaqPage;
