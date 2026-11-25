from datetime import datetime
from io import BytesIO

import pymupdf

from openpyxl import Workbook
from openpyxl.styles import (
    Alignment,
    Border,
    Font,
    PatternFill,
    Side,
)


AZUL = "00425E"
VERDE = "84B541"
GRIS = "E9EEF1"
BLANCO = "FFFFFF"


def _texto(
    valor
):

    if valor is None:
        return ""

    return str(
        valor
    ).strip()


def _fecha_legible(
    valor
):

    valor = _texto(
        valor
    )

    if not valor:
        return ""

    try:

        fecha = datetime.strptime(
            valor,
            "%Y-%m-%d"
        )

        return fecha.strftime(
            "%d/%m/%Y"
        )

    except ValueError:

        return valor


def _registro_jornada(
    estudiante,
    nombre
):

    jornadas = (
        estudiante.get(
            "jornadas"
        )
        or
        {}
    )

    return (
        jornadas.get(
            nombre
        )
        or
        {}
    )


def _parsear_fecha_hora(
    valor
):

    valor = _texto(
        valor
    )

    if not valor:
        return None

    try:

        return datetime.fromisoformat(
            valor
        )

    except ValueError:

        return None


def _hora(
    valor
):

    fecha = _parsear_fecha_hora(
        valor
    )

    if fecha is None:
        return ""

    return fecha.strftime(
        "%H:%M:%S"
    )


def _duracion_segundos(
    entrada,
    salida
):

    entrada_dt = _parsear_fecha_hora(
        entrada
    )

    salida_dt = _parsear_fecha_hora(
        salida
    )


    if (
        entrada_dt is None
        or
        salida_dt is None
    ):

        return None


    segundos = int(
        (
            salida_dt
            - entrada_dt
        ).total_seconds()
    )


    if segundos < 0:
        return None


    return segundos


def _duracion_texto(
    entrada,
    salida
):

    segundos = _duracion_segundos(
        entrada,
        salida
    )


    if segundos is None:

        if entrada and not salida:
            return "EN CURSO"

        return ""


    horas = (
        segundos
        // 3600
    )

    minutos = (
        segundos % 3600
    ) // 60


    return (
        f"{horas} h {minutos} min"
    )


def _asistio_jornada(
    estudiante,
    nombre
):

    registro = _registro_jornada(
        estudiante,
        nombre
    )

    return bool(
        _texto(
            registro.get(
                "entrada"
            )
        )
    )


def _jornadas_texto(
    estudiante
):

    manana = _asistio_jornada(
        estudiante,
        "manana"
    )

    tarde = _asistio_jornada(
        estudiante,
        "tarde"
    )


    if manana and tarde:
        return "AMBAS"

    if manana:
        return "MAÑANA"

    if tarde:
        return "TARDE"

    return "SIN REGISTRO"


def _duracion_total_segundos(
    estudiante
):

    total = 0


    for nombre in [
        "manana",
        "tarde",
    ]:

        registro = _registro_jornada(
            estudiante,
            nombre
        )

        duracion = _duracion_segundos(
            registro.get(
                "entrada"
            ),
            registro.get(
                "salida"
            ),
        )


        if duracion is not None:

            total += duracion


    return total


def _segundos_texto(
    segundos
):

    horas = (
        segundos
        // 3600
    )

    minutos = (
        segundos % 3600
    ) // 60


    return (
        f"{horas} h {minutos} min"
    )


def _estado_notificacion(
    estudiante
):

    if (
        _asistio_jornada(
            estudiante,
            "manana"
        )
        or
        _asistio_jornada(
            estudiante,
            "tarde"
        )
    ):

        return "NO APLICA"


    if estudiante.get(
        "notificado"
    ):

        return "ENVIADA"


    if not _texto(
        estudiante.get(
            "correo"
        )
    ):

        return "SIN CORREO"


    return "PENDIENTE"


