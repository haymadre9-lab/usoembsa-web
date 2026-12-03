// ═══════════════════════════════════════════════════════════════
//  CONFIGURACIÓN — rellena con tus datos de Supabase
//  (los mismos que pusiste en SupabaseConfig.kt de la app Android)
// ═══════════════════════════════════════════════════════════════
window.USOEMBSA_CONFIG = {
  // TODO: pega tu URL de Supabase (sin barra al final)
  SUPABASE_URL: "https://ewacvknaabxwhrsbbjer.supabase.co",

  // TODO: pega tu clave publishable o anon
  SUPABASE_KEY: "sb_publishable_i5CzVcO6_4y308oHJWvPTA_5b45frpO",

  // Bucket de Storage donde se suben los archivos
  STORAGE_BUCKET: "uploads",

  // Matrícula del administrador y PIN de emergencia (igual que en Android)
  PERMANENT_MATRICULA: "5851",
  EMERGENCY_PIN: "230176",
  PRIVADO_PASSWORD: "UsoEmbsa",

  // ─── Contacto de aviso por comisión ───
  // Cuando alguien envía una sugerencia a una comisión desde la app,
  // se le abre WhatsApp (o SMS) hacia este número para avisar al responsable.
  //  - whatsapp: número CON prefijo internacional y SIN símbolos (ej. España: "34688123456")
  //  - Déjalo vacío ("") y la sugerencia solo se guarda, sin abrir WhatsApp.
  //  - via: "whatsapp" o "sms"
  COMISION_CONTACTOS: {
    comite:      { whatsapp: "", via: "whatsapp", nombre: "" },
    com_trafico: { whatsapp: "", via: "whatsapp", nombre: "" },
    com_lineas:  { whatsapp: "", via: "whatsapp", nombre: "" },
    com_empleo:  { whatsapp: "", via: "whatsapp", nombre: "" },
    cssl:        { whatsapp: "", via: "whatsapp", nombre: "" },
    dac:         { whatsapp: "", via: "whatsapp", nombre: "" },
  },
};
