from copy import copy
from io import BytesIO
from pathlib import Path
import random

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

def distribuir_estudiantes(
    estudiantes,
    salones,
):

    if not estudiantes:

        raise ValueError(
            "No hay estudiantes para distribuir."
        )

    configurados = []

    for salon in salones:

        nombre = _texto(
            salon.get(
                "nombre"
            )
        )

        capacidad = salon.get(
            "capacidad"
        )

        try:

            capacidad = int(
                capacidad
            )

        except (
            TypeError,
            ValueError,
        ):

            capacidad = 0

        if not nombre:

            continue

        if capacidad <= 0:

            raise ValueError(
                f"La capacidad de '{nombre}' debe ser mayor que cero."
            )

        configurados.append({
            "nombre":
                nombre,
            "capacidad":
                capacidad,
            "estudiantes":
                [],
        })

    if not configurados:

        raise ValueError(
            "Debes configurar al menos un salón."
        )

    capacidad_total = sum(
        salon[
            "capacidad"
        ]
        for salon
        in configurados
    )

    if capacidad_total < len(
        estudiantes
    ):

        raise ValueError(
            "La capacidad total de los salones "
            "es menor que la cantidad de estudiantes."
        )

    mezclados = [
        dict(
            estudiante
        )
        for estudiante
        in estudiantes
    ]

    random.SystemRandom().shuffle(
        mezclados
    )

    for estudiante in mezclados:

        disponibles = [
            salon
            for salon
            in configurados
            if len(
                salon[
                    "estudiantes"
                ]
            )
            <
            salon[
                "capacidad"
            ]
        ]

        if not disponibles:

            raise ValueError(
                "No quedan cupos disponibles."
            )

        # Busca el salón con menor ocupación proporcional.
        salon_elegido = min(
            disponibles,
            key=lambda salon: (
                len(
                    salon[
                        "estudiantes"
                    ]
                )
                /
                salon[
                    "capacidad"
                ],
                len(
                    salon[
                        "estudiantes"
                    ]
                ),
            ),
        )

        estudiante[
            "salon"
        ] = salon_elegido[
            "nombre"
        ]

        salon_elegido[
            "estudiantes"
        ].append(
            estudiante
        )

    asignaciones = []

    for salon in configurados:

        asignaciones.extend(
            salon[
                "estudiantes"
            ]
        )

    asignaciones.sort(
        key=lambda estudiante: (
            _texto(
                estudiante.get(
                    "salon"
                )
            ),
            _texto(
                estudiante.get(
                    "nombre"
                )
            ).casefold(),
        )
    )

    resumen = [
        {
            "nombre":
                salon[
                    "nombre"
                ],
            "capacidad":
                salon[
                    "capacidad"
                ],
            "asignados":
                len(
                    salon[
                        "estudiantes"
                    ]
                ),
        }
        for salon
        in configurados
    ]

    return {
        "asignaciones":
            asignaciones,
        "resumen":
            resumen,
    }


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


def _limpiar_filas(
    hoja
):

    for fila in range(
        8,
        42
    ):

        hoja[
            f"A{fila}"
        ] = None

        hoja[
            f"B{fila}"
        ] = None

        hoja[
            f"H{fila}"
        ] = None


def generar_excel_salones(
    datos
):

    if not TEMPLATE_PATH.exists():

        raise ValueError(
            "No se encontró la plantilla "
            "FormatoAsistencias.xlsx."
        )

    asignaciones = (
        datos.get(
            "asignaciones"
        )
        or
        []
    )

    paginas = _paginar(
        asignaciones,
        FILAS_POR_PAGINA,
    )

    workbook = load_workbook(
        TEMPLATE_PATH
    )

    hoja_base = workbook[
        "Aleatorio salon"
    ]

    imagenes_base = _leer_imagenes(
        hoja_base
    )

    hojas_salida = []

    for numero, pagina_asignaciones in enumerate(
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

        hoja.title = (
            "Aleatorio salon"
            if len(paginas) == 1
            else
            f"Aleatorio salon - {numero}"
        )

        hoja[
            "B5"
        ] = _texto(
            datos.get(
                "lugar"
            )
        )

        hoja[
            "H5"
        ] = _texto(
            datos.get(
                "grupo"
            )
        )

        hoja[
            "J4"
        ] = (
            f"Página {numero} de {len(paginas)}"
        )

        _limpiar_filas(
            hoja
        )

        for indice, estudiante in enumerate(
            pagina_asignaciones,
            start=1
        ):

            fila = (
                7
                + indice
            )

            hoja[
                f"A{fila}"
            ] = (
                (
                    numero - 1
                )
                * FILAS_POR_PAGINA
                + indice
            )

            hoja[
                f"B{fila}"
            ] = _texto(
                estudiante.get(
                    "nombre"
                )
            )

            hoja[
                f"H{fila}"
            ] = _texto(
                estudiante.get(
                    "salon"
                )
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
