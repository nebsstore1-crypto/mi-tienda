export function esAdministrador(usuario) {
  return usuario?.app_metadata?.nesb_admin === true;
}
