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
  Bell,
  Check,
  FileSpreadsheet,
  FileText,
  LogIn,
  LogOut,
  Mail,
  RotateCcw,
  Search,
  Send,
  Sun,
  Sunset,
  UserCheck,
  Users,
  UserX,
  X,
} from "lucide-react";

import FileUpload from "../components/FileUpload";

import {
  analizarExcel,
  exportarAsistenciaExcel,
  exportarAsistenciaPdf,
  notificarInasistencia,
  notificarAusentes,
} from "../services/api";


const estilos = `
  .att-summary {
    display:grid;
    grid-template-columns:repeat(5,1fr);
    gap:12px;
    margin-bottom:20px;
  }

  .att-stat {
    display:flex;
    align-items:center;
    gap:12px;
    padding:16px;
    border:1px solid #e0e7ea;
    border-radius:12px;
    background:#fff;
  }

  .att-stat svg {
    color:#00516d;
    flex:none;
  }

  .att-stat span {
    display:block;
    color:#7a8993;
    font-size:11px;
    text-transform:uppercase;
  }

  .att-stat strong {
    display:block;
    color:#123746;
    font-size:22px;
    margin-top:2px;
  }

  .att-toolbar {
    display:flex;
    gap:12px;
    align-items:center;
    justify-content:space-between;
    flex-wrap:wrap;
    margin-bottom:18px;
  }

  .att-search {
    position:relative;
    flex:1;
    min-width:270px;
  }

  .att-search svg {
    position:absolute;
    left:14px;
    top:50%;
    transform:translateY(-50%);
    color:#84929c;
  }

  .att-search input {
    width:100%;
    box-sizing:border-box;
    padding:12px 14px 12px 42px;
    border:1px solid #d9e3e8;
    border-radius:10px;
    background:#fff;
    color:#1f2933;
    outline:none;
  }

  .att-actions {
    display:flex;
    gap:8px;
    flex-wrap:wrap;
  }

  .att-secondary,
  .att-notify-all {
    display:inline-flex;
    align-items:center;
    gap:7px;
    border-radius:10px;
    padding:10px 14px;
    font-weight:600;
    cursor:pointer;
  }

  .att-secondary {
    border:1px solid #d7e1e6;
    background:#fff;
    color:#174253;
  }

  .att-notify-all {
    border:1px solid #dce9c9;
    background:#f1f7e7;
    color:#5d8428;
  }

  .att-secondary:disabled,
  .att-notify-all:disabled,
  .journey-button:disabled,
  .notify-btn:disabled {
    opacity:.45;
    cursor:not-allowed;
  }

  .att-table-wrap {
    border:1px solid #dfe7ea;
    border-radius:12px;
    overflow:auto;
    max-height:620px;
  }

  .att-table {
    width:100%;
    border-collapse:collapse;
    min-width:1380px;
  }

  .att-table thead {
    position:sticky;
    top:0;
    z-index:3;
  }

  .att-table th {
    text-align:left;
    padding:12px 14px;
    background:#f5f8f9;
    color:#5f707b;
    font-size:11px;
    text-transform:uppercase;
    border-bottom:1px solid #dfe7ea;
  }

  .att-table td {
    padding:12px 14px;
    border-bottom:1px solid #edf1f3;
    color:#263943;
    font-size:13px;
    vertical-align:top;
  }

  .journey-card {
    min-width:260px;
    padding:10px;
    border:1px solid #e1e8eb;
    border-radius:11px;
    background:#fbfcfd;
  }

  .journey-title {
    display:flex;
    align-items:center;
    gap:7px;
    margin-bottom:8px;
    color:#00425e;
    font-weight:800;
    font-size:12px;
  }

  .journey-times {
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:6px;
    margin-bottom:8px;
  }

  .journey-time {
    padding:7px 8px;
    border-radius:8px;
    background:#fff;
    border:1px solid #edf1f3;
  }

  .journey-time span {
    display:block;
    color:#84929c;
    font-size:10px;
    text-transform:uppercase;
  }

  .journey-time strong {
    display:block;
    margin-top:2px;
    color:#263943;
    font-size:12px;
  }

  .journey-duration {
    margin:7px 0 9px;
    color:#5e6f79;
    font-size:11px;
  }

  .journey-buttons {
    display:flex;
    gap:6px;
    flex-wrap:wrap;
  }

  .journey-button {
    display:inline-flex;
    align-items:center;
    gap:5px;
    border:1px solid #d7e1e6;
    border-radius:8px;
    padding:6px 8px;
    background:#fff;
    color:#174253;
    font-size:11px;
    font-weight:700;
    cursor:pointer;
  }

  .journey-entry {
    border-color:#cfe3b2;
    background:#f3f8eb;
    color:#5b8127;
  }

  .journey-exit {
    border-color:#bed7e1;
    background:#edf6f9;
    color:#00516d;
  }

  .journey-reset {
    padding:6px;
    color:#7f8b92;
  }

  .attendance-badge,
  .notify-status {
    display:inline-flex;
    align-items:center;
    gap:5px;
    justify-content:center;
    padding:6px 10px;
    border-radius:999px;
    font-size:11px;
    font-weight:700;
    white-space:nowrap;
  }

  .badge-both {
    color:#557d1e;
    background:#f0f7e5;
  }

  .badge-morning {
    color:#725e1e;
    background:#fff8d8;
  }

  .badge-afternoon {
    color:#2d6479;
    background:#eaf4f8;
  }

  .badge-none {
    color:#8b4c4c;
    background:#fff0f0;
  }

  .notify-sent {
    color:#557d1e;
    background:#f0f7e5;
  }

  .notify-pending {
    color:#886f2c;
    background:#fff8df;
  }

  .notify-missing {
    color:#7a8993;
    background:#eef2f4;
  }

  .notify-btn {
    display:inline-flex;
    align-items:center;
    gap:6px;
    border:1px solid #d7e1e6;
    background:#fff;
    color:#00425e;
    border-radius:9px;
    padding:7px 10px;
    font-weight:700;
    cursor:pointer;
  }

  .att-success {
    margin-bottom:14px;
    padding:11px 13px;
    border:1px solid #dbe9c8;
    border-radius:10px;
    background:#f4f9ec;
    color:#5a7e29;
    font-size:13px;
  }

  .att-note {
    margin-bottom:14px;
    padding:11px 13px;
    border:1px solid #d9e6ec;
    border-radius:10px;
    background:#f5f9fb;
    color:#5f707b;
    font-size:12px;
  }

  .att-export {
    display:flex;
    gap:12px;
    margin-top:18px;
    flex-wrap:wrap;
  }

  .att-export button {
    flex:1;
    min-width:210px;
    display:inline-flex;
    gap:9px;
    align-items:center;
    justify-content:center;
    border:0;
    border-radius:11px;
    padding:13px 18px;
    font-weight:700;
    cursor:pointer;
  }

  .att-export-excel {
    background:#edf6e3;
    color:#5f8525;
  }

  .att-export-pdf {
    background:#004f6a;
    color:white;
  }

  .att-modal-overlay {
    position:fixed;
    inset:0;
    z-index:10000;
    display:flex;
    align-items:center;
    justify-content:center;
    padding:24px;
    background:rgba(17,32,41,.48);
    backdrop-filter:blur(4px);
  }

  .att-modal {
    width:min(640px,calc(100vw - 40px));
    max-height:82vh;
    overflow:auto;
    padding:26px;
    border-radius:17px;
    background:#fff;
    box-shadow:0 24px 70px rgba(15,39,51,.22);
  }

  .att-modal-head {
    display:flex;
    align-items:flex-start;
    justify-content:space-between;
    gap:16px;
    margin-bottom:18px;
  }

  .att-modal-head h2 {
    margin:0 0 5px;
    color:#003f58;
    font-size:20px;
  }

  .att-modal-head p {
    margin:0;
    color:#6c7b85;
    font-size:13px;
  }

  .att-modal-close {
    display:flex;
    border:0;
    background:transparent;
    cursor:pointer;
    color:#72808a;
  }

  .att-modal-list {
    margin:16px 0;
    border:1px solid #e2e9ec;
    border-radius:11px;
    overflow:hidden;
  }

  .att-person {
    display:flex;
    justify-content:space-between;
    gap:14px;
    padding:11px 13px;
    border-bottom:1px solid #edf1f3;
  }

  .att-person:last-child {
    border-bottom:0;
  }

  .att-person strong {
    display:block;
    color:#263943;
    font-size:13px;
  }

  .att-person small {
    display:block;
    margin-top:2px;
    color:#7c8a93;
  }

  .att-modal-footer {
    display:flex;
    justify-content:flex-end;
    gap:10px;
    margin-top:20px;
  }

  .att-cancel,
  .att-send {
    border-radius:10px;
    padding:11px 16px;
    font-weight:700;
    cursor:pointer;
  }

  .att-cancel {
    border:1px solid #d7e1e6;
    background:#fff;
    color:#43545e;
  }

  .att-send {
    display:inline-flex;
    align-items:center;
    gap:8px;
    border:0;
    background:#004f6a;
    color:#fff;
  }

  @media(max-width:1100px) {
    .att-summary {
      grid-template-columns:repeat(2,1fr);
    }
  }

  @media(max-width:700px) {
    .att-summary {
      grid-template-columns:1fr;
    }
  }
`;


