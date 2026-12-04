from copy import copy
from datetime import datetime
from io import BytesIO
from pathlib import Path

from openpyxl import load_workbook
from openpyxl.drawing.image import Image as ExcelImage


BASE_DIR = (
    Path(__file__)
    .resolve()
    .parent
    .parent
)

TEMPLATE_PATH = (
    BASE_DIR
    / "storage"
    / "templates"
    / "FormatoAsistencias.xlsx"
)

FILAS_POR_PAGINA = 34


def _texto(
    valor
):

    if valor is None:
        return ""

    return str(
        valor
    ).strip()


def _grado_numero(
    valor
):

    texto = _texto(
        valor
    )

    if not texto.isdigit():

        raise ValueError(
            "El grado debe estar entre 1 y 11."
        )

    numero = int(
        texto
    )

    if (
        numero < 1
        or
        numero > 11
    ):

        raise ValueError(
            "El grado debe estar entre 1 y 11."
        )

    return numero


def _parsear_iso(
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


def _poner_hora(
    celda,
    valor
):

    fecha = _parsear_iso(
        valor
    )

    if fecha is None:

        celda.value = None

        return

    celda.value = (
        fecha.time()
    )

    celda.number_format = (
        "hh:mm:ss"
    )


def _poner_fecha(
    celda,
    valor
):

    valor = _texto(
        valor
    )

    if not valor:

        celda.value = None

        return

    try:

        fecha = datetime.strptime(
            valor,
            "%Y-%m-%d"
        )

        celda.value = (
            fecha.date()
        )

        celda.number_format = (
            "dd/mm/yyyy"
        )

    except ValueError:

        celda.value = valor


def _bloque(
    estudiante,
    nombre,
):

    bloques = (
        estudiante.get(
            "bloques"
        )
        or
        {}
    )

    return (
        bloques.get(
            nombre
        )
        or
        {}
    )


def _leer_imagenes(
    hoja
):

    imagenes = []

    for imagen in list(
        getattr(
            hoja,
            "_images",
            []
        )
    ):

        datos = imagen._data()

        imagenes.append({
            "datos":
                datos,
            "anchor":
                copy(
                    imagen.anchor
                ),
            "width":
                imagen.width,
            "height":
                imagen.height,
        })

    hoja._images = []

    for especificacion in imagenes:

        nueva = ExcelImage(
            BytesIO(
                especificacion[
                    "datos"
                ]
            )
        )

        nueva.anchor = copy(
            especificacion[
                "anchor"
            ]
        )

        nueva.width = especificacion[
            "width"
        ]

        nueva.height = especificacion[
            "height"
        ]

        hoja.add_image(
            nueva
        )

    return imagenes


def _copiar_hoja_con_imagenes(
    workbook,
    hoja_origen,
    imagenes,
):

    hoja_nueva = (
        workbook.copy_worksheet(
            hoja_origen
        )
    )

    for especificacion in imagenes:

        nueva = ExcelImage(
            BytesIO(
                especificacion[
                    "datos"
                ]
            )
        )

        nueva.anchor = copy(
            especificacion[
                "anchor"
            ]
        )

        nueva.width = especificacion[
            "width"
        ]

        nueva.height = especificacion[
            "height"
        ]

        hoja_nueva.add_image(
            nueva
        )

    return hoja_nueva

def _paginar(
    lista,
    tamano,
):

    if not lista:
        return [
            []
        ]

    return [
        lista[
            indice:
            indice + tamano
        ]
        for indice
        in range(
            0,
            len(lista),
            tamano,
        )
    ]


def _limpiar_filas_10_11(
    hoja
):

    for fila in range(
        11,
        45
    ):

        hoja[
            f"A{fila}"
        ] = None

        hoja[
            f"B{fila}"
        ] = None

        hoja[
            f"C{fila}"
        ] = None

        hoja[
            f"H{fila}"
        ] = None

        hoja[
            f"J{fila}"
        ] = None

        hoja[
            f"L{fila}"
        ] = None

        hoja[
            f"N{fila}"
        ] = None


def _limpiar_filas_1_9(
    hoja
):

    for fila in range(
        11,
        45
    ):

        hoja[
            f"A{fila}"
        ] = None

        hoja[
            f"B{fila}"
        ] = None

        hoja[
            f"C{fila}"
        ] = None

        hoja[
            f"H{fila}"
        ] = None

        hoja[
            f"J{fila}"
        ] = None


def _llenar_10_11(
    hoja,
    datos,
    estudiantes,
    pagina,
    paginas,
):

    hoja[
        "B5"
    ] = _texto(
        datos.get(
            "curso"
        )
    )

    hoja[
        "B6"
    ] = _texto(
        datos.get(
            "responsable"
        )
    )

    hoja[
        "B7"
    ] = _texto(
        datos.get(
            "grado"
        )
    )

    hoja[
        "J5"
    ] = _texto(
        datos.get(
            "grupo"
        )
    )

    _poner_fecha(
        hoja[
            "J6"
        ],
        datos.get(
            "fecha"
        ),
    )

    hoja[
        "O4"
    ] = (
        f"Página {pagina} de {paginas}"
    )

    _limpiar_filas_10_11(
        hoja
    )

    for indice, estudiante in enumerate(
        estudiantes,
        start=1
    ):

        fila = (
            10
            + indice
        )

        bloque_1 = _bloque(
            estudiante,
            "bloque1",
        )

        bloque_2 = _bloque(
            estudiante,
            "bloque2",
        )

        hoja[
            f"A{fila}"
        ] = (
            (
                pagina - 1
            )
            * FILAS_POR_PAGINA
            + indice
        )

        hoja[
            f"B{fila}"
        ] = _texto(
            estudiante.get(
                "documento"
            )
        )

        hoja[
            f"C{fila}"
        ] = _texto(
            estudiante.get(
                "nombre"
            )
        )

        _poner_hora(
            hoja[
                f"H{fila}"
            ],
            bloque_1.get(
                "inicio"
            ),
        )

        _poner_hora(
            hoja[
                f"J{fila}"
            ],
            bloque_1.get(
                "fin"
            ),
        )

        _poner_hora(
            hoja[
                f"L{fila}"
            ],
            bloque_2.get(
                "inicio"
            ),
        )

        _poner_hora(
            hoja[
                f"N{fila}"
            ],
            bloque_2.get(
                "fin"
            ),
        )


def _llenar_1_9(
    hoja,
    datos,
    estudiantes,
    pagina,
    paginas,
):

    hoja[
        "C5"
    ] = _texto(
        datos.get(
            "curso"
        )
    )

    hoja[
        "C6"
    ] = _texto(
        datos.get(
            "responsable"
        )
    )

    hoja[
        "C7"
    ] = _texto(
        datos.get(
            "grado"
        )
    )

    hoja[
        "J5"
    ] = _texto(
        datos.get(
            "grupo"
        )
    )

    _poner_fecha(
        hoja[
            "J6"
        ],
        datos.get(
            "fecha"
        ),
    )

    hoja[
        "K4"
    ] = (
        f"Página {pagina} de {paginas}"
    )

    _limpiar_filas_1_9(
        hoja
    )

    for indice, estudiante in enumerate(
        estudiantes,
        start=1
    ):

        fila = (
            10
            + indice
        )

        sesion = _bloque(
            estudiante,
            "bloque1",
        )

        hoja[
            f"A{fila}"
        ] = (
            (
                pagina - 1
            )
            * FILAS_POR_PAGINA
            + indice
        )

        hoja[
            f"B{fila}"
        ] = _texto(
            estudiante.get(
                "documento"
            )
        )

        hoja[
            f"C{fila}"
        ] = _texto(
            estudiante.get(
                "nombre"
            )
        )

        _poner_hora(
            hoja[
                f"H{fila}"
            ],
            sesion.get(
                "inicio"
            ),
        )

        _poner_hora(
            hoja[
                f"J{fila}"
            ],
            sesion.get(
                "fin"
            ),
        )


def generar_excel_asistencia(
    datos
):

    if not TEMPLATE_PATH.exists():

        raise ValueError(
            "No se encontró la plantilla "
            "FormatoAsistencias.xlsx."
        )

    grado = _grado_numero(
        datos.get(
            "grado"
        )
    )

    estudiantes = (
        datos.get(
            "estudiantes"
        )
        or
        []
    )

    nombre_plantilla = (
        "1 a 9"
        if grado <= 9
        else
        "10 y 11"
    )

    paginas = _paginar(
        estudiantes,
        FILAS_POR_PAGINA,
    )

    workbook = load_workbook(
        TEMPLATE_PATH
    )

    hoja_base = workbook[
        nombre_plantilla
    ]

    imagenes_base = _leer_imagenes(
        hoja_base
    )

    hojas_salida = []

    for numero, pagina_estudiantes in enumerate(
        paginas,
        start=1
    ):

        if numero == 1:

            hoja = hoja_base

        else:

            hoja = _copiar_hoja_con_imagenes(
                workbook,
                hoja_base,
                imagenes_base,
            )

        titulo = (
            nombre_plantilla
            if len(paginas) == 1
            else
            f"{nombre_plantilla} - {numero}"
        )

        hoja.title = titulo

        if grado <= 9:

            _llenar_1_9(
                hoja,
                datos,
                pagina_estudiantes,
                numero,
                len(paginas),
            )

        else:

            _llenar_10_11(
                hoja,
                datos,
                pagina_estudiantes,
                numero,
                len(paginas),
            )

        hojas_salida.append(
            hoja
        )

    for hoja in list(
        workbook.worksheets
    ):

        if hoja not in hojas_salida:

            workbook.remove(
                hoja
            )

    workbook.active = 0

    salida = BytesIO()

    workbook.save(
        salida
    )

    workbook.close()

    salida.seek(
        0
    )

    return salida