def _resumen(
    estudiantes
):

    total = len(
        estudiantes
    )


    manana = sum(
        1
        for estudiante
        in estudiantes
        if _asistio_jornada(
            estudiante,
            "manana"
        )
    )


    tarde = sum(
        1
        for estudiante
        in estudiantes
        if _asistio_jornada(
            estudiante,
            "tarde"
        )
    )


    ambas = sum(
        1
        for estudiante
        in estudiantes
        if (
            _asistio_jornada(
                estudiante,
                "manana"
            )
            and
            _asistio_jornada(
                estudiante,
                "tarde"
            )
        )
    )


    sin_registro = sum(
        1
        for estudiante
        in estudiantes
        if (
            not _asistio_jornada(
                estudiante,
                "manana"
            )
            and
            not _asistio_jornada(
                estudiante,
                "tarde"
            )
        )
    )


    return {
        "total":
            total,
        "manana":
            manana,
        "tarde":
            tarde,
        "ambas":
            ambas,
        "sin_registro":
            sin_registro,
    }


def _estilo_encabezado(
    hoja,
    fila,
    columnas
):

    for columna in range(
        1,
        columnas + 1
    ):

        celda = hoja.cell(
            row=fila,
            column=columna
        )

        celda.font = Font(
            bold=True,
            color=BLANCO,
        )

        celda.fill = PatternFill(
            "solid",
            fgColor=AZUL,
        )

        celda.alignment = Alignment(
            horizontal="center",
            vertical="center",
        )


def _crear_hoja_jornada(
    libro,
    titulo,
    estudiantes,
    nombre_jornada
):

    hoja = libro.create_sheet(
        title=titulo
    )


    encabezados = [
        "#",
        "DOCUMENTO",
        "NOMBRE",
        "COLEGIO",
        "GRUPO",
        "GRADO",
        "CIUDAD",
        "CORREO",
        "ENTRADA",
        "SALIDA",
        "DURACIÓN",
        "ESTADO",
    ]


    for columna, encabezado in enumerate(
        encabezados,
        start=1
    ):

        hoja.cell(
            row=1,
            column=columna,
            value=encabezado,
        )


    _estilo_encabezado(
        hoja,
        1,
        len(
            encabezados
        )
    )


    borde = Border(
        bottom=Side(
            style="thin",
            color=GRIS,
        )
    )


    for indice, estudiante in enumerate(
        estudiantes,
        start=1
    ):

        registro = _registro_jornada(
            estudiante,
            nombre_jornada
        )


        entrada = registro.get(
            "entrada"
        )

        salida = registro.get(
            "salida"
        )


        asistio = bool(
            entrada
        )


        valores = [
            indice,
            _texto(
                estudiante.get(
                    "documento"
                )
            ),
            _texto(
                estudiante.get(
                    "nombre"
                )
            ),
            _texto(
                estudiante.get(
                    "colegio"
                )
            ),
            _texto(
                estudiante.get(
                    "grupo"
                )
            ),
            _texto(
                estudiante.get(
                    "grado"
                )
            ),
            _texto(
                estudiante.get(
                    "ciudad"
                )
            ),
            _texto(
                estudiante.get(
                    "correo"
                )
            ),
            _hora(
                entrada
            ),
            _hora(
                salida
            ),
            _duracion_texto(
                entrada,
                salida
            ),
            (
                "ASISTIÓ"
                if asistio
                else
                "NO ASISTIÓ"
            ),
        ]


        fila = (
            indice
            + 1
        )


        for columna, valor in enumerate(
            valores,
            start=1
        ):

            celda = hoja.cell(
                row=fila,
                column=columna,
                value=valor,
            )

            celda.border = borde

            celda.alignment = Alignment(
                vertical="center",
            )


    anchos = {
        "A": 6,
        "B": 18,
        "C": 38,
        "D": 30,
        "E": 14,
        "F": 10,
        "G": 18,
        "H": 32,
        "I": 14,
        "J": 14,
        "K": 17,
        "L": 15,
    }


    for columna, ancho in anchos.items():

        hoja.column_dimensions[
            columna
        ].width = ancho


    hoja.freeze_panes = "A2"

    hoja.auto_filter.ref = (
        f"A1:L{len(estudiantes) + 1}"
    )


