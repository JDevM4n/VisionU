import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Check,
  CheckCircle2,
  Clock3,
  FileSpreadsheet,
  LogIn,
  LogOut,
  Mail,
  RotateCcw,
  Search,
  Send,
  Users,
  X,
} from "lucide-react";

import FileUpload from "../components/FileUpload";

import {
  analizarExcel,
  exportarAsistenciaExcel,
  notificarAusentes,
  notificarInasistencia,
} from "../services/api";


const estilos = `
  .attendance-summary {
    display:grid;
    grid-template-columns:repeat(4,1fr);
    gap:12px;
    margin-bottom:20px;
  }

  .attendance-stat {
    display:flex;
    gap:12px;
    align-items:center;
    padding:16px;
    border:1px solid #dfe7ea;
    border-radius:12px;
    background:#fff;
  }

  .attendance-stat svg {
    color:#00516d;
  }

  .attendance-stat span {
    display:block;
    font-size:11px;
    text-transform:uppercase;
    color:#7a8993;
  }

  .attendance-stat strong {
    display:block;
    margin-top:2px;
    font-size:22px;
    color:#123746;
  }

  .attendance-toolbar {
    display:flex;
    gap:12px;
    align-items:center;
    justify-content:space-between;
    flex-wrap:wrap;
    margin-bottom:18px;
  }

  .attendance-search {
    position:relative;
    flex:1;
    min-width:280px;
  }

  .attendance-search svg {
    position:absolute;
    left:14px;
    top:50%;
    transform:translateY(-50%);
    color:#84929c;
  }

  .attendance-search input {
    width:100%;
    box-sizing:border-box;
    padding:12px 14px 12px 42px;
    border:1px solid #d9e3e8;
    border-radius:10px;
    background:#fff;
    outline:none;
  }

  .attendance-actions {
    display:flex;
    gap:8px;
    flex-wrap:wrap;
  }

  .attendance-button {
    display:inline-flex;
    align-items:center;
    gap:7px;
    padding:10px 14px;
    border-radius:10px;
    border:1px solid #d7e1e6;
    background:#fff;
    color:#174253;
    font-weight:700;
    cursor:pointer;
  }

  .attendance-button-notify {
    background:#f1f7e7;
    border-color:#dce9c9;
    color:#5d8428;
  }

  .attendance-button:disabled,
  .block-button:disabled,
  .notify-button:disabled {
    opacity:.45;
    cursor:not-allowed;
  }

  .attendance-note {
    padding:11px 13px;
    margin-bottom:16px;
    border:1px solid #d9e6ec;
    border-radius:10px;
    background:#f5f9fb;
    color:#5f707b;
    font-size:12px;
  }

  .attendance-success {
    padding:11px 13px;
    margin-bottom:14px;
    border:1px solid #dbe9c8;
    border-radius:10px;
    background:#f4f9ec;
    color:#5a7e29;
    font-size:13px;
  }

  .attendance-table-wrap {
    overflow:auto;
    max-height:640px;
    border:1px solid #dfe7ea;
    border-radius:12px;
  }

  .attendance-table {
    width:100%;
    border-collapse:collapse;
    min-width:1100px;
  }

  .attendance-table thead {
    position:sticky;
    top:0;
    z-index:3;
  }

  .attendance-table th {
    text-align:left;
    padding:12px 14px;
    background:#f5f8f9;
    color:#5f707b;
    font-size:11px;
    text-transform:uppercase;
    border-bottom:1px solid #dfe7ea;
  }

  .attendance-table td {
    padding:12px 14px;
    border-bottom:1px solid #edf1f3;
    vertical-align:top;
    color:#263943;
    font-size:13px;
  }

  .student-meta {
    margin-top:4px;
    color:#7d8a92;
    font-size:11px;
  }

  .block-card {
    min-width:270px;
    padding:10px;
    border:1px solid #e1e8eb;
    border-radius:11px;
    background:#fbfcfd;
  }

  .block-title {
    margin-bottom:8px;
    color:#00425e;
    font-size:12px;
    font-weight:800;
  }

  .block-times {
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:6px;
    margin-bottom:8px;
  }

  .block-time {
    padding:7px 8px;
    border:1px solid #edf1f3;
    border-radius:8px;
    background:#fff;
  }

  .block-time span {
    display:block;
    color:#84929c;
    font-size:10px;
    text-transform:uppercase;
  }

  .block-time strong {
    display:block;
    margin-top:2px;
    color:#263943;
    font-size:12px;
  }

  .block-duration {
    margin:7px 0 9px;
    color:#5e6f79;
    font-size:11px;
  }

  .block-actions {
    display:flex;
    gap:6px;
    flex-wrap:wrap;
  }

  .block-button {
    display:inline-flex;
    align-items:center;
    gap:5px;
    padding:6px 8px;
    border:1px solid #d7e1e6;
    border-radius:8px;
    background:#fff;
    color:#174253;
    font-size:11px;
    font-weight:700;
    cursor:pointer;
  }

  .block-start {
    border-color:#cfe3b2;
    background:#f3f8eb;
    color:#5b8127;
  }

  .block-end {
    border-color:#bed7e1;
    background:#edf6f9;
    color:#00516d;
  }

  .block-reset {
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

  .status-complete {
    color:#557d1e;
    background:#f0f7e5;
  }

  .status-partial {
    color:#886f2c;
    background:#fff8df;
  }

  .status-none {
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

  .notify-button {
    display:inline-flex;
    align-items:center;
    gap:6px;
    padding:7px 10px;
    border:1px solid #d7e1e6;
    border-radius:9px;
    background:#fff;
    color:#00425e;
    font-weight:700;
    cursor:pointer;
  }

  .attendance-export {
    display:flex;
    justify-content:flex-end;
    margin-top:18px;
  }

  .attendance-export button {
    display:inline-flex;
    gap:9px;
    align-items:center;
    justify-content:center;
    min-width:260px;
    padding:13px 18px;
    border:0;
    border-radius:11px;
    background:#004f6a;
    color:#fff;
    font-weight:700;
    cursor:pointer;
  }

  .modal-overlay {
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

  .modal-card {
    width:min(640px,calc(100vw - 40px));
    max-height:82vh;
    overflow:auto;
    padding:26px;
    border-radius:17px;
    background:#fff;
    box-shadow:0 24px 70px rgba(15,39,51,.22);
  }

  .modal-head {
    display:flex;
    align-items:flex-start;
    justify-content:space-between;
    gap:16px;
    margin-bottom:18px;
  }

  .modal-head h2 {
    margin:0 0 5px;
    color:#003f58;
    font-size:20px;
  }

  .modal-head p {
    margin:0;
    color:#6c7b85;
    font-size:13px;
  }

  .modal-close {
    border:0;
    background:transparent;
    cursor:pointer;
    color:#72808a;
  }

  .modal-list {
    margin:16px 0;
    border:1px solid #e2e9ec;
    border-radius:11px;
    overflow:hidden;
  }

  .modal-person {
    display:flex;
    justify-content:space-between;
    gap:14px;
    padding:11px 13px;
    border-bottom:1px solid #edf1f3;
  }

  .modal-person:last-child {
    border-bottom:0;
  }

  .modal-person strong {
    display:block;
    color:#263943;
    font-size:13px;
  }

  .modal-person small {
    display:block;
    margin-top:2px;
    color:#7c8a93;
  }

  .modal-footer {
    display:flex;
    justify-content:flex-end;
    gap:10px;
    margin-top:20px;
  }

  .modal-cancel,
  .modal-send {
    padding:11px 16px;
    border-radius:10px;
    font-weight:700;
    cursor:pointer;
  }

  .modal-cancel {
    border:1px solid #d7e1e6;
    background:#fff;
    color:#43545e;
  }

  .modal-send {
    display:inline-flex;
    align-items:center;
    gap:8px;
    border:0;
    background:#004f6a;
    color:#fff;
  }


  .global-alert-overlay {
    position:fixed;
    inset:0;
    z-index:20000;
    display:flex;
    align-items:center;
    justify-content:center;
    padding:24px;
    background:rgba(10,24,32,.58);
    backdrop-filter:blur(5px);
    animation:alertFadeIn .16s ease-out;
  }

  .global-alert-card {
    width:min(500px,calc(100vw - 36px));
    padding:28px;
    border-radius:18px;
    background:#fff;
    box-shadow:0 28px 90px rgba(0,32,47,.30);
    text-align:center;
    animation:alertPopIn .18s ease-out;
  }

  .global-alert-icon {
    width:58px;
    height:58px;
    display:flex;
    align-items:center;
    justify-content:center;
    margin:0 auto 16px;
    border-radius:50%;
    background:#fff0f0;
    color:#c74848;
  }

  .global-alert-card h2 {
    margin:0 0 8px;
    color:#123746;
    font-size:22px;
  }

  .global-alert-card p {
    margin:0;
    color:#64757f;
    font-size:14px;
    line-height:1.55;
  }

  .global-alert-close {
    width:100%;
    margin-top:22px;
    padding:12px 16px;
    border:0;
    border-radius:10px;
    background:#004f6a;
    color:#fff;
    font-weight:800;
    cursor:pointer;
  }

  .global-toast {
    position:fixed;
    top:24px;
    right:24px;
    z-index:19000;
    width:min(420px,calc(100vw - 48px));
    display:flex;
    align-items:flex-start;
    gap:11px;
    padding:15px 17px;
    border:1px solid #d6e8bd;
    border-radius:12px;
    background:#f4f9ec;
    color:#557d1e;
    box-shadow:0 14px 42px rgba(19,55,70,.15);
    animation:alertSlideIn .2s ease-out;
  }

  .global-toast strong {
    display:block;
    margin-bottom:2px;
    color:#476a19;
  }

  .global-toast span {
    display:block;
    color:#657a49;
    font-size:12px;
    line-height:1.4;
  }

  .global-toast button {
    margin-left:auto;
    padding:0;
    border:0;
    background:transparent;
    color:#728457;
    cursor:pointer;
  }

  @keyframes alertFadeIn {
    from { opacity:0; }
    to { opacity:1; }
  }

  @keyframes alertPopIn {
    from {
      opacity:0;
      transform:scale(.96) translateY(8px);
    }
    to {
      opacity:1;
      transform:scale(1) translateY(0);
    }
  }

  @keyframes alertSlideIn {
    from {
      opacity:0;
      transform:translateX(18px);
    }
    to {
      opacity:1;
      transform:translateX(0);
    }
  }

  @media(max-width:1000px) {
    .attendance-summary {
      grid-template-columns:repeat(2,1fr);
    }
  }

  @media(max-width:650px) {
    .attendance-summary {
      grid-template-columns:1fr;
    }
  }
`;


