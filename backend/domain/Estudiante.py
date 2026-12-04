class Estudiante:

    def __init__(
        self,
        documento,
        nombre,
        colegio,
        grupo,
        grado,
        ciudad,
    ):

        self.documento = self._texto_obligatorio(
            documento,
            "El documento es obligatorio.",
        )

        self.nombre = self._texto_obligatorio(
            nombre,
            "El nombre es obligatorio.",
        )

        self.colegio = self._texto(
            colegio
        )

        self.grupo = self._texto(
            grupo
        )

        self.grado = self._validar_grado(
            grado
        )

        self.ciudad = self._texto(
            ciudad
        )


    @staticmethod
    def _texto(
        valor
    ):

        if valor is None:
            return ""

        return str(
            valor
        ).strip()


    @classmethod
    def _texto_obligatorio(
        cls,
        valor,
        mensaje,
    ):

        texto = cls._texto(
            valor
        )

        if not texto:

            raise ValueError(
                mensaje
            )

        return texto


    @classmethod
    def _validar_grado(
        cls,
        grado,
    ):

        grado_texto = cls._texto(
            grado
        )

        if not grado_texto.isdigit():

            raise ValueError(
                "El grado debe ser un número entre 1 y 11."
            )

        grado_numero = int(
            grado_texto
        )

        if (
            grado_numero < 1
            or
            grado_numero > 11
        ):

            raise ValueError(
                "El grado debe estar entre 1 y 11."
            )

        return str(
            grado_numero
        )


    def to_dict(
        self
    ):

        return {
            "documento":
                self.documento,
            "nombre":
                self.nombre,
            "colegio":
                self.colegio,
            "grupo":
                self.grupo,
            "grado":
                self.grado,
            "ciudad":
                self.ciudad,
            "correo":
                getattr(
                    self,
                    "correo",
                    ""
                ),
            "curso":
                getattr(
                    self,
                    "curso",
                    ""
                ),
        }
