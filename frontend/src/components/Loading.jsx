import "./Loading.css";

function Loading({ text = "Loading...", fullPage = false }) {
  return (
    <div className={fullPage ? "loading loading-full" : "loading"}>
      <div className="loading-spinner"></div>
      <p>{text}</p>
    </div>
  );
}

export default Loading;