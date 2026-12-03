# Car Wash Jubileo

Demo del flujo de autolavado a domicilio adaptada de Auto Servicio Bolonia. La landing registra el combo, el contacto de ejemplo, el sector, la dirección, un pin opcional y la franja preferida. La agenda permite filtrar, confirmar, reprogramar y cancelar visitas. La confirmación de WhatsApp se previsualiza en pantalla.

## Ejecutar en local

Desde esta carpeta, ejecutá `python -m http.server 8000 --bind 127.0.0.1` y abrí http://127.0.0.1:8000/. Usá el botón **Usar datos de ejemplo** para registrar una visita. En el pie, entrá en **Administrador** y seleccioná **Usar datos de demo** para llenar el acceso.

Las solicitudes se guardan en el almacenamiento local del navegador. El acceso del administrador es simulado y se guarda en la sesión de la pestaña. Usá el mismo navegador y puerto para la landing y la agenda. Los enlaces de contacto de la landing abren el WhatsApp publicado de Jubileo.

Los combos y precios vienen del material promocional y están sujetos a confirmación. El mapa de Veracruz muestra una referencia orientativa.