function crearRegistroVacio() {

  return {
    entrada: null,
    salida: null,
  };

}


function estadoInicialEstudiante(
  estudiante
) {

  return {
    ...estudiante,
    correo:
      estudiante.correo
      || "",
    jornadas: {
      manana:
        crearRegistroVacio(),
      tarde:
        crearRegistroVacio(),
    },
    notificado: false,
    notificado_en: null,
    notificacion_error: null,
  };

}


function isoLocalAhora() {

  const fecha =
    new Date();


  const pad =
    numero =>
      String(
        numero
      ).padStart(
        2,
        "0"
      );


  const offset =
    -fecha.getTimezoneOffset();


  const signo =
    offset >= 0
      ? "+"
      : "-";


  const offsetAbsoluto =
    Math.abs(
      offset
    );


  const offsetHoras =
    pad(
      Math.floor(
        offsetAbsoluto
        / 60
      )
    );


  const offsetMinutos =
    pad(
      offsetAbsoluto
      % 60
    );


  return (
    `${fecha.getFullYear()}-`
    + `${pad(fecha.getMonth() + 1)}-`
    + `${pad(fecha.getDate())}T`
    + `${pad(fecha.getHours())}:`
    + `${pad(fecha.getMinutes())}:`
    + `${pad(fecha.getSeconds())}`
    + `${signo}`
    + `${offsetHoras}:`
    + `${offsetMinutos}`
  );

}


