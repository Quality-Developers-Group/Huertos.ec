// HUC-002 (no repudio): registra una operación crítica en auditoria_acciones.
// Invocar con el cliente de la transacción de la operación, para que el evento y el cambio
// se confirmen o se deshagan juntos. El rol y la fecha los asigna la base de datos.
const CODIGO = /^[a-z][a-z_]{2,49}$/

export async function registrarAccion(db, usuarioId, accion, entidad, idEntidad = null, detalle = {}) {
  if (!CODIGO.test(accion) || !CODIGO.test(entidad)) throw new Error(`Acción de auditoría inválida: ${accion}/${entidad}`)
  await db.query(`INSERT INTO auditoria_acciones(id_usuario,accion,entidad,id_entidad,detalle)
    VALUES($1,$2,$3,$4,$5)`, [usuarioId, accion, entidad, idEntidad, JSON.stringify(detalle)])
}
