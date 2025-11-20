const layout = ({ children }) => {
  return (
    <>
      <div className="topSpece position-relative">
        <div className="container">{children}</div>
      </div>
    </>
  );
};

export default layout;
