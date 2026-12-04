import {
  useNavigate,
} from "react-router-dom";

import {
  FileText,
  ClipboardCheck,
  School,
  ArrowRight,
  Library,
} from "lucide-react";


function Home() {

  const navigate =
    useNavigate();


  return (

    <div className="page">

      <div className="page-header">

        <div>

          <span className="eyebrow">
            Plataforma VisionU
          </span>

          <h1>
            Gestión de evaluaciones
          </h1>

          <p>
            Centraliza la preparación,
            organización y procesamiento
            de tus jornadas académicas.
          </p>

        </div>

      </div>


      <section className="welcome-panel">

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "28px",
            width: "100%",
            flexWrap: "wrap",
          }}
        >

          <div
            style={{
              flex: "1 1 430px",
            }}
          >

            <img
              src="/visionu-logo-dark.png"
              alt="VisionU - A un paso de la educación superior - Pre ICFES"
              style={{
                width: "100%",
                maxWidth: "310px",
                height: "auto",
                display: "block",
                marginBottom: "22px",
                objectFit: "contain",
              }}
            />

            <h2>
              ¿Qué necesitas hacer hoy?
            </h2>

            <p>
              Selecciona uno de los módulos
              disponibles para comenzar.
            </p>

          </div>


          <div className="welcome-decoration">

            <span />
            <span />
            <span />

          </div>

        </div>

      </section>


      <div className="section-title-row">

        <div>

          <h2>
            Módulos
          </h2>

          <p>
            Herramientas disponibles en VisionU.
          </p>

        </div>

      </div>


      <div className="modules-grid">

        <article
          className="module-card module-card-active"
          onClick={() =>
            navigate("/premarcado")
          }
        >

          <div className="module-icon">

            <FileText size={25} />

          </div>

          <div className="module-card-body">

            <div className="module-title-row">

              <h3>
                Premarcado
              </h3>

              <span className="status-badge">
                Disponible
              </span>

            </div>

            <p>
              Genera hojas personalizadas
              desde Excel con QR y guías OMR
              automáticas.
            </p>

          </div>

          <div className="module-footer">

            <span>
              Abrir módulo
            </span>

            <ArrowRight size={18} />

          </div>

        </article>


        <article
          className="module-card module-card-disabled"
        >

          <div className="module-icon module-icon-muted">

            <Library size={25} />

          </div>

          <div className="module-card-body">

            <h3>
              Biblioteca
            </h3>

            <p>
              Reutiliza plantillas PDF
              y listados de estudiantes.
            </p>

          </div>

          <span className="coming-soon">
            Próximamente
          </span>

        </article>


        <article
          className="module-card module-card-active"
          onClick={() =>
            navigate("/asistencia")
          }
        >

          <div className="module-icon">

            <ClipboardCheck size={25} />

          </div>

          <div className="module-card-body">

            <div className="module-title-row">

              <h3>
                Asistencia
              </h3>

              <span className="status-badge">
                Disponible
              </span>

            </div>

            <p>
              Registra inicio y fin por sesión
              y genera el formato institucional.
            </p>

          </div>

          <div className="module-footer">

            <span>
              Abrir módulo
            </span>

            <ArrowRight size={18} />

          </div>

        </article>


        <article
          className="module-card module-card-active"
          onClick={() =>
            navigate("/salones")
          }
        >

          <div className="module-icon">

            <School size={25} />

          </div>

          <div className="module-card-body">

            <div className="module-title-row">

              <h3>
                Salones
              </h3>

              <span className="status-badge">
                Disponible
              </span>

            </div>

            <p>
              Distribuye estudiantes al azar
              respetando la capacidad de cada salón.
            </p>

          </div>

          <div className="module-footer">

            <span>
              Abrir módulo
            </span>

            <ArrowRight size={18} />

          </div>

        </article>

      </div>

    </div>

  );

}


export default Home;