def generar_excel_asistencia(
    datos
):

    estudiantes = (
        datos.get(
            "estudiantes"
        )
        or
        []
    )


    resumen = _resumen(
        estudiantes
    )


    libro = Workbook()

    hoja = libro.active

    hoja.title = "Resumen"


    hoja.merge_cells(
        "A1:P1"
    )

    hoja["A1"] = (
        "VISIÓN U - CONTROL DE JORNADAS Y PERMANENCIA"
    )

    hoja["A1"].font = Font(
        bold=True,
        size=16,
        color=BLANCO,
    )

    hoja["A1"].fill = PatternFill(
        "solid",
        fgColor=AZUL,
    )

    hoja["A1"].alignment = Alignment(
        horizontal="center",
        vertical="center",
    )

    hoja.row_dimensions[
        1
    ].height = 28


    metadatos = [
        (
            "Fecha",
            _fecha_legible(
                datos.get(
                    "fecha"
                )
            )
        ),
        (
            "Evaluación",
            _texto(
                datos.get(
                    "evaluacion"
                )
            )
        ),
        (
            "Hoja",
            _texto(
                datos.get(
                    "hoja"
                )
            )
        ),
        (
            "Grado",
            _texto(
                datos.get(
                    "grado"
                )
            )
        ),
    ]


    fila = 3


    for etiqueta, valor in metadatos:

        hoja.cell(
            row=fila,
            column=1,
            value=etiqueta,
        ).font = Font(
            bold=True,
            color=AZUL,
        )

        hoja.cell(
            row=fila,
            column=2,
            value=valor,
        )

        fila += 1


    datos_resumen = [
        (
            "Total",
            resumen[
                "total"
            ]
        ),
        (
            "Asistieron mañana",
            resumen[
                "manana"
            ]
        ),
        (
            "Asistieron tarde",
            resumen[
                "tarde"
            ]
        ),
        (
            "Ambas jornadas",
            resumen[
                "ambas"
            ]
        ),
        (
            "Sin registro",
            resumen[
                "sin_registro"
            ]
        ),
    ]


    for indice, (
        etiqueta,
        valor
    ) in enumerate(
        datos_resumen,
        start=3
    ):

        hoja.cell(
            row=indice,
            column=4,
            value=etiqueta,
        ).font = Font(
            bold=True,
            color=AZUL,
        )

        hoja.cell(
            row=indice,
            column=5,
            value=valor,
        )


    encabezados = [
        "#",
        "DOCUMENTO",
        "NOMBRE",
        "COLEGIO",
        "GRUPO",
        "GRADO",
        "CIUDAD",
        "CORREO",
        "ENTRADA MAÑANA",
        "SALIDA MAÑANA",
        "DURACIÓN MAÑANA",
        "ENTRADA TARDE",
        "SALIDA TARDE",
        "DURACIÓN TARDE",
        "JORNADAS",
        "TIEMPO TOTAL",
        "NOTIFICACIÓN",
    ]


    fila_encabezado = 10


    for columna, encabezado in enumerate(
        encabezados,
        start=1
    ):

        hoja.cell(
            row=fila_encabezado,
            column=columna,
            value=encabezado,
        )


    _estilo_encabezado(
        hoja,
        fila_encabezado,
        len(
            encabezados
        )
    )


    borde = Border(
        bottom=Side(
            style="thin",
            color=GRIS,
        )
    )


    for indice, estudiante in enumerate(
        estudiantes,
        start=1
    ):

        manana = _registro_jornada(
            estudiante,
            "manana"
        )

        tarde = _registro_jornada(
            estudiante,
            "tarde"
        )


        valores = [
            indice,
            _texto(
                estudiante.get(
                    "documento"
                )
            ),
            _texto(
                estudiante.get(
                    "nombre"
                )
            ),
            _texto(
                estudiante.get(
                    "colegio"
                )
            ),
            _texto(
                estudiante.get(
                    "grupo"
                )
            ),
            _texto(
                estudiante.get(
                    "grado"
                )
            ),
            _texto(
                estudiante.get(
                    "ciudad"
                )
            ),
            _texto(
                estudiante.get(
                    "correo"
                )
            ),
            _hora(
                manana.get(
                    "entrada"
                )
            ),
            _hora(
                manana.get(
                    "salida"
                )
            ),
            _duracion_texto(
                manana.get(
                    "entrada"
                ),
                manana.get(
                    "salida"
                ),
            ),
            _hora(
                tarde.get(
                    "entrada"
                )
            ),
            _hora(
                tarde.get(
                    "salida"
                )
            ),
            _duracion_texto(
                tarde.get(
                    "entrada"
                ),
                tarde.get(
                    "salida"
                ),
            ),
            _jornadas_texto(
                estudiante
            ),
            _segundos_texto(
                _duracion_total_segundos(
                    estudiante
                )
            ),
            _estado_notificacion(
                estudiante
            ),
        ]


        fila_actual = (
            fila_encabezado
            + indice
        )


        for columna, valor in enumerate(
            valores,
            start=1
        ):

            celda = hoja.cell(
                row=fila_actual,
                column=columna,
                value=valor,
            )

            celda.border = borde

            celda.alignment = Alignment(
                vertical="center",
            )


    anchos = {
        "A": 6,
        "B": 18,
        "C": 36,
        "D": 28,
        "E": 13,
        "F": 9,
        "G": 18,
        "H": 30,
        "I": 16,
        "J": 16,
        "K": 18,
        "L": 16,
        "M": 16,
        "N": 18,
        "O": 17,
        "P": 17,
        "Q": 17,
    }


    for columna, ancho in anchos.items():

        hoja.column_dimensions[
            columna
        ].width = ancho


    hoja.freeze_panes = "A11"

    hoja.auto_filter.ref = (
        f"A10:Q{10 + len(estudiantes)}"
    )


    _crear_hoja_jornada(
        libro,
        "Jornada mañana",
        estudiantes,
        "manana"
    )


    _crear_hoja_jornada(
        libro,
        "Jornada tarde",
        estudiantes,
        "tarde"
    )


    salida = BytesIO()

    libro.save(
        salida
    )

    salida.seek(
        0
    )

    return salida