function horaVisible(
  valor
) {

  if (!valor) {
    return "—";
  }


  const fecha =
    new Date(
      valor
    );


  if (
    Number.isNaN(
      fecha.getTime()
    )
  ) {

    return valor;

  }


  return fecha.toLocaleTimeString(
    "es-CO",
    {
      hour:
        "2-digit",
      minute:
        "2-digit",
      second:
        "2-digit",
      hour12:
        false,
    }
  );

}


function segundosDuracion(
  entrada,
  salida
) {

  if (
    !entrada
    ||
    !salida
  ) {

    return null;

  }


  const inicio =
    new Date(
      entrada
    );


  const fin =
    new Date(
      salida
    );


  const segundos =
    Math.floor(
      (
        fin.getTime()
        - inicio.getTime()
      )
      / 1000
    );


  if (
    Number.isNaN(
      segundos
    )
    ||
    segundos < 0
  ) {

    return null;

  }


  return segundos;

}


function duracionVisible(
  entrada,
  salida
) {

  if (
    entrada
    &&
    !salida
  ) {

    return "En curso";
  }


  const segundos =
    segundosDuracion(
      entrada,
      salida
    );


  if (
    segundos === null
  ) {

    return "—";

  }


  const horas =
    Math.floor(
      segundos
      / 3600
    );


  const minutos =
    Math.floor(
      (
        segundos
        % 3600
      )
      / 60
    );


  return (
    `${horas} h ${minutos} min`
  );

}


function tieneEntrada(
  estudiante,
  jornada
) {

  return Boolean(
    estudiante
      ?.jornadas
      ?.[jornada]
      ?.entrada
  );

}


function resumenJornadas(
  estudiante
) {

  const manana =
    tieneEntrada(
      estudiante,
      "manana"
    );


  const tarde =
    tieneEntrada(
      estudiante,
      "tarde"
    );


  if (
    manana
    &&
    tarde
  ) {

    return {
      texto:
        "Ambas",
      clase:
        "badge-both",
    };

  }


  if (manana) {

    return {
      texto:
        "Mañana",
      clase:
        "badge-morning",
    };

  }


  if (tarde) {

    return {
      texto:
        "Tarde",
      clase:
        "badge-afternoon",
    };

  }


  return {
    texto:
      "Sin registro",
    clase:
      "badge-none",
  };

}


function tiempoTotalVisible(
  estudiante
) {

  let segundos =
    0;


  for (
    const jornada
    of [
      "manana",
      "tarde",
    ]
  ) {

    const registro =
      estudiante
        ?.jornadas
        ?.[jornada]
        ||
        {};


    const duracion =
      segundosDuracion(
        registro.entrada,
        registro.salida
      );


    if (
      duracion !== null
    ) {

      segundos +=
        duracion;

    }

  }


  const horas =
    Math.floor(
      segundos
      / 3600
    );


  const minutos =
    Math.floor(
      (
        segundos
        % 3600
      )
      / 60
    );


  return (
    `${horas} h ${minutos} min`
  );

}


