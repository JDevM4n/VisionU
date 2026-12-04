import os
import shutil
import threading
import time
import uuid

from datetime import datetime
from pathlib import Path

from fastapi import (
    FastAPI,
    UploadFile,
    File,
    Form,
    HTTPException,
)

from fastapi.middleware.cors import (
    CORSMiddleware,
)

from fastapi.responses import (
    FileResponse,
    StreamingResponse,
)


from pydantic import BaseModel, Field


from domain.Lote import Lote

from infrastructure.excel_reader import (
    agregar_estudiantes,
)

from services.premark_service import (
    generar_premark,
)


from services.attendance_service import (
    generar_excel_asistencia,
)

from services.room_service import (
    distribuir_estudiantes,
    generar_excel_salones,
)

from services.email_service import (
    enviar_notificacion_inasistencia,
)


# =========================================================
# APP
# =========================================================

app = FastAPI(
    title="VisionU API",
    version="2.0.0",
)


# =========================================================
# CORS
# =========================================================

FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://127.0.0.1:5173",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        FRONTEND_URL,
        "http://127.0.0.1:5173",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# CARPETAS
# =========================================================

BASE_DIR = (
    Path(__file__)
    .resolve()
    .parent
)


TEMP_DIR = (
    BASE_DIR
    / "storage"
    / "temp"
)


TEMP_DIR.mkdir(
    parents=True,
    exist_ok=True,
)


# =========================================================
# TRABAJOS DE GENERACIÓN
# =========================================================

trabajos = {}

trabajos_lock = (
    threading.Lock()
)


# =========================================================
# ACTUALIZAR ESTADO DE UN TRABAJO
# =========================================================

def actualizar_trabajo(
    job_id,
    **datos,
):

    with trabajos_lock:

        if job_id not in trabajos:
            return

        trabajos[job_id].update(
            datos
        )


# =========================================================
# GUARDAR ARCHIVO
# =========================================================

async def guardar_upload(
    archivo,
    ruta,
):

    contenido = (
        await archivo.read()
    )

    with open(
        ruta,
        "wb",
    ) as destino:

        destino.write(
            contenido
        )


# =========================================================
# HEALTH
# =========================================================

@app.get("/")
def inicio():

    return {

        "nombre":
            "VisionU API",

        "estado":
            "online",

        "version":
            "2.0.0",

    }


@app.get("/health")
def health():

    return {

        "status": "ok"

    }


# =========================================================
# PREVIEW DEL EXCEL
# =========================================================

@app.post("/excel/preview")
async def preview_excel(
    excel: UploadFile = File(...),
    hoja: str = Form(...),
    grado: str = Form(...),
):

    identificador = (
        str(uuid.uuid4())
    )


    carpeta = (
        TEMP_DIR
        / identificador
    )


    carpeta.mkdir(
        parents=True,
        exist_ok=True,
    )


    extension = (

        Path(
            excel.filename
        )
        .suffix
        .lower()

    )


    if extension not in [
        ".xlsx",
        ".xlsm",
    ]:

        shutil.rmtree(
            carpeta,
            ignore_errors=True,
        )

        raise HTTPException(

            status_code=400,

            detail=(
                "El archivo debe ser "
                "Excel (.xlsx o .xlsm)."
            ),

        )


    ruta_excel = (

        carpeta
        / f"estudiantes{extension}"

    )


    try:

        await guardar_upload(
            excel,
            ruta_excel,
        )


        estudiantes = agregar_estudiantes(
            str(ruta_excel),
            hoja,
            grado,
        )


        # IMPORTANTE:
        # enviamos TODOS.
        # React se encarga de paginar de 10.

        preview = []


        for estudiante in estudiantes:

            preview.append({

                "documento":
                    estudiante.documento,

                "nombre":
                    estudiante.nombre,

                "colegio":
                    estudiante.colegio,

                "grupo":
                    estudiante.grupo,

                "grado":
                    estudiante.grado,

                "ciudad":
                    estudiante.ciudad,

                "correo":
                    getattr(
                        estudiante,
                        "correo",
                        ""
                    ),

                "curso":
                    getattr(
                        estudiante,
                        "curso",
                        ""
                    ),

            })


        return {

            "cantidad":
                len(estudiantes),

            "estudiantes":
                preview,

        }


    except Exception as error:

        raise HTTPException(

            status_code=400,

            detail=str(error),

        )


    finally:

        shutil.rmtree(
            carpeta,
            ignore_errors=True,
        )


