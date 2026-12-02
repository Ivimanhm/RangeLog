use std::fmt::Display;

// Los comandos conservan errores de texto para mantener el contrato con el frontend.
pub type Result<T> = std::result::Result<T, String>;

pub(crate) fn message(error: impl Display) -> String {
    error.to_string()
}
