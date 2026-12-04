from openpyxl import load_workbook

from domain.Estudiante import Estudiante


def normalizar_nombre_hoja(
    nombre
):

    return (
        str(nombre)
        .strip()
        .casefold()
    )


def encontrar_hoja(
    workbook,
    nombre_solicitado,
):

    nombre_normalizado = (
        normalizar_nombre_hoja(
            nombre_solicitado
        )
    )

    for nombre_real in workbook.sheetnames:

        if (
            normalizar_nombre_hoja(
                nombre_real
            )
            ==
            nombre_normalizado
        ):

            return nombre_real

    disponibles = ", ".join(
        workbook.sheetnames
    )

    raise ValueError(
        f"No existe la hoja '{nombre_solicitado}'. "
        f"Hojas disponibles: {disponibles}"
    )


def encontrar_fila_encabezado(
    hoja
):

    for numero_fila, filas in enumerate(
        hoja.iter_rows(),
        start=1
    ):

        for celda in filas:

            if not isinstance(
                celda.value,
                str
            ):
                continue

            texto = (
                celda.value
                .strip()
                .upper()
            )

            if "DOCUMENTO" in texto:

                return numero_fila

    raise ValueError(
        "No se pudo encontrar la fila "
        "de encabezados del Excel."
    )


def normalizar_encabezado(
    valor
):

    if valor is None:
        return ""

    return (
        str(valor)
        .replace("\n", " ")
        .replace("\r", " ")
        .strip()
        .upper()
    )


def obtener_columnas(
    hoja,
    fila_encabezado,
):

    columnas = {}

    for indice, celda in enumerate(
        hoja[fila_encabezado]
    ):

        texto = normalizar_encabezado(
            celda.value
        )

        if texto == "":
            continue

        if (
            "DOCUMENTO" in texto
            and
            "documento" not in columnas
        ):

            columnas[
                "documento"
            ] = indice

        elif (
            "NOMBRE COMPLETO ESTUDIANTE"
            in texto
            or
            "NOMBRE COMPLETO"
            in texto
            or
            texto == "NOMBRE"
        ):

            if "nombre" not in columnas:

                columnas[
                    "nombre"
                ] = indice

        elif texto == "COLEGIO":

            columnas[
                "colegio"
            ] = indice

        elif texto == "GRUPO":

            columnas[
                "grupo"
            ] = indice

        elif (
            texto == "MUNICIPIO"
            or
            texto == "CIUDAD"
        ):

            columnas[
                "ciudad"
            ] = indice

        elif (
            texto == "CURSO"
            and
            "curso" not in columnas
        ):

            columnas[
                "curso"
            ] = indice

        elif (
            (
                "CORREO" in texto
                or
                "EMAIL" in texto
                or
                "E-MAIL" in texto
            )
            and
            "correo" not in columnas
        ):

            columnas[
                "correo"
            ] = indice

    campos_obligatorios = [
        "documento",
        "nombre",
    ]

    faltantes = [
        campo
        for campo
        in campos_obligatorios
        if campo not in columnas
    ]

    if faltantes:

        raise ValueError(
            "No se encontraron estas columnas: "
            + ", ".join(
                faltantes
            )
        )

    print(
        "Columnas detectadas:",
        columnas
    )

    return columnas


def limpiar_texto(
    valor
):

    if valor is None:
        return ""

    return (
        str(valor)
        .strip()
    )


def limpiar_documento(
    valor
):

    if valor is None:
        return ""

    if isinstance(
        valor,
        float
    ):

        if valor.is_integer():

            return str(
                int(valor)
            )

    return (
        str(valor)
        .strip()
    )


def valor_columna(
    fila,
    columnas,
    nombre,
):

    if nombre not in columnas:
        return ""

    return fila[
        columnas[
            nombre
        ]
    ].value


def agregar_estudiantes(
    ruta_archivo,
    nombre_hoja,
    grado,
):

    workbook = load_workbook(
        ruta_archivo,
        data_only=True
    )

    try:

        nombre_real = encontrar_hoja(
            workbook,
            nombre_hoja
        )

        hoja = workbook[
            nombre_real
        ]

        fila_encabezado = (
            encontrar_fila_encabezado(
                hoja
            )
        )

        columnas = obtener_columnas(
            hoja,
            fila_encabezado
        )

        estudiantes = []

        for fila in hoja.iter_rows(
            min_row=
                fila_encabezado + 1
        ):

            documento = valor_columna(
                fila,
                columnas,
                "documento",
            )

            nombre = valor_columna(
                fila,
                columnas,
                "nombre",
            )

            if (
                documento is None
                or
                nombre is None
            ):

                continue

            estudiante = Estudiante(
                limpiar_documento(
                    documento
                ),
                limpiar_texto(
                    nombre
                ),
                limpiar_texto(
                    valor_columna(
                        fila,
                        columnas,
                        "colegio",
                    )
                ),
                limpiar_texto(
                    valor_columna(
                        fila,
                        columnas,
                        "grupo",
                    )
                ),
                limpiar_texto(
                    grado
                ),
                limpiar_texto(
                    valor_columna(
                        fila,
                        columnas,
                        "ciudad",
                    )
                ),
            )

            estudiante.correo = (
                limpiar_texto(
                    valor_columna(
                        fila,
                        columnas,
                        "correo",
                    )
                )
            )

            estudiante.curso = (
                limpiar_texto(
                    valor_columna(
                        fila,
                        columnas,
                        "curso",
                    )
                )
            )

            estudiantes.append(
                estudiante
            )

        print(
            "Estudiantes encontrados:",
            len(estudiantes)
        )

        return estudiantes

    finally:

        workbook.close()