# =========================================================
# PROCESAR PREMARCADO EN SEGUNDO HILO
# =========================================================

def procesar_premark(

    job_id,

    ruta_plantilla,

    ruta_excel,

    ruta_salida,

    fecha,

    evaluacion,

    grado,

    jornada,

    sesion,

    hoja,

):

    tiempo_inicio = (
        time.time()
    )


    try:

        # =================================================
        # LEER ESTUDIANTES
        # =================================================

        actualizar_trabajo(

            job_id,

            estado="procesando",

            mensaje=(
                "Leyendo listado "
                "de estudiantes..."
            ),

        )


        estudiantes = (
            agregar_estudiantes(
                str(ruta_excel),
                hoja,
                grado,
            )
        )


        total = len(
            estudiantes
        )


        if total == 0:

            raise ValueError(
                "No se encontraron estudiantes."
            )


        actualizar_trabajo(

            job_id,

            total=total,

            procesados=0,

            porcentaje=0,

            eta_segundos=None,

            mensaje=(
                "Preparando generación..."
            ),

        )


        # =================================================
        # FECHA
        # =================================================

        fecha_objeto = (
            datetime.strptime(
                fecha,
                "%Y-%m-%d",
            )
        )


        fecha_visionu = (
            fecha_objeto.strftime(
                "%d/%m/%Y"
            )
        )


        # =================================================
        # LOTE
        # =================================================

        lote = Lote(

            fecha_visionu,

            evaluacion,

            grado,

            jornada,

            sesion,

            estudiantes,

        )


        # =================================================
        # CALLBACK DE PROGRESO
        # =================================================

        def progreso_callback(
            procesados,
            total_estudiantes,
        ):

            ahora = (
                time.time()
            )


            transcurrido = (
                ahora
                - tiempo_inicio
            )


            if procesados > 0:

                promedio = (

                    transcurrido
                    / procesados

                )

                faltantes = (

                    total_estudiantes
                    - procesados

                )

                eta = (

                    promedio
                    * faltantes

                )

            else:

                eta = None


            # Dejamos 5 % para guardar
            # y finalizar el PDF.

            porcentaje = int(

                (
                    procesados
                    / total_estudiantes
                )
                * 95

            )


            actualizar_trabajo(

                job_id,

                estado="procesando",

                procesados=procesados,

                total=total_estudiantes,

                porcentaje=porcentaje,

                tiempo_transcurrido=(
                    int(transcurrido)
                ),

                eta_segundos=(
                    int(eta)
                    if eta is not None
                    else None
                ),

                mensaje=(

                    f"Procesando estudiante "
                    f"{procesados} "
                    f"de {total_estudiantes}"

                ),

            )


        # =================================================
        # GENERAR
        # =================================================

        generar_premark(

            str(ruta_plantilla),

            lote,

            str(ruta_salida),

            progreso_callback=
                progreso_callback,

        )


        # =================================================
        # COMPLETADO
        # =================================================

        tiempo_total = int(

            time.time()
            - tiempo_inicio

        )


        actualizar_trabajo(

            job_id,

            estado="completado",

            procesados=total,

            total=total,

            porcentaje=100,

            tiempo_transcurrido=
                tiempo_total,

            eta_segundos=0,

            mensaje=(
                "Premarcado generado "
                "correctamente."
            ),

            ruta_salida=
                str(ruta_salida),

        )


    except Exception as error:

        print(
            "ERROR GENERACIÓN:",
            error,
        )


        actualizar_trabajo(

            job_id,

            estado="error",

            mensaje=str(error),

            error=str(error),

        )


