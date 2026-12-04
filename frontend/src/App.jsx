import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";

import Home from "./pages/Home";
import Premarcado from "./pages/Premarcado";
import Asistencia from "./pages/Asistencia";
import Salones from "./pages/Salones";


function App() {

  return (

    <div className="app-shell">

      <Sidebar />

      <main className="main-content">

        <Routes>

          <Route
            path="/"
            element={<Home />}
          />

          <Route
            path="/premarcado"
            element={<Premarcado />}
          />

          <Route
            path="/asistencia"
            element={<Asistencia />}
          />

          <Route
            path="/salones"
            element={<Salones />}
          />

          <Route
            path="*"
            element={
              <Navigate
                to="/"
                replace
              />
            }
          />

        </Routes>

      </main>

    </div>

  );

}


export default App;
