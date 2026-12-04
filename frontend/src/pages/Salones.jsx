import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  ArrowLeft,
  Dices,
  Download,
  Plus,
  Search,
  School,
  Trash2,
  Users,
} from "lucide-react";

import FileUpload from "../components/FileUpload";

import {
  analizarExcel,
  distribuirSalones,
  exportarSalonesExcel,
} from "../services/api";


const estilos = `
  .rooms-config {
    display:grid;
    gap:10px;
  }

  .room-row {
    display:grid;
    grid-template-columns:1fr 150px 44px;
    gap:10px;
    align-items:end;
    padding:12px;
    border:1px solid #e0e7ea;
    border-radius:11px;
    background:#fff;
  }

  .room-remove {
    height:42px;
    display:flex;
    align-items:center;
    justify-content:center;
    border:1px solid #eadede;
    border-radius:9px;
    background:#fff7f7;
    color:#9b5555;
    cursor:pointer;
  }

  .room-add {
    margin-top:10px;
    display:inline-flex;
    align-items:center;
    gap:7px;
    padding:10px 14px;
    border:1px solid #d7e1e6;
    border-radius:10px;
    background:#fff;
    color:#174253;
    font-weight:700;
    cursor:pointer;
  }

  .room-summary {
    display:grid;
    grid-template-columns:repeat(auto-fit,minmax(180px,1fr));
    gap:10px;
    margin:16px 0;
  }

  .room-summary-card {
    padding:14px;
    border:1px solid #dfe7ea;
    border-radius:11px;
    background:#fff;
  }

  .room-summary-card span {
    display:block;
    color:#7a8993;
    font-size:11px;
    text-transform:uppercase;
  }

  .room-summary-card strong {
    display:block;
    margin-top:3px;
    color:#123746;
    font-size:20px;
  }

  .rooms-toolbar {
    display:flex;
    gap:12px;
    align-items:center;
    justify-content:space-between;
    flex-wrap:wrap;
    margin-bottom:16px;
  }

  .rooms-search {
    position:relative;
    flex:1;
    min-width:260px;
  }

  .rooms-search svg {
    position:absolute;
    left:14px;
    top:50%;
    transform:translateY(-50%);
    color:#84929c;
  }

  .rooms-search input {
    width:100%;
    box-sizing:border-box;
    padding:12px 14px 12px 42px;
    border:1px solid #d9e3e8;
    border-radius:10px;
    outline:none;
  }

  .rooms-primary {
    display:inline-flex;
    align-items:center;
    gap:8px;
    padding:11px 15px;
    border:0;
    border-radius:10px;
    background:#004f6a;
    color:#fff;
    font-weight:700;
    cursor:pointer;
  }

  .rooms-secondary {
    display:inline-flex;
    align-items:center;
    gap:8px;
    padding:11px 15px;
    border:1px solid #d7e1e6;
    border-radius:10px;
    background:#fff;
    color:#174253;
    font-weight:700;
    cursor:pointer;
  }

  .rooms-primary:disabled,
  .rooms-secondary:disabled {
    opacity:.5;
    cursor:not-allowed;
  }

  .rooms-table-wrap {
    overflow:auto;
    max-height:560px;
    border:1px solid #dfe7ea;
    border-radius:12px;
  }

  .rooms-table {
    width:100%;
    border-collapse:collapse;
    min-width:700px;
  }

  .rooms-table thead {
    position:sticky;
    top:0;
    z-index:2;
  }

  .rooms-table th {
    text-align:left;
    padding:12px 14px;
    background:#f5f8f9;
    color:#5f707b;
    font-size:11px;
    text-transform:uppercase;
    border-bottom:1px solid #dfe7ea;
  }

  .rooms-table td {
    padding:12px 14px;
    border-bottom:1px solid #edf1f3;
    color:#263943;
    font-size:13px;
  }

  .room-pill {
    display:inline-flex;
    padding:6px 10px;
    border-radius:999px;
    background:#edf6f9;
    color:#00516d;
    font-size:11px;
    font-weight:800;
  }

  @media(max-width:650px) {
    .room-row {
      grid-template-columns:1fr;
    }

    .room-remove {
      width:44px;
    }
  }
`;