# =========================================================
# INICIAR PREMARCADO
# =========================================================

@app.post(
    "/premarcado/iniciar"
)
async def iniciar_premark(

    plantilla: UploadFile = File(...),

    excel: UploadFile = File(...),

    fecha: str = Form(...),

    evaluacion: str = Form(...),

    grado: str = Form(...),

    jornada: str = Form(...),

    sesion: str = Form(...),

    hoja: str = Form(...),

):

    # =====================================================
    # VALIDACIONES
    # =====================================================

    extension_pdf = (

        Path(
            plantilla.filename
        )
        .suffix
        .lower()

    )


    if extension_pdf != ".pdf":

        raise HTTPException(

            status_code=400,

            detail=(
                "La plantilla debe ser PDF."
            ),

        )


    extension_excel = (

        Path(
            excel.filename
        )
        .suffix
        .lower()

    )


    if extension_excel not in [

        ".xlsx",
        ".xlsm",

    ]:

        raise HTTPException(

            status_code=400,

            detail=(
                "El listado debe ser Excel."
            ),

        )


    # =====================================================
    # JOB
    # =====================================================

    job_id = (
        str(uuid.uuid4())
    )


    carpeta = (
        TEMP_DIR
        / job_id
    )


    carpeta.mkdir(
        parents=True,
        exist_ok=True,
    )


    ruta_plantilla = (

        carpeta
        / "plantilla.pdf"

    )


    ruta_excel = (

        carpeta
        / (
            "estudiantes"
            + extension_excel
        )

    )


    ruta_salida = (

        carpeta
        / "Premarcado_VisionU.pdf"

    )


    # =====================================================
    # GUARDAR ARCHIVOS
    # =====================================================

    await guardar_upload(
        plantilla,
        ruta_plantilla,
    )


    await guardar_upload(
        excel,
        ruta_excel,
    )


    # =====================================================
    # CREAR ESTADO
    # =====================================================

    with trabajos_lock:

        trabajos[job_id] = {

            "job_id":
                job_id,

            "estado":
                "preparando",

            "procesados":
                0,

            "total":
                0,

            "porcentaje":
                0,

            "tiempo_transcurrido":
                0,

            "eta_segundos":
                None,

            "mensaje":
                "Preparando generación...",

            "ruta_salida":
                None,

            "error":
                None,

        }


    # =====================================================
    # HILO DE GENERACIÓN
    # =====================================================

    hilo = threading.Thread(

        target=
            procesar_premark,

        args=(

            job_id,

            ruta_plantilla,

            ruta_excel,

            ruta_salida,

            fecha,

            evaluacion,

            grado,

            jornada,

            sesion,

            hoja,

        ),

        daemon=True,

    )


    hilo.start()


    # =====================================================
    # RESPUESTA INMEDIATA
    # =====================================================

    return {

        "job_id":
            job_id

    }


# =========================================================
# CONSULTAR ESTADO
# =========================================================

@app.get(
    "/premarcado/estado/{job_id}"
)
def estado_premark(
    job_id: str,
):

    with trabajos_lock:

        trabajo = (
            trabajos.get(
                job_id
            )
        )


        if trabajo is None:

            raise HTTPException(

                status_code=404,

                detail=(
                    "Trabajo no encontrado."
                ),

            )


        # Copia para no devolver
        # referencia mutable.

        return dict(
            trabajo
        )


# =========================================================
# DESCARGAR RESULTADO
# =========================================================

