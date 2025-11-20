import React from "react";

function ShowPrice(props) {
  return <>{props.price ? parseFloat(props.price).toFixed(2) : 0}</>;
}

export default ShowPrice;
