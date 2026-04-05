import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import AppRoutes from "./routes/AppRoutes";

const App = () => {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: "10px",
            border: "1px solid #e4e7ec",
          },
        }}
      />
      <AppRoutes />
    </BrowserRouter>
  );
};

export default App;
