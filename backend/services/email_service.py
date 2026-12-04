import os
import smtplib
import ssl

from datetime import datetime
from email.message import EmailMessage
from email.utils import formataddr


def _texto(
    valor
):

    if valor is None:
        return ""

    return str(
        valor
    ).strip()


def _booleano_entorno(
    nombre,
    valor_default="true",
):

    valor = os.getenv(
        nombre,
        valor_default
    )

    return (
        str(valor)
        .strip()
        .lower()
        in {
            "1",
            "true",
            "yes",
            "si",
            "sí",
            "on",
        }
    )


def obtener_configuracion_email():

    host = _texto(
        os.getenv(
            "EMAIL_HOST"
        )
    )

    port = int(
        os.getenv(
            "EMAIL_PORT",
            "587"
        )
    )

    usuario = _texto(
        os.getenv(
            "EMAIL_USER"
        )
    )

    password = _texto(
        os.getenv(
            "EMAIL_PASSWORD"
        )
    )

    remitente = _texto(
        os.getenv(
            "EMAIL_FROM"
        )
    )

    nombre_remitente = _texto(
        os.getenv(
            "EMAIL_FROM_NAME",
            "VisionU"
        )
    )

    reply_to = _texto(
        os.getenv(
            "EMAIL_REPLY_TO",
            remitente
        )
    )

    usar_tls = _booleano_entorno(
        "EMAIL_USE_TLS",
        "true"
    )

    usar_ssl = _booleano_entorno(
        "EMAIL_USE_SSL",
        "false"
    )


    faltantes = []

    if not host:
        faltantes.append(
            "EMAIL_HOST"
        )

    if not remitente:
        faltantes.append(
            "EMAIL_FROM"
        )

    if usuario and not password:
        faltantes.append(
            "EMAIL_PASSWORD"
        )


    if faltantes:

        raise ValueError(
            "Falta configurar el servicio de correo: "
            + ", ".join(
                faltantes
            )
        )


    return {
        "host":
            host,
        "port":
            port,
        "usuario":
            usuario,
        "password":
            password,
        "remitente":
            remitente,
        "nombre_remitente":
            nombre_remitente,
        "reply_to":
            reply_to,
        "usar_tls":
            usar_tls,
        "usar_ssl":
            usar_ssl,
    }


def estudiante_tiene_inicio(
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


def construir_asunto(
    datos
):

    curso = _texto(
        datos.get(
            "curso"
        )
    )

    if curso:

        return (
            "Registro de inasistencia - "
            f"{curso}"
        )

    return (
        "Registro de inasistencia - VisionU"
    )


def construir_cuerpo(
    estudiante,
    datos,
):

    nombre = _texto(
        estudiante.get(
            "nombre"
        )
    )

    documento = _texto(
        estudiante.get(
            "documento"
        )
    )

    grado = _texto(
        estudiante.get(
            "grado"
        )
        or
        datos.get(
            "grado"
        )
    )

    grupo = _texto(
        estudiante.get(
            "grupo"
        )
        or
        datos.get(
            "grupo"
        )
    )

    fecha = _texto(
        datos.get(
            "fecha"
        )
    )

    curso = _texto(
        datos.get(
            "curso"
        )
    )

    responsable = _texto(
        datos.get(
            "responsable"
        )
    )


    return f"""Hola, {nombre}:

Te informamos que el día {fecha} no se registró asistencia al simulacro presencial.

Si cuentas con una justificación o soporte médico correspondiente a esta ausencia, por favor responde a este correo adjuntando el documento o la información necesaria para su revisión.

En caso de no recibir una respuesta o soporte, la inasistencia se mantendrá registrada como no justificada.

Datos del registro:

Estudiante: {nombre}
Documento: {documento}
Curso: {curso}
Grado: {grado}
Grupo: {grupo}
Fecha: {fecha}
Responsable: {responsable}

Este mensaje fue generado desde VisionU como parte del proceso de control de asistencia.

Cordialmente,

Equipo VisionU
"""


def enviar_notificacion_inasistencia(
    estudiante,
    datos,
):

    correo_destino = _texto(
        estudiante.get(
            "correo"
        )
    )


    if not correo_destino:

        raise ValueError(
            "El estudiante no tiene correo registrado."
        )


    if estudiante_tiene_inicio(
        estudiante
    ):

        raise ValueError(
            "No se puede notificar una inasistencia total "
            "porque el estudiante tiene al menos un inicio registrado."
        )


    configuracion = (
        obtener_configuracion_email()
    )


    mensaje = EmailMessage()


    mensaje[
        "Subject"
    ] = construir_asunto(
        datos
    )


    mensaje[
        "From"
    ] = formataddr(
        (
            configuracion[
                "nombre_remitente"
            ],
            configuracion[
                "remitente"
            ],
        )
    )


    mensaje[
        "To"
    ] = correo_destino


    if configuracion[
        "reply_to"
    ]:

        mensaje[
            "Reply-To"
        ] = configuracion[
            "reply_to"
        ]


    mensaje.set_content(
        construir_cuerpo(
            estudiante,
            datos
        )
    )


    contexto_ssl = (
        ssl.create_default_context()
    )


    if configuracion[
        "usar_ssl"
    ]:

        servidor = smtplib.SMTP_SSL(
            configuracion[
                "host"
            ],
            configuracion[
                "port"
            ],
            timeout=30,
            context=contexto_ssl,
        )

    else:

        servidor = smtplib.SMTP(
            configuracion[
                "host"
            ],
            configuracion[
                "port"
            ],
            timeout=30,
        )


    try:

        servidor.ehlo()


        if (
            not configuracion[
                "usar_ssl"
            ]
            and
            configuracion[
                "usar_tls"
            ]
        ):

            servidor.starttls(
                context=contexto_ssl
            )

            servidor.ehlo()


        if configuracion[
            "usuario"
        ]:

            servidor.login(
                configuracion[
                    "usuario"
                ],
                configuracion[
                    "password"
                ],
            )


        servidor.send_message(
            mensaje
        )


    finally:

        try:

            servidor.quit()

        except Exception:

            pass


    enviado_en = (
        datetime.now()
        .isoformat(
            timespec="seconds"
        )
    )


    return {
        "documento":
            _texto(
                estudiante.get(
                    "documento"
                )
            ),
        "correo":
            correo_destino,
        "enviado":
            True,
        "enviado_en":
            enviado_en,
        "detalle":
            "Notificación enviada correctamente.",
    }