function Salones() {

  const navigate =
    useNavigate();

  const [
    excel,
    setExcel
  ] = useState(null);

  const [
    hoja,
    setHoja
  ] = useState(
    "PANAMERICANO"
  );

  const [
    grado,
    setGrado
  ] = useState(
    "10"
  );

  const [
    lugar,
    setLugar
  ] = useState("");

  const [
    grupo,
    setGrupo
  ] = useState("");

  const [
    estudiantes,
    setEstudiantes
  ] = useState([]);

  const [
    salones,
    setSalones
  ] = useState([
    {
      id: 1,
      nombre:
        "Salón 1",
      capacidad:
        30,
    },
    {
      id: 2,
      nombre:
        "Salón 2",
      capacidad:
        30,
    },
  ]);

  const [
    asignaciones,
    setAsignaciones
  ] = useState([]);

  const [
    resumen,
    setResumen
  ] = useState([]);

  const [
    busqueda,
    setBusqueda
  ] = useState("");

  const [
    cargando,
    setCargando
  ] = useState(false);

  const [
    distribuyendo,
    setDistribuyendo
  ] = useState(false);

  const [
    exportando,
    setExportando
  ] = useState(false);

  const [
    error,
    setError
  ] = useState("");


  useEffect(() => {

    if (
      !excel
      ||
      !hoja.trim()
    ) {

      setEstudiantes([]);

      setAsignaciones([]);

      setResumen([]);

      return;

    }

    const timer =
      setTimeout(
        async () => {

          try {

            setCargando(
              true
            );

            setError("");

            const resultado =
              await analizarExcel({
                excel,
                hoja,
                grado,
              });

            setEstudiantes(
              resultado.estudiantes
            );

            setAsignaciones([]);

            setResumen([]);

            const primero =
              resultado
                .estudiantes[
                  0
                ];

            if (primero) {

              setGrupo(
                valor =>
                  valor
                  ||
                  primero.grupo
                  ||
                  ""
              );

              setLugar(
                valor =>
                  valor
                  ||
                  primero.curso
                  ||
                  primero.colegio
                  ||
                  ""
              );

            }

          } catch (error) {

            setEstudiantes([]);

            setAsignaciones([]);

            setResumen([]);

            setError(
              error.message
              ||
              "No fue posible cargar el listado."
            );

          } finally {

            setCargando(
              false
            );

          }

        },
        450
      );

    return () =>
      clearTimeout(
        timer
      );

  }, [
    excel,
    hoja,
    grado,
  ]);


  const capacidadTotal =
    salones.reduce(
      (
        total,
        salon
      ) =>
        total
        +
        (
          Number(
            salon.capacidad
          )
          ||
          0
        ),
      0
    );


  const asignacionesFiltradas =
    useMemo(
      () => {

        const termino =
          busqueda
            .trim()
            .toLowerCase();

        if (!termino) {
          return asignaciones;
        }

        return asignaciones.filter(
          estudiante =>
            [
              estudiante.nombre,
              estudiante.documento,
              estudiante.salon,
              estudiante.grupo,
            ]
              .join(" ")
              .toLowerCase()
              .includes(
                termino
              )
        );

      },
      [
        asignaciones,
        busqueda,
      ]
    );


  function cambiarSalon(
    id,
    campo,
    valor,
  ) {

    setSalones(
      actuales =>
        actuales.map(
          salon =>
            salon.id
            === id
              ? {
                  ...salon,
                  [campo]:
                    campo === "capacidad"
                      ? valor
                      : valor,
                }
              : salon
        )
    );

    setAsignaciones([]);

    setResumen([]);

  }


  function agregarSalon() {

    const siguienteId =
      Math.max(
        0,
        ...salones.map(
          salon =>
            salon.id
        )
      )
      + 1;

    setSalones(
      actuales => [
        ...actuales,
        {
          id:
            siguienteId,
          nombre:
            `Salón ${siguienteId}`,
          capacidad:
            30,
        },
      ]
    );

  }


  function eliminarSalon(
    id
  ) {

    if (
      salones.length
      <= 1
    ) {
      return;
    }

    setSalones(
      actuales =>
        actuales.filter(
          salon =>
            salon.id
            !== id
        )
    );

    setAsignaciones([]);

    setResumen([]);

  }


  async function generarDistribucion() {

    if (
      estudiantes.length
      === 0
    ) {

      setError(
        "Carga primero el listado de estudiantes."
      );

      return;

    }

    try {

      setDistribuyendo(
        true
      );

      setError("");

      const respuesta =
        await distribuirSalones({
          estudiantes,
          salones:
            salones.map(
              salon => ({
                nombre:
                  salon.nombre,
                capacidad:
                  Number(
                    salon.capacidad
                  ),
              })
            ),
        });

      setAsignaciones(
        respuesta.asignaciones
      );

      setResumen(
        respuesta.resumen
      );

    } catch (error) {

      setError(
        error.message
        ||
        "No fue posible distribuir los estudiantes."
      );

    } finally {

      setDistribuyendo(
        false
      );

    }

  }


  async function descargarExcel() {

    if (
      asignaciones.length
      === 0
    ) {

      setError(
        "Primero realiza la distribución."
      );

      return;

    }

    if (!lugar.trim()) {

      setError(
        "Escribe el lugar."
      );

      return;

    }

    try {

      setExportando(
        true
      );

      setError("");

      const blob =
        await exportarSalonesExcel({
          lugar,
          grupo,
          asignaciones,
        });

      const url =
        URL.createObjectURL(
          blob
        );

      const enlace =
        document.createElement(
          "a"
        );

      enlace.href =
        url;

      enlace.download =
        `Salones_${grupo || "VisionU"}.xlsx`;

      document.body.appendChild(
        enlace
      );

      enlace.click();

      enlace.remove();

      setTimeout(
        () =>
          URL.revokeObjectURL(
            url
          ),
        1000
      );

    } catch (error) {

      setError(
        error.message
        ||
        "No fue posible exportar la distribución."
      );

    } finally {

      setExportando(
        false
      );

    }

  }


  return (

    <div className="page">

      <style>
        {estilos}
      </style>

      <button
        className="back-button"
        onClick={() =>
          navigate("/")
        }
      >

        <ArrowLeft
          size={17}
        />

        Volver

      </button>


      <div className="page-header">

        <div>

          <span className="eyebrow">
            Módulo
          </span>

          <h1>
            Salones aleatorios
          </h1>

          <p>
            Distribuye estudiantes de forma aleatoria
            y equilibrada respetando la capacidad de cada salón.
          </p>

        </div>

      </div>


      <section className="content-card">

        <div className="card-heading">

          <div className="step-number">
            1
          </div>

          <div>

            <h2>
              Base de estudiantes
            </h2>

            <p>
              Carga la misma base utilizada por VisionU.
            </p>

          </div>

        </div>


        <FileUpload
          title="Listado de estudiantes"
          description="Excel con el listado que será distribuido."
          type="excel"
          accept=".xlsx,.xlsm"
          file={excel}
          onChange={setExcel}
        />


        <div
          className="form-grid"
          style={{
            marginTop:
              "18px",
          }}
        >

          <label className="field">

            <span>
              Hoja del Excel
            </span>

            <input
              value={hoja}
              onChange={event =>
                setHoja(
                  event.target.value
                )
              }
              placeholder="Ej. PANAMERICANO"
            />

          </label>


          <label className="field">

            <span>
              Grado
            </span>

            <select
              value={grado}
              onChange={event =>
                setGrado(
                  event.target.value
                )
              }
            >

              {Array.from(
                {
                  length: 11
                },
                (
                  _,
                  index
                ) => (

                  <option
                    key={
                      index + 1
                    }
                    value={
                      String(
                        index + 1
                      )
                    }
                  >

                    {index + 1}

                  </option>

                )
              )}

            </select>

          </label>


          <label className="field">

            <span>
              Lugar
            </span>

            <input
              value={lugar}
              onChange={event =>
                setLugar(
                  event.target.value
                )
              }
              placeholder="Ej. Colegio Panamericano"
            />

          </label>


          <label className="field">

            <span>
              Grupo
            </span>

            <input
              value={grupo}
              onChange={event =>
                setGrupo(
                  event.target.value
                )
              }
              placeholder="Ej. CONV24"
            />

          </label>

        </div>

      </section>


      <section className="content-card">

        <div className="card-heading">

          <div className="step-number">
            2
          </div>

          <div>

            <h2>
              Configurar salones
            </h2>

            <p>
              Define el nombre y la capacidad máxima.
            </p>

          </div>

        </div>


        <div className="rooms-config">

          {salones.map(
            salon => (

              <div
                className="room-row"
                key={
                  salon.id
                }
              >

                <label className="field">

                  <span>
                    Salón
                  </span>

                  <input
                    value={
                      salon.nombre
                    }
                    onChange={event =>
                      cambiarSalon(
                        salon.id,
                        "nombre",
                        event.target.value
                      )
                    }
                    placeholder="Ej. 201"
                  />

                </label>


                <label className="field">

                  <span>
                    Capacidad
                  </span>

                  <input
                    type="number"
                    min="1"
                    value={
                      salon.capacidad
                    }
                    onChange={event =>
                      cambiarSalon(
                        salon.id,
                        "capacidad",
                        event.target.value
                      )
                    }
                  />

                </label>


                <button
                  className="room-remove"
                  disabled={
                    salones.length
                    <= 1
                  }
                  title="Eliminar salón"
                  onClick={() =>
                    eliminarSalon(
                      salon.id
                    )
                  }
                >

                  <Trash2
                    size={17}
                  />

                </button>

              </div>

            )
          )}

        </div>


        <button
          className="room-add"
          onClick={
            agregarSalon
          }
        >

          <Plus
            size={16}
          />

          Agregar salón

        </button>


        <div
          className="rooms-toolbar"
          style={{
            marginTop:
              "20px",
            marginBottom:
              "0",
          }}
        >

          <div>

            <strong>
              {estudiantes.length}
            </strong>
            {" "}estudiantes ·{" "}

            <strong>
              {capacidadTotal}
            </strong>
            {" "}cupos disponibles

          </div>


          <button
            className="rooms-primary"
            disabled={
              cargando
              ||
              estudiantes.length
              === 0
              ||
              distribuyendo
            }
            onClick={
              generarDistribucion
            }
          >

            <Dices
              size={18}
            />

            {asignaciones.length > 0
              ? "Volver a mezclar"
              : "Distribuir al azar"
            }

          </button>

        </div>

      </section>


      <section className="content-card">

        <div className="card-heading">

          <div className="step-number">
            3
          </div>

          <div>

            <h2>
              Distribución
            </h2>

            <p>
              Revisa el resultado antes de exportar.
            </p>

          </div>

        </div>


        {error && (

          <div className="error-message">
            {error}
          </div>

        )}


        {resumen.length > 0 && (

          <div className="room-summary">

            {resumen.map(
              salon => (

                <div
                  className="room-summary-card"
                  key={
                    salon.nombre
                  }
                >

                  <span>
                    {salon.nombre}
                  </span>

                  <strong>
                    {salon.asignados}
                    {" / "}
                    {salon.capacidad}
                  </strong>

                </div>

              )
            )}

          </div>

        )}


        {asignaciones.length === 0 ? (

          <div className="empty-preview">

            <School
              size={28}
            />

            <p>
              Configura los salones y realiza
              la distribución aleatoria.
            </p>

          </div>

        ) : (

          <>

            <div className="rooms-toolbar">

              <div className="rooms-search">

                <Search
                  size={18}
                />

                <input
                  type="text"
                  placeholder="Buscar estudiante o salón..."
                  value={busqueda}
                  onChange={event =>
                    setBusqueda(
                      event.target.value
                    )
                  }
                />

              </div>


              <button
                className="rooms-secondary"
                disabled={
                  exportando
                }
                onClick={
                  descargarExcel
                }
              >

                <Download
                  size={17}
                />

                {exportando
                  ? "Generando..."
                  : "Exportar formato oficial"
                }

              </button>

            </div>


            <div className="rooms-table-wrap">

              <table className="rooms-table">

                <thead>

                  <tr>

                    <th>
                      #
                    </th>

                    <th>
                      Nombre completo
                    </th>

                    <th>
                      Documento
                    </th>

                    <th>
                      Grupo
                    </th>

                    <th>
                      Salón
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {asignacionesFiltradas.map(
                    (
                      estudiante,
                      index
                    ) => (

                      <tr
                        key={
                          `${estudiante.documento}-${estudiante.salon}`
                        }
                      >

                        <td>
                          {index + 1}
                        </td>

                        <td>

                          <strong>
                            {estudiante.nombre}
                          </strong>

                        </td>

                        <td>
                          {estudiante.documento}
                        </td>

                        <td>
                          {estudiante.grupo}
                        </td>

                        <td>

                          <span className="room-pill">
                            {estudiante.salon}
                          </span>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          </>

        )}

      </section>

    </div>

  );

}


export default Salones;
