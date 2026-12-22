// MENSAJES DE LA TELE
// Cambia los textos entre comillas, guarda el archivo y recarga la tele (Cmd + R).
// Para quitar un mensaje, borra su línea completa.
var SEGUNDOS_MENSAJE = 9;   // cuánto se queda cada mensaje
var SEGUNDOS_PAUSA = 5;     // video limpio entre mensajes

var MENSAJES = [
  { tipo: "saludo", texto: "Relájate, ya te atendemos." },
  { tipo: "foto", foto: "fotos/dra-danae-fernandez.jpg", titulo: "Dra. Danae Fernández", texto: "Odontología general y estética" },
  { tipo: "texto", titulo: "Dos minutos, dos veces al día", texto: "Cepíllate con pasta con flúor. El de la noche es el más importante." },
  { tipo: "clima" },
  { tipo: "foto", foto: "fotos/dra-caroline-carrasco.jpg", titulo: "Dra. Caroline Carrasco", texto: "Periodoncista" },
  { tipo: "qr", titulo: "Reserva tu próxima hora", texto: "Escanea con tu celular" },
  { tipo: "texto", titulo: "Cada niño, a su ritmo", texto: "La Dra. Irene Gutiérrez, odontopediatra y fundadora, atiende desde recién nacidos." },
  { tipo: "foto", foto: "fotos/dr-marcos-escudero.jpg", titulo: "Dr. Marcos Escudero", texto: "Endodoncista" },
  { tipo: "uv" },
  { tipo: "lista", titulo: "Tu sonrisa, completa", items: ["Limpieza", "Blanqueamiento", "Ortodoncia", "Endodoncia", "Periodoncia", "Rehabilitación oral", "Odontopediatría", "Lactancia"] },
  { tipo: "foto", foto: "fotos/dra-monse.jpg", titulo: "Dra. Monse", texto: "Cirujano dentista" },
  { tipo: "texto", titulo: "¿Cuándo cambiaste tu cepillo?", texto: "Renuévalo cada tres meses, o antes si las cerdas están abiertas." },
  { tipo: "foto", foto: "fotos/dr-richard-beltran.jpg", titulo: "Dr. Richard Beltrán", texto: "Cirujano maxilofacial" },
  { tipo: "personas", titulo: "También te atienden", items: [["Dra. Irene Gutiérrez", "Odontopediatra"], ["Dra. Belén", "Rehabilitación oral"], ["Ornella Dorador", "Fonoaudióloga, lactancia"]] },
  { tipo: "lista", titulo: "Paga como quieras", items: ["Efectivo", "Débito y crédito", "Transferencia", "Link de pago", "Seguros médicos"] }
];
