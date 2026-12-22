import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import AppRoutes from "./routes/AppRoutes.jsx";
import { useLang } from "./i18n/index.jsx";

function App() {
  const { lang } = useLang();
  const rtl = lang === "ar";

  return (
    <>
      <ToastContainer
        position={rtl ? "top-left" : "top-right"}
        rtl={rtl}
        autoClose={3000}
        theme="colored"
      />

      <AppRoutes />
    </>
  );
}

export default App;