def _recortar(
    texto,
    limite
):

    texto = _texto(
        texto
    )

    if len(
        texto
    ) <= limite:

        return texto


    return (
        texto[
            : limite - 1
        ]
        + "…"
    )


def generar_pdf_asistencia(
    datos
):

    estudiantes = (
        datos.get(
            "estudiantes"
        )
        or
        []
    )


    resumen = _resumen(
        estudiantes
    )


    documento = pymupdf.open()


    ancho = 842
    alto = 595

    margen_x = 28

    y_inicio_tabla = 155

    alto_fila = 17


    columnas = [
        (
            "#",
            28
        ),
        (
            "DOCUMENTO",
            55
        ),
        (
            "NOMBRE",
            140
        ),
        (
            "MAÑANA",
            355
        ),
        (
            "TARDE",
            470
        ),
        (
            "JORNADAS",
            585
        ),
        (
            "TOTAL",
            690
        ),
    ]


    def nueva_pagina():

        pagina = documento.new_page(
            width=ancho,
            height=alto,
        )


        pagina.insert_text(
            (
                margen_x,
                36
            ),
            "VISIÓN U",
            fontsize=15,
            fontname="helv",
            color=(
                0,
                0.26,
                0.37,
            ),
        )


        pagina.insert_text(
            (
                margen_x,
                59
            ),
            "CONTROL DE JORNADAS Y PERMANENCIA",
            fontsize=17,
            fontname="helv",
        )


        contexto = (
            f"Fecha: {_fecha_legible(datos.get('fecha'))}    "
            f"Evaluación: {_texto(datos.get('evaluacion')) or '-'}    "
            f"Grado: {_texto(datos.get('grado'))}"
        )


        pagina.insert_text(
            (
                margen_x,
                83
            ),
            contexto,
            fontsize=8.5,
            fontname="helv",
        )


        resumen_texto = (
            f"Total: {resumen['total']}    "
            f"Mañana: {resumen['manana']}    "
            f"Tarde: {resumen['tarde']}    "
            f"Ambas: {resumen['ambas']}    "
            f"Sin registro: {resumen['sin_registro']}"
        )


        pagina.insert_text(
            (
                margen_x,
                108
            ),
            resumen_texto,
            fontsize=9.5,
            fontname="helv",
        )


        pagina.draw_rect(
            pymupdf.Rect(
                margen_x,
                130,
                ancho - margen_x,
                150,
            ),
            color=(
                0,
                0.26,
                0.37,
            ),
            fill=(
                0,
                0.26,
                0.37,
            ),
        )


        for titulo, x in columnas:

            pagina.insert_text(
                (
                    x,
                    144
                ),
                titulo,
                fontsize=7.1,
                fontname="helv",
                color=(
                    1,
                    1,
                    1,
                ),
            )


        return pagina


    pagina = nueva_pagina()

    y = y_inicio_tabla


    for indice, estudiante in enumerate(
        estudiantes,
        start=1
    ):

        if y > alto - 45:

            pagina = nueva_pagina()

            y = y_inicio_tabla


        manana = _registro_jornada(
            estudiante,
            "manana"
        )

        tarde = _registro_jornada(
            estudiante,
            "tarde"
        )


        manana_texto = (
            (
                f"{_hora(manana.get('entrada'))}"
                f" - {_hora(manana.get('salida'))}"
            )
            if manana.get(
                "entrada"
            )
            else
            "NO"
        )


        tarde_texto = (
            (
                f"{_hora(tarde.get('entrada'))}"
                f" - {_hora(tarde.get('salida'))}"
            )
            if tarde.get(
                "entrada"
            )
            else
            "NO"
        )


        valores = [
            (
                str(
                    indice
                ),
                28
            ),
            (
                _recortar(
                    estudiante.get(
                        "documento"
                    ),
                    14
                ),
                55
            ),
            (
                _recortar(
                    estudiante.get(
                        "nombre"
                    ),
                    34
                ),
                140
            ),
            (
                _recortar(
                    manana_texto,
                    22
                ),
                355
            ),
            (
                _recortar(
                    tarde_texto,
                    22
                ),
                470
            ),
            (
                _jornadas_texto(
                    estudiante
                ),
                585
            ),
            (
                _segundos_texto(
                    _duracion_total_segundos(
                        estudiante
                    )
                ),
                690
            ),
        ]


        for valor, x in valores:

            pagina.insert_text(
                (
                    x,
                    y + 11
                ),
                valor,
                fontsize=7,
                fontname="helv",
            )


        pagina.draw_line(
            (
                margen_x,
                y + alto_fila
            ),
            (
                ancho - margen_x,
                y + alto_fila
            ),
            color=(
                0.88,
                0.9,
                0.91,
            ),
            width=0.5,
        )


        y += alto_fila


    for numero, pagina in enumerate(
        documento,
        start=1
    ):

        pagina.insert_text(
            (
                ancho - 92,
                alto - 20
            ),
            f"Página {numero}",
            fontsize=7,
            fontname="helv",
            color=(
                0.45,
                0.5,
                0.54,
            ),
        )


    salida = BytesIO()

    documento.save(
        salida
    )

    documento.close()

    salida.seek(
        0
    )

    return salida