@app.get(
    "/premarcado/descargar/{job_id}"
)
def descargar_premark(
    job_id: str,
):

    with trabajos_lock:

        trabajo = (
            trabajos.get(
                job_id
            )
        )


    if trabajo is None:

        raise HTTPException(

            status_code=404,

            detail=(
                "Trabajo no encontrado."
            ),

        )


    if (
        trabajo["estado"]
        != "completado"
    ):

        raise HTTPException(

            status_code=400,

            detail=(
                "El premarcado todavía "
                "no está listo."
            ),

        )


    ruta = Path(
        trabajo["ruta_salida"]
    )


    if not ruta.exists():

        raise HTTPException(

            status_code=404,

            detail=(
                "El PDF generado "
                "no fue encontrado."
            ),

        )


    return FileResponse(

        path=str(ruta),

        media_type=(
            "application/pdf"
        ),

        filename=(
            "Premarcado_VisionU.pdf"
        ),

    )

# =========================================================
# ASISTENCIA - MODELOS
# =========================================================

class RegistroBloque(BaseModel):

    inicio: str | None = None

    fin: str | None = None


class BloquesAsistencia(BaseModel):

    bloque1: RegistroBloque = Field(
        default_factory=RegistroBloque
    )

    bloque2: RegistroBloque = Field(
        default_factory=RegistroBloque
    )


class EstudianteOperacion(BaseModel):

    documento: str

    nombre: str

    colegio: str = ""

    grupo: str = ""

    grado: str = ""

    ciudad: str = ""

    correo: str = ""

    curso: str = ""

    bloques: BloquesAsistencia = Field(
        default_factory=BloquesAsistencia
    )

    notificado: bool = False

    notificado_en: str | None = None

    notificacion_error: str | None = None


class AsistenciaBase(BaseModel):

    curso: str = ""

    responsable: str = ""

    grado: str

    grupo: str = ""

    fecha: str


class AsistenciaExportacion(
    AsistenciaBase
):

    estudiantes: list[
        EstudianteOperacion
    ]


class NotificacionIndividual(
    AsistenciaBase
):

    estudiante: EstudianteOperacion


# =========================================================
# ASISTENCIA - EXPORTAR FORMATO OFICIAL
# =========================================================

@app.post(
    "/asistencia/exportar/excel"
)
def exportar_asistencia_excel(
    datos: AsistenciaExportacion
):

    if not datos.estudiantes:

        raise HTTPException(
            status_code=400,
            detail=(
                "No hay estudiantes "
                "para exportar."
            ),
        )

    try:

        contenido = (
            generar_excel_asistencia(
                datos.model_dump()
            )
        )

    except Exception as error:

        raise HTTPException(
            status_code=400,
            detail=str(
                error
            ),
        )

    return StreamingResponse(
        contenido,
        media_type=(
            "application/vnd.openxmlformats-"
            "officedocument.spreadsheetml.sheet"
        ),
        headers={
            "Content-Disposition":
                'attachment; filename="Asistencia_VisionU.xlsx"'
        },
    )


# =========================================================
# ASISTENCIA - NOTIFICAR AUSENCIA TOTAL
# =========================================================

def estudiante_tiene_registro(
    estudiante
):

    bloques = (
        estudiante.get(
            "bloques"
        )
        or
        {}
    )

    bloque_1 = (
        bloques.get(
            "bloque1"
        )
        or
        {}
    )

    bloque_2 = (
        bloques.get(
            "bloque2"
        )
        or
        {}
    )

    return bool(
        bloque_1.get(
            "inicio"
        )
        or
        bloque_2.get(
            "inicio"
        )
    )


@app.post(
    "/asistencia/notificar"
)
def notificar_inasistencia(
    datos: NotificacionIndividual
):

    payload = datos.model_dump()

    estudiante = payload.pop(
        "estudiante"
    )

    if estudiante_tiene_registro(
        estudiante
    ):

        raise HTTPException(
            status_code=400,
            detail=(
                "El estudiante tiene al menos "
                "un inicio registrado."
            ),
        )

    payload[
        "evaluacion"
    ] = "Simulacro presencial"

    try:

        return (
            enviar_notificacion_inasistencia(
                estudiante,
                payload
            )
        )

    except Exception as error:

        raise HTTPException(
            status_code=400,
            detail=str(
                error
            ),
        )


