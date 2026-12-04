import {
  useEffect,
  useState,
} from "react";

import {
  NavLink,
} from "react-router-dom";

import {
  Home,
  FileText,
  Library,
  ClipboardCheck,
  School,
  Circle,
} from "lucide-react";

import {
  verificarBackend,
} from "../services/api";


function Sidebar() {

  const [
    backendOnline,
    setBackendOnline
  ] = useState(false);


  useEffect(() => {

    let activo = true;

    async function comprobarBackend() {

      try {

        await verificarBackend();

        if (activo) {
          setBackendOnline(
            true
          );
        }

      } catch {

        if (activo) {
          setBackendOnline(
            false
          );
        }

      }

    }

    comprobarBackend();

    const intervalo =
      setInterval(
        comprobarBackend,
        10000
      );

    return () => {

      activo = false;

      clearInterval(
        intervalo
      );

    };

  }, []);


  return (

    <aside className="sidebar">

      <div>

        <div
          className="brand"
          style={{
            paddingTop: "20px",
            paddingBottom: "18px",
          }}
        >

          <img
            src="/visionu-logo-dark.png"
            alt="VisionU - A un paso de la educación superior - Pre ICFES"
            style={{
              width: "100%",
              maxWidth: "185px",
              height: "auto",
              display: "block",
              margin: "0 auto",
              objectFit: "contain",
            }}
          />

        </div>


        <nav className="sidebar-nav">

          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `nav-item ${
                isActive
                  ? "nav-item-active"
                  : ""
              }`
            }
          >

            <Home size={19} />

            <span>
              Inicio
            </span>

          </NavLink>


          <NavLink
            to="/premarcado"
            className={({ isActive }) =>
              `nav-item ${
                isActive
                  ? "nav-item-active"
                  : ""
              }`
            }
          >

            <FileText size={19} />

            <span>
              Premarcado
            </span>

          </NavLink>


          <button
            className="nav-item nav-item-disabled"
            disabled
          >

            <Library size={19} />

            <span>
              Biblioteca
            </span>

            <small>
              Próximamente
            </small>

          </button>


          <NavLink
            to="/asistencia"
            className={({ isActive }) =>
              `nav-item ${
                isActive
                  ? "nav-item-active"
                  : ""
              }`
            }
          >

            <ClipboardCheck size={19} />

            <span>
              Asistencia
            </span>

          </NavLink>


          <NavLink
            to="/salones"
            className={({ isActive }) =>
              `nav-item ${
                isActive
                  ? "nav-item-active"
                  : ""
              }`
            }
          >

            <School size={19} />

            <span>
              Salones
            </span>

          </NavLink>

        </nav>

      </div>


      <div className="sidebar-footer">

        <div className="backend-status">

          <Circle
            size={9}
            fill={
              backendOnline
                ? "#84B541"
                : "#AEB8BF"
            }
            strokeWidth={0}
          />

          <span>

            {backendOnline
              ? "Sistema conectado"
              : "Backend desconectado"
            }

          </span>

        </div>

        <small>
          VisionU V2
        </small>

      </div>

    </aside>

  );

}


export default Sidebar;