function Asistencia() {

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
    fecha,
    setFecha
  ] = useState(
    new Date()
      .toISOString()
      .split("T")[0]
  );


  const [
    evaluacion,
    setEvaluacion
  ] = useState("");


  const [
    estudiantes,
    setEstudiantes
  ] = useState([]);


  const [
    cargando,
    setCargando
  ] = useState(false);


  const [
    exportando,
    setExportando
  ] = useState(false);


  const [
    notificando,
    setNotificando
  ] = useState(false);


  const [
    busqueda,
    setBusqueda
  ] = useState("");


  const [
    error,
    setError
  ] = useState("");


  const [
    exito,
    setExito
  ] = useState("");


  const [
    modal,
    setModal
  ] = useState(null);


  const claveGuardado =
    useMemo(
      () => {

        if (!excel) {
          return null;
        }


        return (
          "visionu_asistencia:"
          + `${fecha}:`
          + `${grado}:`
          + `${hoja}:`
          + `${excel.name}`
        );

      },
      [
        excel,
        fecha,
        grado,
        hoja,
      ]
    );


  useEffect(() => {

    if (
      !excel
      ||
      !hoja.trim()
    ) {

      setEstudiantes([]);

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

            setExito("");


            const resultado =
              await analizarExcel({
                excel,
                hoja,
                grado,
              });


            let guardados =
              {};


            if (
              claveGuardado
            ) {

              try {

                guardados =
                  JSON.parse(
                    localStorage.getItem(
                      claveGuardado
                    )
                    ||
                    "{}"
                  );

              } catch {

                guardados =
                  {};

              }

            }


            setEstudiantes(

              resultado.estudiantes.map(
                estudiante => {

                  const previo =
                    guardados[
                      estudiante.documento
                    ];


                  if (previo) {

                    return {
                      ...estadoInicialEstudiante(
                        estudiante
                      ),
                      ...previo,
                      ...estudiante,
                      correo:
                        estudiante.correo
                        ||
                        previo.correo
                        ||
                        "",
                      jornadas:
                        previo.jornadas
                        ||
                        {
                          manana:
                            crearRegistroVacio(),
                          tarde:
                            crearRegistroVacio(),
                        },
                    };

                  }


                  return (
                    estadoInicialEstudiante(
                      estudiante
                    )
                  );

                }
              )

            );


          } catch (error) {

            setEstudiantes([]);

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
    claveGuardado,
  ]);


  useEffect(() => {

    if (
      !claveGuardado
      ||
      estudiantes.length
      === 0
    ) {

      return;

    }


    const contenido =
      Object.fromEntries(
        estudiantes.map(
          estudiante => [
            estudiante.documento,
            estudiante,
          ]
        )
      );


    localStorage.setItem(
      claveGuardado,
      JSON.stringify(
        contenido
      )
    );


  }, [
    estudiantes,
    claveGuardado,
  ]);


  const total =
    estudiantes.length;


  const totalManana =
    estudiantes.filter(
      estudiante =>
        tieneEntrada(
          estudiante,
          "manana"
        )
    ).length;


  const totalTarde =
    estudiantes.filter(
      estudiante =>
        tieneEntrada(
          estudiante,
          "tarde"
        )
    ).length;


  const totalAmbas =
    estudiantes.filter(
      estudiante =>
        (
          tieneEntrada(
            estudiante,
            "manana"
          )
          &&
          tieneEntrada(
            estudiante,
            "tarde"
          )
        )
    ).length;


  const totalSinRegistro =
    estudiantes.filter(
      estudiante =>
        (
          !tieneEntrada(
            estudiante,
            "manana"
          )
          &&
          !tieneEntrada(
            estudiante,
            "tarde"
          )
        )
    ).length;


  const ausentesPendientes =
    estudiantes.filter(
      estudiante =>
        (
          !tieneEntrada(
            estudiante,
            "manana"
          )
          &&
          !tieneEntrada(
            estudiante,
            "tarde"
          )
          &&
          !estudiante.notificado
        )
    );


  const ausentesConCorreo =
    ausentesPendientes.filter(
      estudiante =>
        Boolean(
          estudiante.correo
          ?.trim()
        )
    );


  const ausentesSinCorreo =
    ausentesPendientes.filter(
      estudiante =>
        !estudiante.correo
        ?.trim()
    );


  const estudiantesFiltrados =
    useMemo(
      () => {

        const termino =
          busqueda
            .trim()
            .toLowerCase();


        if (!termino) {

          return estudiantes;

        }


        return estudiantes.filter(
          estudiante => {

            const texto = [
              estudiante.documento,
              estudiante.nombre,
              estudiante.grupo,
              estudiante.grado,
              estudiante.ciudad,
              estudiante.colegio,
              estudiante.correo,
            ]
              .join(" ")
              .toLowerCase();


            return texto.includes(
              termino
            );

          }
        );

      },
      [
        estudiantes,
        busqueda,
      ]
    );


  function actualizarJornada(
    documento,
    jornada,
    cambios
  ) {

    setEstudiantes(
      actuales =>
        actuales.map(
          estudiante => {

            if (
              estudiante.documento
              !== documento
            ) {

              return estudiante;

            }


            return {
              ...estudiante,
              jornadas: {
                ...estudiante.jornadas,
                [jornada]: {
                  ...estudiante
                    .jornadas[
                      jornada
                    ],
                  ...cambios,
                },
              },
            };

          }
        )
    );

  }


  function marcarEntrada(
    documento,
    jornada
  ) {

    actualizarJornada(
      documento,
      jornada,
      {
        entrada:
          isoLocalAhora(),
        salida:
          null,
      }
    );

  }


  function marcarSalida(
    documento,
    jornada
  ) {

    actualizarJornada(
      documento,
      jornada,
      {
        salida:
          isoLocalAhora(),
      }
    );

  }


  function reiniciarJornada(
    documento,
    jornada
  ) {

    const confirmar =
      window.confirm(
        "¿Seguro que quieres borrar "
        + "la entrada y salida de esta jornada?"
      );


    if (!confirmar) {
      return;
    }


    actualizarJornada(
      documento,
      jornada,
      crearRegistroVacio()
    );

  }


  function limpiarTodosLosRegistros() {

    const confirmar =
      window.confirm(
        "¿Seguro que quieres borrar "
        + "todos los registros de entrada y salida?"
      );


    if (!confirmar) {
      return;
    }


    setEstudiantes(
      actuales =>
        actuales.map(
          estudiante => ({
            ...estudiante,
            jornadas: {
              manana:
                crearRegistroVacio(),
              tarde:
                crearRegistroVacio(),
            },
            notificado:
              false,
            notificado_en:
              null,
            notificacion_error:
              null,
          })
        )
    );


    if (
      claveGuardado
    ) {

      localStorage.removeItem(
        claveGuardado
      );

    }

  }


  function datosBase() {

    return {
      fecha,
      evaluacion,
      hoja,
      grado,
      jornada:
        "Mañana y Tarde",
      sesion:
        "",
    };

  }


  function actualizarNotificacion(
    resultado
  ) {

    setEstudiantes(
      actuales =>
        actuales.map(
          estudiante => {

            if (
              estudiante.documento
              !== resultado.documento
            ) {

              return estudiante;

            }


            return {
              ...estudiante,
              notificado:
                resultado.enviado
                === true,
              notificado_en:
                resultado.enviado_en
                ||
                estudiante.notificado_en,
              notificacion_error:
                resultado.enviado
                  ? null
                  : resultado.detalle,
            };

          }
        )
    );

  }


  async function enviarIndividual(
    estudiante
  ) {

    try {

      setNotificando(
        true
      );

      setError("");

      setExito("");


      const respuesta =
        await notificarInasistencia({
          ...datosBase(),
          estudiante,
        });


      actualizarNotificacion(
        respuesta
      );


      setExito(
        `Notificación enviada a ${estudiante.nombre}.`
      );


      setModal(
        null
      );


    } catch (error) {

      setError(
        error.message
        ||
        "No fue posible enviar la notificación."
      );


    } finally {

      setNotificando(
        false
      );

    }

  }


  async function enviarMasivo() {

    try {

      setNotificando(
        true
      );

      setError("");

      setExito("");


      const respuesta =
        await notificarAusentes({
          ...datosBase(),
          estudiantes,
        });


      (
        respuesta.resultados
        ||
        []
      ).forEach(
        actualizarNotificacion
      );


      setExito(
        `${respuesta.enviados} notificación(es) enviada(s). `
        + `${respuesta.sin_correo} sin correo. `
        + `${respuesta.errores} error(es).`
      );


      setModal(
        null
      );


    } catch (error) {

      setError(
        error.message
        ||
        "No fue posible enviar las notificaciones."
      );


    } finally {

      setNotificando(
        false
      );

    }

  }


  async function descargar(
    tipo
  ) {

    if (
      estudiantes.length
      === 0
    ) {

      return;

    }


    try {

      setExportando(
        true
      );

      setError("");


      const payload = {
        ...datosBase(),
        estudiantes,
      };


      const blob =
        tipo === "excel"
          ? await exportarAsistenciaExcel(
              payload
            )
          : await exportarAsistenciaPdf(
              payload
            );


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
        tipo === "excel"
          ? `Asistencia_${hoja}_${fecha}.xlsx`
          : `Asistencia_${hoja}_${fecha}.pdf`;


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
        "No fue posible exportar la asistencia."
      );


    } finally {

      setExportando(
        false
      );

    }

  }


  function JornadaCelda({
    estudiante,
    jornada,
    titulo,
    icono,
  }) {

    const registro =
      estudiante
        .jornadas[
          jornada
        ];


    return (

      <div className="journey-card">

        <div className="journey-title">

          {icono}

          {titulo}

        </div>


        <div className="journey-times">

          <div className="journey-time">

            <span>
              Entrada
            </span>

            <strong>
              {horaVisible(
                registro.entrada
              )}
            </strong>

          </div>


          <div className="journey-time">

            <span>
              Salida
            </span>

            <strong>
              {horaVisible(
                registro.salida
              )}
            </strong>

          </div>

        </div>


        <div className="journey-duration">

          Duración:{" "}

          <strong>

            {duracionVisible(
              registro.entrada,
              registro.salida
            )}

          </strong>

        </div>


        <div className="journey-buttons">

          <button
            className="journey-button journey-entry"
            disabled={
              Boolean(
                registro.entrada
              )
            }
            onClick={() =>
              marcarEntrada(
                estudiante.documento,
                jornada
              )
            }
          >

            <LogIn
              size={14}
            />

            Entrada

          </button>


          <button
            className="journey-button journey-exit"
            disabled={
              !registro.entrada
              ||
              Boolean(
                registro.salida
              )
            }
            onClick={() =>
              marcarSalida(
                estudiante.documento,
                jornada
              )
            }
          >

            <LogOut
              size={14}
            />

            Salida

          </button>


          <button
            className="journey-button journey-reset"
            disabled={
              !registro.entrada
              &&
              !registro.salida
            }
            title="Borrar registro de esta jornada"
            onClick={() =>
              reiniciarJornada(
                estudiante.documento,
                jornada
              )
            }
          >

            <RotateCcw
              size={14}
            />

          </button>

        </div>

      </div>

    );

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
            Asistencia y permanencia
          </h1>

          <p>
            Registra entrada y salida por jornada,
            calcula tiempos y exporta el consolidado.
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
              Listado de estudiantes
            </h2>

            <p>
              VisionU detecta la estructura del Excel
              y el correo cuando está disponible.
            </p>

          </div>

        </div>


        <FileUpload
          title="Base de estudiantes"
          description="Excel con estudiantes y, opcionalmente, correo electrónico."
          type="excel"
          accept=".xlsx,.xlsm"
          file={excel}
          onChange={setExcel}
        />

      </section>


      <section className="content-card">

        <div className="card-heading">

          <div className="step-number">
            2
          </div>

          <div>

            <h2>
              Datos de la aplicación
            </h2>

            <p>
              Se incluyen en los reportes exportados.
            </p>

          </div>

        </div>


        <div className="form-grid">

          <label className="field">

            <span>
              Fecha
            </span>

            <input
              type="date"
              value={fecha}
              onChange={event =>
                setFecha(
                  event.target.value
                )
              }
            />

          </label>


          <label className="field">

            <span>
              Evaluación
            </span>

            <input
              type="text"
              placeholder="Ej. Simulacro 01"
              value={evaluacion}
              onChange={event =>
                setEvaluacion(
                  event.target.value
                )
              }
            />

          </label>


          <label className="field">

            <span>
              Hoja del Excel
            </span>

            <input
              type="text"
              placeholder="Ej. PANAMERICANO"
              value={hoja}
              onChange={event =>
                setHoja(
                  event.target.value
                )
              }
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

        </div>

      </section>


      <section className="content-card">

        <div className="card-heading">

          <div className="step-number">
            3
          </div>

          <div>

            <h2>
              Control de jornadas
            </h2>

            <p>
              Registra entrada y salida para mañana y tarde.
            </p>

          </div>

        </div>


        <div className="att-note">

          VisionU guarda temporalmente los registros
          en este navegador para reducir el riesgo
          de perderlos al refrescar la página.

        </div>


        {error && (

          <div className="error-message">
            {error}
          </div>

        )}


        {exito && (

          <div className="att-success">

            <Check
              size={15}
            />

            {" "}

            {exito}

          </div>

        )}


        {cargando ? (

          <div className="empty-preview">

            <p>
              Analizando Excel...
            </p>

          </div>

        ) : total === 0 ? (

          <div className="empty-preview">

            <p>
              Carga un Excel para comenzar.
            </p>

          </div>

        ) : (

          <>

            <div className="att-summary">

              <div className="att-stat">

                <Users
                  size={22}
                />

                <div>

                  <span>
                    Total
                  </span>

                  <strong>
                    {total}
                  </strong>

                </div>

              </div>


              <div className="att-stat">

                <Sun
                  size={22}
                />

                <div>

                  <span>
                    Mañana
                  </span>

                  <strong>
                    {totalManana}
                  </strong>

                </div>

              </div>


              <div className="att-stat">

                <Sunset
                  size={22}
                />

                <div>

                  <span>
                    Tarde
                  </span>

                  <strong>
                    {totalTarde}
                  </strong>

                </div>

              </div>


              <div className="att-stat">

                <UserCheck
                  size={22}
                />

                <div>

                  <span>
                    Ambas
                  </span>

                  <strong>
                    {totalAmbas}
                  </strong>

                </div>

              </div>


              <div className="att-stat">

                <UserX
                  size={22}
                />

                <div>

                  <span>
                    Sin registro
                  </span>

                  <strong>
                    {totalSinRegistro}
                  </strong>

                </div>

              </div>

            </div>


            <div className="att-toolbar">

              <div className="att-search">

                <Search
                  size={18}
                />

                <input
                  type="text"
                  placeholder="Buscar por nombre, documento, grupo o correo..."
                  value={busqueda}
                  onChange={event =>
                    setBusqueda(
                      event.target.value
                    )
                  }
                />

              </div>


              <div className="att-actions">

                <button
                  className="att-secondary"
                  onClick={
                    limpiarTodosLosRegistros
                  }
                >

                  <RotateCcw
                    size={15}
                  />

                  Limpiar registros

                </button>


                <button
                  className="att-notify-all"
                  disabled={
                    ausentesPendientes.length
                    === 0
                    ||
                    notificando
                  }
                  onClick={() =>
                    setModal({
                      tipo:
                        "masivo"
                    })
                  }
                >

                  <Bell
                    size={16}
                  />

                  Notificar sin registro (
                  {ausentesPendientes.length}
                  )

                </button>

              </div>

            </div>


            <div className="att-table-wrap">

              <table className="att-table">

                <thead>

                  <tr>

                    <th>
                      Documento
                    </th>

                    <th>
                      Estudiante
                    </th>

                    <th>
                      Jornada mañana
                    </th>

                    <th>
                      Jornada tarde
                    </th>

                    <th>
                      Consolidado
                    </th>

                    <th>
                      Notificación
                    </th>

                    <th>
                      Acción
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {
                    estudiantesFiltrados.map(
                      estudiante => {

                        const resumen =
                          resumenJornadas(
                            estudiante
                          );


                        const sinRegistro =
                          (
                            !tieneEntrada(
                              estudiante,
                              "manana"
                            )
                            &&
                            !tieneEntrada(
                              estudiante,
                              "tarde"
                            )
                          );


                        const tieneCorreo =
                          Boolean(
                            estudiante.correo
                            ?.trim()
                          );


                        return (

                          <tr
                            key={
                              estudiante.documento
                            }
                          >

                            <td>

                              <strong>
                                {estudiante.documento}
                              </strong>

                              <div
                                style={{
                                  color:
                                    "#7f8c94",
                                  marginTop:
                                    "4px",
                                  fontSize:
                                    "11px",
                                }}
                              >

                                Grado{" "}
                                {estudiante.grado}
                                {" · "}
                                {estudiante.grupo}

                              </div>

                            </td>


                            <td>

                              <strong>
                                {estudiante.nombre}
                              </strong>

                              <div
                                style={{
                                  color:
                                    "#7f8c94",
                                  marginTop:
                                    "4px",
                                  fontSize:
                                    "11px",
                                }}
                              >

                                {
                                  estudiante.correo
                                  ||
                                  "Sin correo"
                                }

                              </div>

                            </td>


                            <td>

                              <JornadaCelda
                                estudiante={
                                  estudiante
                                }
                                jornada="manana"
                                titulo="Mañana"
                                icono={
                                  <Sun
                                    size={15}
                                  />
                                }
                              />

                            </td>


                            <td>

                              <JornadaCelda
                                estudiante={
                                  estudiante
                                }
                                jornada="tarde"
                                titulo="Tarde"
                                icono={
                                  <Sunset
                                    size={15}
                                  />
                                }
                              />

                            </td>


                            <td>

                              <span
                                className={
                                  `attendance-badge ${resumen.clase}`
                                }
                              >

                                {resumen.texto}

                              </span>


                              <div
                                style={{
                                  marginTop:
                                    "9px",
                                  color:
                                    "#63747e",
                                  fontSize:
                                    "11px",
                                }}
                              >

                                Tiempo total:

                                <br />

                                <strong
                                  style={{
                                    color:
                                      "#263943",
                                  }}
                                >

                                  {tiempoTotalVisible(
                                    estudiante
                                  )}

                                </strong>

                              </div>

                            </td>


                            <td>

                              {
                                !sinRegistro
                                  ? (

                                    <span className="notify-status notify-missing">

                                      No aplica

                                    </span>

                                  )
                                  : estudiante.notificado
                                    ? (

                                      <span className="notify-status notify-sent">

                                        <Check
                                          size={13}
                                        />

                                        Enviada

                                      </span>

                                    )
                                    : !tieneCorreo
                                      ? (

                                        <span className="notify-status notify-missing">

                                          Sin correo

                                        </span>

                                      )
                                      : (

                                        <span className="notify-status notify-pending">

                                          Pendiente

                                        </span>

                                      )
                              }

                            </td>


                            <td>

                              {
                                sinRegistro
                                  ? (

                                    <button
                                      className="notify-btn"
                                      disabled={
                                        !tieneCorreo
                                        ||
                                        estudiante.notificado
                                        ||
                                        notificando
                                      }
                                      onClick={() =>
                                        setModal({
                                          tipo:
                                            "individual",
                                          estudiante,
                                        })
                                      }
                                    >

                                      <Mail
                                        size={15}
                                      />

                                      {
                                        estudiante.notificado
                                          ? "Notificado"
                                          : "Notificar"
                                      }

                                    </button>

                                  )
                                  : "—"
                              }

                            </td>

                          </tr>

                        );

                      }
                    )
                  }

                </tbody>

              </table>

            </div>


            <div className="att-export">

              <button
                className="att-export-excel"
                disabled={
                  exportando
                }
                onClick={() =>
                  descargar(
                    "excel"
                  )
                }
              >

                <FileSpreadsheet
                  size={19}
                />

                Exportar Excel completo

              </button>


              <button
                className="att-export-pdf"
                disabled={
                  exportando
                }
                onClick={() =>
                  descargar(
                    "pdf"
                  )
                }
              >

                <FileText
                  size={19}
                />

                Exportar PDF consolidado

              </button>

            </div>

          </>

        )}

      </section>


      {modal && (

        <div className="att-modal-overlay">

          <div className="att-modal">

            <div className="att-modal-head">

              <div>

                <h2>

                  {
                    modal.tipo
                    === "individual"
                      ? "Notificar inasistencia"
                      : "Notificar estudiantes sin registro"
                  }

                </h2>

                <p>

                  {
                    modal.tipo
                    === "individual"
                      ? "El estudiante no tiene entrada registrada en ninguna jornada."
                      : "Solo se notificará a quienes no tengan entrada ni en la mañana ni en la tarde."
                  }

                </p>

              </div>


              <button
                className="att-modal-close"
                onClick={() =>
                  setModal(
                    null
                  )
                }
              >

                <X
                  size={20}
                />

              </button>

            </div>


            {
              modal.tipo
              === "individual"
                ? (

                  <div className="att-modal-list">

                    <div className="att-person">

                      <div>

                        <strong>
                          {modal.estudiante.nombre}
                        </strong>

                        <small>
                          {modal.estudiante.correo}
                        </small>

                      </div>

                      <span className="attendance-badge badge-none">
                        SIN REGISTRO
                      </span>

                    </div>

                  </div>

                )
                : (

                  <>

                    <div className="att-modal-list">

                      {
                        ausentesConCorreo.map(
                          estudiante => (

                            <div
                              className="att-person"
                              key={
                                estudiante.documento
                              }
                            >

                              <div>

                                <strong>
                                  {estudiante.nombre}
                                </strong>

                                <small>
                                  {estudiante.correo}
                                </small>

                              </div>

                              <span className="notify-status notify-pending">

                                Se enviará

                              </span>

                            </div>

                          )
                        )
                      }

                    </div>


                    <p>

                      <strong>
                        {ausentesConCorreo.length}
                      </strong>

                      {" "}correo(s) serán enviados.

                      {
                        ausentesSinCorreo.length
                        > 0
                          ? (

                            <>

                              {" "}

                              <strong>
                                {ausentesSinCorreo.length}
                              </strong>

                              {" "}estudiante(s) no tienen correo
                              y serán omitidos.

                            </>

                          )
                          : null
                      }

                    </p>

                  </>

                )
            }


            {error && (

              <div
                className="error-message"
                style={{
                  marginTop:
                    "14px",
                }}
              >

                {error}

              </div>

            )}


            <div className="att-modal-footer">

              <button
                className="att-cancel"
                disabled={
                  notificando
                }
                onClick={() =>
                  setModal(
                    null
                  )
                }
              >

                Cancelar

              </button>


              <button
                className="att-send"
                disabled={
                  notificando
                  ||
                  (
                    modal.tipo
                    === "masivo"
                    &&
                    ausentesConCorreo.length
                    === 0
                  )
                }
                onClick={() =>
                  modal.tipo
                  === "individual"
                    ? enviarIndividual(
                        modal.estudiante
                      )
                    : enviarMasivo()
                }
              >

                <Send
                  size={16}
                />

                {
                  notificando
                    ? "Enviando..."
                    : "Enviar notificación"
                }

              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  );

}


export default Asistencia;