function registroVacio() {

  return {
    inicio: null,
    fin: null,
  };

}


function estudianteInicial(
  estudiante
) {

  return {
    ...estudiante,
    correo:
      estudiante.correo
      || "",
    curso:
      estudiante.curso
      || "",
    bloques: {
      bloque1:
        registroVacio(),
      bloque2:
        registroVacio(),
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

  const absoluto =
    Math.abs(
      offset
    );

  return (
    `${fecha.getFullYear()}-`
    + `${pad(fecha.getMonth() + 1)}-`
    + `${pad(fecha.getDate())}T`
    + `${pad(fecha.getHours())}:`
    + `${pad(fecha.getMinutes())}:`
    + `${pad(fecha.getSeconds())}`
    + `${signo}`
    + `${pad(Math.floor(absoluto / 60))}:`
    + `${pad(absoluto % 60)}`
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


function duracionVisible(
  inicio,
  fin
) {

  if (
    inicio
    &&
    !fin
  ) {
    return "En curso";
  }

  if (
    !inicio
    ||
    !fin
  ) {
    return "—";
  }

  const inicioFecha =
    new Date(
      inicio
    );

  const finFecha =
    new Date(
      fin
    );

  const segundos =
    Math.floor(
      (
        finFecha.getTime()
        - inicioFecha.getTime()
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


function tieneInicio(
  estudiante,
  bloque
) {

  return Boolean(
    estudiante
      ?.bloques
      ?.[bloque]
      ?.inicio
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
    curso,
    setCurso
  ] = useState("");

  const [
    responsable,
    setResponsable
  ] = useState("");

  const [
    grado,
    setGrado
  ] = useState(
    "10"
  );

  const [
    grupo,
    setGrupo
  ] = useState("");

  const [
    fecha,
    setFecha
  ] = useState(
    new Date()
      .toISOString()
      .split("T")[0]
  );

  const [
    estudiantes,
    setEstudiantes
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
    exportando,
    setExportando
  ] = useState(false);

  const [
    notificando,
    setNotificando
  ] = useState(false);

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


  const dosBloques =
    Number(
      grado
    ) >= 10;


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

            const resultado =
              await analizarExcel({
                excel,
                hoja,
                grado,
              });

            const primero =
              resultado
                .estudiantes[
                  0
                ];

            if (primero) {

              setCurso(
                valor =>
                  valor
                  ||
                  primero.curso
                  ||
                  ""
              );

              setGrupo(
                valor =>
                  valor
                  ||
                  primero.grupo
                  ||
                  ""
              );

            }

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
              resultado
                .estudiantes
                .map(
                  estudiante => {

                    const base =
                      estudianteInicial(
                        estudiante
                      );

                    const guardado =
                      guardados[
                        estudiante.documento
                      ];

                    if (!guardado) {
                      return base;
                    }

                    return {
                      ...base,
                      ...guardado,
                      ...estudiante,
                      correo:
                        estudiante.correo
                        ||
                        guardado.correo
                        ||
                        "",
                      curso:
                        estudiante.curso
                        ||
                        guardado.curso
                        ||
                        "",
                      bloques:
                        guardado.bloques
                        ||
                        base.bloques,
                    };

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

    localStorage.setItem(
      claveGuardado,
      JSON.stringify(
        Object.fromEntries(
          estudiantes.map(
            estudiante => [
              estudiante.documento,
              estudiante,
            ]
          )
        )
      )
    );

  }, [
    claveGuardado,
    estudiantes,
  ]);


  const total =
    estudiantes.length;

  const sinRegistro =
    estudiantes.filter(
      estudiante =>
        (
          !tieneInicio(
            estudiante,
            "bloque1"
          )
          &&
          (
            !dosBloques
            ||
            !tieneInicio(
              estudiante,
              "bloque2"
            )
          )
        )
    ).length;

  const completos =
    estudiantes.filter(
      estudiante =>
        (
          tieneInicio(
            estudiante,
            "bloque1"
          )
          &&
          (
            !dosBloques
            ||
            tieneInicio(
              estudiante,
              "bloque2"
            )
          )
        )
    ).length;

  const parciales =
    dosBloques
      ? estudiantes.filter(
          estudiante =>
            (
              tieneInicio(
                estudiante,
                "bloque1"
              )
              !==
              tieneInicio(
                estudiante,
                "bloque2"
              )
            )
        ).length
      : 0;

  const enCurso =
    estudiantes.filter(
      estudiante =>
        Object.values(
          estudiante.bloques
          ||
          {}
        ).some(
          bloque =>
            bloque.inicio
            &&
            !bloque.fin
        )
    ).length;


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
          estudiante =>
            [
              estudiante.documento,
              estudiante.nombre,
              estudiante.grupo,
              estudiante.correo,
            ]
              .join(" ")
              .toLowerCase()
              .includes(
                termino
              )
        );

      },
      [
        estudiantes,
        busqueda,
      ]
    );


  const ausentesPendientes =
    estudiantes.filter(
      estudiante =>
        (
          !tieneInicio(
            estudiante,
            "bloque1"
          )
          &&
          !tieneInicio(
            estudiante,
            "bloque2"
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


  function actualizarBloque(
    documento,
    nombreBloque,
    cambios,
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
              bloques: {
                ...estudiante.bloques,
                [nombreBloque]: {
                  ...estudiante
                    .bloques[
                      nombreBloque
                    ],
                  ...cambios,
                },
              },
            };

          }
        )
    );

  }


  function marcarInicio(
    documento,
    nombreBloque,
  ) {

    actualizarBloque(
      documento,
      nombreBloque,
      {
        inicio:
          isoLocalAhora(),
        fin:
          null,
      }
    );

  }


  function marcarFin(
    documento,
    nombreBloque,
  ) {

    actualizarBloque(
      documento,
      nombreBloque,
      {
        fin:
          isoLocalAhora(),
      }
    );

  }


  function reiniciarBloque(
    documento,
    nombreBloque,
  ) {

    if (
      !window.confirm(
        "¿Borrar el inicio y fin de este bloque?"
      )
    ) {
      return;
    }

    actualizarBloque(
      documento,
      nombreBloque,
      registroVacio()
    );

  }


  function datosBase() {

    return {
      curso,
      responsable,
      grado,
      grupo,
      fecha,
    };

  }


  function estadoEstudiante(
    estudiante
  ) {

    const b1 =
      tieneInicio(
        estudiante,
        "bloque1"
      );

    const b2 =
      tieneInicio(
        estudiante,
        "bloque2"
      );

    if (!dosBloques) {

      return b1
        ? {
            texto:
              "Registrado",
            clase:
              "status-complete",
          }
        : {
            texto:
              "Sin registro",
            clase:
              "status-none",
          };

    }

    if (
      b1
      &&
      b2
    ) {

      return {
        texto:
          "Completa",
        clase:
          "status-complete",
      };

    }

    if (
      b1
      ||
      b2
    ) {

      return {
        texto:
          "Parcial",
        clase:
          "status-partial",
      };

    }

    return {
      texto:
        "Sin registro",
      clase:
        "status-none",
    };

  }


  async function descargarExcel() {

    if (
      estudiantes.length
      === 0
    ) {
      return;
    }

    if (!curso.trim()) {

      setError(
        "Escribe el curso."
      );

      return;
    }

    if (!responsable.trim()) {

      setError(
        "Escribe el responsable."
      );

      return;
    }

    if (!grupo.trim()) {

      setError(
        "Escribe el grupo."
      );

      return;
    }

    try {

      setExportando(
        true
      );

      setError("");

      const blob =
        await exportarAsistenciaExcel({
          ...datosBase(),
          estudiantes,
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
        `Asistencia_${grado}_${grupo}_${fecha}.xlsx`;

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
        "No fue posible exportar el formato."
      );

    } finally {

      setExportando(
        false
      );

    }

  }


  function actualizarNotificacion(
    resultado
  ) {

    setEstudiantes(
      actuales =>
        actuales.map(
          estudiante =>
            estudiante.documento
            ===
            resultado.documento
              ? {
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
                }
              : estudiante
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


  function Bloque({
    estudiante,
    nombreBloque,
    titulo,
  }) {

    const registro =
      estudiante
        .bloques[
          nombreBloque
        ];

    return (

      <div className="block-card">

        <div className="block-title">
          {titulo}
        </div>

        <div className="block-times">

          <div className="block-time">

            <span>
              Inicio
            </span>

            <strong>
              {horaVisible(
                registro.inicio
              )}
            </strong>

          </div>

          <div className="block-time">

            <span>
              Fin
            </span>

            <strong>
              {horaVisible(
                registro.fin
              )}
            </strong>

          </div>

        </div>

        <div className="block-duration">

          Duración:{" "}

          <strong>
            {duracionVisible(
              registro.inicio,
              registro.fin
            )}
          </strong>

        </div>

        <div className="block-actions">

          <button
            className="block-button block-start"
            disabled={
              Boolean(
                registro.inicio
              )
            }
            onClick={() =>
              marcarInicio(
                estudiante.documento,
                nombreBloque
              )
            }
          >

            <LogIn
              size={14}
            />

            Inicio

          </button>

          <button
            className="block-button block-end"
            disabled={
              !registro.inicio
              ||
              Boolean(
                registro.fin
              )
            }
            onClick={() =>
              marcarFin(
                estudiante.documento,
                nombreBloque
              )
            }
          >

            <LogOut
              size={14}
            />

            Fin

          </button>

          <button
            className="block-button block-reset"
            disabled={
              !registro.inicio
              &&
              !registro.fin
            }
            title="Borrar registro"
            onClick={() =>
              reiniciarBloque(
                estudiante.documento,
                nombreBloque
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
            Asistencia
          </h1>

          <p>
            Registra inicio y fin de cada sesión
            y genera el formato institucional.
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
              Usa el mismo Excel flexible de VisionU.
            </p>

          </div>

        </div>


        <FileUpload
          title="Listado de estudiantes"
          description="Archivo Excel con documento y nombre."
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
              Datos del formato
            </h2>

            <p>
              Curso, responsable, grado, grupo y fecha
              aparecen arriba del formato oficial.
            </p>

          </div>

        </div>


        <div className="form-grid">

          <label className="field">

            <span>
              Curso
            </span>

            <input
              type="text"
              placeholder="Ej. PANAMERICANO"
              value={curso}
              onChange={event =>
                setCurso(
                  event.target.value
                )
              }
            />

          </label>


          <label className="field">

            <span>
              Responsable
            </span>

            <input
              type="text"
              placeholder="Nombre del responsable"
              value={responsable}
              onChange={event =>
                setResponsable(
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


          <label className="field">

            <span>
              Grupo
            </span>

            <input
              type="text"
              placeholder="Ej. CONV24"
              value={grupo}
              onChange={event =>
                setGrupo(
                  event.target.value
                )
              }
            />

          </label>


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
              Hoja del Excel origen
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

        </div>


        <div className="attendance-note">

          {dosBloques
            ? "Grados 10 y 11: VisionU habilita Primer bloque y Segundo bloque."
            : "Grados 1 a 9: VisionU utiliza una única sesión."
          }

        </div>

      </section>


      <section className="content-card">

        <div className="card-heading">

          <div className="step-number">
            3
          </div>

          <div>

            <h2>
              Control de asistencia
            </h2>

            <p>
              Los registros se guardan temporalmente
              en este navegador mientras trabajas.
            </p>

          </div>

        </div>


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

            <div className="attendance-summary">

              <div className="attendance-stat">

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


              <div className="attendance-stat">

                <Check
                  size={22}
                />

                <div>

                  <span>
                    Completos
                  </span>

                  <strong>
                    {completos}
                  </strong>

                </div>

              </div>


              <div className="attendance-stat">

                <Clock3
                  size={22}
                />

                <div>

                  <span>
                    En curso
                  </span>

                  <strong>
                    {enCurso}
                  </strong>

                </div>

              </div>


              <div className="attendance-stat">

                <Bell
                  size={22}
                />

                <div>

                  <span>
                    Sin registro
                  </span>

                  <strong>
                    {sinRegistro}
                  </strong>

                </div>

              </div>

            </div>


            {dosBloques && parciales > 0 && (

              <div className="attendance-note">

                Hay <strong>{parciales}</strong>{" "}
                estudiante(s) con asistencia parcial:
                registraron solamente uno de los dos bloques.

              </div>

            )}


            <div className="attendance-toolbar">

              <div className="attendance-search">

                <Search
                  size={18}
                />

                <input
                  type="text"
                  placeholder="Buscar nombre, documento o correo..."
                  value={busqueda}
                  onChange={event =>
                    setBusqueda(
                      event.target.value
                    )
                  }
                />

              </div>


              <div className="attendance-actions">

                <button
                  className="attendance-button attendance-button-notify"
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


            <div className="attendance-table-wrap">

              <table className="attendance-table">

                <thead>

                  <tr>

                    <th>
                      Documento
                    </th>

                    <th>
                      Estudiante
                    </th>

                    <th>
                      {dosBloques
                        ? "Primer bloque"
                        : "Sesión única"
                      }
                    </th>

                    {dosBloques && (

                      <th>
                        Segundo bloque
                      </th>

                    )}

                    <th>
                      Estado
                    </th>

                    <th>
                      Aviso
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {estudiantesFiltrados.map(
                    estudiante => {

                      const estado =
                        estadoEstudiante(
                          estudiante
                        );

                      const sinInicio =
                        (
                          !tieneInicio(
                            estudiante,
                            "bloque1"
                          )
                          &&
                          !tieneInicio(
                            estudiante,
                            "bloque2"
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

                            <div className="student-meta">

                              Grado {estudiante.grado}

                              {estudiante.grupo
                                ? ` · ${estudiante.grupo}`
                                : ""
                              }

                            </div>

                          </td>


                          <td>

                            <strong>
                              {estudiante.nombre}
                            </strong>

                            <div className="student-meta">

                              {estudiante.correo
                                || "Sin correo"
                              }

                            </div>

                          </td>


                          <td>

                            <Bloque
                              estudiante={
                                estudiante
                              }
                              nombreBloque="bloque1"
                              titulo={
                                dosBloques
                                  ? "Primer bloque"
                                  : "Sesión única"
                              }
                            />

                          </td>


                          {dosBloques && (

                            <td>

                              <Bloque
                                estudiante={
                                  estudiante
                                }
                                nombreBloque="bloque2"
                                titulo="Segundo bloque"
                              />

                            </td>

                          )}


                          <td>

                            <span
                              className={
                                `attendance-badge ${estado.clase}`
                              }
                            >

                              {estado.texto}

                            </span>

                          </td>


                          <td>

                            {!sinInicio ? (

                              <span className="notify-status notify-missing">

                                No aplica

                              </span>

                            ) : estudiante.notificado ? (

                              <span className="notify-status notify-sent">

                                <Check
                                  size={13}
                                />

                                Enviada

                              </span>

                            ) : !tieneCorreo ? (

                              <span className="notify-status notify-missing">

                                Sin correo

                              </span>

                            ) : (

                              <button
                                className="notify-button"
                                disabled={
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

                                Notificar

                              </button>

                            )}

                          </td>

                        </tr>

                      );

                    }
                  )}

                </tbody>

              </table>

            </div>


            <div className="attendance-export">

              <button
                disabled={
                  exportando
                }
                onClick={
                  descargarExcel
                }
              >

                <FileSpreadsheet
                  size={19}
                />

                {exportando
                  ? "Generando formato..."
                  : "Exportar formato oficial"
                }

              </button>

            </div>

          </>

        )}

      </section>


      {modal && (

        <div className="modal-overlay">

          <div className="modal-card">

            <div className="modal-head">

              <div>

                <h2>

                  {modal.tipo === "individual"
                    ? "Notificar inasistencia"
                    : "Notificar estudiantes sin registro"
                  }

                </h2>

                <p>
                  Solo se notifican estudiantes
                  sin ningún inicio registrado.
                </p>

              </div>


              <button
                className="modal-close"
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


            {modal.tipo === "individual" ? (

              <div className="modal-list">

                <div className="modal-person">

                  <div>

                    <strong>
                      {modal.estudiante.nombre}
                    </strong>

                    <small>
                      {modal.estudiante.correo}
                    </small>

                  </div>

                  <span className="attendance-badge status-none">
                    SIN REGISTRO
                  </span>

                </div>

              </div>

            ) : (

              <>

                <div className="modal-list">

                  {ausentesConCorreo.map(
                    estudiante => (

                      <div
                        className="modal-person"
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
                  )}

                </div>

                <p>

                  <strong>
                    {ausentesConCorreo.length}
                  </strong>

                  {" "}correo(s) serán enviados.

                  {ausentesSinCorreo.length > 0 && (

                    <>

                      {" "}

                      <strong>
                        {ausentesSinCorreo.length}
                      </strong>

                      {" "}estudiante(s) serán omitidos
                      porque no tienen correo.

                    </>

                  )}

                </p>

              </>

            )}


            <div className="modal-footer">

              <button
                className="modal-cancel"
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
                className="modal-send"
                disabled={
                  notificando
                  ||
                  (
                    modal.tipo === "masivo"
                    &&
                    ausentesConCorreo.length === 0
                  )
                }
                onClick={() =>
                  modal.tipo === "individual"
                    ? enviarIndividual(
                        modal.estudiante
                      )
                    : enviarMasivo()
                }
              >

                <Send
                  size={16}
                />

                {notificando
                  ? "Enviando..."
                  : "Enviar notificación"
                }

              </button>

            </div>

          </div>

        </div>

      )}


      {error && (

        <div
          className="global-alert-overlay"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="visionu-alert-title"
          onClick={() =>
            setError("")
          }
        >

          <div
            className="global-alert-card"
            onClick={event =>
              event.stopPropagation()
            }
          >

            <div className="global-alert-icon">

              <AlertTriangle
                size={30}
              />

            </div>

            <h2
              id="visionu-alert-title"
            >
              Atención
            </h2>

            <p>
              {error}
            </p>

            <button
              className="global-alert-close"
              autoFocus
              onClick={() =>
                setError("")
              }
            >
              Entendido
            </button>

          </div>

        </div>

      )}


      {exito && (

        <div
          className="global-toast"
          role="status"
        >

          <CheckCircle2
            size={20}
          />

          <div>

            <strong>
              Listo
            </strong>

            <span>
              {exito}
            </span>

          </div>

          <button
            aria-label="Cerrar notificación"
            onClick={() =>
              setExito("")
            }
          >

            <X
              size={17}
            />

          </button>

        </div>

      )}

    </div>

  );

}


export default Asistencia;