@app.post(
    "/asistencia/notificar-ausentes"
)
def notificar_ausentes(
    datos: AsistenciaExportacion
):

    payload = datos.model_dump()

    estudiantes = payload.pop(
        "estudiantes"
    )

    payload[
        "evaluacion"
    ] = "Simulacro presencial"

    resultados = []

    enviados = 0

    sin_correo = 0

    errores = 0

    omitidos = 0

    for estudiante in estudiantes:

        if estudiante_tiene_registro(
            estudiante
        ):

            omitidos += 1

            continue

        if estudiante.get(
            "notificado"
        ):

            omitidos += 1

            continue

        correo = str(
            estudiante.get(
                "correo"
            )
            or
            ""
        ).strip()

        if not correo:

            sin_correo += 1

            resultados.append({
                "documento":
                    estudiante.get(
                        "documento",
                        ""
                    ),
                "correo":
                    "",
                "enviado":
                    False,
                "enviado_en":
                    None,
                "detalle":
                    "Sin correo registrado.",
            })

            continue

        try:

            resultado = (
                enviar_notificacion_inasistencia(
                    estudiante,
                    payload
                )
            )

            enviados += 1

            resultados.append(
                resultado
            )

        except Exception as error:

            errores += 1

            resultados.append({
                "documento":
                    estudiante.get(
                        "documento",
                        ""
                    ),
                "correo":
                    correo,
                "enviado":
                    False,
                "enviado_en":
                    None,
                "detalle":
                    str(
                        error
                    ),
            })

    return {
        "enviados":
            enviados,
        "sin_correo":
            sin_correo,
        "errores":
            errores,
        "omitidos":
            omitidos,
        "resultados":
            resultados,
    }


# =========================================================
# SALONES - MODELOS
# =========================================================

class SalonConfiguracion(BaseModel):

    nombre: str

    capacidad: int


class DistribuirSalonesRequest(BaseModel):

    estudiantes: list[
        EstudianteOperacion
    ]

    salones: list[
        SalonConfiguracion
    ]


class SalonAsignacion(
    EstudianteOperacion
):

    salon: str


class ExportarSalonesRequest(BaseModel):

    lugar: str = ""

    grupo: str = ""

    asignaciones: list[
        SalonAsignacion
    ]


# =========================================================
# SALONES - DISTRIBUCIÓN ALEATORIA
# =========================================================

@app.post(
    "/salones/distribuir"
)
def distribuir_salones(
    datos: DistribuirSalonesRequest
):

    try:

        return distribuir_estudiantes(
            [
                estudiante.model_dump()
                for estudiante
                in datos.estudiantes
            ],
            [
                salon.model_dump()
                for salon
                in datos.salones
            ],
        )

    except Exception as error:

        raise HTTPException(
            status_code=400,
            detail=str(
                error
            ),
        )


# =========================================================
# SALONES - EXPORTAR FORMATO OFICIAL
# =========================================================

@app.post(
    "/salones/exportar/excel"
)
def exportar_salones_excel(
    datos: ExportarSalonesRequest
):

    if not datos.asignaciones:

        raise HTTPException(
            status_code=400,
            detail=(
                "Primero debes realizar "
                "la distribución de salones."
            ),
        )

    try:

        contenido = (
            generar_excel_salones({
                "lugar":
                    datos.lugar,
                "grupo":
                    datos.grupo,
                "asignaciones": [
                    estudiante.model_dump()
                    for estudiante
                    in datos.asignaciones
                ],
            })
        )

    except Exception as error:

        raise HTTPException(
            status_code=400,
            detail=str(
                error
            ),
        )

    return StreamingResponse(
        contenido,
        media_type=(
            "application/vnd.openxmlformats-"
            "officedocument.spreadsheetml.sheet"
        ),
        headers={
            "Content-Disposition":
                'attachment; filename="Salones_VisionU.xlsx"'
        },
    )
