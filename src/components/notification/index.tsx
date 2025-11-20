"use client";
import {
  __isMobile,
  showErrorPopup,
  convertName,
  getImage,
} from "@/factory/DIT";
import styles from "./scss/notification.module.scss";
import { useEffect, useState } from "react";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { useRouter } from "next/navigation";
import moment from "moment";
import Image from "next/image";
import PaginationComponent from "@/factory/genericAssets/Pagination/pagination";
import {
  customerNotificationsApi,
  unreadCountCustomerNotificationsApi,
} from "@/api/setting";
import { useDataStore } from "@/api/store/store";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

interface NotificationData {
  ticketId?: number;
  orderId?: number;
  category_id?: number;
  category_name?: string;
  sub_category_id?: number;
  sub_category_name?: string;
  product_id?: number;
  product_name?: string;
}

const NotificationPage = () => {
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const isMobile = __isMobile();
  const { setLoading } = useLoading();
  const { push } = useRouter();
  const { setNotificationCount } = useDataStore();

  const getRedirectUrl = (
    catId: number,
    catName: string,
    subCateId: number,
    subCateName: string,
    productId: number,
    productName: string
  ) => {
    if (catId > 0 && subCateId > 0 && productId > 0) {
      return `/prd/${convertName(catName)}/${productId}/${convertName(
        productName
      )}`;
    } else if (catId > 0 && subCateId > 0) {
      return `/plp/${catId}/${convertName(subCateName)}/${subCateId}`;
    } else if (catId > 0) {
      return `/plp/${catId}/${convertName(catName)}/all`;
    } else {
      return "";
    }
  };

  useEffect(() => {
    setLoading(true);
    customerNotificationsApi({ page: page, limit: 10 })
      .then((res) => {
        if (res?.status_code === 1) {
          setNotifications(res?.data || []);
          setCount(res?.count);
          updateCountInProfileDrop();
          trackEvent(eventName.notificationViewed, {});
        }
      })
      .catch(() => showErrorPopup())
      .finally(() => setLoading(false));
  }, [page]);

  const handlePage = (value: number) => {
    setPage(value);
  };

  const updateCountInProfileDrop = () => {
    unreadCountCustomerNotificationsApi()
      .then((res) => {
        if (res?.status_code === 1) {
          setNotificationCount(res?.data);
        }
      })
      .catch((err) => {
        console.log(err);
        showErrorPopup();
      });
  };

  return (
    <div>
      {!isMobile && notifications?.length > 0 && (
        <h2 className={styles["heading"]}>Notifications</h2>
      )}

      <div className={styles["notiCntr"]}>
        {notifications?.length > 0 ? (
          notifications.map((item, i) => {
            let parsedData: NotificationData = {};
            try {
              parsedData = item?.data ? JSON.parse(item?.data) : {};
            } catch {
              parsedData = {};
            }

            return (
              <div
                className={styles["noti"]}
                key={i}
                role={item?.data && "button"}
                onClick={() => {
                  if (item?.notification_type === 11) {
                    if (parsedData?.ticketId) {
                      // push(`/support/view/${parsedData?.ticketId}`);
                    } else {
                      push(`/wallet`);
                    }
                  } else if (parsedData?.orderId) {
                    push(`/ordersummary/${parsedData?.orderId}`);
                  } else if (item?.notification_type === 111) {
                    push(
                      getRedirectUrl(
                        parsedData?.category_id || 0,
                        parsedData?.category_name || "",
                        parsedData?.sub_category_id || 0,
                        parsedData?.sub_category_name || "",
                        parsedData?.product_id || 0,
                        parsedData?.product_name || ""
                      )
                    );
                  }
                }}
              >
                <div className={styles["top"]}>
                  <h2 className={styles["text"]}>{item?.title || ""}</h2>
                  {!isMobile && (
                    <div className="d-flex flex-row gap-1">
                      <Image
                        src={getImage("clock.svg")}
                        alt="clock"
                        width={18}
                        height={18}
                      />
                      <p className={styles["time"]}>
                        {item?.created_at
                          ? moment(
                              moment.utc(item?.created_at).local().format()
                            ).fromNow()
                          : "NA"}
                      </p>
                    </div>
                  )}
                </div>
                <div className={styles["bottom"]}>
                  <p
                    className={styles["msg"]}
                    dangerouslySetInnerHTML={{ __html: item?.notification }}
                  ></p>
                </div>
                {isMobile && (
                  <div className={styles["clock-mobile"]}>
                    <Image
                      src={getImage("clock.svg")}
                      alt="clock"
                      width={18}
                      height={18}
                    />
                    <p className={styles["time"]}>
                      {item?.created_at
                        ? moment(
                            moment.utc(item?.created_at).local().format()
                          ).fromNow()
                        : "NA"}
                    </p>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="text-center mt-4">
            <Image
              src={getImage("/notiRing.svg")}
              alt="No Data"
              width={100}
              height={100}
              className="object-fit-contain"
            />
            <p className={styles["no-Notification"]}>No Notification</p>
            <p className={styles["no-Notification-text"]}>
              There is no notification to show right now.
            </p>
          </div>
        )}
      </div>

      {notifications?.length > 0 && count > 10 ? (
        <PaginationComponent
          handlePage={handlePage}
          page={page}
          total={count}
          countPerPage={10}
        />
      ) : (
        <></>
      )}
    </div>
  );
};

export default NotificationPage;
