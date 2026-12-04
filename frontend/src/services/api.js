const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";


async function obtenerError(
  respuesta,
  mensajeDefault
) {

  try {

    const error =
      await respuesta.json();

    return (
      error.detail
      ||
      mensajeDefault
    );

  } catch {

    return mensajeDefault;

  }

}


// =========================================================
// HEALTH
// =========================================================

export async function verificarBackend() {

  const respuesta =
    await fetch(
      `${API_URL}/health`
    );

  if (!respuesta.ok) {

    throw new Error(
      "Backend no disponible."
    );

  }

  return respuesta.json();
}


// =========================================================
// ANALIZAR EXCEL
// =========================================================

export async function analizarExcel({
  excel,
  hoja,
  grado,
}) {

  const datos =
    new FormData();

  datos.append(
    "excel",
    excel
  );

  datos.append(
    "hoja",
    hoja
  );

  datos.append(
    "grado",
    grado
  );

  let respuesta;

  try {

    respuesta =
      await fetch(
        `${API_URL}/excel/preview`,
        {
          method: "POST",
          body: datos,
        }
      );

  } catch {

    throw new Error(
      "No se pudo conectar con VisionU."
    );

  }

  if (!respuesta.ok) {

    throw new Error(
      await obtenerError(
        respuesta,
        "No se pudo analizar el Excel."
      )
    );

  }

  return respuesta.json();
}


// =========================================================
// PREMARCADO
// =========================================================

export async function iniciarPremarcado({
  plantilla,
  excel,
  fecha,
  evaluacion,
  grado,
  jornada,
  sesion,
  hoja,
}) {

  const datos =
    new FormData();

  datos.append(
    "plantilla",
    plantilla
  );

  datos.append(
    "excel",
    excel
  );

  datos.append(
    "fecha",
    fecha
  );

  datos.append(
    "evaluacion",
    evaluacion
  );

  datos.append(
    "grado",
    grado
  );

  datos.append(
    "jornada",
    jornada
  );

  datos.append(
    "sesion",
    sesion
  );

  datos.append(
    "hoja",
    hoja
  );

  const respuesta =
    await fetch(
      `${API_URL}/premarcado/iniciar`,
      {
        method: "POST",
        body: datos,
      }
    );

  if (!respuesta.ok) {

    throw new Error(
      await obtenerError(
        respuesta,
        "No fue posible iniciar el premarcado."
      )
    );

  }

  return respuesta.json();
}


export async function obtenerEstadoPremarcado(
  jobId
) {

  const respuesta =
    await fetch(
      `${API_URL}/premarcado/estado/${jobId}`
    );

  if (!respuesta.ok) {

    throw new Error(
      await obtenerError(
        respuesta,
        "No fue posible consultar el progreso."
      )
    );

  }

  return respuesta.json();
}


export async function descargarPremarcado(
  jobId
) {

  const respuesta =
    await fetch(
      `${API_URL}/premarcado/descargar/${jobId}`
    );

  if (!respuesta.ok) {

    throw new Error(
      await obtenerError(
        respuesta,
        "No fue posible descargar el PDF."
      )
    );

  }

  return respuesta.blob();
}


// =========================================================
// ASISTENCIA - EXPORTAR FORMATO OFICIAL
// =========================================================

export async function exportarAsistenciaExcel(
  datos
) {

  const respuesta =
    await fetch(
      `${API_URL}/asistencia/exportar/excel`,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify(
          datos
        ),
      }
    );

  if (!respuesta.ok) {

    throw new Error(
      await obtenerError(
        respuesta,
        "No fue posible exportar la asistencia."
      )
    );

  }

  return respuesta.blob();
}


// =========================================================
// ASISTENCIA - NOTIFICACIONES
// =========================================================

export async function notificarInasistencia(
  datos
) {

  const respuesta =
    await fetch(
      `${API_URL}/asistencia/notificar`,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify(
          datos
        ),
      }
    );

  if (!respuesta.ok) {

    throw new Error(
      await obtenerError(
        respuesta,
        "No fue posible enviar la notificación."
      )
    );

  }

  return respuesta.json();
}


export async function notificarAusentes(
  datos
) {

  const respuesta =
    await fetch(
      `${API_URL}/asistencia/notificar-ausentes`,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify(
          datos
        ),
      }
    );

  if (!respuesta.ok) {

    throw new Error(
      await obtenerError(
        respuesta,
        "No fue posible enviar las notificaciones."
      )
    );

  }

  return respuesta.json();
}


// =========================================================
// SALONES - DISTRIBUIR
// =========================================================

export async function distribuirSalones(
  datos
) {

  const respuesta =
    await fetch(
      `${API_URL}/salones/distribuir`,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify(
          datos
        ),
      }
    );

  if (!respuesta.ok) {

    throw new Error(
      await obtenerError(
        respuesta,
        "No fue posible distribuir los estudiantes."
      )
    );

  }

  return respuesta.json();
}


// =========================================================
// SALONES - EXPORTAR FORMATO OFICIAL
// =========================================================

export async function exportarSalonesExcel(
  datos
) {

  const respuesta =
    await fetch(
      `${API_URL}/salones/exportar/excel`,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify(
          datos
        ),
      }
    );

  if (!respuesta.ok) {

    throw new Error(
      await obtenerError(
        respuesta,
        "No fue posible exportar la distribución."
      )
    );

  }

  return respuesta.blob();
}
